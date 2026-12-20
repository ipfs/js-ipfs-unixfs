/**
 * A file that fits in a single chunk is reduced to its only leaf. When the
 * file has a mode or mtime the leaf has to become a UnixFS `file` node that
 * carries the metadata alongside the file's bytes.
 *
 * Expected CIDs are from kubo 0.40.1:
 *
 * ```console
 * $ ipfs add --only-hash --cid-version=<0|1> --raw-leaves=false \
 *     [--mode=0600] [--mtime=5 [--mtime-nsecs=7]] <file>
 * ```
 */

import * as dagPb from '@ipld/dag-pb'
import { expect } from 'aegir/chai'
import { MemoryBlockstore } from 'blockstore-core'
import { UnixFS } from 'ipfs-unixfs'
import all from 'it-all'
import last from 'it-last'
import { CID } from 'multiformats/cid'
import * as raw from 'multiformats/codecs/raw'
import { sha256 } from 'multiformats/hashes/sha2'
import { concat as uint8ArrayConcat } from 'uint8arrays/concat'
import { fromString as uint8ArrayFromString } from 'uint8arrays/from-string'
import { fixedSize } from '../src/chunker/index.ts'
import { importer } from '../src/index.ts'
import type { BufferImporter, ImporterOptions, ImportResult } from '../src/index.ts'
import type { Mtime } from 'ipfs-unixfs'

interface Metadata {
  mode?: number
  mtime?: Mtime
}

const contents: Record<string, Uint8Array> = {
  empty: new Uint8Array(0),
  hello: uint8ArrayFromString('hello')
}

const metadata: Record<string, Metadata> = {
  mode: { mode: 0o600 },
  mtime: { mtime: { secs: 5n } },
  'mode and mtime': { mode: 0o600, mtime: { secs: 5n } },
  'mtime with nsecs': { mtime: { secs: 5n, nsecs: 7 } }
}

// kubo CIDs by content, then metadata, then CID version
const kuboCids: Record<string, Record<string, { v0: string, v1: string }>> = {
  hello: {
    mode: {
      v0: 'QmY4RtjMMYm44QZizCn1wJr2oySXJJdmsoZfQGJQH8WyfV',
      v1: 'bafybeieqnukziloejtlhqs2opdsktqqxu5u2bg67l36o7p3yh2ssdmpt2a'
    },
    mtime: {
      v0: 'QmbjKhtAYfLCJKZUd5efG3zrmBSRi8EBCLAdUnWEBoZ8dL',
      v1: 'bafybeigg63gqspqv5m7cjh3bsqllosmav5nnnw2ej37fla4yr23yaogpc4'
    },
    'mode and mtime': {
      v0: 'QmSdB3T3ySUcuR19EsqosHZuzDpJzA7LaHX7mrz4nV7hE2',
      v1: 'bafybeib7vjll6mvq2piloqew3suwahbsosedtmkem33egieptk6cxplcum'
    },
    'mtime with nsecs': {
      v0: 'QmRGqqNGEp7WWESL2UbEbDikope7hSmUcgg4ndJRx5y2hd',
      v1: 'bafybeibltfirxtcj6l6zmb7pcwasyrxpd4caijfhxkeaq5i4jqpcw5y3ha'
    }
  },
  empty: {
    mode: {
      v0: 'QmStXxkUej4evQ4RoH53Qa13Ak2Yev6VU41jdbNfPvForx',
      v1: 'bafybeicdtg2egiote6qopcc6rraaqguy4poepojwbshixncjc44nz2jsbe'
    },
    mtime: {
      v0: 'QmTbCZcLzNE4QiXsBs3AkLeWYU2hS6VRyuMa8po8S3qK5t',
      v1: 'bafybeicoasktjudf5agslng6am3svc4hu7ou7foef3ooct5epaxo32udum'
    },
    'mode and mtime': {
      v0: 'Qmaj2XXwUyq87jVBhbAGyK49i91JrVYJgBwZ528whQDtwh',
      v1: 'bafybeifya6ylnmksjryfrurq6bvjumsu2daqtmvvq5xrihmrascom5sf4a'
    },
    'mtime with nsecs': {
      v0: 'QmUCLSPSBWfe6aF9EHA67o5xvJDVKABPGvhXuP8xBNTiRn',
      v1: 'bafybeicxatioidztb5uwpzstqyjolkcyc5uqh5c5grwczuzkiuwivph2ie'
    }
  }
}

