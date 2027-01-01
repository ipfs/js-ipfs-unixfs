import * as dagPb from '@ipld/dag-pb'
import { expect } from 'aegir/chai'
import { UnixFS } from 'ipfs-unixfs'
import { CID } from 'multiformats/cid'
import { unixFsStream } from '../../../src/walk-path/utils/unixfs-stream.ts'

describe('unixfs-stream', () => {
  const cid = CID.parse('QmWHMpCtdNjemT2F3SjyrmnBXQXwEohaZd4apcbFBhbFRC')
  const node = {
    Data: new UnixFS({ type: 'directory' }).marshal(),
    Links: ['a', 'b', 'c'].map(Name => ({ Name, Hash: cid, Tsize: 1 }))
  }
  const data = { type: 'DIRECTORY' }
  const links = ['a', 'b', 'c'].map(name => ({ type: 'LINK', name, hash: cid }))

  it('should yield the links before the data of a links-first block', () => {
    const block = dagPb.encode(node, { fieldOrder: 'links-first' })

    expect([...unixFsStream(block)]).to.deep.equal([...links, data])
  })

  it('should yield the data before the links of a data-first block', () => {
    const block = dagPb.encode(node, { fieldOrder: 'data-first' })

    expect([...unixFsStream(block)]).to.deep.equal([data, ...links])
  })

  it('should not parse further than the consumer reads', () => {
    const block = dagPb.encode(node, { fieldOrder: 'data-first' })
    // cut the last link short so that parsing it throws
    const stream = unixFsStream(block.subarray(0, block.byteLength - 10))

    expect(stream.next().value).to.deep.equal(data)
    expect(stream.next().value).to.deep.equal(links[0])
    expect(stream.next().value).to.deep.equal(links[1])
    expect(() => stream.next()).to.throw()
  })
})
