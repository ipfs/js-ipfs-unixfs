## [ipfs-unixfs-importer-v18.0.3](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer-18.0.2...ipfs-unixfs-importer-18.0.3) (2027-01-01)

### Bug Fixes

* **ipfs-unixfs-importer:** yield results for empty directories inside other directories ([#531](https://github.com/ipfs/js-ipfs-unixfs/issues/531)) ([31585c6](https://github.com/ipfs/js-ipfs-unixfs/commit/31585c6532c82f7549e1405156985ff28d8f8b76))

## [ipfs-unixfs-importer-v18.0.2](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer-18.0.1...ipfs-unixfs-importer-18.0.2) (2027-01-01)

### Bug Fixes

* **ipfs-unixfs-importer:** return the root of the tree from importDirectory ([#530](https://github.com/ipfs/js-ipfs-unixfs/issues/530)) ([212f634](https://github.com/ipfs/js-ipfs-unixfs/commit/212f63424a4cc2f6552b77deb9e2cd4ce3c5f1e8))

## [ipfs-unixfs-importer-v18.0.1](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer-18.0.0...ipfs-unixfs-importer-18.0.1) (2027-01-01)

### Bug Fixes

* **ipfs-unixfs-importer:** shard directories of directories ([#529](https://github.com/ipfs/js-ipfs-unixfs/issues/529)) ([a7ddc83](https://github.com/ipfs/js-ipfs-unixfs/commit/a7ddc833715194f1c72201c0869a8810eb723630)), closes [#522](https://github.com/ipfs/js-ipfs-unixfs/issues/522)

## [ipfs-unixfs-importer-v18.0.0](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer-17.1.6...ipfs-unixfs-importer-18.0.0) (2026-12-31)

### ⚠ BREAKING CHANGES

* **ipfs-unixfs-importer:** a file, directory or symlink imported with an `mtime` whose `nsecs` is 0 is encoded without the fraction, so it and every directory above it get different CIDs and sizes: the ones the same import gives without `nsecs`, and the ones kubo gives. With `shardSplitStrategy: 'block-bytes'`, a directory with such an `mtime` whose block is within 5 bytes of the threshold is no longer sharded. An import whose `mtime` has no `secs`, or an `nsecs` that is not an integer in [0, 999999999], throws `InvalidUnixFSMessageError` instead of storing a wrong mtime. The `unixfs` of an import result is an `ipfs-unixfs` 15 `UnixFS`, so TypeScript code that passes it to something typed with another `ipfs-unixfs` version's `UnixFS` class stops compiling.

### Dependencies

* **ipfs-unixfs-importer:** update ipfs-unixfs to 15.x.x ([#527](https://github.com/ipfs/js-ipfs-unixfs/issues/527)) ([f5e0df0](https://github.com/ipfs/js-ipfs-unixfs/commit/f5e0df0d0b64bbf44526ea6ac07ab3c04730ccdd))

## [ipfs-unixfs-importer-v17.1.6](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer-17.1.5...ipfs-unixfs-importer-17.1.6) (2026-12-30)

### Bug Fixes

* **ipfs-unixfs-importer:** yield correct results for subdirectories of sharded directories ([#525](https://github.com/ipfs/js-ipfs-unixfs/issues/525)) ([25f2979](https://github.com/ipfs/js-ipfs-unixfs/commit/25f297969661271340a547509f1b0adb02abf9a1))

## [ipfs-unixfs-importer-v17.1.5](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer-17.1.4...ipfs-unixfs-importer-17.1.5) (2026-12-30)

### Bug Fixes

* **ipfs-unixfs-importer:** shard a directory when its late entry takes it over the threshold ([#524](https://github.com/ipfs/js-ipfs-unixfs/issues/524)) ([f7c2ab6](https://github.com/ipfs/js-ipfs-unixfs/commit/f7c2ab621d5394595d0b5d83f026a6843c928171))

## [ipfs-unixfs-importer-v17.1.4](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer-17.1.3...ipfs-unixfs-importer-17.1.4) (2026-12-30)

### Bug Fixes

* keep a directory's contents when its entry arrives after them ([#510](https://github.com/ipfs/js-ipfs-unixfs/issues/510)) ([8097c35](https://github.com/ipfs/js-ipfs-unixfs/commit/8097c350eb9d7da09cca57fc384b6d8ff2f9c32d))

## [ipfs-unixfs-importer-v17.1.3](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer-17.1.2...ipfs-unixfs-importer-17.1.3) (2026-12-30)

### Bug Fixes

* **ipfs-unixfs-importer:** keep a single chunk file's bytes when it has metadata ([#523](https://github.com/ipfs/js-ipfs-unixfs/issues/523)) ([f25ccc1](https://github.com/ipfs/js-ipfs-unixfs/commit/f25ccc10e3ffbf4a24651d820c18a9975a45816e))

## [ipfs-unixfs-importer-v17.1.2](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer-17.1.1...ipfs-unixfs-importer-17.1.2) (2026-12-20)

### Bug Fixes

* **ipfs-unixfs-importer:** re-parent subdirectories when a directory becomes a shard ([#520](https://github.com/ipfs/js-ipfs-unixfs/issues/520)) ([a8d72c8](https://github.com/ipfs/js-ipfs-unixfs/commit/a8d72c810c7753aa94746d3614190759bad97c33))

### Trivial Changes

* fix spelling ([7dbb3fc](https://github.com/ipfs/js-ipfs-unixfs/commit/7dbb3fcceae3ea13e69575e889c98961891f4993))

## [ipfs-unixfs-importer-v17.1.1](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer-17.1.0...ipfs-unixfs-importer-17.1.1) (2026-09-07)

### Bug Fixes

* omit filesize in symlinks ([#488](https://github.com/ipfs/js-ipfs-unixfs/issues/488)) ([7c17604](https://github.com/ipfs/js-ipfs-unixfs/commit/7c1760477cefa8d64f1513a410b183039dba7654)), closes [#195](https://github.com/ipfs/js-ipfs-unixfs/issues/195)

## [ipfs-unixfs-importer-v17.1.0](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer-17.0.1...ipfs-unixfs-importer-17.1.0) (2026-09-03)

### Features

* support IPIP-550 data-first field order ([#486](https://github.com/ipfs/js-ipfs-unixfs/issues/486)) ([e1a2157](https://github.com/ipfs/js-ipfs-unixfs/commit/e1a21574b75b13eac9a0b56bb434bc42482fd5b1))

## [ipfs-unixfs-importer-v17.0.1](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer-17.0.0...ipfs-unixfs-importer-17.0.1) (2026-05-12)

### Bug Fixes

* update sibling deps ([91c257d](https://github.com/ipfs/js-ipfs-unixfs/commit/91c257d5fdefbdf1172ce010d1c63363c7ac15c2))

## [ipfs-unixfs-importer-v17.0.0](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer-16.1.5...ipfs-unixfs-importer-17.0.0) (2026-05-12)

### ⚠ BREAKING CHANGES

* the CID instances returned from this module are from `multiformats@14.x.x`

### Dependencies

* update to multiformats 14.x.x ([#483](https://github.com/ipfs/js-ipfs-unixfs/issues/483)) ([a2f1934](https://github.com/ipfs/js-ipfs-unixfs/commit/a2f1934554082de9e2c5786c8e3a70c85890f75b))

## [ipfs-unixfs-importer-v16.1.5](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer-16.1.4...ipfs-unixfs-importer-16.1.5) (2026-04-16)

### Dependencies

* bump protons from 7.7.0 to 8.1.1 ([#468](https://github.com/ipfs/js-ipfs-unixfs/issues/468)) ([b6d823f](https://github.com/ipfs/js-ipfs-unixfs/commit/b6d823fe976fc85cfe3d35ad5949d99e8e5d7f5a))

## [ipfs-unixfs-importer-v16.1.4](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer-16.1.3...ipfs-unixfs-importer-16.1.4) (2026-03-11)

### Bug Fixes

* export utils from importer ([#463](https://github.com/ipfs/js-ipfs-unixfs/issues/463)) ([6c74161](https://github.com/ipfs/js-ipfs-unixfs/commit/6c74161770b990015a444956f3f4fdfa16aa6780))

## [ipfs-unixfs-importer-v16.1.3](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer-16.1.2...ipfs-unixfs-importer-16.1.3) (2026-03-11)

### Bug Fixes

* import BlackHoleBlockstore via blockstore-core subpath ([#462](https://github.com/ipfs/js-ipfs-unixfs/issues/462)) ([75efce6](https://github.com/ipfs/js-ipfs-unixfs/commit/75efce671018de8eaf591eed5727752cf35e65c6))

## [ipfs-unixfs-importer-v16.1.2](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer-16.1.1...ipfs-unixfs-importer-16.1.2) (2026-03-09)

### Bug Fixes

* import performance of directories ([#458](https://github.com/ipfs/js-ipfs-unixfs/issues/458)) ([b569843](https://github.com/ipfs/js-ipfs-unixfs/commit/b569843c49a28853c704ac17cbb701ac4b723256))

### Trivial Changes

* add ipip499 tests ([#460](https://github.com/ipfs/js-ipfs-unixfs/issues/460)) ([73de3d1](https://github.com/ipfs/js-ipfs-unixfs/commit/73de3d16032b3041eb94aecfb62bd20817c98672)), closes [#458](https://github.com/ipfs/js-ipfs-unixfs/issues/458)

## [ipfs-unixfs-importer-v16.1.1](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer-16.1.0...ipfs-unixfs-importer-16.1.1) (2026-02-27)

### Bug Fixes

* IPIP 499 profile name ([#459](https://github.com/ipfs/js-ipfs-unixfs/issues/459)) ([5fd116d](https://github.com/ipfs/js-ipfs-unixfs/commit/5fd116defb75eab780fd124f41883d6ab687abe9))

## [ipfs-unixfs-importer-v16.1.0](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer-16.0.3...ipfs-unixfs-importer-16.1.0) (2026-02-16)

### Features

* IPIP-499 CID profiles ([#457](https://github.com/ipfs/js-ipfs-unixfs/issues/457)) ([9ecf033](https://github.com/ipfs/js-ipfs-unixfs/commit/9ecf0337e0aa0d7f6988451b00728c40b753652e))

## [ipfs-unixfs-importer-v16.0.3](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer-16.0.2...ipfs-unixfs-importer-16.0.3) (2026-02-06)

### Bug Fixes

* use file path for file that has collapsed to single block ([#456](https://github.com/ipfs/js-ipfs-unixfs/issues/456)) ([4da90df](https://github.com/ipfs/js-ipfs-unixfs/commit/4da90df3b7076f5a18ff51065543b864ec1e90d9))

### Trivial Changes

* remove eslint-env ([#454](https://github.com/ipfs/js-ipfs-unixfs/issues/454)) ([82c3e3c](https://github.com/ipfs/js-ipfs-unixfs/commit/82c3e3c927c88e40dfe44cf9ee94e9730868ef6a))
* replace .js imports with .ts ([#455](https://github.com/ipfs/js-ipfs-unixfs/issues/455)) ([e4c3959](https://github.com/ipfs/js-ipfs-unixfs/commit/e4c39598969fca51634f66f90693c2f99af02507))

## [ipfs-unixfs-importer-v16.0.2](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer-16.0.1...ipfs-unixfs-importer-16.0.2) (2026-01-10)

### Documentation

* update jsdocs to use default tag ([#452](https://github.com/ipfs/js-ipfs-unixfs/issues/452)) ([f8ad52e](https://github.com/ipfs/js-ipfs-unixfs/commit/f8ad52e84e49c8bd73cb4da1ffdf5dad68ddf8dc))

## [ipfs-unixfs-importer-v16.0.1](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer-16.0.0...ipfs-unixfs-importer-16.0.1) (2025-10-03)

### Bug Fixes

* update sibling dep ([af03409](https://github.com/ipfs/js-ipfs-unixfs/commit/af03409d6a0a454b63c28de941095c2a0340ff0a))

## [ipfs-unixfs-importer-v16.0.0](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer-15.4.0...ipfs-unixfs-importer-16.0.0) (2025-10-03)

### ⚠ BREAKING CHANGES

* requires latest blockstore implementations

### Bug Fixes

* update blockstore deps ([#445](https://github.com/ipfs/js-ipfs-unixfs/issues/445)) ([dce7ca6](https://github.com/ipfs/js-ipfs-unixfs/commit/dce7ca68d014e5b695809cd61f24f91217161393))

## [ipfs-unixfs-importer-v15.4.0](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer-15.3.4...ipfs-unixfs-importer-15.4.0) (2025-06-18)

### Features

* enable custom file/directory builders ([#413](https://github.com/ipfs/js-ipfs-unixfs/issues/413)) ([d06d9fe](https://github.com/ipfs/js-ipfs-unixfs/commit/d06d9fe5aa4c0e7f82f3265bf09b0db064d2b563))

## [ipfs-unixfs-importer-v15.3.4](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer-15.3.3...ipfs-unixfs-importer-15.3.4) (2025-06-18)

### Documentation

* convert examples to ts, run doc verifier ([#434](https://github.com/ipfs/js-ipfs-unixfs/issues/434)) ([95e0b47](https://github.com/ipfs/js-ipfs-unixfs/commit/95e0b47de62c57b29bd10d48503cef4f208caae1))

## [ipfs-unixfs-importer-v15.3.3](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer-15.3.2...ipfs-unixfs-importer-15.3.3) (2025-06-18)

### Dependencies

* bump aegir from 45.2.1 to 47.0.16 ([#431](https://github.com/ipfs/js-ipfs-unixfs/issues/431)) ([1fb2db3](https://github.com/ipfs/js-ipfs-unixfs/commit/1fb2db37f33674eb7a0e00aa88d5312a7644536d))

## [ipfs-unixfs-importer-v15.3.2](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer-15.3.1...ipfs-unixfs-importer-15.3.2) (2025-03-06)

### Dependencies

* **dev:** bump aegir from 44.1.4 to 45.0.8 ([#420](https://github.com/ipfs/js-ipfs-unixfs/issues/420)) ([6eb1064](https://github.com/ipfs/js-ipfs-unixfs/commit/6eb1064ceaf3bbbdadc639e9641f3d9fad8ab23b))

## [ipfs-unixfs-importer-v15.3.1](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer-15.3.0...ipfs-unixfs-importer-15.3.1) (2024-09-13)

### Dependencies

* bump interface-store from 5.1.8 to 6.0.0 ([#410](https://github.com/ipfs/js-ipfs-unixfs/issues/410)) ([e3939ec](https://github.com/ipfs/js-ipfs-unixfs/commit/e3939ec99dd5e1a66a00fc249e0bd242724c43d0))
* **dev:** bump blockstore-core from 4.4.1 to 5.0.0 ([#411](https://github.com/ipfs/js-ipfs-unixfs/issues/411)) ([6663007](https://github.com/ipfs/js-ipfs-unixfs/commit/6663007b46fb18e31157bce7bba4bfcf7b0ef5b5))

## [ipfs-unixfs-importer-v15.3.0](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer-15.2.6...ipfs-unixfs-importer-15.3.0) (2024-09-13)

### Features

* add name property to errors ([#414](https://github.com/ipfs/js-ipfs-unixfs/issues/414)) ([70145c7](https://github.com/ipfs/js-ipfs-unixfs/commit/70145c7c1e78ede3c481100151a9491c639671be))

## [ipfs-unixfs-importer-v15.2.6](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer-15.2.5...ipfs-unixfs-importer-15.2.6) (2024-09-13)

### Dependencies

* **dev:** bump aegir from 42.2.11 to 44.1.1 ([#412](https://github.com/ipfs/js-ipfs-unixfs/issues/412)) ([f94d1ad](https://github.com/ipfs/js-ipfs-unixfs/commit/f94d1ad0a507a0b37dd601490bba22224192f5a3))

## ipfs-unixfs-importer [15.2.5](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer-15.2.4...ipfs-unixfs-importer-15.2.5) (2024-04-05)


### Bug Fixes

* add sideEffects false to package.json to enable tree shaking ([#402](https://github.com/ipfs/js-ipfs-unixfs/issues/402)) ([aea58c4](https://github.com/ipfs/js-ipfs-unixfs/commit/aea58c40a4a2457ddf44454befa1eb25d4caa016))


### Trivial Changes

* rename master to main ([0cdfcd6](https://github.com/ipfs/js-ipfs-unixfs/commit/0cdfcd674513b21aab7e27b446a6f2181c9ba842))



### Dependencies

* **ipfs-unixfs:** upgraded to 11.1.4

## ipfs-unixfs-importer [15.2.4](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer-15.2.3...ipfs-unixfs-importer-15.2.4) (2024-01-19)


### Trivial Changes

* update project config ([125f4d7](https://github.com/ipfs/js-ipfs-unixfs/commit/125f4d7dba9e04914f16560fb1f5002e298eaba1))


### Dependencies

* **dev:** bump aegir from 41.3.5 to 42.2.2 ([#399](https://github.com/ipfs/js-ipfs-unixfs/issues/399)) ([9d6c7cb](https://github.com/ipfs/js-ipfs-unixfs/commit/9d6c7cb9904e40e1fb4d92735fac62f5bc04559e))



### Dependencies

* **ipfs-unixfs:** upgraded to 11.1.3

## [ipfs-unixfs-importer-v15.2.3](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer-v15.2.2...ipfs-unixfs-importer-v15.2.3) (2023-12-28)


### Dependencies

* **dev:** bump aegir from 40.0.13 to 41.3.2 ([#390](https://github.com/ipfs/js-ipfs-unixfs/issues/390)) ([1c484e0](https://github.com/ipfs/js-ipfs-unixfs/commit/1c484e01d6699ab9126f5dded70e411a869b7820))

## [ipfs-unixfs-importer-v15.2.2](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer-v15.2.1...ipfs-unixfs-importer-v15.2.2) (2023-12-28)


### Dependencies

* bump multiformats from 12.1.3 to 13.0.0 ([#389](https://github.com/ipfs/js-ipfs-unixfs/issues/389)) ([c0913c2](https://github.com/ipfs/js-ipfs-unixfs/commit/c0913c2f55b841c7e14cb0c573dd0a9af1817b79))
* bump uint8arrays from 4.0.10 to 5.0.0 ([#384](https://github.com/ipfs/js-ipfs-unixfs/issues/384)) ([d547296](https://github.com/ipfs/js-ipfs-unixfs/commit/d547296f49241dab91ec65bfe01d0a1ba58faa32))

## [ipfs-unixfs-importer-v15.2.1](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer-v15.2.0...ipfs-unixfs-importer-v15.2.1) (2023-08-25)


### Bug Fixes

* add cross-impl shard test, fix path cleaner ([#358](https://github.com/ipfs/js-ipfs-unixfs/issues/358)) ([00293b3](https://github.com/ipfs/js-ipfs-unixfs/commit/00293b302d68c39918dc6bdb9e8a49b6d467f507))

## [ipfs-unixfs-importer-v15.2.0](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer-v15.1.8...ipfs-unixfs-importer-v15.2.0) (2023-08-25)


### Features

* add a shardFanoutBits option to the importer ([#355](https://github.com/ipfs/js-ipfs-unixfs/issues/355)) ([da18ea6](https://github.com/ipfs/js-ipfs-unixfs/commit/da18ea6fc51bccf8d16e4594cc10dface02f2374)), closes [/github.com/ipld/ipld/pull/296#issuecomment-1691532242](https://github.com/ipfs//github.com/ipld/ipld/pull/296/issues/issuecomment-1691532242)

## [ipfs-unixfs-importer-v15.1.8](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer-v15.1.7...ipfs-unixfs-importer-v15.1.8) (2023-08-24)


### Dependencies

* bump multiformats from 11.0.2 to 12.0.1 ([#337](https://github.com/ipfs/js-ipfs-unixfs/issues/337)) ([b8b17d9](https://github.com/ipfs/js-ipfs-unixfs/commit/b8b17d909579589cd1fc8cac2eb0955f433ff710))
* **dev:** bump aegir from 39.0.13 to 40.0.11 ([#353](https://github.com/ipfs/js-ipfs-unixfs/issues/353)) ([a61c620](https://github.com/ipfs/js-ipfs-unixfs/commit/a61c620082e2fcff1c2d83fe732a47d00904254c))

## [ipfs-unixfs-importer-v15.1.7](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer-v15.1.6...ipfs-unixfs-importer-v15.1.7) (2023-07-14)


### Bug Fixes

* **chunker-rabin:** types and errors are aligned ([#341](https://github.com/ipfs/js-ipfs-unixfs/issues/341)) ([df27ff0](https://github.com/ipfs/js-ipfs-unixfs/commit/df27ff0715f9d207b03dcb1e8c497411a77012c7)), closes [#339](https://github.com/ipfs/js-ipfs-unixfs/issues/339)

## [ipfs-unixfs-importer-v15.1.6](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer-v15.1.5...ipfs-unixfs-importer-v15.1.6) (2023-06-30)


### Bug Fixes

* add optional type for file candidate data ([#340](https://github.com/ipfs/js-ipfs-unixfs/issues/340)) ([ac3d176](https://github.com/ipfs/js-ipfs-unixfs/commit/ac3d176ceb3eada7f94b65406036992d44f123e5))

## [ipfs-unixfs-importer-v15.1.5](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer-v15.1.4...ipfs-unixfs-importer-v15.1.5) (2023-05-11)


### Dependencies

* **dev:** bump aegir from 38.1.8 to 39.0.6 ([#326](https://github.com/ipfs/js-ipfs-unixfs/issues/326)) ([a32453b](https://github.com/ipfs/js-ipfs-unixfs/commit/a32453bc43a98366258fa4ba1330b1b362775f46))

## [ipfs-unixfs-importer-v15.1.4](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer-v15.1.3...ipfs-unixfs-importer-v15.1.4) (2023-05-11)


### Dependencies

* bump it-all from 2.0.1 to 3.0.2 ([#324](https://github.com/ipfs/js-ipfs-unixfs/issues/324)) ([0738c35](https://github.com/ipfs/js-ipfs-unixfs/commit/0738c35cf437020c94dc8cc17644b01c9289b9a2))
* bump it-first from 2.0.1 to 3.0.2 ([#325](https://github.com/ipfs/js-ipfs-unixfs/issues/325)) ([3db2948](https://github.com/ipfs/js-ipfs-unixfs/commit/3db2948ecb3fa2780582c8cddd32c1030e226356))

## [ipfs-unixfs-importer-v15.1.3](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer-v15.1.2...ipfs-unixfs-importer-v15.1.3) (2023-05-11)


### Dependencies

* bump it-parallel-batch from 2.0.1 to 3.0.1 ([#327](https://github.com/ipfs/js-ipfs-unixfs/issues/327)) ([021dd0d](https://github.com/ipfs/js-ipfs-unixfs/commit/021dd0dbaa4ee3e9751dd422eb22c1ae8f1695be))
* **dev:** bump it-drain from 2.0.1 to 3.0.2 ([#331](https://github.com/ipfs/js-ipfs-unixfs/issues/331)) ([4b1462c](https://github.com/ipfs/js-ipfs-unixfs/commit/4b1462c9a5f7730f41f76d06543fc63b58404e20))

## [ipfs-unixfs-importer-v15.1.2](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer-v15.1.1...ipfs-unixfs-importer-v15.1.2) (2023-05-11)


### Dependencies

* bump it-batch from 2.0.1 to 3.0.2 ([#332](https://github.com/ipfs/js-ipfs-unixfs/issues/332)) ([4c1c01d](https://github.com/ipfs/js-ipfs-unixfs/commit/4c1c01d834096176f5c814ae54d4e77f4aef05e3))
* bump it-last from 2.0.1 to 3.0.2 ([#330](https://github.com/ipfs/js-ipfs-unixfs/issues/330)) ([7f8df4d](https://github.com/ipfs/js-ipfs-unixfs/commit/7f8df4d437befacd36c36c85f178b14fc7930fd6))

## [ipfs-unixfs-importer-v15.1.1](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer-v15.1.0...ipfs-unixfs-importer-v15.1.1) (2023-03-23)


### Dependencies

* update interface-store to 5.x.x ([#304](https://github.com/ipfs/js-ipfs-unixfs/issues/304)) ([46f4de5](https://github.com/ipfs/js-ipfs-unixfs/commit/46f4de564c83aaf120172b93309d1519a52f2c6d))


### Documentation

* example in README of ipfs-unixfs-importer ([#303](https://github.com/ipfs/js-ipfs-unixfs/issues/303)) ([abbfe0c](https://github.com/ipfs/js-ipfs-unixfs/commit/abbfe0ce63eb72771d017cee5026151c45d0e3bd))

## [ipfs-unixfs-importer-v15.1.0](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer-v15.0.3...ipfs-unixfs-importer-v15.1.0) (2023-03-17)


### Features

* adds progress events to the importer and exporter ([#302](https://github.com/ipfs/js-ipfs-unixfs/issues/302)) ([d0df723](https://github.com/ipfs/js-ipfs-unixfs/commit/d0df7237f155b73b8c722d6750742f9976232c0e))

## [ipfs-unixfs-importer-v15.0.3](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer-v15.0.2...ipfs-unixfs-importer-v15.0.3) (2023-03-16)


### Bug Fixes

* align blockstore pick interface name ([#301](https://github.com/ipfs/js-ipfs-unixfs/issues/301)) ([ca10d79](https://github.com/ipfs/js-ipfs-unixfs/commit/ca10d792083b80fd45754b5260eb486a621cc489))

## [ipfs-unixfs-importer-v15.0.2](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer-v15.0.1...ipfs-unixfs-importer-v15.0.2) (2023-03-15)


### Bug Fixes

* reduce required number of blockstore methods ([#298](https://github.com/ipfs/js-ipfs-unixfs/issues/298)) ([238fe4e](https://github.com/ipfs/js-ipfs-unixfs/commit/238fe4e4f2bac5075eac4dced9a52f3c9c8e307a))

## [ipfs-unixfs-importer-v15.0.1](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer-v15.0.0...ipfs-unixfs-importer-v15.0.1) (2023-03-15)


### Bug Fixes

* pass onProgress option to blockstore ([#294](https://github.com/ipfs/js-ipfs-unixfs/issues/294)) ([3bfb34d](https://github.com/ipfs/js-ipfs-unixfs/commit/3bfb34d8e660404c89e39925ad053c940bf176ce))

## [ipfs-unixfs-importer-v15.0.0](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer-v14.0.2...ipfs-unixfs-importer-v15.0.0) (2023-03-15)


### ⚠ BREAKING CHANGES

* please use the latest interface-blockstore versions of everything, aside from this
impact should be minimal

### Dependencies

* update blockstore ([#290](https://github.com/ipfs/js-ipfs-unixfs/issues/290)) ([6efaab5](https://github.com/ipfs/js-ipfs-unixfs/commit/6efaab5dc509beb5bd5049e104399a5d3b46301d))

## [ipfs-unixfs-importer-v14.0.2](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer-v14.0.1...ipfs-unixfs-importer-v14.0.2) (2023-03-13)


### Bug Fixes

* use simpler blockstore interface ([#287](https://github.com/ipfs/js-ipfs-unixfs/issues/287)) ([b332b16](https://github.com/ipfs/js-ipfs-unixfs/commit/b332b167ecbb1083030a57144088d318bf59701e))

## [ipfs-unixfs-importer-v14.0.1](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer-v14.0.0...ipfs-unixfs-importer-v14.0.1) (2023-02-17)


### Bug Fixes

* export importFile and importDirectory function ([#284](https://github.com/ipfs/js-ipfs-unixfs/issues/284)) ([4b83a19](https://github.com/ipfs/js-ipfs-unixfs/commit/4b83a19a19157dd996c62f51cca063a11a6196b1))

## [ipfs-unixfs-importer-v14.0.0](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer-v13.0.0...ipfs-unixfs-importer-v14.0.0) (2023-02-16)


### ⚠ BREAKING CHANGES

* The options object now accepts preconfigured instances of chunkers and file layouts - these can be imported from this module - see https://github.com/ipfs/js-ipfs-unixfs/pull/283 for more

### Features

* accept pre-configured import components as options instead of options for components ([#283](https://github.com/ipfs/js-ipfs-unixfs/issues/283)) ([5a38d01](https://github.com/ipfs/js-ipfs-unixfs/commit/5a38d0126457926d1c17aeee75700565b400e4cf))


### Dependencies

* update sibling dependencies ([b4f6fc8](https://github.com/ipfs/js-ipfs-unixfs/commit/b4f6fc83245bc99223704ce918fd4db691221412))

## [ipfs-unixfs-importer-v13.0.0](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer-v12.0.1...ipfs-unixfs-importer-v13.0.0) (2023-02-09)


### ⚠ BREAKING CHANGES

* the `shardSplitThreshold` option has changed to `shardSplitThresholdBytes` and reflects a DAGNode size where sharding might kick in

### Features

* auto-shard based on node size ([#171](https://github.com/ipfs/js-ipfs-unixfs/issues/171)) ([6ef187f](https://github.com/ipfs/js-ipfs-unixfs/commit/6ef187f44f4cfac8efed50dde52fe555a3eea397)), closes [#149](https://github.com/ipfs/js-ipfs-unixfs/issues/149)


### Dependencies

* update sibling dependencies ([1a37705](https://github.com/ipfs/js-ipfs-unixfs/commit/1a377055647cfd0263f9b31a2613f72944333bc0))

## [ipfs-unixfs-importer-v12.0.1](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer-v12.0.0...ipfs-unixfs-importer-v12.0.1) (2023-02-09)


### Dependencies

* bump aegir from 37.12.1 to 38.1.2 ([#281](https://github.com/ipfs/js-ipfs-unixfs/issues/281)) ([ee4784e](https://github.com/ipfs/js-ipfs-unixfs/commit/ee4784ea5a6fc805019ad6f9b742aac7d33c0bb3))

## [ipfs-unixfs-importer-v12.0.0](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer-v11.0.1...ipfs-unixfs-importer-v12.0.0) (2023-01-06)


### ⚠ BREAKING CHANGES

* update dependencies (#278)

### Bug Fixes

* update dependencies ([#278](https://github.com/ipfs/js-ipfs-unixfs/issues/278)) ([0e1e3d3](https://github.com/ipfs/js-ipfs-unixfs/commit/0e1e3d37b2fe6c6fe96d0c851a53d6eb413d8fbd))


### Trivial Changes

* update project config ([#274](https://github.com/ipfs/js-ipfs-unixfs/issues/274)) ([4d9a4fd](https://github.com/ipfs/js-ipfs-unixfs/commit/4d9a4fd690e54cc72d2b985357932aaf22413ec7))


### Dependencies

* update sibling dependencies ([d853c0e](https://github.com/ipfs/js-ipfs-unixfs/commit/d853c0ee16afc38b887130c1a8e891664982e048))

## [ipfs-unixfs-importer-v11.0.1](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer-v11.0.0...ipfs-unixfs-importer-v11.0.1) (2022-10-19)


### Dependencies

* update sibling deps ([#268](https://github.com/ipfs/js-ipfs-unixfs/issues/268)) ([7dac8b5](https://github.com/ipfs/js-ipfs-unixfs/commit/7dac8b5b4916aaf553d045293ee53177fbaf5044))

## [ipfs-unixfs-importer-v11.0.0](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer-v10.0.2...ipfs-unixfs-importer-v11.0.0) (2022-10-19)


### ⚠ BREAKING CHANGES

* CIDs returned are instances from `multiformats@10.x.x` and not `multiformats@9.x.x`

### Dependencies

* update multiformats to 10.x.x and all @ipld/* modules ([#265](https://github.com/ipfs/js-ipfs-unixfs/issues/265)) ([7a12568](https://github.com/ipfs/js-ipfs-unixfs/commit/7a1256835d85ab9e4f40dd954217d32fdb241517))

## [ipfs-unixfs-importer-v10.0.2](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer-v10.0.1...ipfs-unixfs-importer-v10.0.2) (2022-08-31)


### Bug Fixes

* specify return type of the importer to generate correct types ([#251](https://github.com/ipfs/js-ipfs-unixfs/issues/251)) ([3343366](https://github.com/ipfs/js-ipfs-unixfs/commit/33433660a1f762d3e9b9a431cfb956136821cfb1)), closes [#214](https://github.com/ipfs/js-ipfs-unixfs/issues/214)

## [ipfs-unixfs-importer-v10.0.1](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer-v10.0.0...ipfs-unixfs-importer-v10.0.1) (2022-08-16)


### Bug Fixes

* update types import path and deps ([#248](https://github.com/ipfs/js-ipfs-unixfs/issues/248)) ([2edd327](https://github.com/ipfs/js-ipfs-unixfs/commit/2edd327bbe25880a83a8ea00963a22e3f9fa4449))

## [ipfs-unixfs-importer-v10.0.0](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer-v9.0.10...ipfs-unixfs-importer-v10.0.0) (2022-08-11)


### ⚠ BREAKING CHANGES

* This module used to be dual published as CJS/ESM, now it is just ESM

### Dependencies

* update aegir to 37.x.x ([#243](https://github.com/ipfs/js-ipfs-unixfs/issues/243)) ([9fccb7c](https://github.com/ipfs/js-ipfs-unixfs/commit/9fccb7c4bf989c052ba67ab2c9280273aecfda36))
* update hamt-sharding to 3.0.0 ([#244](https://github.com/ipfs/js-ipfs-unixfs/issues/244)) ([50a7607](https://github.com/ipfs/js-ipfs-unixfs/commit/50a7607d1876dab0b34dfe79704688f01ce1d449))

## [ipfs-unixfs-importer-v9.0.10](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer-v9.0.9...ipfs-unixfs-importer-v9.0.10) (2022-05-27)


### Bug Fixes

* remove typesVersions from package.json ([#219](https://github.com/ipfs/js-ipfs-unixfs/issues/219)) ([465670e](https://github.com/ipfs/js-ipfs-unixfs/commit/465670eab2e707b14b14047e2da4ede23590196e)), closes [#214](https://github.com/ipfs/js-ipfs-unixfs/issues/214) [#161](https://github.com/ipfs/js-ipfs-unixfs/issues/161) [#214](https://github.com/ipfs/js-ipfs-unixfs/issues/214)


### Trivial Changes

* update dep-check command ([#221](https://github.com/ipfs/js-ipfs-unixfs/issues/221)) ([5802bd3](https://github.com/ipfs/js-ipfs-unixfs/commit/5802bd366768e1a024fad30e4190aed866f5c9ec))

## [ipfs-unixfs-importer-v9.0.9](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer-v9.0.8...ipfs-unixfs-importer-v9.0.9) (2022-05-27)


### Bug Fixes

* update deps ([#220](https://github.com/ipfs/js-ipfs-unixfs/issues/220)) ([08e851e](https://github.com/ipfs/js-ipfs-unixfs/commit/08e851e9c0dedf15f3a737157978a767343334f0))

## [ipfs-unixfs-importer-v9.0.8](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer-v9.0.7...ipfs-unixfs-importer-v9.0.8) (2022-05-04)


### Bug Fixes

* metadata on small files without raw leaves ([#212](https://github.com/ipfs/js-ipfs-unixfs/issues/212)) ([bef09cd](https://github.com/ipfs/js-ipfs-unixfs/commit/bef09cdb143808305d7947f57eba3aac33298c23))

## [ipfs-unixfs-importer-v9.0.7](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer-v9.0.6...ipfs-unixfs-importer-v9.0.7) (2022-04-26)


### Bug Fixes

* do not add metadata to leaves ([#193](https://github.com/ipfs/js-ipfs-unixfs/issues/193)) ([f5d3a67](https://github.com/ipfs/js-ipfs-unixfs/commit/f5d3a670e163632913229a1b75ec12a2d6847326))
* don't split paths on `^` characters ([#192](https://github.com/ipfs/js-ipfs-unixfs/issues/192)) ([9a69908](https://github.com/ipfs/js-ipfs-unixfs/commit/9a699082fcfc6f14304628f7c49d47c55b089745))


### Trivial Changes

* switch to auto-release ([#208](https://github.com/ipfs/js-ipfs-unixfs/issues/208)) ([99386e6](https://github.com/ipfs/js-ipfs-unixfs/commit/99386e61979214e8ef79915800a6ed7154938342))
* switch to gh actions ([#175](https://github.com/ipfs/js-ipfs-unixfs/issues/175)) ([395852b](https://github.com/ipfs/js-ipfs-unixfs/commit/395852bdff00f0dfda299ad1d35ed1bee0386d9c))
* update readmes ([#188](https://github.com/ipfs/js-ipfs-unixfs/issues/188)) ([273a141](https://github.com/ipfs/js-ipfs-unixfs/commit/273a141b5ee3805bd0ef2dc8ed7870f8c6c8a820))

# Change Log

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

## [9.0.6](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer@9.0.5...ipfs-unixfs-importer@9.0.6) (2021-09-14)


### Bug Fixes

* ignore undefined values in options ([#173](https://github.com/ipfs/js-ipfs-unixfs/issues/173)) ([200dff3](https://github.com/ipfs/js-ipfs-unixfs/commit/200dff3e3e7c64491f5e5352e3d734308f80d3b6))





## [9.0.5](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer@9.0.4...ipfs-unixfs-importer@9.0.5) (2021-08-27)


### Bug Fixes

* declare types in .ts files ([#168](https://github.com/ipfs/js-ipfs-unixfs/issues/168)) ([76ec6e5](https://github.com/ipfs/js-ipfs-unixfs/commit/76ec6e501bcf0b439a2166b80b50e9db0957d377))
* remove dynamic imports ([#169](https://github.com/ipfs/js-ipfs-unixfs/issues/169)) ([4842293](https://github.com/ipfs/js-ipfs-unixfs/commit/4842293678bc66d4d97adf88da36435d70403088))





## [9.0.4](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer@9.0.3...ipfs-unixfs-importer@9.0.4) (2021-08-25)


### Bug Fixes

* individual packages can use npm 6 ([#167](https://github.com/ipfs/js-ipfs-unixfs/issues/167)) ([2b429cc](https://github.com/ipfs/js-ipfs-unixfs/commit/2b429cc4c0e7362632d9288c58923f1c629d0cd0))





## [9.0.3](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer@9.0.2...ipfs-unixfs-importer@9.0.3) (2021-08-20)


### Bug Fixes

* publish with types in package.json ([#166](https://github.com/ipfs/js-ipfs-unixfs/issues/166)) ([0318c98](https://github.com/ipfs/js-ipfs-unixfs/commit/0318c98ebaefaefff959e71b7371a253ad44eebf))





## [9.0.2](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer@9.0.1...ipfs-unixfs-importer@9.0.2) (2021-08-19)

**Note:** Version bump only for package ipfs-unixfs-importer





## [9.0.1](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer@9.0.0...ipfs-unixfs-importer@9.0.1) (2021-08-19)


### Bug Fixes

* types with ipjs build ([#165](https://github.com/ipfs/js-ipfs-unixfs/issues/165)) ([fea85b5](https://github.com/ipfs/js-ipfs-unixfs/commit/fea85b5e63f8c887bc4a2033baecd84b36cc53bf))





# [9.0.0](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer@8.0.2...ipfs-unixfs-importer@9.0.0) (2021-08-19)


### chore

* switch to ESM ([#161](https://github.com/ipfs/js-ipfs-unixfs/issues/161)) ([819267f](https://github.com/ipfs/js-ipfs-unixfs/commit/819267f64fe9d4afc89ef729d54d4d15c2e11820)), closes [skypackjs/skypack-cdn#171](https://github.com/skypackjs/skypack-cdn/issues/171)


### BREAKING CHANGES

* ./src/dir-sharded is not in the exports map so cannot be imported

Co-authored-by: Alex Potsides <alex@achingbrain.net>





## [8.0.2](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer@8.0.1...ipfs-unixfs-importer@8.0.2) (2021-08-03)


### Bug Fixes

* update import types ([#164](https://github.com/ipfs/js-ipfs-unixfs/issues/164)) ([0bb612d](https://github.com/ipfs/js-ipfs-unixfs/commit/0bb612defa14fea0efd3c799784be688e043edd0))





## [8.0.1](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer@8.0.0...ipfs-unixfs-importer@8.0.1) (2021-07-16)

**Note:** Version bump only for package ipfs-unixfs-importer





# [8.0.0](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer@7.0.3...ipfs-unixfs-importer@8.0.0) (2021-07-09)


### Bug Fixes

* use @ipld/dag-pb instead of ipld-dag-pb ([#116](https://github.com/ipfs/js-ipfs-unixfs/issues/116)) ([bab1985](https://github.com/ipfs/js-ipfs-unixfs/commit/bab1985e3f80c17dc94b0e9448ac993bfe78488a))


### BREAKING CHANGES

* uses new multiformats stack and takes a blockservice instead of the block api

Co-authored-by: Rod Vagg <rod@vagg.org>
Co-authored-by: achingbrain <alex@achingbrain.net>





## [7.0.3](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer@7.0.2...ipfs-unixfs-importer@7.0.3) (2021-04-20)

**Note:** Version bump only for package ipfs-unixfs-importer





## [7.0.2](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer@7.0.1...ipfs-unixfs-importer@7.0.2) (2021-04-16)

**Note:** Version bump only for package ipfs-unixfs-importer





## [7.0.1](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer@7.0.0...ipfs-unixfs-importer@7.0.1) (2021-03-19)

**Note:** Version bump only for package ipfs-unixfs-importer





# [7.0.0](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer@6.0.1...ipfs-unixfs-importer@7.0.0) (2021-03-15)


### chore

* declare interface types in .d.ts file ([#122](https://github.com/ipfs/js-ipfs-unixfs/issues/122)) ([eaa8449](https://github.com/ipfs/js-ipfs-unixfs/commit/eaa8449c10abed9d9a378bee544b4ff501666c4b))


### BREAKING CHANGES

* switches to named exports





## [6.0.1](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer@6.0.0...ipfs-unixfs-importer@6.0.1) (2021-02-23)


### Bug Fixes

* use ipfs-core-types instead of redefining ipld ([#121](https://github.com/ipfs/js-ipfs-unixfs/issues/121)) ([6cfd51d](https://github.com/ipfs/js-ipfs-unixfs/commit/6cfd51de4f00cf4ee3c6a78c378439b80d0e2c25))





# [6.0.0](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer@5.0.0...ipfs-unixfs-importer@6.0.0) (2021-02-18)


### Features

* add types ([#114](https://github.com/ipfs/js-ipfs-unixfs/issues/114)) ([ca26353](https://github.com/ipfs/js-ipfs-unixfs/commit/ca26353081ae192718532d3dbd60779863fe6d53))


### BREAKING CHANGES

* types are now included with all unixfs modules





# [5.0.0](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer@4.0.0...ipfs-unixfs-importer@5.0.0) (2020-11-20)


### Features

* support multiple roots ([#93](https://github.com/ipfs/js-ipfs-unixfs/issues/93)) ([f97f60a](https://github.com/ipfs/js-ipfs-unixfs/commit/f97f60ad68ffbe46d007bcdca282ccf1489e1f12))


### BREAKING CHANGES

* Importing files that would result in multiple roots no longer throws an error





# [4.0.0](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer@3.1.0...ipfs-unixfs-importer@4.0.0) (2020-11-06)


### Bug Fixes

* just do what the user asked ([#90](https://github.com/ipfs/js-ipfs-unixfs/issues/90)) ([7392a95](https://github.com/ipfs/js-ipfs-unixfs/commit/7392a9589dee23a94512a2384bcbbd2d6ff67225))


### BREAKING CHANGES

* We previously did things like set rawLeaves to true based on the CID version, now we do not.





# [3.1.0](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer@3.0.4...ipfs-unixfs-importer@3.1.0) (2020-11-04)


### Features

* pass file name along with progress ([#87](https://github.com/ipfs/js-ipfs-unixfs/issues/87)) ([42ec5f5](https://github.com/ipfs/js-ipfs-unixfs/commit/42ec5f59e6045571ea460b3d9b993f0bb856579f)), closes [/github.com/ipfs/js-ipfs/blob/master/packages/ipfs-http-server/src/api/resources/files-regular.js#L254-L255](https://github.com//github.com/ipfs/js-ipfs/blob/master/packages/ipfs-http-server/src/api/resources/files-regular.js/issues/L254-L255)





## [3.0.4](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer@3.0.3...ipfs-unixfs-importer@3.0.4) (2020-09-04)

**Note:** Version bump only for package ipfs-unixfs-importer





## [3.0.3](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer@3.0.2...ipfs-unixfs-importer@3.0.3) (2020-08-25)

**Note:** Version bump only for package ipfs-unixfs-importer





## [3.0.2](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer@3.0.1...ipfs-unixfs-importer@3.0.2) (2020-08-05)


### Bug Fixes

* replace node buffers with uint8arrays ([#69](https://github.com/ipfs/js-ipfs-unixfs/issues/69)) ([8a5aed2](https://github.com/ipfs/js-ipfs-unixfs/commit/8a5aed2ca76de16778ff37822c058531d4fcdcb5)), closes [#66](https://github.com/ipfs/js-ipfs-unixfs/issues/66)





## [3.0.1](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer@3.0.0...ipfs-unixfs-importer@3.0.1) (2020-07-28)

**Note:** Version bump only for package ipfs-unixfs-importer





# [3.0.0](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer@2.0.1...ipfs-unixfs-importer@3.0.0) (2020-07-28)


### Bug Fixes

* ignore high mode bits passed to constructor ([#53](https://github.com/ipfs/js-ipfs-unixfs/issues/53)) ([8e8d83d](https://github.com/ipfs/js-ipfs-unixfs/commit/8e8d83d757276be7e1cb2581abd4b562cb8209e2))


### chore

* remove node buffers from runtime code ([#66](https://github.com/ipfs/js-ipfs-unixfs/issues/66)) ([db60a42](https://github.com/ipfs/js-ipfs-unixfs/commit/db60a4232e600e73227e6ab8964be083eada389a))
* upgrade to dag-pb that supports Uint8Array ([#65](https://github.com/ipfs/js-ipfs-unixfs/issues/65)) ([b8b2ee3](https://github.com/ipfs/js-ipfs-unixfs/commit/b8b2ee324f17c4bb8a7931761aee02d1635b6ca2))


### BREAKING CHANGES

* does not convert input to node Buffers any more, uses Uint8Arrays instead
* dag-pb Links property now returns DAGLink objects





## [2.0.1](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer@2.0.0...ipfs-unixfs-importer@2.0.1) (2020-04-24)


### Bug Fixes

* remove node globals ([#52](https://github.com/ipfs/js-ipfs-unixfs/issues/52)) ([5414412](https://github.com/ipfs/js-ipfs-unixfs/commit/5414412b6b228d7922a10210825c9b85b0362af6))





# [2.0.0](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer@1.0.4...ipfs-unixfs-importer@2.0.0) (2020-04-23)


### Code Refactoring

* use the block API from ipfs instead of ipld internals ([#51](https://github.com/ipfs/js-ipfs-unixfs/issues/51)) ([cfecf39](https://github.com/ipfs/js-ipfs-unixfs/commit/cfecf390ae2747d2b6c55f4ebd039791f7162fec))


### BREAKING CHANGES

* The importer takes a pin argument (previously undocumented) - it used
to default to true but since this switches to use the block API the
default has changed to false, as the typical usage pattern is to pin
the root block of a DAG recursively instead of every block that makes
up the DAG.





## [1.0.4](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer@1.0.3...ipfs-unixfs-importer@1.0.4) (2020-04-15)

**Note:** Version bump only for package ipfs-unixfs-importer





## [1.0.3](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer@1.0.2...ipfs-unixfs-importer@1.0.3) (2020-03-30)

**Note:** Version bump only for package ipfs-unixfs-importer





## [1.0.2](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer@1.0.1...ipfs-unixfs-importer@1.0.2) (2020-03-09)


### Bug Fixes

* bump rabin-wasm ([#46](https://github.com/ipfs/js-ipfs-unixfs/issues/46)) ([07e160e](https://github.com/ipfs/js-ipfs-unixfs/commit/07e160eef53bc4868195cdbdfcea04f5f06131d0))





## [1.0.1](https://github.com/ipfs/js-ipfs-unixfs/compare/ipfs-unixfs-importer@1.0.0...ipfs-unixfs-importer@1.0.1) (2020-03-03)


### Bug Fixes

* only ignore raw-leaves when file is small and metadata is present ([#44](https://github.com/ipfs/js-ipfs-unixfs/issues/44)) ([19bb45f](https://github.com/ipfs/js-ipfs-unixfs/commit/19bb45fd816d1e789e5715dfbb1988562708e76a))





# 1.0.0 (2020-02-21)

**Note:** Version bump only for package ipfs-unixfs-importer





<a name="0.45.0"></a>
# [0.45.0](https://github.com/ipfs/js-ipfs-unixfs-importer/compare/v0.44.1...v0.45.0) (2020-02-04)


### Bug Fixes

* only output unixfs things ([#49](https://github.com/ipfs/js-ipfs-unixfs-importer/issues/49)) ([8ecdcf2](https://github.com/ipfs/js-ipfs-unixfs-importer/commit/8ecdcf2))


### BREAKING CHANGES

* If your data is below the chunk size, and you have `rawLeaves` and
`reduceSingleLeafToSelf` set to true, you'll get a CID that resolves
to a bona fide UnixFS file back with metadata and all that good
stuff instead of a `dag-raw` node.



<a name="0.44.1"></a>
## [0.44.1](https://github.com/ipfs/js-ipfs-unixfs-importer/compare/v0.44.0...v0.44.1) (2020-02-03)


### Performance Improvements

* small bl ([#52](https://github.com/ipfs/js-ipfs-unixfs-importer/issues/52)) ([3d461ce](https://github.com/ipfs/js-ipfs-unixfs-importer/commit/3d461ce))



<a name="0.44.0"></a>
# [0.44.0](https://github.com/ipfs/js-ipfs-unixfs-importer/compare/v0.43.1...v0.44.0) (2020-01-15)


### Features

* allow overriding of internal functions ([#48](https://github.com/ipfs/js-ipfs-unixfs-importer/issues/48)) ([0bff5f2](https://github.com/ipfs/js-ipfs-unixfs-importer/commit/0bff5f2))



<a name="0.43.1"></a>
## [0.43.1](https://github.com/ipfs/js-ipfs-unixfs-importer/compare/v0.43.0...v0.43.1) (2020-01-09)


### Bug Fixes

* specify default codec ([4b79619](https://github.com/ipfs/js-ipfs-unixfs-importer/commit/4b79619))



<a name="0.43.0"></a>
# [0.43.0](https://github.com/ipfs/js-ipfs-unixfs-importer/compare/v0.42.0...v0.43.0) (2020-01-08)



# [0.42.0](https://github.com/ipfs/js-ipfs-unixfs-importer/compare/v0.41.0...v0.42.0) (2019-11-27)


### Performance Improvements

* avoid unnecessary buffer copy ([#40](https://github.com/ipfs/js-ipfs-unixfs-importer/issues/40)) ([b5e5b5a](https://github.com/ipfs/js-ipfs-unixfs-importer/commit/b5e5b5a15f8460c0effbedfd6aa39a1e594733df))
* concurrent file import ([#41](https://github.com/ipfs/js-ipfs-unixfs-importer/issues/41)) ([68ac8cc](https://github.com/ipfs/js-ipfs-unixfs-importer/commit/68ac8cc233dbe73fcb8244911e09ed59789cddc9)), closes [#38](https://github.com/ipfs/js-ipfs-unixfs-importer/issues/38)



<a name="0.41.0"></a>
# [0.41.0](https://github.com/ipfs/js-ipfs-unixfs-importer/compare/v0.40.0...v0.41.0) (2019-11-22)


### Features

* support storing metadata in unixfs nodes ([#39](https://github.com/ipfs/js-ipfs-unixfs-importer/issues/39)) ([a47c9ed](https://github.com/ipfs/js-ipfs-unixfs-importer/commit/a47c9ed))



# [0.40.0](https://github.com/ipfs/js-ipfs-unixfs-importer/compare/v0.39.11...v0.40.0) (2019-08-05)


### Bug Fixes

* update to newest IPLD libraries ([#37](https://github.com/ipfs/js-ipfs-unixfs-importer/issues/37)) ([f79355f](https://github.com/ipfs/js-ipfs-unixfs-importer/commit/f79355f))



## [0.39.11](https://github.com/ipfs/js-ipfs-unixfs-importer/compare/v0.39.10...v0.39.11) (2019-06-06)


### Bug Fixes

* validate rabin args ([#32](https://github.com/ipfs/js-ipfs-unixfs-importer/issues/32)) ([55c5dba](https://github.com/ipfs/js-ipfs-unixfs-importer/commit/55c5dba))



<a name="0.39.10"></a>
## [0.39.10](https://github.com/ipfs/js-ipfs-unixfs-importer/compare/v0.39.9...v0.39.10) (2019-06-04)


### Bug Fixes

* remove unused dep ([efa2ca2](https://github.com/ipfs/js-ipfs-unixfs-importer/commit/efa2ca2))


### Features

* use a rabin chunker in wasm ([#31](https://github.com/ipfs/js-ipfs-unixfs-importer/issues/31)) ([d4021db](https://github.com/ipfs/js-ipfs-unixfs-importer/commit/d4021db))



<a name="0.39.9"></a>
## [0.39.9](https://github.com/ipfs/js-ipfs-unixfs-importer/compare/v0.39.8...v0.39.9) (2019-05-24)


### Features

* adds js implementation of rabin chunker for windows and browser ([#30](https://github.com/ipfs/js-ipfs-unixfs-importer/issues/30)) ([542b3e4](https://github.com/ipfs/js-ipfs-unixfs-importer/commit/542b3e4))



<a name="0.39.8"></a>
## [0.39.8](https://github.com/ipfs/js-ipfs-unixfs-importer/compare/v0.39.7...v0.39.8) (2019-05-24)


### Bug Fixes

* make trickle dag importer compatible with go ([#29](https://github.com/ipfs/js-ipfs-unixfs-importer/issues/29)) ([01c7323](https://github.com/ipfs/js-ipfs-unixfs-importer/commit/01c7323))



<a name="0.39.7"></a>
## [0.39.7](https://github.com/ipfs/js-ipfs-unixfs-importer/compare/v0.39.6...v0.39.7) (2019-05-23)


### Bug Fixes

* remove leftpad ([#28](https://github.com/ipfs/js-ipfs-unixfs-importer/issues/28)) ([0aeb0f6](https://github.com/ipfs/js-ipfs-unixfs-importer/commit/0aeb0f6))



<a name="0.39.6"></a>
## [0.39.6](https://github.com/ipfs/js-ipfs-unixfs-importer/compare/v0.39.5...v0.39.6) (2019-05-20)


### Bug Fixes

* final trickle dag tests ([#27](https://github.com/ipfs/js-ipfs-unixfs-importer/issues/27)) ([72b8bc7](https://github.com/ipfs/js-ipfs-unixfs-importer/commit/72b8bc7))



<a name="0.39.5"></a>
## [0.39.5](https://github.com/ipfs/js-ipfs-unixfs-importer/compare/v0.39.4...v0.39.5) (2019-05-20)



<a name="0.39.4"></a>
## [0.39.4](https://github.com/ipfs/js-ipfs-unixfs-importer/compare/v0.39.3...v0.39.4) (2019-05-20)


### Bug Fixes

* add missing dependency async-iterator-all ([#26](https://github.com/ipfs/js-ipfs-unixfs-importer/issues/26)) ([83d4075](https://github.com/ipfs/js-ipfs-unixfs-importer/commit/83d4075))



<a name="0.39.3"></a>
## [0.39.3](https://github.com/ipfs/js-ipfs-unixfs-importer/compare/v0.39.2...v0.39.3) (2019-05-18)



<a name="0.39.2"></a>
## [0.39.2](https://github.com/ipfs/js-ipfs-unixfs-importer/compare/v0.39.1...v0.39.2) (2019-05-17)


### Bug Fixes

* move async-iterator-first out of dev deps ([7b76f4b](https://github.com/ipfs/js-ipfs-unixfs-importer/commit/7b76f4b))



<a name="0.39.1"></a>
## [0.39.1](https://github.com/ipfs/js-ipfs-unixfs-importer/compare/v0.39.0...v0.39.1) (2019-05-17)



<a name="0.39.0"></a>
# [0.39.0](https://github.com/ipfs/js-ipfs-unixfs-importer/compare/v0.38.5...v0.39.0) (2019-05-17)


### Features

* switch to async await ([#24](https://github.com/ipfs/js-ipfs-unixfs-importer/issues/24)) ([2a40ecb](https://github.com/ipfs/js-ipfs-unixfs-importer/commit/2a40ecb))



<a name="0.38.5"></a>
## [0.38.5](https://github.com/ipfs/js-ipfs-unixfs-importer/compare/v0.38.4...v0.38.5) (2019-03-18)



<a name="0.38.4"></a>
## [0.38.4](https://github.com/ipfs/js-ipfs-unixfs-importer/compare/v0.38.3...v0.38.4) (2019-01-18)



<a name="0.38.3"></a>
## [0.38.3](https://github.com/ipfs/js-ipfs-unixfs-importer/compare/v0.38.2...v0.38.3) (2019-01-16)


### Bug Fixes

* increase test timeouts for sharding ([#18](https://github.com/ipfs/js-ipfs-unixfs-importer/issues/18)) ([bc35f6f](https://github.com/ipfs/js-ipfs-unixfs-importer/commit/bc35f6f))



<a name="0.38.2"></a>
## [0.38.2](https://github.com/ipfs/js-ipfs-unixfs-importer/compare/v0.38.1...v0.38.2) (2019-01-14)



<a name="0.38.1"></a>
## [0.38.1](https://github.com/ipfs/js-ipfs-unixfs-importer/compare/v0.38.0...v0.38.1) (2019-01-14)


### Bug Fixes

* turn non-function progress callback into a noop ([#16](https://github.com/ipfs/js-ipfs-unixfs-importer/issues/16)) ([6d2c15d](https://github.com/ipfs/js-ipfs-unixfs-importer/commit/6d2c15d))



<a name="0.38.0"></a>
# [0.38.0](https://github.com/ipfs/js-ipfs-unixfs-importer/compare/v0.37.3...v0.38.0) (2019-01-04)


### Bug Fixes

* pull-stream/throughs/through is not pull-through ([df0abfa](https://github.com/ipfs/js-ipfs-unixfs-importer/commit/df0abfa))


### Performance Improvements

* do not create new buffers ([4ef5dbc](https://github.com/ipfs/js-ipfs-unixfs-importer/commit/4ef5dbc))
* switch out pull-block for bl ([#12](https://github.com/ipfs/js-ipfs-unixfs-importer/issues/12)) ([4e5b618](https://github.com/ipfs/js-ipfs-unixfs-importer/commit/4e5b618))
* write files in parallel chunks, use a through instead of a map ([6a86d55](https://github.com/ipfs/js-ipfs-unixfs-importer/commit/6a86d55))



<a name="0.37.3"></a>
## [0.37.3](https://github.com/ipfs/js-ipfs-unixfs-importer/compare/v0.37.2...v0.37.3) (2018-12-19)


### Bug Fixes

* increase sharding timeouts ([69210b6](https://github.com/ipfs/js-ipfs-unixfs-importer/commit/69210b6))



<a name="0.37.2"></a>
## [0.37.2](https://github.com/ipfs/js-ipfs-unixfs-importer/compare/v0.37.1...v0.37.2) (2018-12-04)


### Bug Fixes

* fix regex to match files with square brackets ([986f945](https://github.com/ipfs/js-ipfs-unixfs-importer/commit/986f945))



<a name="0.37.1"></a>
## [0.37.1](https://github.com/ipfs/js-ipfs-unixfs-importer/compare/v0.37.0...v0.37.1) (2018-12-03)


### Performance Improvements

* deep require pull stream modules ([092b5b4](https://github.com/ipfs/js-ipfs-unixfs-importer/commit/092b5b4))



<a name="0.37.0"></a>
# [0.37.0](https://github.com/ipfs/js-ipfs-unixfs-importer/compare/v0.36.0...v0.37.0) (2018-11-26)


### Features

* export hash function from sharding ([7e24107](https://github.com/ipfs/js-ipfs-unixfs-importer/commit/7e24107))



<a name="0.36.0"></a>
# [0.36.0](https://github.com/ipfs/js-ipfs-unixfs-importer/compare/v0.34.0...v0.36.0) (2018-11-23)


### Bug Fixes

* support slashes in filenames ([3171fab](https://github.com/ipfs/js-ipfs-unixfs-importer/commit/3171fab))


### Features

* split hamt out into separate module, closes [#1](https://github.com/ipfs/js-ipfs-unixfs-importer/issues/1) ([bf216a9](https://github.com/ipfs/js-ipfs-unixfs-importer/commit/bf216a9))



<a name="0.34.0"></a>
# [0.34.0](https://github.com/ipfs/js-ipfs-unixfs-engine/compare/v0.33.0...v0.34.0) (2018-11-12)


### Bug Fixes

* updates ipld-dag-pb dep to version without .cid properties ([aa61cce](https://github.com/ipfs/js-ipfs-unixfs-engine/commit/aa61cce))



<a name="0.33.0"></a>
# [0.33.0](https://github.com/ipfs/js-ipfs-unixfs-engine/compare/v0.32.8...v0.33.0) (2018-10-27)


### Bug Fixes

* fixes [#230](https://github.com/ipfs/js-ipfs-unixfs-engine/issues/230) by returning a through stream that emits the error instead of throwing it ([fdd8429](https://github.com/ipfs/js-ipfs-unixfs-engine/commit/fdd8429))



<a name="0.32.8"></a>
## [0.32.8](https://github.com/ipfs/js-ipfs-unixfs-engine/compare/v0.32.7...v0.32.8) (2018-10-25)



<a name="0.32.7"></a>
## [0.32.7](https://github.com/ipfs/js-ipfs-unixfs-engine/compare/v0.32.6...v0.32.7) (2018-10-12)


### Bug Fixes

* return correct chunks of streams, fixes [#229](https://github.com/ipfs/js-ipfs-unixfs-engine/issues/229) ([362c685](https://github.com/ipfs/js-ipfs-unixfs-engine/commit/362c685))
* skip rabin tests on windows ([ea9e3c3](https://github.com/ipfs/js-ipfs-unixfs-engine/commit/ea9e3c3))



<a name="0.32.6"></a>
## [0.32.6](https://github.com/ipfs/js-ipfs-unixfs-engine/compare/v0.32.5...v0.32.6) (2018-10-12)


### Bug Fixes

* do not use cid property of DAGNodes just yet ([7a2a308](https://github.com/ipfs/js-ipfs-unixfs-engine/commit/7a2a308))



<a name="0.32.5"></a>
## [0.32.5](https://github.com/ipfs/js-ipfs-unixfs-engine/compare/v0.32.4...v0.32.5) (2018-10-12)


### Bug Fixes

* do not overwrite cid property of DAGNodes ([c2e38ae](https://github.com/ipfs/js-ipfs-unixfs-engine/commit/c2e38ae))
* make sure errors from unmarshalling are caught ([8b2335c](https://github.com/ipfs/js-ipfs-unixfs-engine/commit/8b2335c))



<a name="0.32.4"></a>
## [0.32.4](https://github.com/ipfs/js-ipfs-unixfs-engine/compare/v0.32.3...v0.32.4) (2018-08-23)


### Bug Fixes

* build & export interop with go-ipfs for small file raw leaves ([11885fa](https://github.com/ipfs/js-ipfs-unixfs-engine/commit/11885fa))



<a name="0.32.3"></a>
## [0.32.3](https://github.com/ipfs/js-ipfs-unixfs-engine/compare/v0.32.2...v0.32.3) (2018-08-21)


### Bug Fixes

* import with CID version 1 ([6ef929d](https://github.com/ipfs/js-ipfs-unixfs-engine/commit/6ef929d))
* typo ([c5cb38b](https://github.com/ipfs/js-ipfs-unixfs-engine/commit/c5cb38b))



<a name="0.32.2"></a>
## [0.32.2](https://github.com/ipfs/js-ipfs-unixfs-engine/compare/v0.32.1...v0.32.2) (2018-08-11)


### Bug Fixes

* make rabin an optional dependency ([bef3152](https://github.com/ipfs/js-ipfs-unixfs-engine/commit/bef3152))
* skip first hash algorithm as it is no longer valid ([0b84b76](https://github.com/ipfs/js-ipfs-unixfs-engine/commit/0b84b76)), closes [js-multihash#57](https://github.com/js-multihash/issues/57)



<a name="0.32.1"></a>
## [0.32.1](https://github.com/ipfs/js-ipfs-unixfs-engine/compare/v0.32.0...v0.32.1) (2018-08-08)


### Bug Fixes

* do not emit empty buffers for non-empty files ([ccc4ad2](https://github.com/ipfs/js-ipfs-unixfs-engine/commit/ccc4ad2))



<a name="0.32.0"></a>
# [0.32.0](https://github.com/ipfs/js-ipfs-unixfs-engine/compare/v0.31.3...v0.32.0) (2018-08-08)


### Features

* **importer:** add rabin fingerprinting chunk algorithm ([83a5feb](https://github.com/ipfs/js-ipfs-unixfs-engine/commit/83a5feb)), closes [ipfs/js-ipfs#1283](https://github.com/ipfs/js-ipfs/issues/1283)



<a name="0.31.3"></a>
## [0.31.3](https://github.com/ipfs/js-ipfs-unixfs-engine/compare/v0.31.2...v0.31.3) (2018-07-24)


### Bug Fixes

* return cids from builder ([0d3d3d8](https://github.com/ipfs/js-ipfs-unixfs-engine/commit/0d3d3d8))



<a name="0.31.2"></a>
## [0.31.2](https://github.com/ipfs/js-ipfs-unixfs-engine/compare/v0.31.1...v0.31.2) (2018-07-20)



<a name="0.31.1"></a>
## [0.31.1](https://github.com/ipfs/js-ipfs-unixfs-engine/compare/v0.31.0...v0.31.1) (2018-07-19)



<a name="0.31.0"></a>
# [0.31.0](https://github.com/ipfs/js-ipfs-unixfs-engine/compare/v0.30.1...v0.31.0) (2018-07-19)



<a name="0.30.1"></a>
## [0.30.1](https://github.com/ipfs/js-ipfs-unixfs-engine/compare/v0.30.0...v0.30.1) (2018-07-19)


### Features

* support --raw-leaves ([7a29d83](https://github.com/ipfs/js-ipfs-unixfs-engine/commit/7a29d83)), closes [ipfs/js-ipfs#1432](https://github.com/ipfs/js-ipfs/issues/1432)



<a name="0.30.0"></a>
# [0.30.0](https://github.com/ipfs/js-ipfs-unixfs-engine/compare/v0.29.0...v0.30.0) (2018-06-12)



<a name="0.29.0"></a>
# [0.29.0](https://github.com/ipfs/js-ipfs-unixfs-engine/compare/v0.28.1...v0.29.0) (2018-04-23)



<a name="0.28.1"></a>
## [0.28.1](https://github.com/ipfs/js-ipfs-unixfs-engine/compare/v0.28.0...v0.28.1) (2018-04-12)



<a name="0.28.0"></a>
# [0.28.0](https://github.com/ipfs/js-ipfs-unixfs-engine/compare/v0.27.0...v0.28.0) (2018-04-10)



<a name="0.27.0"></a>
# [0.27.0](https://github.com/ipfs/js-ipfs-unixfs-engine/compare/v0.26.0...v0.27.0) (2018-03-27)


### Features

* exporter - support slicing streams stored in deeply nested DAGs ([#208](https://github.com/ipfs/js-ipfs-unixfs-engine/issues/208)) ([8568cd5](https://github.com/ipfs/js-ipfs-unixfs-engine/commit/8568cd5))



<a name="0.26.0"></a>
# [0.26.0](https://github.com/ipfs/js-ipfs-unixfs-engine/compare/v0.25.0...v0.26.0) (2018-03-22)


### Features

* Adds begin/end byte slices to exporter ([#207](https://github.com/ipfs/js-ipfs-unixfs-engine/issues/207)) ([8e11d77](https://github.com/ipfs/js-ipfs-unixfs-engine/commit/8e11d77))



<a name="0.25.0"></a>
# [0.25.0](https://github.com/ipfs/js-ipfs-unixfs-engine/compare/v0.24.4...v0.25.0) (2018-03-20)


### Features

* Add reader to read files or part of files as streams ([833accf](https://github.com/ipfs/js-ipfs-unixfs-engine/commit/833accf))



<a name="0.24.4"></a>
## [0.24.4](https://github.com/ipfs/js-ipfs-unixfs-engine/compare/v0.24.3...v0.24.4) (2018-02-27)


### Bug Fixes

* use "ipld" instead of "ipld-resolver" ([f4de206](https://github.com/ipfs/js-ipfs-unixfs-engine/commit/f4de206))



<a name="0.24.3"></a>
## [0.24.3](https://github.com/ipfs/js-ipfs-unixfs-engine/compare/v0.24.2...v0.24.3) (2018-02-27)



<a name="0.24.2"></a>
## [0.24.2](https://github.com/ipfs/js-ipfs-unixfs-engine/compare/v0.24.1...v0.24.2) (2017-12-15)



<a name="0.24.1"></a>
## [0.24.1](https://github.com/ipfs/js-ipfs-unixfs-engine/compare/v0.24.0...v0.24.1) (2017-11-12)



<a name="0.24.0"></a>
# [0.24.0](https://github.com/ipfs/js-ipfs-unixfs-engine/compare/v0.23.1...v0.24.0) (2017-11-12)


### Features

* exporter maxDepth ([#197](https://github.com/ipfs/js-ipfs-unixfs-engine/issues/197)) ([211e4e3](https://github.com/ipfs/js-ipfs-unixfs-engine/commit/211e4e3))



<a name="0.23.1"></a>
## [0.23.1](https://github.com/ipfs/js-ipfs-unixfs-engine/compare/v0.23.0...v0.23.1) (2017-11-10)


### Features

* windows interop ([#195](https://github.com/ipfs/js-ipfs-unixfs-engine/issues/195)) ([aa21ff3](https://github.com/ipfs/js-ipfs-unixfs-engine/commit/aa21ff3))



<a name="0.23.0"></a>
# [0.23.0](https://github.com/ipfs/js-ipfs-unixfs-engine/compare/v0.22.5...v0.23.0) (2017-11-07)


### Features

* Include hash field for exported files ([#191](https://github.com/ipfs/js-ipfs-unixfs-engine/issues/191)) ([8b13957](https://github.com/ipfs/js-ipfs-unixfs-engine/commit/8b13957))



<a name="0.22.5"></a>
## [0.22.5](https://github.com/ipfs/js-ipfs-unixfs-engine/compare/v0.22.4...v0.22.5) (2017-09-08)


### Features

* Use passed cidVersion option when writing to storage ([#185](https://github.com/ipfs/js-ipfs-unixfs-engine/issues/185)) ([0cd2d60](https://github.com/ipfs/js-ipfs-unixfs-engine/commit/0cd2d60))



<a name="0.22.4"></a>
## [0.22.4](https://github.com/ipfs/js-ipfs-unixfs-engine/compare/v0.22.3...v0.22.4) (2017-09-08)


### Features

* allow specify hash algorithm for large files ([#184](https://github.com/ipfs/js-ipfs-unixfs-engine/issues/184)) ([69915da](https://github.com/ipfs/js-ipfs-unixfs-engine/commit/69915da))



<a name="0.22.3"></a>
## [0.22.3](https://github.com/ipfs/js-ipfs-unixfs-engine/compare/v0.22.2...v0.22.3) (2017-09-07)



<a name="0.22.2"></a>
## [0.22.2](https://github.com/ipfs/js-ipfs-unixfs-engine/compare/v0.22.1...v0.22.2) (2017-09-07)


### Features

* Add `onlyHash` option ([#183](https://github.com/ipfs/js-ipfs-unixfs-engine/issues/183)) ([7450a65](https://github.com/ipfs/js-ipfs-unixfs-engine/commit/7450a65))
* adds call to progress bar function ([#179](https://github.com/ipfs/js-ipfs-unixfs-engine/issues/179)) ([ac6f722](https://github.com/ipfs/js-ipfs-unixfs-engine/commit/ac6f722))



<a name="0.22.1"></a>
## [0.22.1](https://github.com/ipfs/js-ipfs-unixfs-engine/compare/v0.22.0...v0.22.1) (2017-09-04)



<a name="0.22.0"></a>
# [0.22.0](https://github.com/ipfs/js-ipfs-unixfs-engine/compare/v0.21.0...v0.22.0) (2017-07-23)



<a name="0.21.0"></a>
# [0.21.0](https://github.com/ipfs/js-ipfs-unixfs-engine/compare/v0.20.0...v0.21.0) (2017-07-04)



<a name="0.20.0"></a>
# [0.20.0](https://github.com/ipfs/js-ipfs-unixfs-engine/compare/v0.19.2...v0.20.0) (2017-06-16)


### Features

* subtree support ([#175](https://github.com/ipfs/js-ipfs-unixfs-engine/issues/175)) ([16b788c](https://github.com/ipfs/js-ipfs-unixfs-engine/commit/16b788c))



<a name="0.19.2"></a>
## [0.19.2](https://github.com/ipfs/js-ipfs-unixfs-engine/compare/v0.19.1...v0.19.2) (2017-05-25)


### Bug Fixes

* **package:** update cids to version 0.5.0 ([59d6d0a](https://github.com/ipfs/js-ipfs-unixfs-engine/commit/59d6d0a))


### Features

* dag-api direct support ([adaeb37](https://github.com/ipfs/js-ipfs-unixfs-engine/commit/adaeb37))



<a name="0.19.1"></a>
## [0.19.1](https://github.com/ipfs/js-ipfs-unixfs-engine/compare/v0.19.0...v0.19.1) (2017-03-29)


### Bug Fixes

* adding a dir: leaf node gets replaced with dir if necessary ([1d682ec](https://github.com/ipfs/js-ipfs-unixfs-engine/commit/1d682ec))



<a name="0.19.0"></a>
# [0.19.0](https://github.com/ipfs/js-ipfs-unixfs-engine/compare/v0.18.0...v0.19.0) (2017-03-24)


### Bug Fixes

* breaking the stack when importing ([993f746](https://github.com/ipfs/js-ipfs-unixfs-engine/commit/993f746))
* passing browser tests ([29b2740](https://github.com/ipfs/js-ipfs-unixfs-engine/commit/29b2740))
* using correct murmur3 codec name ([295d86e](https://github.com/ipfs/js-ipfs-unixfs-engine/commit/295d86e))
* using the new IPLD API ([a80f4d8](https://github.com/ipfs/js-ipfs-unixfs-engine/commit/a80f4d8))



<a name="0.18.0"></a>
# [0.18.0](https://github.com/ipfs/js-ipfs-unixfs-engine/compare/v0.17.0...v0.18.0) (2017-03-22)


### Bug Fixes

* **package:** update ipld-dag-pb to version 0.10.0 ([#154](https://github.com/ipfs/js-ipfs-unixfs-engine/issues/154)) ([304ff25](https://github.com/ipfs/js-ipfs-unixfs-engine/commit/304ff25))
* **package:** update pull-pause to version 0.0.1 ([#153](https://github.com/ipfs/js-ipfs-unixfs-engine/issues/153)) ([4dd2143](https://github.com/ipfs/js-ipfs-unixfs-engine/commit/4dd2143))


### Features

* upgrade to the next version of ipfs-block and blockservice ([0ca25b2](https://github.com/ipfs/js-ipfs-unixfs-engine/commit/0ca25b2))



<a name="0.17.0"></a>
# [0.17.0](https://github.com/ipfs/js-ipfs-unixfs-engine/compare/v0.16.1...v0.17.0) (2017-02-08)


### Features

* update to latest ipld-resolver ([#137](https://github.com/ipfs/js-ipfs-unixfs-engine/issues/137)) ([211dfb6](https://github.com/ipfs/js-ipfs-unixfs-engine/commit/211dfb6))



<a name="0.16.1"></a>
## [0.16.1](https://github.com/ipfs/js-ipfs-unixfs-engine/compare/v0.16.0...v0.16.1) (2017-02-02)


### Bug Fixes

* exporter: recurse correctly into subdirs ([#136](https://github.com/ipfs/js-ipfs-unixfs-engine/issues/136)) ([69c0d04](https://github.com/ipfs/js-ipfs-unixfs-engine/commit/69c0d04))



<a name="0.16.0"></a>
# [0.16.0](https://github.com/ipfs/js-ipfs-unixfs-engine/compare/v0.15.4...v0.16.0) (2017-02-02)


### Bug Fixes

* **package:** update is-ipfs to version 0.3.0 ([#134](https://github.com/ipfs/js-ipfs-unixfs-engine/issues/134)) ([0063f9d](https://github.com/ipfs/js-ipfs-unixfs-engine/commit/0063f9d))



<a name="0.15.4"></a>
## [0.15.4](https://github.com/ipfs/js-ipfs-unixfs-engine/compare/v0.15.3...v0.15.4) (2017-01-31)


### Bug Fixes

* case for empty file ([#132](https://github.com/ipfs/js-ipfs-unixfs-engine/issues/132)) ([fee55d1](https://github.com/ipfs/js-ipfs-unixfs-engine/commit/fee55d1))



<a name="0.15.3"></a>
## [0.15.3](https://github.com/ipfs/js-ipfs-unixfs-engine/compare/v0.15.2...v0.15.3) (2017-01-30)


### Bug Fixes

* expect empty stream to not generate any nodes ([#131](https://github.com/ipfs/js-ipfs-unixfs-engine/issues/131)) ([7b054b6](https://github.com/ipfs/js-ipfs-unixfs-engine/commit/7b054b6))



<a name="0.15.2"></a>
## [0.15.2](https://github.com/ipfs/js-ipfs-unixfs-engine/compare/v0.15.1...v0.15.2) (2017-01-30)


### Bug Fixes

* stop export visitor from trying to resolve leaf object ([#130](https://github.com/ipfs/js-ipfs-unixfs-engine/issues/130)) ([651f113](https://github.com/ipfs/js-ipfs-unixfs-engine/commit/651f113))



<a name="0.15.1"></a>
## [0.15.1](https://github.com/ipfs/js-ipfs-unixfs-engine/compare/v0.15.0...v0.15.1) (2017-01-29)


### Bug Fixes

* **package:** update cids to version 0.4.0 ([#122](https://github.com/ipfs/js-ipfs-unixfs-engine/issues/122)) ([65a6759](https://github.com/ipfs/js-ipfs-unixfs-engine/commit/65a6759))



<a name="0.15.0"></a>
# [0.15.0](https://github.com/ipfs/js-ipfs-unixfs-engine/compare/v0.14.2...v0.15.0) (2017-01-11)



<a name="0.14.2"></a>
## [0.14.2](https://github.com/ipfs/js-ipfs-unixfs-engine/compare/v0.14.1...v0.14.2) (2016-12-13)



<a name="0.14.1"></a>
## [0.14.1](https://github.com/ipfs/js-ipfs-unixfs-engine/compare/v0.14.0...v0.14.1) (2016-12-08)



<a name="0.14.0"></a>
# [0.14.0](https://github.com/ipfs/js-ipfs-unixfs-engine/compare/v0.13.0...v0.14.0) (2016-11-24)


### Features

* upgrade to latest dag-pb API ([#88](https://github.com/ipfs/js-ipfs-unixfs-engine/issues/88)) ([51d1245](https://github.com/ipfs/js-ipfs-unixfs-engine/commit/51d1245))



<a name="0.13.0"></a>
# [0.13.0](https://github.com/ipfs/js-ipfs-unixfs-engine/compare/v0.12.0...v0.13.0) (2016-11-03)



<a name="0.12.0"></a>
# [0.12.0](https://github.com/ipfs/js-ipfs-unixfs-engine/compare/v0.11.4...v0.12.0) (2016-10-28)


### Bug Fixes

* **exporter:** add some parallel fetching of blocks where possible ([43503d4](https://github.com/ipfs/js-ipfs-unixfs-engine/commit/43503d4))


### Features

* migrate importer to use IPLD Resolver and the new IPLD format ([89c3602](https://github.com/ipfs/js-ipfs-unixfs-engine/commit/89c3602))



<a name="0.11.4"></a>
## [0.11.4](https://github.com/ipfs/js-ipfs-unixfs-engine/compare/v0.11.3...v0.11.4) (2016-09-11)


### Features

* **exporter:** implement recursive file export ([68e09a7](https://github.com/ipfs/js-ipfs-unixfs-engine/commit/68e09a7))



<a name="0.11.3"></a>
## [0.11.3](https://github.com/ipfs/js-ipfs-unixfs-engine/compare/v0.11.2...v0.11.3) (2016-09-09)


### Features

* **exporter:** return file sizes ([73cf78a](https://github.com/ipfs/js-ipfs-unixfs-engine/commit/73cf78a))



<a name="0.11.2"></a>
## [0.11.2](https://github.com/ipfs/js-ipfs-unixfs-engine/compare/v0.11.1...v0.11.2) (2016-09-09)



<a name="0.11.1"></a>
## [0.11.1](https://github.com/ipfs/js-ipfs-unixfs-engine/compare/v0.11.0...v0.11.1) (2016-09-09)



<a name="0.11.0"></a>
# [0.11.0](https://github.com/ipfs/js-ipfs-unixfs-engine/compare/v0.10.2...v0.11.0) (2016-09-08)


### Bug Fixes

* **tests:** ignore ordering ([f8d1b2a](https://github.com/ipfs/js-ipfs-unixfs-engine/commit/f8d1b2a))



<a name="0.10.2"></a>
## [0.10.2](https://github.com/ipfs/js-ipfs-unixfs-engine/compare/v0.10.1...v0.10.2) (2016-08-09)



<a name="0.10.1"></a>
## [0.10.1](https://github.com/ipfs/js-ipfs-unixfs-engine/compare/v0.10.0...v0.10.1) (2016-08-09)



<a name="0.10.0"></a>
# [0.10.0](https://github.com/ipfs/js-ipfs-unixfs-engine/compare/v0.9.0...v0.10.0) (2016-06-28)



<a name="0.9.0"></a>
# [0.9.0](https://github.com/ipfs/js-ipfs-unixfs-engine/compare/v0.8.0...v0.9.0) (2016-05-27)



<a name="0.8.0"></a>
# [0.8.0](https://github.com/ipfs/js-ipfs-unixfs-engine/compare/v0.7.0...v0.8.0) (2016-05-21)



<a name="0.7.0"></a>
# [0.7.0](https://github.com/ipfs/js-ipfs-unixfs-engine/compare/v0.6.1...v0.7.0) (2016-05-21)



<a name="0.6.1"></a>
## [0.6.1](https://github.com/ipfs/js-ipfs-unixfs-engine/compare/v0.6.0...v0.6.1) (2016-05-05)



<a name="0.6.0"></a>
# [0.6.0](https://github.com/ipfs/js-ipfs-unixfs-engine/compare/v0.5.0...v0.6.0) (2016-05-03)



<a name="0.5.0"></a>
# [0.5.0](https://github.com/ipfs/js-ipfs-unixfs-engine/compare/v0.4.5...v0.5.0) (2016-04-26)



<a name="0.4.5"></a>
## [0.4.5](https://github.com/ipfs/js-ipfs-unixfs-engine/compare/v0.4.4...v0.4.5) (2016-04-24)



<a name="0.4.4"></a>
## [0.4.4](https://github.com/ipfs/js-ipfs-unixfs-engine/compare/v0.4.3...v0.4.4) (2016-04-24)



<a name="0.4.3"></a>
## [0.4.3](https://github.com/ipfs/js-ipfs-unixfs-engine/compare/v0.4.2...v0.4.3) (2016-04-24)


### Bug Fixes

* clean up dependencies ([a3bee40](https://github.com/ipfs/js-ipfs-unixfs-engine/commit/a3bee40))
* **importer:** cleanup smaller issues ([eab17fe](https://github.com/ipfs/js-ipfs-unixfs-engine/commit/eab17fe))



<a name="0.4.2"></a>
## [0.4.2](https://github.com/ipfs/js-ipfs-unixfs-engine/compare/v0.4.1...v0.4.2) (2016-04-19)



<a name="0.4.1"></a>
## [0.4.1](https://github.com/ipfs/js-ipfs-unixfs-engine/compare/v0.4.0...v0.4.1) (2016-04-19)



<a name="0.4.0"></a>
# [0.4.0](https://github.com/ipfs/js-ipfs-unixfs-engine/compare/v0.3.3...v0.4.0) (2016-04-19)



<a name="0.3.3"></a>
## [0.3.3](https://github.com/ipfs/js-ipfs-unixfs-engine/compare/v0.3.2...v0.3.3) (2016-03-22)



<a name="0.3.2"></a>
## [0.3.2](https://github.com/ipfs/js-ipfs-unixfs-engine/compare/v0.3.1...v0.3.2) (2016-03-22)



<a name="0.3.1"></a>
## [0.3.1](https://github.com/ipfs/js-ipfs-unixfs-engine/compare/v0.3.0...v0.3.1) (2016-03-22)



<a name="0.3.0"></a>
# [0.3.0](https://github.com/ipfs/js-ipfs-unixfs-engine/compare/v0.2.0...v0.3.0) (2016-03-21)



<a name="0.2.0"></a>
# [0.2.0](https://github.com/ipfs/js-ipfs-unixfs-engine/compare/v0.1.0...v0.2.0) (2016-02-17)



<a name="0.1.0"></a>
# 0.1.0 (2016-02-12)