// importer options that wrap leaves in dag-pb, and the kubo CID version they
// line up with
const dagPbLeafOptions: Record<string, { options: ImporterOptions, kubo: 'v0' | 'v1' }> = {
  'rawLeaves: false': {
    options: { rawLeaves: false },
    kubo: 'v1'
  },
  'rawLeaves: false, cidVersion: 0': {
    options: { rawLeaves: false, cidVersion: 0 },
    kubo: 'v0'
  },
  "rawLeaves: false, leafType: 'raw'": {
    options: { rawLeaves: false, leafType: 'raw' },
    kubo: 'v1'
  },
  "rawLeaves: false, leafType: 'raw', cidVersion: 0": {
    options: { rawLeaves: false, leafType: 'raw', cidVersion: 0 },
    kubo: 'v0'
  },
  "profile: 'unixfs-v0-2015'": {
    options: { profile: 'unixfs-v0-2015' },
    kubo: 'v0'
  }
}

async function importSingle (content: Uint8Array, meta: Metadata, options: ImporterOptions): Promise<{ blockstore: MemoryBlockstore, result: ImportResult }> {
  const blockstore = new MemoryBlockstore()
  const result = await last(importer([{
    path: 'file',
    content,
    ...meta
  }], blockstore, options))

  if (result == null) {
    throw new Error('Nothing imported')
  }

  return { blockstore, result }
}

async function getNode (blockstore: MemoryBlockstore, cid: CID): Promise<{ node: dagPb.PBNode, unixfs: UnixFS }> {
  const node = dagPb.decode(uint8ArrayConcat(await all(blockstore.get(cid))))

  if (node.Data == null) {
    throw new Error('Node has no Data')
  }

  return { node, unixfs: UnixFS.unmarshal(node.Data) }
}

function expectMetadata (unixfs: UnixFS, meta: Metadata): void {
  if (meta.mode != null) {
    expect(unixfs.mode).to.equal(meta.mode)
  }

  if (meta.mtime != null) {
    expect(unixfs.mtime?.secs).to.equal(meta.mtime.secs)
    expect(unixfs.mtime?.nsecs).to.equal(meta.mtime.nsecs)
  }
}

/**
 * Expect the result to be a single UnixFS file node, with no links, that holds
 * the file's bytes and its metadata
 */
async function expectFileNode (blockstore: MemoryBlockstore, result: ImportResult, content: Uint8Array, meta: Metadata): Promise<void> {
  expect(result.cid.code).to.equal(dagPb.code)

  const { node, unixfs } = await getNode(blockstore, result.cid)
  expect(node.Links).to.be.empty()
  expect(unixfs.type).to.equal('file')
  expect(unixfs.data ?? new Uint8Array(0)).to.equalBytes(content)
  expect(unixfs.fileSize()).to.equal(BigInt(content.byteLength))
  expect(unixfs.blockSizes).to.be.empty()
  expectMetadata(unixfs, meta)

  expect(result.unixfs?.type).to.equal('file')
  expectMetadata(result.unixfs ?? new UnixFS(), meta)
  expect(result.size).to.equal(BigInt(dagPb.encode(node).byteLength))
}

