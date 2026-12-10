# HA15: the herds on camps, behind a switch (lane ha-zones)

HOST-AUDIT's Z step for Driftwood. The camps port ha-sdk proved (its `tmp/port/camps.patch`) could not land: on
engine 0.1.134 a room refuses to install the camps build, because the boar's and bear's skin rigs only reached the
server from `creatures.spawns`. Engine main fixed that (debdc0652, a camp's species brings its skin rig), but no release
carries it yet. Jake: "never wait, only build". So the port lands now, switched off.

- `generators/haPorts.ts` is the switch: a port is on when `WS_HA_PORTS` names it, or when it is in `ON`. `ON` grows
  at the pin whose engine reads the rows. Main keeps building the shipped rows on sdk 0.10.5.
- `generators/shardfile.ts`, switch `camps`: sdk `spawnGroupCamps` turns each herd into one camp with a point per body
  (8 camps, 22 bodies; place, yaw, variant, scale, seed and id kept). The monkeys and the Captain stay rows. The
  population's least wind-up is the quickest creature strike (HD40).
- `test/ci/declared-roster.test.mjs` reads camp points too, so it passes on either build.
- `src/scripts/ha-port-compare.mjs` is the proof: two built folders, the proof tape plus a walk, then a fight, every
  body and the player compared every tick, every blow and death. `WS_ENGINE` runs a linked engine checkout's own sources.

## Numbers (engine main 6a935e64c, linked; both builds from this tree, 2 min each)

- Proof tape plus a 1200-tick walk: 1440 ticks, 35 bodies, every body and the player identical every tick.
- Standing 3 m from a body for 1800 ticks: herd 0 (`creature:0`, 30 blows), herd 7 (`creature:21`) and the Captain's
  pool: identical every tick, every blow on the same tick.
- Herd 6 (`creature:16`, five boars in one brawl): identical for 268 fight ticks, then a 5e-5 m drift, then 23 old vs
  25 new blows. The cause is creation order alone: engine stands camp bodies before the shard's own rows, so the Captain
  is made after the herds instead of before them, and five touching bodies resolve in a different solver order. The old
  rows build with only the Captain moved after the herds plays identical to the camps build, every tick and every blow
  (25 and 25). No name order can put the Captain first again (`creature:*` sorts before `driftwood.captain`).

Switch on in `ON` at the sdk pin that carries engine past debdc0652 (0.10.7 or later), then refresh the walk tape's
checkpoint and upload. Note: the camps build's Captain decision module has different bytes (a few constants), cause
not traced; his pool fight plays identical, so it is likely a handle table, but check it at the flip.
