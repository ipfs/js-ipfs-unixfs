/**
 * An explicit directory entry that never gets any contents is a directory like
 * any other, so it has to be yielded as an import result, wherever it is in the
 * tree. The root CIDs here are from before these results were yielded: only the
 * results were missing, the blocks were always written and linked.
 */

import * as dagPb from '@ipld/dag-pb'
import { expect } from 'aegir/chai'
import { MemoryBlockstore } from 'blockstore-core'
import { UnixFS } from 'ipfs-unixfs'
import all from 'it-all'
import { concat as uint8ArrayConcat } from 'uint8arrays/concat'
import { importer } from '../src/index.ts'
import type { ImportCandidate, ImporterOptions, ImportResult } from '../src/index.ts'
import type { CID } from 'multiformats/cid'

// the CID and block size of a directory with no contents or metadata
const EMPTY_DIR_CID = 'bafybeiczsscdsbs7ffqz55asqdf3smv6klcw3gofszvwlyarci47bgf354'
const EMPTY_DIR_SIZE = 4n

function file (path: string): ImportCandidate {
  return { path, content: new Uint8Array(0) }
}

function dir (path: string): ImportCandidate {
  return { path }
}

interface Imported {
  results: ImportResult[]
  paths: Array<string | undefined>
  root: ImportResult
  blockstore: MemoryBlockstore
}

async function runImport (source: ImportCandidate[], options: ImporterOptions = {}): Promise<Imported> {
  const blockstore = new MemoryBlockstore()
  const results = await all(importer(source, blockstore, options))

  return {
    results,
    paths: results.map(result => result.path),
    root: results[results.length - 1],
    blockstore
  }
}

async function linkedCids (blockstore: MemoryBlockstore, cid: CID): Promise<string[]> {
  const node = dagPb.decode(uint8ArrayConcat(await all(blockstore.get(cid))))

  return node.Links.map(link => link.Hash.toString())
}

function expectEmptyDir (result: ImportResult | undefined): void {
  expect(result?.cid.toString()).to.equal(EMPTY_DIR_CID)
  expect(result?.size).to.equal(EMPTY_DIR_SIZE)
  expect(result?.unixfs?.type).to.equal('directory')
}

