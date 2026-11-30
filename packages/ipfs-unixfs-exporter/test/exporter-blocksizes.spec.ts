import * as dagPb from '@ipld/dag-pb'
import { expect } from 'aegir/chai'
import { MemoryBlockstore } from 'blockstore-core'
import { UnixFS } from 'ipfs-unixfs'
import all from 'it-all'
import { CID } from 'multiformats/cid'
import * as raw from 'multiformats/codecs/raw'
import { sha256 } from 'multiformats/hashes/sha2'
import { concat as uint8ArrayConcat } from 'uint8arrays/concat'
import { exporter } from '../src/index.ts'

async function put (blockstore: MemoryBlockstore, bytes: Uint8Array, codec: number): Promise<CID> {
  const cid = CID.createV1(codec, await sha256.digest(bytes))
  await blockstore.put(cid, bytes)
  return cid
}

async function fileNode (blockstore: MemoryBlockstore, children: CID[], blockSizes: bigint[], content?: string): Promise<CID> {
  const data = new UnixFS({ type: 'file', blockSizes, data: content == null ? undefined : new TextEncoder().encode(content) })
  return put(blockstore, dagPb.encode(dagPb.prepare({
    Data: data.marshal(),
    Links: children.map(Hash => ({ Hash, Tsize: 1 }))
  })), dagPb.code)
}

async function read (blockstore: MemoryBlockstore, cid: CID, offset?: number, length?: number): Promise<Uint8Array> {
  const entry = await exporter(cid, blockstore)
  if (entry.type !== 'file') {
    throw new Error('not a file')
  }
  return uint8ArrayConcat(await all(entry.content({ offset, length })))
}

async function rejects (promise: Promise<unknown>): Promise<void> {
  let result
  try {
    result = await promise
  } catch (err: any) {
    expect(err.name).to.be.oneOf(['UnderReadError', 'OverReadError'], err.message)
    return
  }
  expect.fail(`expected a read error, got ${result}`)
}

describe('exporter blocksizes', () => {
  let blockstore: MemoryBlockstore
  let a: CID
  let b: CID

  beforeEach(async () => {
    blockstore = new MemoryBlockstore()
    a = await put(blockstore, new TextEncoder().encode('AAAAA'), raw.code)
    b = await put(blockstore, new TextEncoder().encode('BBBBB'), raw.code)
  })

  it('reads a file whose blocksizes match its children', async () => {
    const root = await fileNode(blockstore, [a, b], [5n, 5n])
    expect(new TextDecoder().decode(await read(blockstore, root))).to.equal('AAAAABBBBB')
    expect(new TextDecoder().decode(await read(blockstore, root, 3, 4))).to.equal('AABB')
  })

  it('rejects children whose size differs from their blocksizes entry, however the file is read', async () => {
    const root = await fileNode(blockstore, [a, b], [3n, 7n])
    await rejects(read(blockstore, root))
    await rejects(read(blockstore, root, 3, 4))
    await rejects(read(blockstore, root, 0, 2))
  })

  it('checks intermediate dag-pb nodes too', async () => {
    const inner = await fileNode(blockstore, [a, b], [5n, 5n])
    const root = await fileNode(blockstore, [inner], [11n])
    await rejects(read(blockstore, root))
    await rejects(read(blockstore, root, 0, 2))
  })

  it('fails a read without an unhandled rejection', async () => {
    // an unhandled rejection ends a Node process by default, so a malformed DAG
    // must only ever fail the read
    const noData = await put(blockstore, dagPb.encode(dagPb.prepare({ Links: [] })), dagPb.code)
    const unhandled: unknown[] = []
    const onUnhandled = (event: unknown): void => { unhandled.push(event) }
    const isNode = globalThis.process?.versions?.node != null

    if (isNode) {
      process.on('unhandledRejection', onUnhandled)
    } else {
      globalThis.addEventListener('unhandledrejection', onUnhandled)
    }

    try {
      // the siblings fail too, while the first error is on its way to the reader
      const malformed = await fileNode(blockstore, [noData, noData, noData], [5n, 5n, 5n])
      await expect(read(blockstore, malformed)).to.eventually.be.rejected
        .with.property('name', 'NotUnixFSError')

      // unhandled rejections are reported after the microtask queue drains
      await new Promise(resolve => setTimeout(resolve, 50))
    } finally {
      if (isNode) {
        process.off('unhandledRejection', onUnhandled)
      } else {
        globalThis.removeEventListener('unhandledrejection', onUnhandled)
      }
    }

    expect(unhandled).to.be.empty()
  })

  it('reads every range of a file with data in nodes that have children', async () => {
    // older go-ipfs DAGs hold data in intermediate nodes
    const inner = await fileNode(blockstore, [a, b], [5n, 5n], 'III')
    const root = await fileNode(blockstore, [inner, a], [13n, 5n], 'HHHH')
    const expected = 'HHHHIIIAAAAABBBBBAAAAA'

    expect(new TextDecoder().decode(await read(blockstore, root))).to.equal(expected)

    for (let offset = 0; offset < expected.length; offset++) {
      for (let length = 1; length <= expected.length - offset; length++) {
        expect(new TextDecoder().decode(await read(blockstore, root, offset, length)))
          .to.equal(expected.substring(offset, offset + length), `offset ${offset} length ${length}`)
      }
    }
  })
})
