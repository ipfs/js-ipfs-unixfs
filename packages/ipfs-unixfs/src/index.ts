/**
 * @packageDocumentation
 *
 * This module contains the protobuf definition of the UnixFS data structure found at the root of all UnixFS DAGs.
 *
 * The UnixFS spec can be found in the [ipfs/specs repository](http://github.com/ipfs/specs)
 *
 * @example Create a file composed of several blocks
 *
 * ```TypeScript
 * import { UnixFS } from 'ipfs-unixfs'
 *
 * const data = new UnixFS({ type: 'file' })
 * data.addBlockSize(256n) // add the size of each block
 * data.addBlockSize(256n)
 * // ...
 * ```
 *
 * @example Create a directory that contains several files
 *
 * Creating a directory that contains several files is achieve by creating a unixfs element that identifies a MerkleDAG node as a directory. The links of that MerkleDAG node are the files that are contained in this directory.
 *
 * ```TypeScript
 * import { UnixFS } from 'ipfs-unixfs'
 *
 * const data = new UnixFS({ type: 'directory' })
 * ```
 *
 * @example Create an unixfs Data element
 *
 * ```TypeScript
 * import { UnixFS } from 'ipfs-unixfs'
 *
 * const data = new UnixFS({
 *   // ...options
 * })
 * ```
 *
 * `options` is an optional object argument that might include the following keys:
 *
 * - type (string, default `file`): The type of UnixFS entry.  Can be:
 *   - `raw`
 *   - `directory`
 *   - `file`
 *   - `metadata`
 *   - `symlink`
 *   - `hamt-sharded-directory`
 * - data (Uint8Array): The optional data field for this node
 * - blockSizes (Array, default: `[]`): If this is a `file` node that is made up of multiple blocks, `blockSizes` is a list numbers that represent the size of the file chunks stored in each child node. It is used to calculate the total file size.
 * - mode (Number, default `0644` for files, `0755` for directories/hamt-sharded-directories) file mode
 * - mtime (`Date`, `{ secs, nsecs }`, `{ Seconds, FractionalNanoseconds }`, `[ secs, nsecs ]`): The modification time of this node
 *
 * @example Add and remove a block size to the block size list
 *
 * ```TypeScript
 * import { UnixFS } from 'ipfs-unixfs'
 *
 * const data = new UnixFS({ type: 'file' })
 * const sizeInBytes = 100n
 * data.addBlockSize(sizeInBytes)
 * ```
 *
 * ```TypeScript
 * import { UnixFS } from 'ipfs-unixfs'
 *
 * const data = new UnixFS({ type: 'file' })
 *
 * const index = 0
 * data.removeBlockSize(index)
 * ```
 *
 * @example Get total fileSize
 *
 * ```TypeScript
 * import { UnixFS } from 'ipfs-unixfs'
 *
 * const data = new UnixFS({ type: 'file' })
 * data.fileSize() // => size in bytes
 * ```
 *
 * @example Marshal and unmarshal
 *
 * ```TypeScript
 * import { UnixFS } from 'ipfs-unixfs'
 *
 * const data = new UnixFS({ type: 'file' })
 * const marshaled = data.marshal()
 * const unmarshaled = UnixFS.unmarshal(marshaled)
 * unmarshaled.wireFileSize // => 0n, the size declared in the original message
 * ```
 *
 * @example Is this UnixFS entry a directory?
 *
 * ```TypeScript
 * import { UnixFS } from 'ipfs-unixfs'
 *
 * const dir = new UnixFS({ type: 'directory' })
 * dir.isDirectory() // true
 *
 * const file = new UnixFS({ type: 'file' })
 * file.isDirectory() // false
 * ```
 *
 * @example Has an mtime been set?
 *
 * If no modification time has been set, no `mtime` property will be present on the `Data` instance:
 *
 * ```TypeScript
 * import { UnixFS } from 'ipfs-unixfs'
 *
 * const file = new UnixFS({ type: 'file' })
 * file.mtime // undefined
 *
 * Object.prototype.hasOwnProperty.call(file, 'mtime') // false
 *
 * const dir = new UnixFS({ type: 'directory', mtime: { secs: 5n } })
 * dir.mtime // { secs: Number, nsecs: Number }
 * ```
 */

