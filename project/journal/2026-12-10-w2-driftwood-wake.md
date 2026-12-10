# HOST-AUDIT HA18: the Captain's row begins his fight (lane w2-driftwood, second session)

Switch `wake` (`generators/haPorts.ts`, not in `ON`): the Captain's encounter is `scripted`, and his decision row runs
`behaviour/captainWake.as`, which is `captain.as` plus a wait. While his fight waits, the row checks each call that
`used:altar` holds (the encounter's own wake flag, the one the chapter's director reads), `dead:captain` does not, and a
player stands in his arena (an encounter row's nearest player is only ever one inside it), then sends encounter verb 5.
`start` and `stop` still mean the fight began and ended; every other handler is guarded by `State.fighting`, because the
row now also hears other bodies' deaths while it waits. The engine piece is on `plan/w2-driftwood` (85ab0c74e): an
encounter-bound row of a scripted fight is enabled while the fight waits, and verb 5 is admitted.

The chapter's wake row stays for now: on the server it still files `dead:captain` on the win (its cue's summon now only
arms the fight), and the page still reads `quests/wake-boss.json` for the bar, the toasts and the combat music. Dropping it
needs those three as generic rows first (a quest `death` trigger with its toast for the flag, the encounter's own bar,
a music cue): that is the HA19 chapter work.

## Proof

Linked scratch `tmp/w2-driftwood-2` (engine `plan/w2-driftwood` 85ab0c74e, sharddev main d0aa572e, format main plus the
pine, nalati and driftwood w2 branches), all eight proven switches on in both builds, `wake` only in the new one. The
tape is test/ci/shrine-journey's own run recorded on the old build (`tmp/w2-driftwood-2/record-shrine.mjs`): the Sea
Cave, the Wreck, the refused altar, the Lookout, the altar, the Captain beaten, about 20,600 ticks.

- Up to the press: every body and all 51 events equal every tick.
- The row calls at 10 Hz and its command lands on the next step, so the Captain stands 2 to 7 ticks after the press, not
  on it. With the press where that lag is one whole call period (6 ticks; the recorder's `PAD`), and 6 still frames put
  after the press in the new run: all 32 events after it (27 player blows, his 2, his death, `dead:driftwood.captain`,
  `dead:captain`) land exactly 6 ticks later; his place is equal through his rise and within 1 cm after; the player's
  within 0.5 mm (the player creeps on the shrine's slope during the still frames).
- Off: every section equal to a build of the parent commit; `look/map` `tilesHash`, `shard.json` and `validation.json`
  move as for every generator edit.

Found on the way: on sdk 0.10.6 with `camps` on, the Captain's row was refused from its first call (`unobserved actor`:
the sdk numbered him 13, the engine 35) and held, so he never struck; sdk main's camp handle fixes cure it. Every port's
proof must run on sdk main.

`src/scripts/ha-port-compare.mjs` takes `WS_TAPE=<file>` (a recorded tape instead of the proof tape and walk) and logs
every flag set and clear as an event.
