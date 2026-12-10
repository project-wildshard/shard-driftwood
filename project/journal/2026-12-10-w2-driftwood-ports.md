# HOST-AUDIT Wave 2: swell, posts, no debug row, camps after the Captain (lane w2-driftwood)

Wave 2 ports every remaining Driftwood row onto the generic ones, each behind a `WS_HA_PORTS` switch
(`generators/haPorts.ts`), so main keeps building the shipped rows on sdk 0.10.5 until Wave 2's cut (format 0.110,
engine v0.1.137, sdk 0.10.8). Four switches land here:

- `swell` (HA10): the sea row carries `swell: LAGOON_SWELL` and no `waves` flag. Format 0.110 makes `waves` optional
  (shard-format `plan/w2-format-driftwood`). The switch lives in `shardfile.ts`, not `sea.ts`: the terrain reads
  `DECLARED_SEA` too.
- `posts` (HA29): the shard writes `world/waypoints` itself (`driftwoodPosts`, the start and the Captain's retry post,
  the same bytes the build wrote before) and his encounter drops `respawn`. Format 0.110 makes `respawn` optional when
  a post names the encounter; engine `plan/w2-driftwood` `postedEncounters` reads the post.
- `debug` (S52): the deprecated `debug.expose` plan row goes.
- `stands` (HA15's herd 6): each herd camp says `standsAfter: driftwood.captain`, so the bodies are created in the old
  rows' order. The engine reader (`campRoster`) is on `plan/w2-driftwood`.

## Proof (linked scratch `tmp/w2-driftwood`: sharddev main on format main + pine + nalati + this lane's format branch,
engine `plan/w2-driftwood` 9a59eb71c)

- All four plus `camps` against all off: proof tape plus a 1200-tick walk plus an 1800-tick herd 6 fight, 3240 ticks,
  35 bodies and the player equal every tick, 15 and 15 blows. Herd 0 (30 and 30 blows) and herd 7 equal too. Without
  `stands` herd 6 still drifts (14 blows against 15, first at tick 2436), so the field is what fixes it.
- Swell: the old sea and the new one give `Object.is`-equal heights at 64 points over 600 frames (38400 samples).
- Retry: the Captain's retry point read from the post equals his old `respawn`, number for number; the walk is
  unchanged.
- Off: every section equal to a build of the parent commit. `look/map`'s `tilesHash`, `shard.json` and
  `validation.json` move, because the build hashes the shard program's own code as the map's source identity, so any
  edit to a generator moves them.

At the cut: add the four to `ON` with `camps`, refresh the walk tape checkpoint and the hero.

## HA14 `swept`

Switch `swept`: the swords' swept melee policy (`data/nativeSwords.json`) is `combat/items` `swept`, and the
`held/melee` section goes. The engine reads the items' policy first (`plan/w2-driftwood` db567b249). Built both ways on
the linked scratch: the items' `swept` is byte-equal to the old section; the walk plus an 1800-tick fight by
`creature:22` is equal every tick (26 and 26 blows); three sword taps at the nearest crab leave it at 13, 1 and 0
health both ways. HA14's `arms` needs nothing here: `held/arms` is the held claims' look section (not deprecated), and
`combat/items` `arms` replaces `held/slots.json`, which Driftwood doesn't ship.

## Swell keeps `waves: false`

Codex's round 2 on the format branch: an optional `waves` broke engine main's typecheck (its water declaration reads
the flag as required), and the format's pre-push typechecks engine main. That half left the format branch, so the
`swell` switch writes `waves: false` beside the swell until HA10's D step deletes the field. Re-proven on all six
switches against off (engine db567b249): swell 38400 samples `Object.is` equal; the Captain's posted retry equal; walk
plus the herd-6 fight equal every tick, 15 and 15 blows.

## HA14 touch `verbs`

Switch `verbs`: each sword's `equipment.ui` carries `verbs` (attack tap, heavy charge, lock toggle), written with the
format's own `legacyTouchVerbs`, so the `items.touch-mode` repair (`ha14-item-templates`) has nothing left to fill: the
shard's verbs equal the repair's output on the off build. `touch` stays (format keeps it required until the D step).
The engine reads `ui.verbs` only when a row has no `touch` (`touchModeOf`), so nothing it draws moves; on engine
db567b249 the walk plus an 1800-tick fight is equal every tick (26 and 26 blows) and three sword taps leave the crab at
13, 1, 0 both ways.

## HA28 tabs

Switch `tabs`: `widgets` carries MAP, GEAR, FINDS, PACK and FEATS as tab rows at the engine's own orders (0 to 40), no
title or glyph of their own, so the bag no longer stands on the engine's fixed tab set. Engine
`declared-tabs-parity.test.ts` (plan/w2-driftwood) proves those rows draw a tab bar DOM-equal to the fixed one; the
walk plus fight is equal every tick (the section is client-only). The icon atlas half (eleven glyphs as `<atlas>:<cell>`,
`items.icon-names`) is not built: it needs the glyphs baked to an image pixel-equal to what the engine draws.
