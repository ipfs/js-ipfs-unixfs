/**
 * The importer yields one result per file and directory. These tests compare
 * the directory results with the directories found by walking the blocks that
 * were written, with a focus on subdirectories of HAMT sharded directories.
 */

import * as dagPb from '@ipld/dag-pb'
import { expect } from 'aegir/chai'
import { MemoryBlockstore } from 'blockstore-core'
import { UnixFS } from 'ipfs-unixfs'
import all from 'it-all'
import * as raw from 'multiformats/codecs/raw'
import { concat as uint8ArrayConcat } from 'uint8arrays/concat'
import { importer } from '../src/index.ts'
import type { ImporterOptions, ImportResult } from '../src/index.ts'
import type { CID } from 'multiformats/cid'

interface StoredDirectory {
  cid: string
  type: string
  size: bigint

  /**
   * How many nested HAMT buckets lie between the parent directory's root block
   * and the link to this directory, 0 if the parent links to it directly
   */
  bucketDepth: number
}

/**
 * Walk the blocks under a directory and return every directory by path
 */
async function storedDirectories (blockstore: MemoryBlockstore, root: CID, rootPath: string): Promise<Record<string, StoredDirectory>> {
  const output: Record<string, StoredDirectory> = {}

  async function visit (cid: CID, path: string, bucketDepth: number, isBucket: boolean): Promise<void> {
    if (cid.code === raw.code) {
      return
    }

    const block = uint8ArrayConcat(await all(blockstore.get(cid)))
    const node = dagPb.decode(block)
    const unixfs = UnixFS.unmarshal(node.Data ?? new Uint8Array(0))

    if (!unixfs.isDirectory()) {
      return
    }

    if (!isBucket) {
      output[path] = {
        cid: cid.toString(),
        type: unixfs.type,
        size: node.Links.reduce((acc, link) => acc + BigInt(link.Tsize ?? 0), BigInt(block.byteLength)),
        bucketDepth
      }
    }

    // links in a HAMT shard are prefixed with their position in the bucket, a
    // link that only has the prefix is a nested bucket of the same directory
    const prefixLength = unixfs.type === 'hamt-sharded-directory'
      ? (Number(unixfs.fanout) - 1).toString(16).length
      : 0

    for (const link of node.Links) {
      const name = (link.Name ?? '').substring(prefixLength)

      if (name === '') {
        await visit(link.Hash, path, isBucket ? bucketDepth + 1 : 1, true)
      } else {
        await visit(link.Hash, path === '' ? name : `${path}/${name}`, isBucket ? bucketDepth : 0, false)
      }
    }
  }

  await visit(root, rootPath, 0, false)

  return output
}

interface Imported {
  root: ImportResult
  stored: Record<string, StoredDirectory>
}

/**
 * Import empty files at the passed paths and ensure that the results describe
 * the tree that was stored
 */
async function importAndCheckResults (paths: string[], options: ImporterOptions): Promise<Imported> {
  const blockstore = new MemoryBlockstore()
  const results = await all(importer(paths.map(path => ({ path, content: new Uint8Array(0) })), blockstore, options))
  const directories = results.filter(result => result.unixfs?.isDirectory() === true)
  const files = results.filter(result => result.unixfs?.isDirectory() !== true)
  const root = results[results.length - 1]
  const stored = await storedDirectories(blockstore, root.cid, root.path ?? '')

  expect(files.map(result => result.path)).to.have.members(paths)

  // one result per directory, so nothing is missing, repeated or mislabelled
  expect(directories.map(result => result.path)).to.have.members(Object.keys(stored))

  for (const { path, cid, unixfs, size } of directories) {
    expect({ path, cid: cid.toString(), type: unixfs?.type, size }).to.deep.equal({
      path,
      cid: stored[path ?? ''].cid,
      type: stored[path ?? ''].type,
      size: stored[path ?? ''].size
    })
  }

  // a directory comes after everything it contains
  const seen = new Set<string>()

  for (const { path } of directories) {
    for (const parent of seen) {
      expect(path?.startsWith(`${parent}/`), `${path} was yielded after ${parent}`).to.be.false()
    }

    seen.add(path ?? '')
  }

  return { root, stored }
}

function range (count: number, fn: (i: number) => string): string[] {
  return Array.from({ length: count }, (_, i) => fn(i))
}

