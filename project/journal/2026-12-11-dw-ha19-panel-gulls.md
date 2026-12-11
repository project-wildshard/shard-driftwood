# HA19 page side: the Captain's bar from his own panel, the gull guide as a row (lane dw-ha19)

HA18 moved the Captain's wake and win onto his encounter's `flags`, but the page still read `quests/wake-boss.json` for
his bar, the two toasts, the combat score and the sting, and the server chapter still named it. Three switches, all off
(built ahead for the next cut: format and engine `plan/w3-dw-ha19`):

- **`panel`**: his encounter names `boss.captain.bar`, a `ui` boss panel drawn as the chapter drew it (no card lines,
  `captions: false`, `lock: false`), whose `on.summoned` says the wake cue's toast and the combat score at 1 and whose
  `on.won` the dead cue's toast and its `chunk` sting (both read from the quest services the cues commit). The quest page
  names `files.director` and no `files.encounter`: it runs the chapter director itself and takes the finale anchor from
  it.
- **`unwake`** (needs `panel`): the server's `quest.chapter` names no wake row and `quests/wake-boss.json` is gone.
  **Held:** format `quest.chapter` `wake` optional breaks engine main's typecheck, so it waits for engine
  `plan/w3-dw-ha19` to land; until then this switch does not validate.
- **`gulls`**: the gull guide is `quests/quests` `placeGuides` `gulls` (the old thresholds, `below` the page's guide
  height); discovery names no `guide`, the quest page no guide system or height, and the flock view reads its asks
  from `quest.placeGuides.gulls`.

Off, every section equals the parent's but the generator-hash ones (`look/map`, `shard.json`, `validation.json`).

## Proof (scratch `tmp/dw-ha19`: engine `plan/w3-dw-ha19`, format main 0.111 plus the branch and wake optional, sdk main)

- `ha-port-compare.mjs`, base (shard main) against `panel`, `panel,unwake`, `gulls` and all three: the shrine journey
  recorded on base (20,729 ticks, altar 19,197, his death 20,608) every body and the player equal every tick at full
  precision, 83 of 83 events; proof tape plus 1200 ticks equal; 1800-tick fights at `creature:22` and `creature:6`,
  27 and 21 blows equal.
- `ha-saves-across.mjs`, saves at 5000, 19000, 19900 and 20680, base into all three and all three into base: each
  restores and plays on equal every tick (65, 34, 21 and 0 events). Without the engine's `panel` save rule:
  `Incompatible encounter snapshot`; without its `placeGuides` rule: `Incompatible decision continuation`.
- One headless Chromium on a harness page (engine `tmp/look`), the real BossBar, BossRowBar, ToastStack and
  `installDeclaredHud` with this build's `ui/ui` and encounter, against the chapter's own card and cues, over the same
  rows: the HUD's DOM is equal at the summons, the intro, both phases, the retry, the win and after; toasts, score and
  sting in the same order. Only analytics differ: a panel also sends `boss.attempt` `started`, as every panel does.
