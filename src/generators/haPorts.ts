// HOST-AUDIT Z step (lane ha-zones): each port off an engine host onto its generic row is built and proven behind a
// switch, so main keeps building on the pinned sdk until the engine that reads the new rows is live. A switch is on when
// `WS_HA_PORTS` (comma separated) names it, or when it is in ON below. ON grows at the pin that carries its reader.
export type HaPort = 'camps' | 'views'
  // Wave 2 (lane w2-driftwood): HA10 the sea's swell, HA29 the respawn posts, S52 no `debug.expose`, HA15's camps stand
  // after the Captain's row (`standsAfter`)
  | 'swell' | 'posts' | 'debug' | 'stands'
  // HA14: the swept melee policy on `combat/items` `swept`, no `held/melee` section
  | 'swept'
  // HA14: the swords' touch `verbs` written beside the legacy `touch` mode (which stays until the D step)
  | 'verbs'
  // HA28: the bag's five tabs as `ui/ui` tab rows at the engine's own orders, off the engine's fixed tabs
  | 'tabs'
  // HA18: the Captain's encounter names its own `flags`: the altar's flag wakes it, its win files `dead:captain`
  | 'wake'
  // HA7: the toon light as look/look's style preset; look/toon, the held arms and the cover name no lighting row
  | 'light'
  // HA19 (Wave 3, page side): the Captain's bar, his wake and dead toasts, the combat score and the sting from his
  // encounter's own `ui` boss panel; the quest page runs the chapter director itself and reads no wake file
  | 'panel'
  // HA19 (Wave 3, server side, needs `panel`): the server's chapter names no wake row, and `quests/wake-boss.json` goes
  | 'unwake'
  // HA19 (Wave 3): the gull guide as the quest table's `placeGuides` row, off discovery's `guide` and the page's guide system
  | 'gulls'
  // HA15 (Z1, `population.files` part): the camps stand the herds, so `sim/enemy-placement.json` goes (no engine or page
  // reader names it). `sim/returns.json` and `poses/monkey.json` stay until a camp `perch` point carries them.
  | 'unplace'
  // HA19 (`quest.body-scripts`): the engine stands the tide barrel's body scripts from `sim/bodies` and the shard-bound
  // `sim/scripts` row alone, at the host's place, so the quest family names no body-scripts row (needs the engine reader)
  | 'bodies'
  // HA13 (G1): each `world/movers` row names the owner it poses (`view`), so the `world.movers` plan row goes. Needs
  // format 0.112 and its engine reader.
  | 'movers'
  // HA22 (lane ha22-2; HA11, HA13): the figure catalogue, kit cards, fixed geometry groups and model rows under the
  // format's generic book folders (bookFiles.ts), and the quest page's figures name the catalogue and model rows. Needs
  // format 0.117 and its engine reader (the figures row's `catalogue`, `models`).
  | 'names'
  // HOST-AUDIT HA19 (lane dw-quests, format 0.118): the quest page's nine named files are quest table rows
  // (questTableParts.ts); the page, the entry rows and the server rows name the rows. Needs format 0.118's readers.
  | 'quests'
  // HOST-AUDIT HA13 (lane ha13-2): the baked plans, building life and streamed cover under the format's generic folders
  // (sceneFiles.ts); the rows that read them name them. Needs format 0.118; the engine reads the named files already.
  | 'scenes'
  // HA7 (`look.toon-day`, HA6's G2 row): the toon sky's day and its length leave look/toon for the one `world/days` row,
  // the row the format's `ha6-day-sky` repair writes from them (`src/data/toonDayRow.json`)
  | 'looks'
  // HA15 (lane ha15): `sim/returns.json` and `poses/monkey.json` go. No server host reads either (the server's returns are
  // the camps' respawns and the return-scripts module; the perch bodies are `actors/creatures` `perchBodies`): the page
  // read the returns only to hold their rules for the debug view, and nothing read the monkey file
  | 'creatures'
  // HOST-AUDIT HA19 (lane dw-quest-rows, format 0.120): the quest page's continuation, quest world and places reference
  // stand from the `pages` row's `entry` (`continuation`, `world`, `referenceOwner`), so the plan writes none of the
  // three rows. Needs `quests`, format c1e1d7be and engine 4b9ee69b6 (the engine stands the rows from the entry).
  | 'entries';

// Wave 2's cut (format 0.110, engine v0.1.138, sdk 0.10.8) carries every reader. `stands` stays off: it reorders a live
// room's bodies, so a save from a room on the live build would be refused at the level fingerprint. Z1 (sdk 0.10.10,
// format 0.111) adds `unplace`. Z2 (sdk 0.10.11, format 0.112, engine 0.1.144) adds `panel`, `unwake`, `gulls`, `bodies`.
// `movers` joins on engine v0.1.145, whose save contracts read a mover row without its `view` (f2bdd729e).
// Lane zone-fix (0.118, built ahead on a scratch sdk): `names`, `quests`, `scenes`, `looks` and `creatures` join them,
// each proven tick-equal by name in lane zone-on (W4-zone-int.md "zone-on"); `names` with `quests` needs format 0.118's
// page entry figures to admit `catalogue` and `models` (zone-on-format-entry-figures.patch, in the cut).
// Round 2 (lane f114-dw2, sdk 0.10.17, format 0.120.0, engine 0.1.152 stands the three rows from the entry): `entries`
// joins, proven on that toolchain: off vs on only the three rows and the entry's keys, ha-port-compare identical, saves
// across the flip (tape and mid-chain) play on equal, the chain driver equal (746 ticks, 15 legs).
const ON: ReadonlySet<HaPort> = new Set<HaPort>(['camps', 'views', 'swell', 'posts', 'debug', 'swept', 'verbs', 'tabs', 'wake', 'light', 'unplace', 'panel', 'unwake', 'gulls', 'bodies', 'movers',
  'names', 'quests', 'scenes', 'looks', 'creatures', 'entries']);

/** Whether a HOST-AUDIT port is switched on for this build. */
export function haPort(port: HaPort): boolean {
  if (ON.has(port)) return true;
  const { WS_HA_PORTS: named = '' } = process.env;
  return named.split(',').map(name => name.trim()).includes(port);
}