describe('sharded directory import results', () => {
  it('yields subdirectories of a shard with their own path', async () => {
    const { stored } = await importAndCheckResults([
      'root/file',
      'root/sub/file'
    ], {
      shardSplitThresholdBytes: 0
    })

    expect(stored).to.have.all.keys('root', 'root/sub')
    expect(stored.root.type).to.equal('hamt-sharded-directory')
    expect(stored['root/sub'].bucketDepth).to.equal(0)
  })

  it('yields subdirectories in nested buckets of a shard', async () => {
    const { root, stored } = await importAndCheckResults([
      ...range(300, i => `root/file-${i}`),
      ...range(100, i => `root/dir-${i}/file`)
    ], {
      shardSplitThresholdBytes: 1000
    })

    expect(Object.keys(stored)).to.have.lengthOf(101)
    expect(stored.root.type).to.equal('hamt-sharded-directory')
    expect(stored['root/dir-0'].type).to.equal('directory')
    expect(Object.values(stored).filter(dir => dir.bucketDepth > 0)).to.not.be.empty()

    // the blocks were always correct, this is the CID from before the results
    // were fixed
    expect(root.cid.toString()).to.equal('bafybeidrx52widrkkzwzgnfqos6gmonqy4wkrrrqd5mezj4yzll23u23a4')
  })

  it('yields subdirectories that are several buckets deep', async () => {
    const { stored } = await importAndCheckResults([
      ...range(100, i => `root/file-${i}`),
      ...range(100, i => `root/dir-${i}/file`)
    ], {
      shardSplitThresholdBytes: 1000,
      shardFanoutBits: 3
    })

    expect(Object.keys(stored)).to.have.lengthOf(101)
    expect(Math.max(...Object.values(stored).map(dir => dir.bucketDepth))).to.be.greaterThan(1)
  })

  it('yields shards inside nested buckets of other shards', async () => {
    const { stored } = await importAndCheckResults([
      ...range(20, i => `root/file-${i}`),
      ...range(20, i => `root/a-${i}/file`),
      ...range(20, i => `root/a-${i}/b-${i % 3}/file`),
      ...range(20, i => `root/a-0/b-0/c-${i}/file`),
      ...range(20, i => `root/a-0/b-0/c-${i}/d/file`)
    ], {
      shardSplitThresholdBytes: 0,
      shardFanoutBits: 3
    })

    // root, a-*, a-*/b-*, a-0/b-0/c-*, a-0/b-0/c-*/d
    expect(Object.keys(stored)).to.have.lengthOf(1 + 20 + 20 + 20 + 20)
    expect(Object.values(stored).every(dir => dir.type === 'hamt-sharded-directory')).to.be.true()
    expect(Object.entries(stored).filter(([path, dir]) => path.includes('/c-') && dir.bucketDepth > 0)).to.not.be.empty()
  })

  it('yields flat directories several levels below a shard', async () => {
    const { stored } = await importAndCheckResults([
      ...range(300, i => `root/file-${i}`),
      ...range(50, i => `root/dir-${i}/a/b/file`)
    ], {
      shardSplitThresholdBytes: 1000
    })

    expect(Object.keys(stored)).to.have.lengthOf(1 + (50 * 3))
    expect(stored.root.type).to.equal('hamt-sharded-directory')
    expect(Object.values(stored).filter(dir => dir.type === 'directory')).to.have.lengthOf(50 * 3)
  })

  for (const shardSplitStrategy of ['links-bytes', 'block-bytes'] as const) {
    it(`yields subdirectories of a directory that is sharded when it is flushed (${shardSplitStrategy})`, async () => {
      // only the subdirectories take `root` and `root/dir-*` over the threshold
      const { stored } = await importAndCheckResults([
        'root/file',
        ...range(400, i => `root/dir-${i % 20}/sub-${Math.floor(i / 20)}/file`)
      ], {
        shardSplitStrategy,
        shardSplitThresholdBytes: 500
      })

      const shards = Object.entries(stored).filter(([, dir]) => dir.type === 'hamt-sharded-directory')

      expect(Object.keys(stored)).to.have.lengthOf(1 + 20 + 400)
      expect(shards.map(([path]) => path)).to.have.members(['root', ...range(20, i => `root/dir-${i}`)])
    })
  }

  it('yields subdirectories of a sharded wrapping directory', async () => {
    const { root, stored } = await importAndCheckResults([
      ...range(300, i => `file-${i}`),
      ...range(100, i => `dir-${i}/file`)
    ], {
      shardSplitThresholdBytes: 1000,
      wrapWithDirectory: true
    })

    expect(root.path).to.equal('')
    expect(root.unixfs?.type).to.equal('hamt-sharded-directory')
    expect(Object.keys(stored)).to.have.lengthOf(101)
  })
})
