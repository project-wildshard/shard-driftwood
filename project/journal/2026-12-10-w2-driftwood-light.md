# HOST-AUDIT HA7: the toon light on the look style (lane w2-driftwood)

The smallest HA7 piece for this zone. Switch `light` writes `look/look` `style.lighting` as
the `toon` preset from the same numbers the old row holds (lift, rim, cloud shadow, night)
and drops `lighting` from `look/toon`, the `held/arms` look and the ground cover's
`streamed-cover` stage (both plans). The row's sea level and cloud clock, -10000 and 0, are
the engine's defaults for the preset, so the switch refuses to build if the data ever says
otherwise (`generators/toonLight.ts`).

The engine reads either shape (engine main 04b328bff, 18b7c597b, 626d928a4): one resolver
gives the shard's light, its own row or the preset under `look.style.toon:<slug>`, and
every reader goes through it. The page's lazy sword still reads `data/heldArms.json` (the
manifest binding), which keeps the row: once the look names none, the arms follow the
preset anyway. Format: `plan/w2-format-driftwood-2` (8c39a4d2, 69b16c93), for 0.110.

## Proof

Linked scratch `tmp/w2-driftwood-3` (sdk main, format plan/w2-format-all with the light
branch, engine plan/w2-driftwood with main merged); the nine proven switches with and
without `light`.

- Off: every section equals the parent build's except `look/map`, `shard.json` and
  `validation.json`.
- On: only `client/plan`, `server/plan`, `held/arms`, `look/look`, `look/toon` (and the
  hash files) differ.
- The toon light, headless on the built products: the look, its sky and ground, the held
  arms, the streamed cover, the `toon-look` world update and the lazy sword resolve one
  state in each build, and all ten uniform numbers are equal between the builds.
- Server tape (`ha-port-compare.mjs`, `WS_TAPE=../tape3-pad0.json WS_FULL=1`): 20,597
  ticks, the player and 35 bodies equal every tick, 83 events equal.
