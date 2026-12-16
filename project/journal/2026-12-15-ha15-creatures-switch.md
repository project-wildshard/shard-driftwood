# Driftwood's monkey and return files go: the `creatures` switch (lane ha15)

Written by: Claude (agent), lane ha15.

`poses/monkey.json` and `sim/returns.json` waited "until a camp `perch` point carries them". Read from the engine:
nothing reads `poses/monkey.json` (no engine or page reader; the perch bodies are `actors/creatures` `perchBodies`),
and `sim/returns.json` is read only by the page (`pageReturns.ts`), which holds its rules for the debug view; the
server's returns are the camps' respawns and the return-scripts module. So the `creatures` switch (off) drops both
files and the page composition's `files.returns`.

## Proof (engine of the installed sdk; both builds from this tree)

- Off against on: the products differ only in the two files (gone) and `quests/page-composition.json` (`files`
  without `returns`); every other file and section is the same.
- `ha-port-compare.mjs off on 1200 creature:0 1800`: 3240 ticks, 35 bodies and the player identical every tick, 7
  and 7 blows; `creature:21`: 3240 ticks identical (no blows either side).
- Not run here: a page walk (no browser on this lane). The page loses only the debug view's `ecology` entry.

Turn it on at Driftwood's next upload. Merge order: dw-quests' plan branch edits the quest files; this branch edits
`haPorts.ts`, `output.ts` (`haPagePorts`, `returnComposition`'s call) and `test/ha-ports.test.ts`. If dw-quests
touches `haPagePorts`, land dw-quests first and rebase this (the hunk is three lines).
