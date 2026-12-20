import { expect } from 'aegir/chai'
import { UnixFS } from '../src/index.ts'
import * as Pb from '../src/unixfs.ts'

describe('unixfs mtime and field round trips', () => {
  it('strips a zero nanosecond fraction when encoding', () => {
    // spec: an encoder "MUST allow fractional 0 as input, while ... it is
    // stripped from the final structure"
    const bytes = new UnixFS({ type: 'file', mtime: { secs: 5n, nsecs: 0 } }).marshal()
    expect(Pb.UnixFS.decode(bytes).mtime?.fractionalNanoseconds).to.equal(undefined)
    expect(UnixFS.unmarshal(bytes).mtime).to.deep.equal({ secs: 5n, nsecs: undefined })
  })

  it('encodes and decodes a nanosecond fraction at the bounds', () => {
    for (const nsecs of [1, 999_999_999]) {
      const bytes = new UnixFS({ type: 'file', mtime: { secs: 5n, nsecs } }).marshal()
      expect(Pb.UnixFS.decode(bytes).mtime?.fractionalNanoseconds).to.equal(nsecs)
      expect(UnixFS.unmarshal(bytes).mtime).to.deep.equal({ secs: 5n, nsecs })
    }
  })

  it('refuses to encode a nanosecond fraction out of range or not an integer', () => {
    for (const nsecs of [1_000_000_000, -1, 1.5, NaN]) {
      expect(() => new UnixFS({ type: 'file', mtime: { secs: 5n, nsecs } }).marshal(), String(nsecs))
        .to.throw().with.property('name', 'InvalidUnixFSMessageError')
    }
  })

  it('refuses to encode an mtime without seconds', () => {
    // @ts-expect-error secs is required
    const node = new UnixFS({ type: 'file', mtime: { nsecs: 5 } })
    expect(() => node.marshal()).to.throw().with.property('name', 'InvalidUnixFSMessageError')
  })

  it('reads a zero fraction, as older versions wrote, as no fraction', () => {
    const bytes = Pb.UnixFS.encode({ type: Pb.UnixFS.Type.FILE, blockSizes: [], mtime: { seconds: 5n, fractionalNanoseconds: 0 } })
    const node = UnixFS.unmarshal(bytes)
    expect(node.mtime).to.deep.equal({ secs: 5n, nsecs: undefined })

    // re-encoding strips the zero fraction, so the bytes change
    expect(Pb.UnixFS.decode(node.marshal()).mtime).to.deep.equal({ seconds: 5n })
  })

  // spec: a fraction outside [1, 999999999] is not valid, and Seconds MUST be
  // present; boxo reads such an mtime as unspecified rather than abort
  it('reads an mtime with a fraction out of range as unspecified, as boxo does', () => {
    const bytes = Pb.UnixFS.encode({ type: Pb.UnixFS.Type.FILE, blockSizes: [], mtime: { seconds: 5n, fractionalNanoseconds: 1_000_000_000 } })
    expect(UnixFS.unmarshal(bytes).mtime).to.equal(undefined)
  })

  it('reads an mtime without seconds as unspecified, as boxo does', () => {
    for (const fractionalNanoseconds of [5, 0, undefined]) {
      const bytes = Pb.UnixFS.encode({ type: Pb.UnixFS.Type.FILE, blockSizes: [], mtime: { fractionalNanoseconds } })
      expect(UnixFS.unmarshal(bytes).mtime, String(fractionalNanoseconds)).to.equal(undefined)
    }
  })

  it('keeps an explicit default mode through a round trip', () => {
    const file = Pb.UnixFS.encode({ type: Pb.UnixFS.Type.FILE, blockSizes: [], fileSize: 0n, mode: 0o644 })
    expect(UnixFS.unmarshal(file).marshal()).to.deep.equal(file)

    const dir = Pb.UnixFS.encode({ type: Pb.UnixFS.Type.DIRECTORY, blockSizes: [], mode: 0o755 })
    expect(UnixFS.unmarshal(dir).marshal()).to.deep.equal(dir)

    const shard = Pb.UnixFS.encode({ type: Pb.UnixFS.Type.HAMT_SHARD, blockSizes: [], hashType: 0x22n, fanOut: 256n, data: Uint8Array.from([1]), mode: 0o755 })
    expect(UnixFS.unmarshal(shard).marshal()).to.deep.equal(shard)
  })

  it('does not add a mode that was not on the wire', () => {
    const file = Pb.UnixFS.encode({ type: Pb.UnixFS.Type.FILE, blockSizes: [], fileSize: 0n })
    expect(Pb.UnixFS.decode(UnixFS.unmarshal(file).marshal()).mode).to.equal(undefined)
  })

  it('leaves a default mode off the wire once the caller sets the mode', () => {
    const file = Pb.UnixFS.encode({ type: Pb.UnixFS.Type.FILE, blockSizes: [], fileSize: 0n, mode: 0o600 })

    for (const mode of [0o644, undefined]) {
      const node = UnixFS.unmarshal(file)
      node.mode = mode
      expect(Pb.UnixFS.decode(node.marshal()).mode, String(mode)).to.equal(undefined)
    }

    const node = UnixFS.unmarshal(file)
    node.mode = 0o700
    expect(Pb.UnixFS.decode(node.marshal()).mode).to.equal(0o700)
  })
})
