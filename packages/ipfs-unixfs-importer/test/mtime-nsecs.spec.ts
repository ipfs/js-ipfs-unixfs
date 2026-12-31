/**
 * An mtime with a nanosecond fraction of 0 is encoded without the fraction, as
 * the UnixFS spec requires, so it has to import as if no fraction was passed.
 *
 * Expected CIDs are from kubo 0.43.2, which gives the same ones with and
 * without `--mtime-nsecs=0`:
 *
 * ```console
 * $ ipfs add --only-hash --cid-version=1 --raw-leaves=false --mtime=5 \
 *     [--mtime-nsecs=0] <file>
 * ```
 */

import { expect } from 'aegir/chai'
import { MemoryBlockstore } from 'blockstore-core'
import all from 'it-all'
import last from 'it-last'
import { concat as uint8ArrayConcat } from 'uint8arrays/concat'
import { fromString as uint8ArrayFromString } from 'uint8arrays/from-string'
import { fixedSize } from '../src/chunker/index.ts'
import { importer } from '../src/index.ts'
import type { ImportCandidate, ImporterOptions } from '../src/index.ts'
import type { Mtime } from 'ipfs-unixfs'

const hello = uint8ArrayFromString('hello')

const inputs: Record<string, { candidates(mtime: Mtime): ImportCandidate[], options?: ImporterOptions }> = {
  'single chunk file': {
    candidates: (mtime) => [{ path: 'file', content: hello, mtime }]
  },
  'multiple chunk file': {
    candidates: (mtime) => [{ path: 'file', content: hello, mtime }],
    options: { chunker: fixedSize({ chunkSize: 2 }) }
  },
  symlink: {
    candidates: (mtime) => [{ path: 'link', link: 'file', mtime }]
  },
  directory: {
    candidates: (mtime) => [{ path: 'dir', mtime }, { path: 'dir/file', content: hello }]
  },
  'sharded directory': {
    candidates: (mtime) => [{ path: 'dir', mtime }, { path: 'dir/file', content: hello }],
    options: { shardSplitThresholdBytes: 0 }
  }
}

async function importRoot (candidates: ImportCandidate[], options?: ImporterOptions): Promise<string> {
  const root = await last(importer(candidates, new MemoryBlockstore(), options))

  if (root == null) {
    throw new Error('Nothing imported')
  }

  return root.cid.toString()
}

describe('mtime nanosecond fraction', () => {
  for (const [name, { candidates, options }] of Object.entries(inputs)) {
    it(`imports a ${name} with a fraction of 0 as if it had none`, async () => {
      const zero = await importRoot(candidates({ secs: 5n, nsecs: 0 }), options)

      expect(zero).to.equal(await importRoot(candidates({ secs: 5n }), options))
      expect(zero).to.not.equal(await importRoot(candidates({ secs: 5n, nsecs: 1 }), options))
    })
  }

  it('produces the same CIDs as kubo for a fraction of 0', async () => {
    const mtime = { secs: 5n, nsecs: 0 }

    await expect(importRoot([{ content: hello, mtime }], { rawLeaves: false }))
      .to.eventually.equal('bafybeigg63gqspqv5m7cjh3bsqllosmav5nnnw2ej37fla4yr23yaogpc4')
    await expect(importRoot([{ content: new Uint8Array(), mtime }], { rawLeaves: false }))
      .to.eventually.equal('bafybeicoasktjudf5agslng6am3svc4hu7ou7foef3ooct5epaxo32udum')
  })

  it('does not shard a directory whose block fits the threshold without the fraction', async () => {
    const blockstore = new MemoryBlockstore()
    const candidates: ImportCandidate[] = [
      { path: 'dir', mtime: { secs: 5n, nsecs: 0 } },
      { path: 'dir/file', content: hello }
    ]
    const flat = await last(importer(candidates, blockstore, { shardSplitStrategy: 'block-bytes' }))

    if (flat == null) {
      throw new Error('Nothing imported')
    }

    const block = uint8ArrayConcat(await all(blockstore.get(flat.cid)))

    // the exact size of the flat block still fits, one byte less does not
    for (const [shardSplitThresholdBytes, type] of [
      [block.byteLength, 'directory'],
      [block.byteLength - 1, 'hamt-sharded-directory']
    ] as const) {
      const root = await last(importer(candidates, new MemoryBlockstore(), {
        shardSplitStrategy: 'block-bytes',
        shardSplitThresholdBytes
      }))

      expect(root?.unixfs?.type).to.equal(type)
    }
  })

  for (const nsecs of [-1, 1.5, 1_000_000_000]) {
    it(`rejects a fraction of ${nsecs}`, async () => {
      await expect(all(importer([{ content: hello, mtime: { secs: 5n, nsecs } }], new MemoryBlockstore())))
        .to.eventually.be.rejected.with.property('name', 'InvalidUnixFSMessageError')
    })
  }
})
