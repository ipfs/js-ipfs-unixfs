/**
 * The size of a subdirectory's link is only known once the subdirectory has
 * been written, so it can take its parent over the sharding threshold while the
 * tree is being flushed. The result has to be the same as when the link was
 * known up front, which is also what kubo does.
 */

import { decode } from '@ipld/dag-pb'
import { expect } from 'aegir/chai'
import { MemoryBlockstore } from 'blockstore-core'
import { UnixFS } from 'ipfs-unixfs'
import { importer } from '../src/index.ts'
import type { ImportCandidate, ImporterOptions, ImportResult, ShardSplitStrategy } from '../src/index.ts'
import type { CID } from 'multiformats/cid'

const strategies: ShardSplitStrategy[] = ['links-bytes', 'block-bytes']

function file (path: string): ImportCandidate {
  return { path, content: new TextEncoder().encode(path) }
}

function name (index: number): string {
  return `${index}`.padStart(46, '0')
}

function files (count: number, toPath: (index: number) => string): ImportCandidate[] {
  return Array.from({ length: count }, (_, i) => file(toPath(i)))
}

interface Import {
  root: ImportResult
  results: ImportResult[]
  blockstore: MemoryBlockstore
}

async function importAll (source: ImportCandidate[], options: ImporterOptions): Promise<Import> {
  const blockstore = new MemoryBlockstore()
  const results: ImportResult[] = []

  for await (const result of importer(source, blockstore, options)) {
    results.push(result)
  }

  return { root: results[results.length - 1], results, blockstore }
}

async function getBlock (blockstore: MemoryBlockstore, cid: CID): Promise<Uint8Array> {
  const chunks: Uint8Array[] = []

  for await (const buf of blockstore.get(cid)) {
    chunks.push(buf)
  }

  expect(chunks).to.have.lengthOf(1)

  return chunks[0]
}

/**
 * The size of the root directory that decides if it is sharded, when it is flat
 */
async function flatSize (source: ImportCandidate[], shardSplitStrategy: ShardSplitStrategy): Promise<number> {
  const { root, blockstore } = await importAll(source, {
    shardSplitStrategy,
    shardSplitThresholdBytes: Infinity
  })
  const block = await getBlock(blockstore, root.cid)

  if (shardSplitStrategy === 'block-bytes') {
    return block.byteLength
  }

  return decode(block).Links.reduce((size, link) => {
    return size + new TextEncoder().encode(link.Name ?? '').byteLength + link.Hash.byteLength
  }, 0)
}

const shapes: Record<string, ImportCandidate[]> = {
  subdirectories: files(20, i => `root/${name(i)}/file`),
  'files and subdirectories': files(16, i => `root/${name(i)}${i % 2 === 0 ? '' : '/file'}`),
  'names that are not ascii': files(20, i => `root/é${i}/file`),
  'subdirectories large enough for a longer Tsize': files(20, i => `root/${i % 4}/${name(i)}`)
}

interface KuboShape {
  source: ImportCandidate[]
  shardSplitThresholdBytes?: number
  v0: string
  v1: string
}

/**
 * CIDs from kubo 0.43.2 with `ipfs add -r`, `--cid-version=0 --raw-leaves=false`
 * and `--cid-version=1 --raw-leaves=true`. They are the same with
 * `Import.UnixFSHAMTDirectorySizeEstimation` set to `links` and `block`, the
 * threshold is `Import.UnixFSHAMTDirectorySizeThreshold`.
 */
const kuboShapes: Record<string, KuboShape> = {
  'subdirectories over the default threshold': {
    source: files(3500, i => `root/${name(i)}/file`),
    v0: 'QmcgFzJVtQpQ7zM1neyeT3VnD9NYiTuo2CdfrjetpjmdGK',
    v1: 'bafybeih6ia37dzd7vy7mecd6cccyc24fj23rogezsufpak6vvxiea65nia'
  },
  'files and subdirectories that are only over the default threshold together': {
    source: files(3400, i => `root/${name(i)}${i % 2 === 0 ? '/file' : ''}`),
    v0: 'QmR4dgXsQ9pdqSwMVHMtKYrvw88KkYdwbhrdgEvJEoRTgw',
    v1: 'bafybeibrrqjpgqoyhosq7dqd5qwwxwymlnh5klcsjkrdvfxwaec7pyy2li'
  },
  'sharded directories in a sharded directory': {
    source: files(400, i => `root/${name(i % 20)}/${name(Math.floor(i / 20))}/file`),
    shardSplitThresholdBytes: 1024,
    v0: 'QmZYd7u2kEHgPbis517Hr6TZaSxTfTP3TkUXbA6WSiWJX4',
    v1: 'bafybeidaalmk2fnpsoe3kjmiltnrkrm5mwa54kgna2fbopn7giqyktd6xu'
  },
  'sharded directory below flat directories': {
    source: [file('root/a/file'), ...files(20, i => `root/b/c/${name(i)}/file`)],
    shardSplitThresholdBytes: 1024,
    v0: 'QmUE7PANznA3WQjFDZbXAP37dFBxmGDckSLded8m1992zY',
    v1: 'bafybeidwwneod2e54dm7mnvirdvuc5r5zarab24jlkgsotdhrnlzrptkby'
  },
  'subdirectories under the threshold': {
    source: files(5, i => `root/${name(i)}/file`),
    shardSplitThresholdBytes: 1024,
    v0: 'QmcEiRmTeN15ALVVvNQpC98VuyvXTDvybsjM8GDnNNdW3A',
    v1: 'bafybeib6biw257ucsm3chor4xzbr3nnwtqw4m6uicniui2k65zf4skeyju'
  }
}

