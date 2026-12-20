import { expect } from 'aegir/chai'
import { MemoryBlockstore } from 'blockstore-core'
import { importer } from 'ipfs-unixfs-importer'
import last from 'it-last'
import toBuffer from 'it-to-buffer'
import { fromString as uint8ArrayFromString } from 'uint8arrays/from-string'
import { exporter } from '../src/index.ts'
import type { Mtime } from 'ipfs-unixfs'
import type { ImporterOptions } from 'ipfs-unixfs-importer'

interface Metadata {
  mode?: number
  mtime?: Mtime
}

const contents: Record<string, Uint8Array> = {
  empty: new Uint8Array(0),
  hello: uint8ArrayFromString('hello')
}

const metadata: Record<string, Metadata> = {
  'no metadata': {},
  mode: { mode: 0o600 },
  mtime: { mtime: { secs: 5n } },
  'mode and mtime': { mode: 0o600, mtime: { secs: 5n, nsecs: 7 } }
}

const importerOptions: Record<string, ImporterOptions> = {
  'rawLeaves: true': { rawLeaves: true },
  'rawLeaves: false': { rawLeaves: false },
  "rawLeaves: false, leafType: 'raw'": { rawLeaves: false, leafType: 'raw' },
  "profile: 'unixfs-v0-2015'": { profile: 'unixfs-v0-2015' }
}

describe('exporter single chunk file with metadata', () => {
  for (const [optionsName, options] of Object.entries(importerOptions)) {
    describe(optionsName, () => {
      for (const [contentName, content] of Object.entries(contents)) {
        for (const [metaName, meta] of Object.entries(metadata)) {
          it(`exports the ${contentName} file with ${metaName}`, async () => {
            const blockstore = new MemoryBlockstore()
            const root = await last(importer([{
              path: 'dir/file',
              content,
              ...meta
            }], blockstore, options))

            if (root == null) {
              throw new Error('Nothing imported')
            }

            const entry = await exporter(`${root.cid}/file`, blockstore)

            // a raw leaf without metadata stays a raw block
            if (entry.type !== 'file' && entry.type !== 'raw') {
              throw new Error(`Expected a file or raw block, got ${entry.type}`)
            }

            expect(await toBuffer(entry.content())).to.equalBytes(content)
            expect(entry.size).to.equal(BigInt(content.byteLength))

            if (meta.mode == null && meta.mtime == null) {
              return
            }

            if (entry.type !== 'file') {
              throw new Error(`Expected a file, got ${entry.type}`)
            }

            expect(entry.unixfs.type).to.equal('file')

            if (meta.mode != null) {
              expect(entry.unixfs.mode).to.equal(meta.mode)
            }

            if (meta.mtime != null) {
              expect(entry.unixfs.mtime?.secs).to.equal(meta.mtime.secs)
              expect(entry.unixfs.mtime?.nsecs).to.equal(meta.mtime.nsecs)
            }
          })
        }
      }
    })
  }
})
