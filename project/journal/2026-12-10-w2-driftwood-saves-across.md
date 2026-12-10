# HOST-AUDIT Wave 2: live rooms keep their saves across the switches (lane w2-driftwood, fourth session)

Jake: "plays unchanged" includes live rooms keeping their saves. HA18's `flags` and HA29's posts change the encounter row a
room save checks, so the third session warned a save taken on the old build might be refused once the switches flip. It
was: every save from the live build (shard main 525ded2, camps and views on) refused in the switched build.

Three things refused, found with the levels and the save adapters side by side:

- `stands` reorders the room's bodies (the Captain before the camps): the level fingerprint is the level's JSON, spawn order
  included, and the perch pools save their throwers by index into that order. 0.0.18 already ships camps without
  `stands`, so it was only ever a parity device against the pre-camps build; it now moves live rooms instead. **Keep
  `stands` off** when the rest flip.
- The encounter step's contract (the whole fight spec) gained `flags`.
- The decision host's contract (its `encounters` list) gained `flags` and lost `respawn`.

The last two are generic: engine 0af08d93d (`encounterSaveContract.ts`, landed on main) checks a save's encounter rows
without `flags` and `respawn`; every other field still refuses, and no save shape changes.

## Proof

`src/scripts/ha-saves-across.mjs`: the shrine journey recorded on the live build (scratch `tmp/w2-driftwood-4`,
`record-shrine.mjs` with seven more still ticks before the barrel's shove; with none or three the walk on this build is
blocked short of the sluice gate (142, 21.2), not looked into: 20,729 ticks, the altar at 19,197, his death at 20,608), saved at 5000, 19000 (before the
altar), 19900 (mid-fight) and 20680 (after his death), each restored into the build with swell, posts, debug, swept,
verbs, tabs, wake and light on, and played on to the end plus 600 still ticks. Engine plan/w2-driftwood 78ec8d9aa plus
the fix, sdk main, format 0.110 branch. All four: every body, the player and every flag equal every tick at full
precision, and all events equal (65, 34, 21 and 0). Without the fix the same saves refuse (`Incompatible encounter
snapshot`); with `stands` on they refuse at the level fingerprint.
