import { DirFlat } from './dir-flat.ts'
import { Dir } from './dir.ts'
import { flatToShard } from './flat-to-shard.ts'
import { DIR_DEFAULT_MODE } from './utils/pb-size.ts'
import { toPathComponents } from './utils/to-path-components.ts'
import type { ImportResult, InProgressImportResult, ShardSplitStrategy, TreeBuilder, WritableStorage } from './index.ts'
import type { PersistOptions } from './utils/persist.ts'

export interface AddToTreeOptions extends PersistOptions {
  shardSplitThresholdBytes?: number
  shardSplitStrategy?: ShardSplitStrategy
  shardFanoutBits?: number
}

async function addToTree (elem: InProgressImportResult, tree: Dir, options: AddToTreeOptions): Promise<Dir> {
  const pathElements = toPathComponents(elem.path ?? '')
  const lastIndex = pathElements.length - 1
  let parent = tree
  let currentPath = ''

  for (let i = 0; i < pathElements.length; i++) {
    const pathElement = pathElements[i]

    currentPath += `${currentPath !== '' ? '/' : ''}${pathElement}`

    const last = (i === lastIndex)
    parent.dirty = true
    parent.cid = undefined
    parent.size = undefined

    if (last) {
      const existing = await parent.get(pathElement)

      if (elem.unixfs?.isDirectory() === true && existing instanceof Dir) {
        // the directory entry arrived after some of its contents - keep the
        // directory we have already built and apply the entry's metadata to it
        // UnixFS reports the default mode when none was given, so only a
        // non-default mode counts as set
        if (elem.unixfs.mode !== DIR_DEFAULT_MODE) {
          existing.mode = elem.unixfs.mode
        }
        existing.mtime = elem.unixfs.mtime ?? existing.mtime
        existing.dirty = true
        existing.cid = undefined
        existing.size = undefined
        existing.nodeSize = undefined
      } else {
        await parent.put(pathElement, elem)
      }

      tree = await flatToShard(null, parent)
    } else {
      let dir = await parent.get(pathElement)

      if ((dir == null) || !(dir instanceof Dir)) {
        dir = new DirFlat({
          root: false,
          dir: true,
          parent,
          parentKey: pathElement,
          path: currentPath,
          dirty: true,
          flat: true,
          mtime: dir?.unixfs?.mtime,
          mode: dir?.unixfs?.mode
        }, options)
      }

      await parent.put(pathElement, dir)

      parent = dir
    }
  }

  return tree
}

async function * flushAndYield (tree: Dir | InProgressImportResult, blockstore: WritableStorage): AsyncGenerator<ImportResult> {
  if (!(tree instanceof Dir)) {
    if (tree.unixfs?.isDirectory() === true) {
      yield tree
    }

    return
  }

  yield * tree.flush(blockstore)
}

export interface TreeBuilderOptions extends AddToTreeOptions {
  wrapWithDirectory: boolean
}

export function defaultTreeBuilder (options: TreeBuilderOptions): TreeBuilder {
  return async function * treeBuilder (source, block) {
    let tree: Dir = new DirFlat({
      root: true,
      dir: true,
      path: '',
      dirty: true,
      flat: true
    }, options)

    let rootDir: string | undefined
    let singleRoot = false

    for await (const entry of source) {
      if (entry == null) {
        continue
      }

      // if all paths are from the same root directory, we should
      // wrap them all in that root directory
      const dir = `${entry.originalPath ?? ''}`.split('/')[0]

      if (dir != null && dir !== '') {
        if (rootDir == null) {
          rootDir = dir
          singleRoot = true
        } else if (rootDir !== dir) {
          singleRoot = false
        }
      }

      tree = await addToTree(entry, tree, options)

      if (entry.unixfs?.isDirectory() !== true) {
        yield entry
      }
    }

    if (options.wrapWithDirectory || (singleRoot && tree.childCount() > 1)) {
      yield * flushAndYield(tree, block)
    } else {
      for (const unwrapped of tree.eachChildSeries()) {
        if (unwrapped == null) {
          continue
        }

        yield * flushAndYield(unwrapped.child, block)
      }
    }
  }
}
