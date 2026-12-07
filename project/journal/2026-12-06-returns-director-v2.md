# The returns and the finale director move to ABI v2 (WASM-HOST H13)

opus-wasm-core's share of H13: every Driftwood script on v2, ready for
the cutover (no release here; the shard ships with H19).

- sdk 0.9.17 (the injected `compileReturnProjection` and
  `compileNumericScript`).
- The returns (`behaviour/returns.as`) compile as a v2 projection, as
  shard-nalati's kokpar and weather do. The ABI-1 row and module stay
  only as the witness the v2 module names (`returns-witness.bin`).
  `actors/return-scripts` lists the projection alone
  (`driftwood.returns.projection`), and every written program
  (`sim/returns.json`, `poses/monkey.json`, the perch body) carries
  `v2`. The v2 miss round asks ground heights speculatively, so the
  returns-author dry place takes a few more ground samples.
- The finale director (`behaviour/director.as`) is the numeric frame
  port the engine already proves against the v0 build
  (`test/fixtures/numeric-ports/director.v2.as`, script-director-v2):
  its globals are state slots. Its contract rides in `sim/modules`;
  `data/director.json` and `finaleStages.json` name the new hash. The
  unwired shadow (`directorV2.as`, `director-shadow.test.mjs`) is gone;
  `test/ci/director-v2.test.mjs` plays the finale beats through the
  real DirectorLane across a restore.
- Guards copied from shard-nalati: `test/projection-layouts.test.ts`
  (each projection lays out inside its pages) and
  `test/return-programs-v2.test.ts` (each written program carries v2;
  the rows refuse metadata without it).
- The CI21 program-files case lends the witness and the projection;
  its binding is rebound with a case note.
- Proof: engine's script-parity (H23) and script-abi-census on the
  local pin: Driftwood's census is empty but for the decision rows,
  which move to 2.0 with sdk 0.9.18 (their scenario harness).

## Later: the barrel and captain decisions move to ABI v2

- sdk 0.9.18 (its disk scenario harness admits a '2.0' decision row).
- `driftwood.barrels` and `driftwood.captain.decision` are '2.0' rows;
  their AssemblyScript is unchanged. The barrel golden fixture
  (`test/fixtures/species-barrel-author-original.json`) carries the new
  row and is rebound in `test/ci21-wire-ports.json` with that note.
- `test/script-abi.test.ts` (R2-09) admits each source under '1.0' and
  '2.0'.
- Proof: engine script-parity (H23) and script-abi-census on a local
  pin; driftwood-isle's census is empty. Vitest and the CI node tests
  (journeys, cook-play, director-v2) pass.

## Later: the returns ship no witness (sdk 0.9.19)

- sdk 0.9.19's projection compiler returns the shipped programme, whose
  script names the v2 module, and no ABI-1 witness. The returns now
  ship one module: `behaviour/returns-witness.bin` and the v2 blob's
  dependency on it go, and the test fixture lends only the projection.
- The CI21 candidate case drops its witness checks (the projection's
  stay) and is rebound with that note.
- Proof before 0.9.19 (sdk linked from sharddev main `d8709480`):
  engine main `7ad5d9804`, which admits witness-free programmes, runs
  the census (empty), script-parity (H23) and the Driftwood pin tests
  (captain chapter, boat, declared creatures) on this build.