describe('empty directory import results', () => {
  it('yields an empty directory in a flat directory', async () => {
    const { results, paths, root, blockstore } = await runImport([
      file('a/file'),
      dir('a/empty')
    ])

    expect(paths).to.deep.equal(['a/file', 'a/empty', 'a'])
    expectEmptyDir(results[1])
    expect(root.unixfs?.type).to.equal('directory')
    expect(root.cid.toString()).to.equal('bafybeifuvbi2s64y4ojegkylz6ttlpj4n2qq7f2juoslgy63qkw25hchri')
    expect(await linkedCids(blockstore, root.cid)).to.include(EMPTY_DIR_CID)
  })

  it('yields an empty directory in a sharded directory', async () => {
    const { results, paths, root, blockstore } = await runImport([
      file('a/file'),
      dir('a/empty')
    ], {
      shardSplitThresholdBytes: 0
    })

    expect(paths).to.deep.equal(['a/file', 'a/empty', 'a'])
    expectEmptyDir(results[1])
    expect(root.unixfs?.type).to.equal('hamt-sharded-directory')
    expect(root.cid.toString()).to.equal('bafybeiathkhdpogsssk2bphu2bqfcmhkmo2pkjzej6ytwjikywzff4kas4')
    expect(await linkedCids(blockstore, root.cid)).to.include(EMPTY_DIR_CID)
  })

  it('yields empty directories in nested buckets of a sharded directory', async () => {
    const names = Array.from({ length: 100 }, (_, i) => `a/empty-${i}`)
    const { results, paths, root, blockstore } = await runImport(names.map(dir), {
      shardSplitThresholdBytes: 0,
      shardFanoutBits: 3
    })

    expect(paths).to.have.members([...names, 'a'])
    expect(root.path).to.equal('a')
    expect(root.cid.toString()).to.equal('bafybeigmd4e34wusl4sbdme7t6ket3thslmcnu5uitkuxmvioqwca6mnfq')
    results.slice(0, -1).forEach(expectEmptyDir)

    // with these names all 8 slots of the root hold a nested bucket, so none of
    // the empty directories are linked from the root block
    expect(await linkedCids(blockstore, root.cid)).to.not.include(EMPTY_DIR_CID)
  })

  it('yields an empty directory nested several levels deep', async () => {
    const { results, paths, root } = await runImport([
      dir('a/b/c/empty')
    ])

    expect(paths).to.deep.equal(['a/b/c/empty', 'a/b/c', 'a/b', 'a'])
    expectEmptyDir(results[0])
    expect(root.cid.toString()).to.equal('bafybeicjxp5oys2xm3fncfu4nszelpaxy5kiqa6j7xajtlwrh7z7bzw5ym')
  })

  it('yields an empty directory at the root with wrapWithDirectory', async () => {
    const { results, paths, root } = await runImport([
      dir('empty')
    ], {
      wrapWithDirectory: true
    })

    expect(paths).to.deep.equal(['empty', ''])
    expectEmptyDir(results[0])
    expect(root.cid.toString()).to.equal('bafybeifz3painnrqwe4qxaqkcdojyv5dpmutmokdh6ooajeb54kdpqlqee')
  })

  it('yields an empty directory at the root once without wrapWithDirectory', async () => {
    const { results, paths } = await runImport([
      dir('empty')
    ])

    expect(paths).to.deep.equal(['empty'])
    expectEmptyDir(results[0])
  })

  for (const shardSplitThresholdBytes of [undefined, 0]) {
    it(`yields a directory that later gets contents once, with its contents, in a ${shardSplitThresholdBytes === 0 ? 'sharded' : 'flat'} directory`, async () => {
      const options = { shardSplitThresholdBytes }
      const { results, paths, root } = await runImport([
        file('a/file'),
        dir('a/empty'),
        file('a/empty/file')
      ], options)
      const withoutEntry = await runImport([
        file('a/file'),
        file('a/empty/file')
      ], options)

      expect(paths).to.deep.equal(['a/file', 'a/empty/file', 'a/empty', 'a'])
      expect(root.unixfs?.type).to.equal(shardSplitThresholdBytes === 0 ? 'hamt-sharded-directory' : 'directory')
      expect(results[2].cid.toString()).to.not.equal(EMPTY_DIR_CID)
      expect(results[2].cid.toString()).to.equal(withoutEntry.results[2].cid.toString())
      expect(root.cid.toString()).to.equal(withoutEntry.root.cid.toString())
    })
  }

  it('yields an empty directory once when its entry is repeated', async () => {
    const { results, paths } = await runImport([
      { path: 'a/empty', mode: 0o700 },
      { path: 'a/empty', mode: 0o711 }
    ])

    expect(paths).to.deep.equal(['a/empty', 'a'])
    expect(results[0].unixfs?.mode).to.equal(0o711)
  })

  it('yields the metadata of an empty directory', async () => {
    const { results, blockstore } = await runImport([
      { path: 'a/empty', mode: 0o700, mtime: { secs: 5n } }
    ])

    expect(results[0].path).to.equal('a/empty')
    expect(results[0].unixfs?.mode).to.equal(0o700)
    expect(results[0].unixfs?.mtime).to.deep.equal({ secs: 5n })

    const node = dagPb.decode(uint8ArrayConcat(await all(blockstore.get(results[0].cid))))
    const stored = UnixFS.unmarshal(node.Data ?? new Uint8Array(0))

    expect(stored.mode).to.equal(0o700)
    expect(stored.mtime?.secs).to.equal(5n)
  })

  for (const shardSplitThresholdBytes of [undefined, 0]) {
    it(`yields files and symlinks with metadata once, in a ${shardSplitThresholdBytes === 0 ? 'sharded' : 'flat'} directory`, async () => {
      const { paths, root } = await runImport([
        { path: 'a/file', content: new Uint8Array(0), mode: 0o600 },
        { path: 'a/link', link: 'file' },
        dir('a/empty')
      ], {
        shardSplitThresholdBytes
      })

      expect(root.unixfs?.type).to.equal(shardSplitThresholdBytes === 0 ? 'hamt-sharded-directory' : 'directory')
      expect(paths).to.deep.equal(['a/file', 'a/link', 'a/empty', 'a'])
    })
  }
})
