/**
 * importDirectory returns a single result, which has to be the root of the
 * imported tree, with every directory in the path written and linked from it.
 */

import * as dagPb from '@ipld/dag-pb'
import { expect } from 'aegir/chai'
import { MemoryBlockstore } from 'blockstore-core'
import all from 'it-all'
import { concat as uint8ArrayConcat } from 'uint8arrays/concat'
import { importDirectory } from '../src/index.ts'

// the CID of a directory with no contents or metadata
const EMPTY_DIR_CID = 'bafybeiczsscdsbs7ffqz55asqdf3smv6klcw3gofszvwlyarci47bgf354'

describe('importDirectory', () => {
  const roots = [
    { path: 'a', wrapWithDirectory: false, root: 'a', cid: EMPTY_DIR_CID },
    { path: 'a', wrapWithDirectory: true, root: '', cid: 'bafybeieqspyngorj3svynrt24tevcnkn26vw4igselyvzp4siaigum7k7q' },
    { path: 'a/b', wrapWithDirectory: false, root: 'a', cid: 'bafybeibw34nbqggktwmjnvltp7cprn4w72unmmfiaaqmgdeccgdezhozim' },
    { path: 'a/b', wrapWithDirectory: true, root: '', cid: 'bafybeicourxysmtbe5hacxqico4d5hyvh7gqkrwlmqa4ew7zufn3pj3juu' },
    { path: 'a/b/c', wrapWithDirectory: false, root: 'a', cid: 'bafybeia7sgwof4y6sbaqcqvhfsysegwigqtksbm6irbzgnw4luff5htlxa' },
    { path: 'a/b/c', wrapWithDirectory: true, root: '', cid: 'bafybeicfmvqfnjavclsjitms3fxxrhwgl6rnfddkv4awdfl356lq5xddl4' }
  ]

  for (const { path, wrapWithDirectory, root, cid } of roots) {
    it(`returns the root of the tree for ${path} ${wrapWithDirectory ? 'with' : 'without'} a wrapping directory`, async () => {
      const blockstore = new MemoryBlockstore()
      const result = await importDirectory({ path }, blockstore, { wrapWithDirectory })

      expect(result.path).to.equal(root)
      expect(result.cid.toString()).to.equal(cid)

      // every directory in the path was written, down to the empty one
      const names = wrapWithDirectory ? path.split('/') : path.split('/').slice(1)
      let current = result.cid

      for (const name of names) {
        const node = dagPb.decode(uint8ArrayConcat(await all(blockstore.get(current))))

        expect(node.Links.map(link => link.Name)).to.deep.equal([name])
        current = node.Links[0].Hash
      }

      expect(current.toString()).to.equal(EMPTY_DIR_CID)
      expect(await blockstore.has(current)).to.be.true()
    })
  }
})
