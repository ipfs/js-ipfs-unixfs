import { CID } from 'multiformats/cid'

/**
 * Returns `obj` as an instance of this copy's `CID` class, or `undefined` if it
 * is not a CID.
 *
 * `CID.asCID` converts CIDs from other compatible copies of multiformats, but
 * it also accepts any object whose `'/'` and `bytes` fields are equal (e.g. two
 * equal strings), so a converted CID is only returned if its bytes decode
 */
export function toCID (obj?: any): CID | undefined {
  if (obj == null) {
    return undefined
  }

  const cid = CID.asCID(obj)

  if (cid == null || cid === obj) {
    return cid ?? undefined
  }

  try {
    return CID.decode(cid.bytes)
  } catch {
    return undefined
  }
}

export function isCID (obj?: any): obj is CID {
  return toCID(obj) != null
}
