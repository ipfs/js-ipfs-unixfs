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

async function fileNode (blockstore: MemoryBlockstore, children: CID[], blockSizes: bigint[]): Promise<CID> {
  const data = new UnixFS({ type: 'file', blockSizes })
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
  })
})
