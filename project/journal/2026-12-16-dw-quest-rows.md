# entries: the page entry stands the last three quest rows

Lane dw-quest-rows (HOST-AUDIT HA19). With `quests` on, Driftwood still
wrote three plan rows beside its quest page: `quest.continuation` and
`quest.world` (both naming the page) and `quest.reference`. They were
the last thing stopping the format from deleting the kinds.

New switch `entries` (off; needs `quests`). I chose a new switch over
widening `quests`, because `quests` is already in ON. A new switch lets
the proof compare exactly this change, off against on. With `entries`
on, `questTableEntryRows` drops the three rows, and `driftwoodPageEntry`
writes `continuation: true`, `world` and `referenceOwner: true` into the
page row's entry. The entry is still read from the plan's own rows, so
the two cannot drift. `world` loses its `ambient` while `views` is on,
just as `viewPlanFeatures` drops it from the plan row. A reference row
the page does not publish to refuses.

Proven on the scratch toolchain: sdk b8856752, format c1e1d7be, engine
4b9ee69b6, each build with its own gen cache.
- Off is byte-equal to 83a0a48 except the source hashes (look/map
  tilesHash and section hash, validation's two hashes).
- On differs only in the three rows (gone from client/plan and
  server/plan) and the entry's three keys.
- The engine's `withTablePages` gives the same client and server plans,
  off and on.
- ha-port-compare (tape plus a 600-tick walk) shows nothing different.
- A tick-900 save from off restores on both builds, and they stay
  identical for 900 ticks.
- The chain driver completes in 746 ticks over 15 legs on both, with
  identical records.
