import * as dagPb from '@ipld/dag-pb'
import { expect } from 'aegir/chai'
import { MemoryBlockstore } from 'blockstore-core'
import { UnixFS } from 'ipfs-unixfs'
import { importer } from 'ipfs-unixfs-importer'
import all from 'it-all'
import last from 'it-last'
import toBuffer from 'it-to-buffer'
import { CID } from 'multiformats/cid'
import { sha256 } from 'multiformats/hashes/sha2'
import { toString as uint8ArrayToString } from 'uint8arrays/to-string'
import { exporter, recursive } from '../src/index.ts'
import type { UnixFSDirectory, UnixFSFile } from '../src/index.ts'

// fields of an encoded UnixFS Data message, written out by hand because
// `marshal` does not write most of the messages tested here
const TYPE_DIRECTORY = [0x08, 0x01]
const TYPE_FILE = [0x08, 0x02]
const TYPE_HAMT_SHARD = [0x08, 0x05]
const DATA_HELLO = [0x12, 0x05, 0x68, 0x65, 0x6c, 0x6c, 0x6f]
const FILE_SIZE_5 = [0x18, 0x05]
const FILE_SIZE_6 = [0x18, 0x06]
const HASH_TYPE_MURMUR3 = [0x28, 0x22]
const FANOUT_256 = [0x30, 0x80, 0x02]
const MODE_0644 = [0x38, 0xa4, 0x03]
const MODE_0755 = [0x38, 0xed, 0x03]

// fields of the UnixTime message in `mtime`
const SECONDS_5 = [0x08, 0x05]
const NANOSECONDS_0 = [0x15, 0x00, 0x00, 0x00, 0x00]
const NANOSECONDS_1 = [0x15, 0x01, 0x00, 0x00, 0x00]
const NANOSECONDS_999999999 = [0x15, 0xff, 0xc9, 0x9a, 0x3b]
const NANOSECONDS_1000000000 = [0x15, 0x00, 0xca, 0x9a, 0x3b]

function mtime (...fields: number[][]): number[] {
  const message = fields.flat()

  return [0x42, message.length, ...message]
}

