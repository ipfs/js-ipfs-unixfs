import { DEFAULT_SHARD_SPLIT_THRESHOLD_BYTES } from './constants.ts'
import { DirFlat } from './dir-flat.ts'
import DirSharded from './dir-sharded.ts'
import { Dir } from './dir.ts'

/**
 * Returns a sharded copy of the directory if it is flat and over the sharding
 * threshold, otherwise returns the directory unchanged.
 *
 * Any subdirectories are moved to the copy so the original must not be used
 * afterwards. Adding the copy to the parent directory is left to the caller.
 */
export async function shardIfOverThreshold (dir: Dir): Promise<Dir> {
  const shardSplitThresholdBytes = dir.options.shardSplitThresholdBytes ?? DEFAULT_SHARD_SPLIT_THRESHOLD_BYTES

  if (dir instanceof DirFlat && (await dir.estimateNodeSize()) > shardSplitThresholdBytes) {
    return convertToShard(dir)
  }

  return dir
}

export async function flatToShard (child: Dir | null, dir: Dir): Promise<Dir> {
  const newDir = await shardIfOverThreshold(dir)
  const parent = newDir.parent

  if (parent != null) {
    if (newDir !== dir) {
      if (child != null) {
        child.parent = newDir
      }

      if (newDir.parentKey == null) {
        throw new Error('No parent key found')
      }

      await parent.put(newDir.parentKey, newDir)
    }

    return flatToShard(newDir, parent)
  }

  return newDir
}

async function convertToShard (oldDir: DirFlat): Promise<DirSharded> {
  const newDir = new DirSharded({
    root: oldDir.root,
    dir: true,
    parent: oldDir.parent,
    parentKey: oldDir.parentKey,
    path: oldDir.path,
    dirty: oldDir.dirty,
    flat: false,
    mtime: oldDir.mtime,
    mode: oldDir.mode
  }, oldDir.options)

  for (const { key, child } of oldDir.eachChildSeries()) {
    await newDir.put(key, child)

    // a subdirectory that gets more entries later walks up through its parent
    // pointer. If that still led to the replaced flat dir, the flat dir would
    // be sharded again from stale contents and overwrite this shard
    if (child instanceof Dir) {
      child.parent = newDir
    }
  }

  return newDir
}
