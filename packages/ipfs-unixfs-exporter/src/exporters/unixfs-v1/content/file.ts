import * as dagPb from '@ipld/dag-pb'
import { UnixFS } from 'ipfs-unixfs'
import parallel from 'it-parallel'
import toBuffer from 'it-to-buffer'
import * as raw from 'multiformats/codecs/raw'
import { CustomProgressEvent } from 'progress-events'
import { DEFAULT_BLOCK_READ_CONCURRENCY } from '../../../constants.ts'
import { NotUnixFSError, OverReadError, UnderReadError } from '../../../errors.ts'
import { extractDataFromBlock } from '../../utils/extract-data-from-block.ts'
import { validateOffsetAndLength } from '../../utils/validate-offset-and-length.ts'
import type { ReadableStorage, ExportProgress, ExportWalk, ExportContentOptions } from '../../../index.ts'
import type { CID } from 'multiformats/cid'

interface Child {
  cid: CID
  node: dagPb.PBNode | Uint8Array
  blockStart: bigint
  blockSize: bigint
}

/**
 * Yields the file data in `[start, end)` in DAG order. Blocks are fetched as
 * the consumer pulls, with up to `blockReadConcurrency` siblings read ahead
 * per level. `it-parallel` can free a slot as soon as a child is taken, before
 * its data reaches the consumer, so each level fetches at most
 * `blockReadConcurrency + 1` blocks whose data the consumer has not received.
 * This holds for `blockReadConcurrency >= 1`: `it-parallel` treats lower values
 * as unbounded.
 * Uses an explicit stack instead of recursion so deep DAGs cannot overflow the
 * call stack.
 */
async function * walkDAG (blockstore: ReadableStorage, root: dagPb.PBNode, start: bigint, end: bigint, options: ExportContentOptions): AsyncGenerator<Uint8Array> {
  const stack: Array<AsyncGenerator<Child>> = []
  let next: { node: dagPb.PBNode | Uint8Array, blockStart: bigint, blockSize?: bigint } | undefined = { node: root, blockStart: 0n }

  try {
    while (next != null) {
      const { data, children } = visitNode(blockstore, next.node, next.blockStart, next.blockSize, start, end, options)

      if (data != null) {
        yield data
      }

      if (children != null) {
        stack.push(children)
      }

      next = undefined

      while (stack.length > 0) {
        const result = await stack[stack.length - 1].next()

        if (result.done === true) {
          stack.pop()
          continue
        }

        options.onProgress?.(new CustomProgressEvent<ExportWalk>('unixfs:exporter:walk:file', {
          cid: result.value.cid
        }))

        next = result.value
        break
      }
    }
  } finally {
    // stop each level from starting new reads. `return()` does not wait for
    // in-flight reads: they finish and their results (or errors) are dropped.
    // They are not aborted because a blockstore may share them with other
    // callers
    while (stack.length > 0) {
      await stack.pop()?.return(undefined)
    }
  }
}

function checkBlockSize (actual: bigint, expected?: bigint): void {
  if (expected == null || actual === expected) {
    return
  }

  const message = `Child node has size ${actual} but its entry in the parent's blocksizes is ${expected}`

  throw actual < expected ? new UnderReadError(message) : new OverReadError(message)
}

/**
 * Returns the node's data trimmed to `[start, end)` and a lazy, ordered
 * iterator that fetches the children overlapping that range. Throws if the
 * node is not file data, or if its size (the length of a raw block, or the data
 * length plus the `blocksizes` of a dag-pb node) is not `expectedSize`
 */
