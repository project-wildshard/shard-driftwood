# Shard product coverage

> Written by: Codex

> **State:** in progress 2026-11-08: installed product coverage.

| Row | Work | Done when | State |
|---|---|---|---|
| PC1 | **Installed product admission, boot, walk and save continuation** |  | open: CI-only outer-edge proof; 9.5 second cap per product |
| PC2 | **Ring 3 candidate** |  | open: Full commit dispatch overrides all engine dependency edges and runs build plus own tests |
| PC3 | **Cooked server play** |  | open: Actual cold cook, castaway approach/talk, chest/flint and five identical resumed ticks use only hash-verified server-pack files. Ring 2: 36.18 s cook, 39.52 s case locally |
| PC4 | **Cook size ceiling** |  | open: the real cook emits manifests, without an invented wire threshold |
| PC5 | **Client title to play** |  | open: requires the installed dev-client path, not this server proof |
| PC6 | **Authored quest, fight and traversal tapes** |  | open: Partly open. Done 2026-11-12 (meta DRF-1, SH-drift-2): `test/ci/lookout-journey.test.mjs` runs pier, Wendell, chest flint, the headland plank trail, the lookout stair, then the beacon and the Lookout shard, on page inputs only (about 3,700 ticks, 1.4 s locally). Cave done 2026-11-12 (meta DRF-2, SH-drift-3 first leg): `test/ci/cave-journey.test.mjs` walks to Wreck Cove, shoves the tide barrel onto one plate, stands on the other and takes the Sea Cave shard through the latched gate (about 4,600 ticks). Wreck done 2026-11-12 (meta DRF-2, SH-drift-3 second leg): `test/ci/wreck-journey.test.mjs` goes down into the hold, beats the drowned sailor with clicks on him, takes his key, works the pump and the winch and opens the strongbox for the Wreck shard (about 4,300 ticks). Shrine and captain done 2026-11-12 (meta DRF-2, SH-drift-3 last legs): `test/ci/shrine-journey.test.mjs` earns all three shards in one run, is refused at the altar with two, sets it with three and beats the Drowned Captain by clicks (about 19,900 ticks). Zipline done 2026-11-12 (meta SH-drift-1 cable leg): `test/ci/zipline-journey.test.mjs` walks over the headland onto the launch deck, is refused from the lookout's foot, rides the cable down to the beach on one [E] press (279 ticks, raising `used:zipline` only at the foot) and walks on into Wreck Cove (about 4,500 ticks) |
| PC7 | **Rope bridge has no server deck (NL5)** |  | open: owned by meta NET-LAG NL5. Repro: the skipped leg in `test/ci/lookout-journey.test.mjs`. Walking the `bridge` route from (15.29, 13.29) toward (23.99, 21.99) drops the player to y −1.3 in the gully. Downward rays find no collider between the authored ends (16, 14) and (32, 30); the page has planks there. Unskip that leg when NL5 lands |
| PC8 | **Goldens and GPU** |  | open: Existing graphical owner and Mac mini; outside this lane |

New coverage stays outside hooks under J186. Nothing uploads or deploys.
