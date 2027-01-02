import * as dagPb from '@ipld/dag-pb'
import { expect } from 'aegir/chai'
import { MemoryBlockstore } from 'blockstore-core'
import { UnixFS } from 'ipfs-unixfs'
import { importer } from 'ipfs-unixfs-importer'
import { fixedSize } from 'ipfs-unixfs-importer/chunker'
import all from 'it-all'
import drain from 'it-drain'
import last from 'it-last'
import toBuffer from 'it-to-buffer'
import { CID } from 'multiformats/cid'
import { sha256 } from 'multiformats/hashes/sha2'
import { exporter, recursive, walkPath } from '../src/index.ts'
import { HAMT_FILE_CID, HAMT_INTERMEDIATE_BLOCK, HAMT_INTERMEDIATE_CID, HAMT_ROOT_BLOCK } from './fixtures/hamt.ts'
import type { Blockstore } from 'interface-blockstore'
import type { ImporterOptions } from 'ipfs-unixfs-importer'

// the first byte of a dag-pb block is the tag of the field that was written first
const FIRST_BYTE = {
  'data-first': 0x0a,
  'links-first': 0x12
}

const DIRECTORIES: Record<string, { type: string, options: ImporterOptions }> = {
  flat: {
    type: 'directory',
    options: {}
  },
  sharded: {
    type: 'hamt-sharded-directory',
    options: {
      shardSplitThresholdBytes: 0,
      // a small fanout puts some of the entries in sub-shards
      shardFanoutBits: 4
    }
  }
}

const FILES: Record<string, Uint8Array> = {}

for (let i = 0; i < 30; i++) {
  // each file has several chunks so its root block has links
  FILES[`file-${i}`] = Uint8Array.from([0, 1, 2, 3, 4, 5, 6, 7, 8, i])
  FILES[`foo/bar/file-${i}`] = Uint8Array.from([9, 8, 7, 6, 5, 4, 3, 2, 1, i])
}