describe('exporter UnixFS metadata', () => {
  let blockstore: MemoryBlockstore

  beforeEach(() => {
    blockstore = new MemoryBlockstore()
  })

  async function putNode (fields: number[][], links: dagPb.PBLink[] = []): Promise<CID> {
    const buf = dagPb.encode(dagPb.prepare({
      Data: Uint8Array.from(fields.flat()),
      Links: links
    }))
    const cid = CID.createV1(dagPb.code, await sha256.digest(buf))
    await blockstore.put(cid, buf)

    return cid
  }

  async function exportNode (path: CID | string): Promise<UnixFSFile | UnixFSDirectory> {
    const entry = await exporter(path, blockstore)

    if (entry.type !== 'file' && entry.type !== 'directory') {
      throw new Error('Unexpected type')
    }

    return entry
  }

  async function read (cid: CID, offset?: number, length?: number): Promise<string> {
    const entry = await exportNode(cid)

    if (entry.type !== 'file') {
      throw new Error('Unexpected type')
    }

    return uint8ArrayToString(await toBuffer(entry.content({ offset, length })))
  }

  describe('a message without a Type', () => {
    let noType: CID

    beforeEach(async () => {
      noType = await putNode([DATA_HELLO, FILE_SIZE_5])
    })

    async function rejects (promise: Promise<unknown>): Promise<void> {
      const err = await promise.then(() => undefined, err => err)

      expect(err, 'was not rejected').to.be.an('error')
      expect(err).to.have.property('name', 'NotUnixFSError')
      expect(err).to.have.property('message', 'UnixFS message has no Type')
    }

    it('is rejected when exported by CID', async () => {
      await rejects(exporter(noType, blockstore))
    })

    it('is rejected when the message is empty', async () => {
      await rejects(exporter(await putNode([]), blockstore))
    })

    it('is rejected when exported by path', async () => {
      const dir = await putNode([TYPE_DIRECTORY], [{ Name: 'foo.txt', Hash: noType, Tsize: 11 }])

      await rejects(exporter(`${dir}/foo.txt`, blockstore))
    })

    it('is rejected as a child of a file', async () => {
      const child = await putNode([TYPE_FILE, DATA_HELLO, FILE_SIZE_5])
      const root = new UnixFS({ type: 'file', blockSizes: [5n, 5n] })
      const rootCid = await putNode([[...root.marshal()]], [
        { Name: '', Hash: child, Tsize: 13 },
        { Name: '', Hash: noType, Tsize: 11 }
      ])

      await rejects(read(rootCid))
      await rejects(read(rootCid, 6, 1))
      // a range that does not need the child does not read it
      expect(await read(rootCid, 0, 5)).to.equal('hello')
    })

    it('is listed in its directory but stops a recursive export', async () => {
      const dir = await putNode([TYPE_DIRECTORY], [{ Name: 'foo.txt', Hash: noType, Tsize: 11 }])
      const entry = await exportNode(dir)

      if (entry.type !== 'directory') {
        throw new Error('Unexpected type')
      }

      expect(await all(entry.entries())).to.have.lengthOf(1)
      await rejects(all(recursive(dir, blockstore)))
    })
  })

  describe('hashType', () => {
    it('is returned for a sharded directory', async () => {
      const root = await last(importer([{
        path: 'dir/foo.txt',
        content: Uint8Array.from([0, 1, 2])
      }], blockstore, {
        wrapWithDirectory: true,
        shardSplitThresholdBytes: 0
      }))

      if (root == null) {
        throw new Error('Nothing imported')
      }

      for (const path of [`${root.cid}`, `${root.cid}/dir`]) {
        const { unixfs } = await exportNode(path)

        expect(unixfs).to.have.property('type', 'hamt-sharded-directory')
        expect(unixfs).to.have.property('hashType', 0x22n)
        expect(unixfs).to.have.property('fanout', 256n)
      }
    })

    it('is undefined when the node does not have one', async () => {
      for (const fields of [[TYPE_FILE], [TYPE_DIRECTORY], [TYPE_HAMT_SHARD, FANOUT_256]]) {
        expect((await exportNode(await putNode(fields))).unixfs).to.have.property('hashType', undefined)
      }
    })
  })

  describe('mtime', () => {
    const cases = [{
      name: 'no nanoseconds',
      fields: [SECONDS_5],
      expected: { secs: 5n, nsecs: undefined }
    }, {
      name: 'nanoseconds of 0',
      fields: [SECONDS_5, NANOSECONDS_0],
      expected: { secs: 5n, nsecs: undefined }
    }, {
      name: 'nanoseconds of 1',
      fields: [SECONDS_5, NANOSECONDS_1],
      expected: { secs: 5n, nsecs: 1 }
    }, {
      name: 'nanoseconds of 999999999',
      fields: [SECONDS_5, NANOSECONDS_999999999],
      expected: { secs: 5n, nsecs: 999999999 }
    }, {
      name: 'nanoseconds over 999999999',
      fields: [SECONDS_5, NANOSECONDS_1000000000],
      expected: undefined
    }, {
      name: 'nanoseconds but no seconds',
      fields: [NANOSECONDS_1],
      expected: undefined
    }, {
      name: 'no seconds or nanoseconds',
      fields: [],
      expected: undefined
    }]

    for (const { name, fields, expected } of cases) {
      it(`with ${name} is returned as ${expected == null ? 'undefined' : `nsecs ${expected.nsecs}`}`, async () => {
        for (const type of [TYPE_FILE, TYPE_DIRECTORY]) {
          const { unixfs } = await exportNode(await putNode([type, mtime(...fields)]))

          expect(unixfs).to.have.deep.property('mtime', expected)
        }
      })
    }
  })

  describe('wireFileSize', () => {
    it('is the size in the message, which the size of the entry does not use', async () => {
      const entry = await exportNode(await putNode([TYPE_FILE, DATA_HELLO, FILE_SIZE_6]))

      expect(entry.unixfs).to.have.property('wireFileSize', 6n)
      expect(entry.unixfs.fileSize()).to.equal(5n)
      expect(entry).to.have.property('size', 5n)
      expect(await read(entry.cid)).to.equal('hello')
    })

    it('is undefined when the message does not have a size', async () => {
      const entry = await exportNode(await putNode([TYPE_FILE, DATA_HELLO]))

      expect(entry.unixfs).to.have.property('wireFileSize', undefined)
      expect(entry).to.have.property('size', 5n)
    })
  })

  describe('encoding the unixfs of an entry again', () => {
    async function encodeAgain (fields: number[][]): Promise<number[]> {
      const { unixfs } = await exportNode(await putNode(fields))

      return [...unixfs.marshal()]
    }

    it('keeps the hash type of a sharded directory', async () => {
      const fields = [TYPE_HAMT_SHARD, HASH_TYPE_MURMUR3, FANOUT_256]

      expect(await encodeAgain(fields)).to.deep.equal(fields.flat())
    })

    it('keeps an explicit default mode', async () => {
      const file = [TYPE_FILE, DATA_HELLO, FILE_SIZE_5, MODE_0644]
      const directory = [TYPE_DIRECTORY, MODE_0755]

      expect(await encodeAgain(file)).to.deep.equal(file.flat())
      expect(await encodeAgain(directory)).to.deep.equal(directory.flat())
    })

    it('leaves out nanoseconds of 0', async () => {
      expect(await encodeAgain([TYPE_DIRECTORY, mtime(SECONDS_5, NANOSECONDS_0)]))
        .to.deep.equal([TYPE_DIRECTORY, mtime(SECONDS_5)].flat())
    })

    it('leaves out nanoseconds of 0 that were set on the entry', async () => {
      const { unixfs } = await exportNode(await putNode([TYPE_DIRECTORY]))
      unixfs.mtime = { secs: 5n, nsecs: 0 }

      expect([...unixfs.marshal()]).to.deep.equal([TYPE_DIRECTORY, mtime(SECONDS_5)].flat())
    })

    it('leaves out an invalid mtime', async () => {
      expect(await encodeAgain([TYPE_DIRECTORY, mtime(NANOSECONDS_1)])).to.deep.equal(TYPE_DIRECTORY)
      expect(await encodeAgain([TYPE_DIRECTORY, mtime(SECONDS_5, NANOSECONDS_1000000000)])).to.deep.equal(TYPE_DIRECTORY)
    })

    it('throws for an mtime changed to an invalid one', async () => {
      const { unixfs } = await exportNode(await putNode([TYPE_FILE]))
      unixfs.mtime = { secs: 5n, nsecs: 1_000_000_000 }

      expect(() => unixfs.marshal()).to.throw().with.property('name', 'InvalidUnixFSMessageError')
    })
  })
})