describe('single chunk file with metadata', () => {
  for (const [optionsName, { options, kubo }] of Object.entries(dagPbLeafOptions)) {
    describe(optionsName, () => {
      for (const [contentName, content] of Object.entries(contents)) {
        for (const [metaName, meta] of Object.entries(metadata)) {
          it(`stores the ${contentName} file's bytes and its ${metaName}`, async () => {
            const { blockstore, result } = await importSingle(content, meta, options)

            await expectFileNode(blockstore, result, content, meta)
          })

          it(`produces the same CID as kubo for the ${contentName} file with its ${metaName}`, async () => {
            const { result } = await importSingle(content, meta, options)

            expect(result.cid.toString()).to.equal(kuboCids[contentName][metaName][kubo])
          })
        }
      }
    })
  }

  describe('rawLeaves: true', () => {
    for (const [contentName, content] of Object.entries(contents)) {
      for (const [metaName, meta] of Object.entries(metadata)) {
        it(`stores the ${contentName} file's bytes and its ${metaName}`, async () => {
          const { blockstore, result } = await importSingle(content, meta, { rawLeaves: true })

          await expectFileNode(blockstore, result, content, meta)
        })
      }

      it(`keeps the ${contentName} file as a raw block without metadata`, async () => {
        const { blockstore, result } = await importSingle(content, {}, { rawLeaves: true })

        expect(result.cid.code).to.equal(raw.code)
        expect(uint8ArrayConcat(await all(blockstore.get(result.cid)))).to.equalBytes(content)
      })
    }
  })

  describe("rawLeaves: false, leafType: 'raw'", () => {
    for (const [contentName, content] of Object.entries(contents)) {
      it(`keeps the ${contentName} file as a UnixFS raw node without metadata`, async () => {
        const { blockstore, result } = await importSingle(content, {}, { rawLeaves: false, leafType: 'raw' })

        const { unixfs } = await getNode(blockstore, result.cid)
        expect(unixfs.type).to.equal('raw')
        expect(unixfs.data ?? new Uint8Array(0)).to.equalBytes(content)
      })
    }
  })

  it('rejects a dag-pb leaf without a UnixFS node when there is metadata', async () => {
    const bufferImporter: BufferImporter = async function * (file, blockstore) {
      for await (const chunk of file.content) {
        yield async () => {
          const block = dagPb.encode({
            Data: new UnixFS({ type: 'file', data: chunk }).marshal(),
            Links: []
          })
          const cid = CID.createV1(dagPb.code, await sha256.digest(block))
          await blockstore.put(cid, block)

          return { cid, size: BigInt(block.byteLength), block }
        }
      }
    }

    await expect(importSingle(contents.hello, metadata.mode, { bufferImporter }))
      .to.eventually.be.rejected.with.property('code', 'ERR_INVALID_PARAMS')
  })

  // the single leaf path must not be taken in these cases
  for (const [optionsName, { options }] of Object.entries(dagPbLeafOptions)) {
    it(`keeps a multiple chunk file's leaves with ${optionsName} and metadata`, async () => {
      const { blockstore, result } = await importSingle(contents.hello, metadata['mode and mtime'], {
        ...options,
        chunker: fixedSize({ chunkSize: 2 })
      })

      const { node, unixfs } = await getNode(blockstore, result.cid)
      expect(unixfs.type).to.equal('file')
      expect(unixfs.data).to.be.undefined()
      expect(unixfs.fileSize()).to.equal(5n)
      expectMetadata(unixfs, metadata['mode and mtime'])
      expect(node.Links).to.have.lengthOf(3)

      const leaves = await Promise.all(node.Links.map(async link => getNode(blockstore, link.Hash)))
      expect(uint8ArrayConcat(leaves.map(leaf => leaf.unixfs.data ?? new Uint8Array(0)))).to.equalBytes(contents.hello)
    })

    it(`links the single leaf with ${optionsName}, reduceSingleLeafToSelf: false and metadata`, async () => {
      const { blockstore, result } = await importSingle(contents.hello, metadata['mode and mtime'], {
        ...options,
        reduceSingleLeafToSelf: false
      })

      const { node, unixfs } = await getNode(blockstore, result.cid)
      expect(unixfs.type).to.equal('file')
      expect(unixfs.data).to.be.undefined()
      expect(unixfs.fileSize()).to.equal(5n)
      expectMetadata(unixfs, metadata['mode and mtime'])
      expect(node.Links).to.have.lengthOf(1)

      const leaf = await getNode(blockstore, node.Links[0].Hash)
      expect(leaf.unixfs.type).to.equal(options.leafType ?? 'file')
      expect(leaf.unixfs.data).to.equalBytes(contents.hello)
    })
  }
})
