import { expect } from 'aegir/chai'
import { CID } from 'multiformats/cid'
import { isValidLink } from '../../../src/walk-path/utils/unixfs-stream.ts'
import { foreignCID } from '../../helpers/foreign-cid.ts'

describe('unixfs-stream', () => {
  const cid = CID.parse('QmWHMpCtdNjemT2F3SjyrmnBXQXwEohaZd4apcbFBhbFRC')

  describe('isValidLink', () => {
    it('should accept a link with a CID', () => {
      expect(isValidLink({ type: 'LINK', name: 'file.txt', hash: cid })).to.be.true()
    })

    it('should accept a link with a CID from another copy of multiformats', () => {
      expect(isValidLink({ type: 'LINK', name: 'file.txt', hash: foreignCID(cid) })).to.be.true()
    })

    it('should reject a link with a non-CID hash or missing name', () => {
      expect(isValidLink({ type: 'LINK', name: 'file.txt', hash: { '/': 'x', bytes: 'x' } })).to.be.false()
      expect(isValidLink({ type: 'LINK', hash: cid })).to.be.false()
    })
  })
})
