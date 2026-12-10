# HOST-AUDIT HA18: the Captain wakes on his encounter's own flags (lane w2-driftwood, third session)

The row-driven wake (807fabe) played but landed 2 to 7 ticks late: the Captain's row calls at 10 Hz and its begin verb
lands on the next step. HA18 wants the fight to play unchanged, so switch `wake` now writes the wake as data on his
encounter row instead: `flags: { wake: 'used:altar', won: 'dead:captain' }` (format plan/w2-format-driftwood-2). The
engine (plan/w2-driftwood 942bb02d8) arms the fight inside its own step the tick the flag holds, files `dead:captain` on
the win, and turns the chapter wake's summon and death flag off for a fight that names its own. His decision row is
plain `captain.as` again; `captainWake.as` and the `scripted` field are gone.

`quests/wake-boss.json` and the server chapter's `wake` stay for now: the page still reads the file for the bar, the two
toasts and the combat music (HA19's page work), and with the encounter's flags the server's half of it does nothing.

## Proof

Linked scratch `tmp/w2-driftwood-3` (engine plan/w2-driftwood 942bb02d8, sdk main, format plan/w2-format-all plus the
flags branch); both builds with the eight proven switches, `wake` only in the new one. The shrine journey recorded on
the old build (`record-shrine.mjs`, 20,597 ticks, the altar pressed at 19,064), played on both with
`ha-port-compare.mjs` (`WS_TAPE`, `WS_FULL`): every body and the player equal every tick at full precision; all 83
events equal (27 player blows, his 2, his death at 20,476, `dead:captain` at 20,477). With the engine's flag check
disabled he never stands, so the flag is what wakes him. Only `combat/encounters` differs between the two builds; off,
every section equals the parent's but the generator-hash ones (`look/map`, `shard.json`, `validation.json`).