import { withArrayBuffer } from 'uint8arrays/with-array-buffer'
import { InvalidTypeError, InvalidUnixFSMessageError } from './errors.ts'
import { UnixFS as PBData } from './unixfs.ts'

export interface Mtime {
  secs: bigint
  nsecs?: number
}

export type MtimeLike = Mtime | { Seconds: number, FractionalNanoseconds?: number } | [number, number] | Date

export type UnixFSType = 'raw' | 'directory' | 'file' | 'metadata' | 'symlink' | 'hamt-sharded-directory'

const types: Record<string, UnixFSType> = {
  RAW: 'raw',
  DIRECTORY: 'directory',
  FILE: 'file',
  METADATA: 'metadata',
  SYMLINK: 'symlink',
  HAMT_SHARD: 'hamt-sharded-directory'
}

const dirTypes = [
  'directory',
  'hamt-sharded-directory'
]

const DEFAULT_FILE_MODE = parseInt('0644', 8)
const DEFAULT_DIRECTORY_MODE = parseInt('0755', 8)

export interface UnixFSOptions {
  type?: UnixFSType
  data?: Uint8Array
  blockSizes?: bigint[]
  hashType?: bigint
  fanout?: bigint
  mtime?: Mtime
  mode?: number
}

class UnixFS {
  /**
   * Decode from protobuf https://github.com/ipfs/specs/blob/master/UNIXFS.md
   */
  static unmarshal (marshaled: Uint8Array): UnixFS {
    const message = PBData.decode(marshaled)

    // spec: Type "MUST be present"
    if (message.type == null) {
      throw new InvalidTypeError('UnixFS message has no Type')
    }

    // spec: Seconds "MUST be present when UnixTime is used", and a fraction
    // outside [1, 999999999] is not valid. Read such an mtime as unspecified,
    // as boxo does, rather than fail on the whole node; a fraction of 0 (which
    // older versions of this library wrote) is read as no fraction
    let mtime: Mtime | undefined

    if (message.mtime?.seconds != null) {
      const nsecs = message.mtime.fractionalNanoseconds

      if (nsecs == null || nsecs === 0) {
        mtime = { secs: message.mtime.seconds, nsecs: undefined }
      } else if (nsecs <= 999_999_999) {
        mtime = { secs: message.mtime.seconds, nsecs }
      }
    }

    const data = new UnixFS({
      type: types[message.type.toString()],
      data: message.data,
      blockSizes: message.blockSizes,
      hashType: message.hashType,
      mode: message.mode,
      mtime,
      fanout: message.fanOut
    })

    data.#wireFileSize = message.fileSize

    // make sure we honour the original mode, and keep it on the wire if it
    // was there even when it is the default, so a round trip keeps the bytes.
    // Setting mode afterwards clears this
    data._originalMode = message.mode ?? 0
    data._modeOnWire = message.mode != null

    return data
  }

  public type: string
  public data?: Uint8Array<ArrayBuffer>
  public blockSizes: bigint[]
  public hashType?: bigint
  public fanout?: bigint
  public mtime?: Mtime

  private _mode?: number
  private _originalMode: number
  private _modeOnWire: boolean
  #wireFileSize?: bigint

  constructor (options: UnixFSOptions = {
    type: 'file'
  }) {
    const {
      type,
      data,
      blockSizes,
      hashType,
      fanout,
      mtime,
      mode
    } = options

    if (type != null && !Object.values(types).includes(type)) {
      throw new InvalidTypeError('Type: ' + type + ' is not valid')
    }

    this.type = type ?? 'file'
    this.hashType = hashType
    this.fanout = fanout
    this.blockSizes = blockSizes ?? []
    this._originalMode = 0
    this._modeOnWire = false
    this.mode = mode
    this.mtime = mtime

    if (data != null) {
      this.data = withArrayBuffer(data)
    }
  }

