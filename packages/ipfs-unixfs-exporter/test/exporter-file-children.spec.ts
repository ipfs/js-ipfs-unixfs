import * as dagPb from '@ipld/dag-pb'
import { expect } from 'aegir/chai'
import { MemoryBlockstore } from 'blockstore-core'
import { UnixFS } from 'ipfs-unixfs'
import all from 'it-all'
import toBuffer from 'it-to-buffer'
import { CID } from 'multiformats/cid'
import { sha256 } from 'multiformats/hashes/sha2'
import { fromString as uint8ArrayFromString } from 'uint8arrays/from-string'
import { toString as uint8ArrayToString } from 'uint8arrays/to-string'
import { exporter } from '../src/index.ts'
import type { UnixFSType } from 'ipfs-unixfs'

const fileTypes: UnixFSType[] = ['file', 'raw']
const otherTypes: UnixFSType[] = ['directory', 'hamt-sharded-directory', 'symlink', 'metadata']

describe('exporter file children', () => {
  let blockstore: MemoryBlockstore

  beforeEach(() => {
    blockstore = new MemoryBlockstore()
  })

  async function putNode (unixfs: UnixFS, children: CID[] = []): Promise<CID> {
    const buf = dagPb.encode(dagPb.prepare({
      Data: unixfs.marshal(),
      Links: children.map(Hash => ({ Hash, Tsize: 10 }))
    }))
    const cid = CID.createV1(dagPb.code, await sha256.digest(buf))
    await blockstore.put(cid, buf)

    return cid
  }

  async function leaf (type: UnixFSType): Promise<CID> {
    return putNode(new UnixFS({ type, data: uint8ArrayFromString('hello') }))
  }

  async function parent (children: CID[], blockSizes: bigint[]): Promise<CID> {
    return putNode(new UnixFS({ type: 'file', blockSizes }), children)
  }

  async function read (cid: CID, offset?: number, length?: number): Promise<string> {
    const entry = await exporter(cid, blockstore)

    if (entry.type !== 'file') {
      throw new Error('Unexpected type')
    }

    return uint8ArrayToString(await toBuffer(entry.content({ offset, length })))
  }

  async function exportRoot (cid: CID): Promise<{ type: string, content: unknown[] }> {
    const entry = await exporter(cid, blockstore)

    if (entry.type !== 'file' && entry.type !== 'directory') {
      throw new Error('Unexpected type')
    }

    return {
      type: entry.unixfs.type,
      content: await all<unknown>(entry.type === 'file' ? entry.content() : entry.entries())
    }
  }

  async function rejects (type: UnixFSType, promise: Promise<unknown>): Promise<void> {
    const err = await promise.then(() => undefined, err => err)

    expect(err).to.have.property('name', 'NotUnixFSError')
    expect(err).to.have.property('message', `Unexpected ${type} node in a file`)
  }

  for (const type of fileTypes) {
    it(`reads a ${type} child`, async () => {
      expect(await read(await parent([await leaf(type)], [5n]))).to.equal('hello')
    })
  }

  for (const type of otherTypes) {
    it(`rejects a ${type} child`, async () => {
      await rejects(type, read(await parent([await leaf(type)], [5n])))
    })

    it(`rejects a ${type} child below an intermediate node`, async () => {
      const inner = await parent([await leaf('file'), await leaf(type)], [5n, 5n])
      const root = await parent([await leaf('file'), inner], [5n, 10n])

      await rejects(type, read(root))
      // a range inside the child
      await rejects(type, read(root, 11, 2))
      // a range that does not need the child does not check it
      expect(await read(root, 0, 10)).to.equal('hello'.repeat(2))
    })

    it(`rejects a ${type} child for its type when its size is wrong too`, async () => {
      const child = await leaf(type)

      await rejects(type, read(await parent([child], [4n])))
      await rejects(type, read(await parent([child], [6n])))
    })

    it(`rejects a ${type} child for its type when it has links without blocksizes`, async () => {
      // like the entries of a directory
      const child = await putNode(new UnixFS({ type }), [await leaf('file')])

      await rejects(type, read(await parent([child], [5n])))
    })

    it(`rejects a ${type} child with file children and correct blocksizes`, async () => {
      // nothing but the type is wrong
      const child = await putNode(new UnixFS({ type, blockSizes: [5n] }), [await leaf('file')])

      await rejects(type, read(await parent([child], [5n])))
    })

    it(`still exports a ${type} root`, async () => {
      // only the children of a file are limited to files
      const unixfs = new UnixFS({ type, fanout: type === 'hamt-sharded-directory' ? 256n : undefined })
      const root = await exportRoot(await putNode(unixfs))

      expect(root.type).to.equal(type)
      expect(root.content).to.be.empty()
    })
  }
})