function visitNode (blockstore: ReadableStorage, node: dagPb.PBNode | Uint8Array, streamPosition: bigint, expectedSize: bigint | undefined, start: bigint, end: bigint, options: ExportContentOptions): { data?: Uint8Array, children?: AsyncGenerator<Child> } {
  // a `raw` node
  if (node instanceof Uint8Array) {
    checkBlockSize(BigInt(node.byteLength), expectedSize)

    return { data: extractDataFromBlock(node, streamPosition, start, end) }
  }

  if (node.Data == null) {
    throw new NotUnixFSError('no data in PBNode')
  }

  let file: UnixFS

  try {
    file = UnixFS.unmarshal(node.Data)
  } catch (err: any) {
    throw new NotUnixFSError(err.message)
  }

  // the spec says "Child nodes must be of type File", and lets dag-pb `raw`
  // nodes be read for compatibility. boxo only checks this for nodes without
  // links. This comes before the size checks because `blocksizes` only
  // describes file data
  if (file.type !== 'file' && file.type !== 'raw') {
    throw new NotUnixFSError(`Unexpected ${file.type} node in a file`)
  }

  let data: Uint8Array | undefined

  // might be a unixfs `raw` node or have data on intermediate nodes
  if (file.data != null) {
    data = extractDataFromBlock(file.data, streamPosition, start, end)
    // the children follow all of this node's data, not just the part of it that
    // is in the requested range
    streamPosition += BigInt(file.data.byteLength)
  }

  const childOps: Array<{ link: dagPb.PBLink, blockStart: bigint, blockSize: bigint }> = []

  if (node.Links.length !== file.blockSizes.length) {
    throw new NotUnixFSError('Inconsistent block sizes and dag links')
  }

  checkBlockSize(BigInt(file.data?.byteLength ?? 0) + file.blockSizes.reduce((acc, size) => acc + size, 0n), expectedSize)

  for (let i = 0; i < node.Links.length; i++) {
    const childLink = node.Links[i]
    const childStart = streamPosition // inclusive
    const childEnd = childStart + file.blockSizes[i] // exclusive

    // `[childStart, childEnd)` overlaps `[start, end)`. A child that starts
    // exactly at `end` holds none of the wanted bytes
    if (childStart < end && childEnd > start) {
      childOps.push({
        link: childLink,
        blockStart: streamPosition,
        blockSize: file.blockSizes[i]
      })
    }

    streamPosition = childEnd

    if (streamPosition >= end) {
      break
    }
  }

  if (childOps.length === 0) {
    return { data }
  }

  const children = parallel(childOps.map(({ link, blockStart, blockSize }) => async (): Promise<Child> => {
    const block = await toBuffer(blockstore.get(link.Hash, options))

    switch (link.Hash.code) {
      case dagPb.code:
        return { cid: link.Hash, node: dagPb.decode(block), blockStart, blockSize }
      case raw.code:
        return { cid: link.Hash, node: block, blockStart, blockSize }
      default:
        throw new NotUnixFSError(`Unsupported codec: ${link.Hash.code}`)
    }
  }), {
    ordered: true,
    concurrency: options.blockReadConcurrency ?? DEFAULT_BLOCK_READ_CONCURRENCY
  })

  return { data, children }
}

export function fileContent (cid: CID, node: dagPb.PBNode, unixfs: UnixFS, path: string, blockstore: ReadableStorage): (options: ExportContentOptions) => AsyncGenerator<Uint8Array> {
  async function * yieldFileContent (options: ExportContentOptions = {}): AsyncGenerator<Uint8Array> {
    const fileSize = unixfs.fileSize()

    if (fileSize === undefined) {
      throw new Error('File was a directory')
    }

    const {
      start,
      end
    } = validateOffsetAndLength(fileSize, options.offset, options.length)

    if (end === 0n) {
      return
    }

    let read = 0n
    const wanted = end - start

    options.onProgress?.(new CustomProgressEvent<ExportWalk>('unixfs:exporter:walk:file', {
      cid
    }))

    for await (const buf of walkDAG(blockstore, node, start, end, options)) {
      read += BigInt(buf.byteLength)

      if (read > wanted) {
        throw new OverReadError('Read too many bytes - the file size reported by the UnixFS data in the root node may be incorrect')
      }

      options.onProgress?.(new CustomProgressEvent<ExportProgress>('unixfs:exporter:progress:unixfs:file', {
        bytesRead: read,
        totalBytes: wanted,
        fileSize
      }))

      yield buf

      if (read === wanted) {
        break
      }
    }

    if (read < wanted) {
      throw new UnderReadError('Traversed entire DAG but did not read enough bytes')
    }
  }

  return yieldFileContent
}