/**
 * Every path the import should yield a result for
 */
function allPaths (source: ImportCandidate[]): string[] {
  const paths = new Set<string>()

  for (const { path = '' } of source) {
    const parts = path.split('/')

    for (let i = 1; i <= parts.length; i++) {
      paths.add(parts.slice(0, i).join('/'))
    }
  }

  return [...paths]
}

for (const shardSplitStrategy of strategies) {
  describe(`sharding directories of directories (${shardSplitStrategy})`, () => {
    for (const [shape, source] of Object.entries(shapes)) {
      it(`should shard a directory over the threshold (${shape})`, async () => {
        const { root } = await importAll(source, {
          shardSplitStrategy,
          shardSplitThresholdBytes: await flatSize(source, shardSplitStrategy) - 1
        })

        expect(root).to.have.property('path', 'root')
        expect(root).to.have.nested.property('unixfs.type', 'hamt-sharded-directory')
      })

      it(`should keep a directory at the threshold flat (${shape})`, async () => {
        const { root } = await importAll(source, {
          shardSplitStrategy,
          shardSplitThresholdBytes: await flatSize(source, shardSplitStrategy)
        })

        expect(root).to.have.property('path', 'root')
        expect(root).to.have.nested.property('unixfs.type', 'directory')
      })
    }

    for (const [shape, { source, shardSplitThresholdBytes, v0, v1 }] of Object.entries(kuboShapes)) {
      it(`should create the same CIDs as kubo (${shape})`, async () => {
        const options = { shardSplitStrategy, shardSplitThresholdBytes }
        const { root: rootV0 } = await importAll(source, { ...options, cidVersion: 0, rawLeaves: false })
        const { root: rootV1 } = await importAll(source, { ...options, cidVersion: 1, rawLeaves: true })

        expect(rootV0.cid.toString()).to.equal(v0)
        expect(rootV1.cid.toString()).to.equal(v1)
      })
    }

    it('should yield one result for every entry', async () => {
      const source = files(400, i => `root/${name(i % 20)}/${name(Math.floor(i / 20))}/file`)
      const { results, blockstore } = await importAll(source, {
        shardSplitStrategy,
        shardSplitThresholdBytes: 1024
      })

      expect(results.map(({ path }) => path)).to.have.members(allPaths(source))

      for (const { cid, path, unixfs } of results) {
        const isShard = path?.split('/').length === 1 || path?.split('/').length === 2

        expect(unixfs?.type === 'hamt-sharded-directory', path).to.equal(isShard)

        if (isShard) {
          const { Data } = decode(await getBlock(blockstore, cid))

          expect(UnixFS.unmarshal(Data ?? new Uint8Array())).to.have.property('type', 'hamt-sharded-directory')
        }
      }
    })

    it('should shard the wrapping directory', async () => {
      const { root } = await importAll(files(20, i => `${name(i)}/file`), {
        shardSplitStrategy,
        shardSplitThresholdBytes: 1024,
        wrapWithDirectory: true
      })

      expect(root).to.have.property('path', '')
      expect(root).to.have.nested.property('unixfs.type', 'hamt-sharded-directory')
    })

    it('should keep the metadata of the directory', async () => {
      const mtime = { secs: 5n, nsecs: 7 }
      const { root } = await importAll([
        { path: 'root', mode: 0o700, mtime },
        ...shapes.subdirectories
      ], {
        shardSplitStrategy,
        shardSplitThresholdBytes: 1024
      })

      expect(root).to.have.nested.property('unixfs.type', 'hamt-sharded-directory')
      expect(root).to.have.nested.property('unixfs.mode', 0o700)
      expect(root).to.have.deep.nested.property('unixfs.mtime', mtime)
    })
  })
}
