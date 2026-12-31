/**
 * A directory's own entry can arrive after some of its contents. Its mode and
 * mtime count towards the directory's size when `shardSplitStrategy` is
 * `block-bytes`, so they can be what takes it over the sharding threshold. The
 * result has to be the same as when the entry arrives first.
 */

import { expect } from 'aegir/chai'
import { MemoryBlockstore } from 'blockstore-core'
import last from 'it-last'
import { importer } from '../src/index.ts'
import type { ImportCandidate, ImporterOptions, ImportResult } from '../src/index.ts'
import type { Mtime } from 'ipfs-unixfs'

interface Metadata {
  mode?: number
  mtime?: Mtime
}

const metadata: Record<string, Metadata> = {
  mode: { mode: 0o700 },
  mtime: { mtime: { secs: 5n } },
  'mode and mtime': { mode: 0o700, mtime: { secs: 5n, nsecs: 7 } }
}

function file (path: string): ImportCandidate {
  return { path, content: Uint8Array.from([0, 1, 2, 3]) }
}

async function importRoot (source: ImportCandidate[], options: ImporterOptions): Promise<ImportResult> {
  const result = await last(importer(source, new MemoryBlockstore(), options))

  if (result == null) {
    throw new Error('Nothing imported')
  }

  return result
}

/**
 * The size of the block of a flat directory that only contains files
 */
async function flatBlockSize (source: ImportCandidate[]): Promise<number> {
  const blockstore = new MemoryBlockstore()
  const root = await last(importer(source, blockstore, {
    shardSplitStrategy: 'block-bytes',
    shardSplitThresholdBytes: Infinity
  }))

  if (root == null) {
    throw new Error('Nothing imported')
  }

  let size = 0

  for await (const buf of blockstore.get(root.cid)) {
    size += buf.byteLength
  }

  return size
}

describe('late directory entry', () => {
  const files = ['a', 'b', 'c'].map(name => file(`dir/${name}`))

  Object.entries(metadata).forEach(([name, props]) => {
    const entry = { path: 'dir', ...props }

    it(`should shard a directory when a late ${name} takes it over the threshold`, async () => {
      const options: ImporterOptions = {
        shardSplitStrategy: 'block-bytes',
        // the most the directory can hold without the metadata
        shardSplitThresholdBytes: await flatBlockSize(files)
      }

      const withoutEntry = await importRoot(files, options)
      const entryFirst = await importRoot([entry, ...files], options)
      const entryLast = await importRoot([...files, entry], options)

      expect(withoutEntry).to.have.nested.property('unixfs.type', 'directory')
      expect(entryFirst).to.have.nested.property('unixfs.type', 'hamt-sharded-directory')
      expect(entryLast).to.have.nested.property('unixfs.type', 'hamt-sharded-directory')
      expect(entryLast.cid.toString()).to.equal(entryFirst.cid.toString())
      expect(entryLast).to.have.nested.property('unixfs.mode', props.mode ?? 0o755)
      expect(entryLast).to.have.deep.nested.property('unixfs.mtime', props.mtime)
    })

    it(`should keep a directory flat when a late ${name} takes it up to the threshold`, async () => {
      const options: ImporterOptions = {
        shardSplitStrategy: 'block-bytes',
        shardSplitThresholdBytes: await flatBlockSize([entry, ...files])
      }

      const entryFirst = await importRoot([entry, ...files], options)
      const entryLast = await importRoot([...files, entry], options)

      expect(entryLast).to.have.nested.property('unixfs.type', 'directory')
      expect(entryLast.cid.toString()).to.equal(entryFirst.cid.toString())
    })
  })

  it('should keep contents that arrive after a late entry shards the directory', async () => {
    const entry = { path: 'root/dir', ...metadata.mode }
    const before = [
      ...['a', 'b', 'c'].map(name => file(`root/dir/${name}`)),
      file('root/dir/sub/d')
    ]
    const after = [
      file('root/dir/sub/e'),
      file('root/f')
    ]
    const options: ImporterOptions = {
      shardSplitStrategy: 'block-bytes',
      // the link of a subdirectory is only counted once it is flushed, so while
      // the tree is built the files alone are exactly at the threshold
      shardSplitThresholdBytes: await flatBlockSize(files)
    }

    const entryFirst = await importRoot([entry, ...before, ...after], options)
    const entryBetween = await importRoot([...before, entry, ...after], options)
    const entryLast = await importRoot([...before, ...after, entry], options)

    expect(entryBetween.cid.toString()).to.equal(entryFirst.cid.toString())
    expect(entryLast.cid.toString()).to.equal(entryFirst.cid.toString())
  })

  it('should not count late metadata when sharding by links-bytes', async () => {
    const entry = { path: 'dir', ...metadata['mode and mtime'] }
    const options: ImporterOptions = {
      shardSplitStrategy: 'links-bytes',
      // name and CID bytes of each file
      shardSplitThresholdBytes: files.length * (1 + 36)
    }

    const entryFirst = await importRoot([entry, ...files], options)
    const entryLast = await importRoot([...files, entry], options)

    expect(entryLast).to.have.nested.property('unixfs.type', 'directory')
    expect(entryLast.cid.toString()).to.equal(entryFirst.cid.toString())
  })
})