for (const fieldOrder of ['links-first', 'data-first'] as const) {
  for (const [name, { type, options }] of Object.entries(DIRECTORIES)) {
    describe(`exporter ${fieldOrder} ${name} directory`, () => {
      let blockstore: Blockstore
      let root: CID
      let cids: Record<string, CID>

      before(async () => {
        blockstore = new MemoryBlockstore()
        cids = {}

        for await (const entry of importer(Object.entries(FILES).map(([path, content]) => ({ path, content })), blockstore, {
          wrapWithDirectory: true,
          chunker: fixedSize({ chunkSize: 4 }),
          fieldOrder,
          ...options
        })) {
          root = entry.cid

          if (entry.path != null) {
            cids[entry.path] = entry.cid
          }
        }
      })

      it('has blocks of the expected type and field order', async () => {
        for (const path of ['', '/foo', '/foo/bar', '/file-0', '/foo/bar/file-0']) {
          const cid = path === '' ? root : cids[path.substring(1)]
          const block = await toBuffer(blockstore.get(cid))

          expect(block[0]).to.equal(FIRST_BYTE[fieldOrder], `"${path}" had the wrong field order`)
        }

        for (const cid of [root, cids.foo, cids['foo/bar']]) {
          expect(await exporter(cid, blockstore)).to.have.nested.property('unixfs.type', type)
        }
      })

      it('resolves the path of every file', async () => {
        for (const [path, content] of Object.entries(FILES)) {
          const entry = await exporter(`/ipfs/${root}/${path}`, blockstore)

          if (entry.type !== 'file') {
            throw new Error(`Unexpected type '${entry.type}'`)
          }

          expect(entry.cid).to.deep.equal(cids[path])
          expect(entry.path).to.equal(`${root}/${path}`)
          expect(await toBuffer(entry.content())).to.equalBytes(content)
          expect(await toBuffer(entry.content({ offset: 3, length: 4 }))).to.equalBytes(content.subarray(3, 7))
        }
      })

      it('yields every segment of a nested path', async () => {
        const entries = await all(walkPath(`/ipfs/${root}/foo/bar/file-7`, blockstore))

        expect(entries.map(({ path, cid }) => ({ path, cid }))).to.deep.equal([
          { path: `${root}`, cid: root },
          { path: `${root}/foo`, cid: cids.foo },
          { path: `${root}/foo/bar`, cid: cids['foo/bar'] },
          { path: `${root}/foo/bar/file-7`, cid: cids['foo/bar/file-7'] }
        ])
      })

      it('lists the entries of a nested directory', async () => {
        const dir = await exporter(`/ipfs/${root}/foo/bar`, blockstore)

        if (dir.type !== 'directory') {
          throw new Error(`Unexpected type '${dir.type}'`)
        }

        const entries = await all(dir.entries())
        const names = new Array(30).fill(0).map((_, index) => `file-${index}`)

        expect(entries.map(entry => entry.name)).to.have.members(names)
      })

      it('exports recursively', async () => {
        const entries = await all(recursive(root, blockstore))
        const paths = ['', '/foo', '/foo/bar', ...Object.keys(FILES).map(path => `/${path}`)]

        expect(entries.map(entry => entry.path)).to.have.members(paths.map(path => `${root}${path}`))
      })

      it('fails to resolve paths that do not exist', async () => {
        for (const path of ['nope', 'foo/nope', 'foo/bar/nope']) {
          await expect(drain(walkPath(`/ipfs/${root}/${path}`, blockstore))).to.eventually.be.rejected
            .with.property('name', 'NotFoundError')
        }
      })
    })
  }

  const put = async (node: dagPb.PBNode, blockstore: Blockstore): Promise<CID> => {
    const block = dagPb.encode(node, { fieldOrder })
    const cid = CID.createV1(dagPb.code, await sha256.digest(block))
    await blockstore.put(cid, block)

    return cid
  }

  it(`walks through the sub-shards of a ${fieldOrder} sharded directory`, async () => {
    const blockstore = new MemoryBlockstore()
    const subShard = await put(dagPb.decode(HAMT_INTERMEDIATE_BLOCK), blockstore)
    const { Data, Links } = dagPb.decode(HAMT_ROOT_BLOCK)
    const root = await put({
      Data,
      Links: Links.map(link => link.Hash.equals(HAMT_INTERMEDIATE_CID) ? { ...link, Hash: subShard } : link)
    }, blockstore)

    const walked = await all(walkPath(`/ipfs/${root}/685.txt`, blockstore, {
      yieldSubShards: true
    }))
    expect(walked.map(entry => entry.cid)).to.deep.equal([root, subShard, HAMT_FILE_CID])

    const untranslated = await all(walkPath(`/ipfs/${root}/FD/E3685.txt`, blockstore, {
      translateHAMTPath: false
    }))
    expect(untranslated.map(entry => entry.cid)).to.deep.equal([root, subShard, HAMT_FILE_CID])
  })

  it(`resolves the path of a symlink in a ${fieldOrder} directory`, async () => {
    const blockstore = new MemoryBlockstore()
    const target = new TextEncoder().encode('../target.txt')
    const link = await put({
      Data: new UnixFS({ type: 'symlink', data: target }).marshal(),
      Links: []
    }, blockstore)
    const dir = await put({
      Data: new UnixFS({ type: 'directory' }).marshal(),
      Links: [{ Name: 'link', Hash: link, Tsize: 1 }]
    }, blockstore)

    const walked = await last(walkPath(`/ipfs/${dir}/link`, blockstore))
    expect(walked?.cid).to.deep.equal(link)

    const entry = await exporter(`/ipfs/${dir}/link`, blockstore)
    expect(entry).to.have.nested.property('unixfs.type', 'symlink')
    expect(entry).to.have.nested.property('unixfs.data').that.equalBytes(target)
  })
}