  set mode (mode: number | undefined) {
    // a mode set by the caller is encoded as a new node's would be, so the
    // default is left off the wire again
    this._modeOnWire = false

    if (mode == null) {
      this._mode = this.isDirectory() ? DEFAULT_DIRECTORY_MODE : DEFAULT_FILE_MODE
    } else {
      this._mode = (mode & 0xFFF)
    }
  }

  get mode (): number | undefined {
    return this._mode
  }

  isDirectory (): boolean {
    return dirTypes.includes(this.type)
  }

  addBlockSize (size: bigint): void {
    this.blockSizes.push(size)
  }

  removeBlockSize (index: number): void {
    this.blockSizes.splice(index, 1)
  }

  /**
   * The file size declared in the original protobuf, or `undefined` for a new
   * node or a message without that field. This value stays unchanged when the
   * node is edited. `fileSize()` and `marshal()` use the current data and blocks.
   */
  get wireFileSize (): bigint | undefined {
    return this.#wireFileSize
  }

  /**
   * Returns `0n` for directories or `data.length + sum(blockSizes)` for everything else
   */
  fileSize (): bigint {
    if (this.isDirectory()) {
      // dirs don't have file size
      return 0n
    }

    let sum = 0n
    this.blockSizes.forEach((size) => {
      sum += size
    })

    if (this.data != null) {
      sum += BigInt(this.data.length)
    }

    return sum
  }

  /**
   * encode to protobuf Uint8Array
   */
  marshal (): Uint8Array {
    let type

    switch (this.type) {
      case 'raw': type = PBData.Type.RAW; break
      case 'directory': type = PBData.Type.DIRECTORY; break
      case 'file': type = PBData.Type.FILE; break
      case 'metadata': type = PBData.Type.METADATA; break
      case 'symlink': type = PBData.Type.SYMLINK; break
      case 'hamt-sharded-directory': type = PBData.Type.HAMT_SHARD; break
      default:
        throw new InvalidTypeError(`Type: ${this.type} is not valid`)
    }

    let data = this.data

    if (this.data == null || this.data.length === 0) {
      data = undefined
    }

    let mode

    if (this.mode != null) {
      mode = (this._originalMode & 0xFFFFF000) | (this.mode ?? 0)

      if (!this._modeOnWire && mode === DEFAULT_FILE_MODE && !this.isDirectory()) {
        mode = undefined
      }

      if (!this._modeOnWire && mode === DEFAULT_DIRECTORY_MODE && this.isDirectory()) {
        mode = undefined
      }
    }

    let mtime

    if (this.mtime != null) {
      // spec: Seconds "MUST be present when UnixTime is used"
      if (this.mtime.secs == null) {
        throw new InvalidUnixFSMessageError('UnixFS mtime secs is missing')
      }

      let nsecs = this.mtime.nsecs

      if (nsecs != null && (!Number.isInteger(nsecs) || nsecs < 0 || nsecs > 999_999_999)) {
        throw new InvalidUnixFSMessageError(`UnixFS mtime nsecs must be an integer in [0, 999999999], got ${nsecs}`)
      }

      // spec: an encoder MUST accept a fraction of 0 and strip it
      if (nsecs === 0) {
        nsecs = undefined
      }

      mtime = {
        seconds: this.mtime.secs,
        fractionalNanoseconds: nsecs
      }
    }

    return PBData.encode({
      type,
      data,
      fileSize: this.type === 'file' || this.type === 'raw' ? this.fileSize() : undefined,
      blockSizes: this.blockSizes,
      hashType: this.hashType,
      fanOut: this.fanout,
      mode,
      mtime
    })
  }
}

export { UnixFS }
export * from './errors.ts'
export * from './unixfs.ts'
