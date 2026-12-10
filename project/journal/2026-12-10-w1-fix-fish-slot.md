# Wave 1 fix: the fish stage names a declared draw, views on (lane w1-fix)

w1-ship held `views` off: upload's prepare (phone WebKit, engine v0.1.137) stopped at stage finish with "Undeclared
fixed draw: reef-fish". Not an engine gap. The `driftwood.fish` ambient-flock stage named the geometry's build key
(`fixedSource.ts` keys it `reef-fish`), but the client resolves a stage's slot in the product's fixed-draw library,
`sections/models/island-library.json`, where `data/fixedGeometry.json` declares that draw as `reefFish` (as the shrine's
`shrineFireflies` and the castaway's `castawaySmoke` are named elsewhere). So the stage now names `reefFish`, through a
helper that stops the build if the slot isn't in `data/fixedGeometry.json`.

Why nothing caught it: every proof was headless (the view lane frame by frame, the sim tapes), and none builds the
world assembly's stages; only a browser does. Two checks now: `test/driftwood-flock-view.test.ts` asserts the fish
stage's slot is a declared draw (always runs), and its product case (`WS_FLOCK_PRODUCT`) asserts every ambient-flock
stage's slot is in the built library. The generic home is the sdk build checking every stage slot against the
library: a row for the sdk lane, not needed for this upload.

Proof, on the released engine v0.1.137 (the sdk's installed engine):

- `wildshard prepare` on the views build: entered in 5 s, 97 programs recorded, no error card.
- The flock view test (2400 frames, every copy's matrix and pose lanes equal to the engine's flock law) and the
  product case: 4/4.
- Browser look, one Chromium, views off (main 6ef98b9) against on, camera over the school: the same draws (fish 28
  copies, gulls 36), the same `driftwood-kit-still` material and attributes (`aAnim` included), the same 28 tints,
  scale 1.25, every fish head first along its motion (mean heading dot -0.999 on both), speed 1.79 against 1.78 m/s.
  One difference: the library's fish template is the quantised lane copy, page life's was the float one; its worst
  vertex is 0.7 mm off (0.9 mm at the school's scale). Nobody sees that through the water.
- `wildshard check .`: pass; the walk tape (240 ticks) replays its checkpoint 120 exactly, so it needs no refresh.
  The curated hero was re-stamped by the build.

Uploaded 0.0.18 (catalogue 19, shard file 45d18611) to staging and production, both on engine v0.1.137, with
`camps` and `views` on. Upload's own commits (version, two hero stamps) failed in its hands on this clone's
commit hooks, so I made them by hand and ran upload again.
