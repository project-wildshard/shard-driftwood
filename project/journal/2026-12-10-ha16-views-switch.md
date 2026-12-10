# HA16: the flocks' view module wired, behind a switch (lane ha-zones, w1-driftwood)

d9662c3 proved `behaviour/flocks.as` frame by frame against the engine's flock law, but left the wiring held: it needs
format 0.104's view sounds and flock tints, which sdk 0.10.5 can't build. Wave 1 flips it with sdk 0.10.7, so the
wiring lands now behind switch `views` (`generators/haPorts.ts`, `WS_HA_PORTS=views`). Off, the build is byte for byte
the shipped one (same shard file hash, 7ffaafe0).

On, `generators/output.ts`:

- compiles the module at build (`flockViews.ts` `driftwoodFlockModule`, cached on the source and on the data file's
  hash, so a moved row recompiles it) and ships it as `views/flocks.wasm`, a `view/modules` row and a `view.program`
  row `flocks` with `flockViewRows()` (the gulls' call as a view sound);
- adds the reef fish school's own `ambient-flock` stage (`driftwood.fish`: slot `reef-fish`, the still kit look, its 28
  tints), which the module's second batch moves;
- drops `world.ambient-life`, the quest page's `ambient: driftwood.gulls`, `actors/page-life.json` and
  `look/fish-draw.json` (`look/gull-draw.json` stays: the Explorer's gull card reads it);
- charges the module's two pages to the library budget (`shardfile.ts`; format 0.109's admission refused the first cut
  for understating it).

## Proof, on linked checkouts

A scratch clone (`tmp/ha-zones/linked`) on sharddev main recompiled against format 0.109.0 (the build bundle carries its
own format) and engine `plan/w1-engine` eef2a69d6 (`.worktrees/ha-zones`). Both builds valid; on is 562 files, off 563.

- `test/driftwood-flock-view.test.ts` with `WS_VIEW_LANE` at that engine's lane: 2400 frames of a walk, every copy's
  matrix and pose lanes and every call equal to the engine's flock law, and the new gated case (`WS_FLOCK_PRODUCT`):
  the views build carries this exact module (bytes equal), the program's rows, the fish stage's tints, no page life.
- `src/scripts/ha-port-compare.mjs` (now prints the engine sha; falls back to the package's rapier in a fresh
  worktree), camps and views on against off, same engine eef2a69d6: the walk tape plus 1200 ticks equal every tick;
  herd 0 (30 blows), herd 7 and the Captain's pool equal every tick; herd 6's brawl as in the camps journal (creation
  order, 23 vs 25 blows).
- `test/ci/declared-roster.test.mjs` passes on the camps build with that engine: the skin-rig refusal is gone.

Not done here: a browser look at the drawn fish. The ambient-flock stage draws the slot with the lent still kit look,
where page life drew a posed library in the same look; whether the swim lane reads the same is a staging walk's call
at the flip (Wave 1's bar). At the flip: add `camps` and `views` to `ON`, refresh the walk tape's checkpoint and the hero.
