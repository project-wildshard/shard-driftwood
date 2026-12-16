import { serverBlob, type NativeAssemblyPlan, type ServerBlob } from '@wildshard/sdk/blobs';
import { NATIVE_ASSEMBLY_DATA_SCHEMA } from '@wildshard/format/nativeAssembly';
import { haPort } from './haPorts';
import { QUESTS, TABLE_DIRECTOR, TABLE_INTERACT } from './questTableParts';
import mixedPopulation from '../data/mixedPopulation.json' with { type: 'json' };
import nativePopulationPolicy from '../data/nativePopulationPolicy.json' with { type: 'json' };
import questKillSteps from '../data/questKillSteps.json' with { type: 'json' };
import { CRAB_CLIPS } from './crabClips';
import { ENTRY_WALK } from './entryWalk';
import { PRACTICE_AT } from './enemyPlacement';
import { CAPTAIN_CLIPS, SAILOR_CLIPS } from './humanoidClips';
import { MONKEY_CLIPS } from './monkeyClips';
import { driftwoodNativeRows } from './nativeBake';
import { DRIFTWOOD_NATIVE_QUEST } from './nativeQuest';
import { NATIVE_QUEST_PROPS } from './nativeQuestProps';
import { driftwoodPhysics } from './physics';
import { DRIFTWOOD_SPAWNS } from './spawnTables';
import { DRIFTWOOD_SPOTS } from './spots';
import solidRows from '../data/solidRows.json' with { type: 'json' };
import { solidRowId } from './solidRows';

/** ONE-FORMAT OF22a3c: a prompt that sees through its own prop (`sight.body`, the bake's owner the collision host tagged)
 *  names the prop row its collider now stands in, whose id tags it. */
const SOLID_ROW_IDS = new Set(solidRows.map(row => row.id));
function serverSpots(spots: typeof DRIFTWOOD_SPOTS): typeof DRIFTWOOD_SPOTS {
  return { ...spots, promptRegistrations: spots.promptRegistrations.map(row => {
    const body: unknown = row.sight.body;
    return typeof body === 'string' && SOLID_ROW_IDS.has(solidRowId(body)) ? { ...row, sight: { ...row.sight, body: solidRowId(body) } } : row;
  }) };
}

function declared<T>(value: T | undefined, message: string): T { if (value === undefined) throw new Error(message); return value; }

function nativeInputs() {
  return { nativeQuest: { ...DRIFTWOOD_NATIVE_QUEST,
      reward: declared(DRIFTWOOD_NATIVE_QUEST.reward, 'Missing native quest reward'),
      acquisition: declared(DRIFTWOOD_NATIVE_QUEST.acquisition, 'Missing native quest acquisition') },
    nativeQuestSpots: serverSpots(DRIFTWOOD_SPOTS),
    mixedPopulation: { ...mixedPopulation, attackTurnCap: nativePopulationPolicy.attackTurnCap,
      practice: { ...mixedPopulation.practice, at: PRACTICE_AT,
        ...DRIFTWOOD_SPAWNS.find(row => row.id === 'spawn.driftwood.practice')?.respawn },
      poses: [{ kind: 'crab', clips: [CRAB_CLIPS] },
        { kind: 'sailor', clips: [SAILOR_CLIPS], lift: [1.5, 1.5, -2.3, 6] },
        { kind: 'captain', clips: [CAPTAIN_CLIPS] }, { kind: 'monkey', clips: MONKEY_CLIPS }] },
    questProps: NATIVE_QUEST_PROPS, physics: driftwoodNativeRows(driftwoodPhysics()).physics,
    questKillSteps, entries: ENTRY_WALK };
}
/** The typed facts Driftwood's native server hosts read: its bake, roster, quest policy and entry walk. */
export const driftwoodNativeInputs: typeof nativeInputs = nativeInputs;

/** Driftwood's native assembly (P1-E3.1b, J90): its hosts in install order, as data over the files in its shard file. */
function driftwoodNativeAssembly(inputs: ReturnType<typeof nativeInputs>): NativeAssemblyPlan {
  return { kind: 'native-assembly', level: { speed: 5, ground: { size: 500, height: 0 } }, terrain: { kind: 'bake-ground' }, navigation: 'shard',
    bake: { rows: { file: 'server/physics.json' }, reader: { label: 'Driftwood', resolution: 256, size: 500, parked: false, rig: 'axis', shapes: [1, 2, 9], provenance: 'tagged' },
      ground: 'data/physics-ground.generated.bin', colliders: ['data/physics-colliders.bin'], read: 'solids', keep: ['actors', 'herds', 'habitat', 'captain'] },
    collision: { resolution: 256 }, entries: { walk: inputs.entries },
    // ONE-FORMAT OF22a2: the day is the look's toon sky clock and the sea the declared sea row (no day or sea host)
    // ONE-FORMAT OF22b4: the island's creatures are declared rows (the shard file's `creatures`); no population host stands them
    // ONE-FORMAT OF22d3: the swords are the held/melee section (output.ts), which the engine stands before any host
    // FORMAT-PRUNE FP16: no host row; the quest family stands from the server/quest section (driftwoodQuestServer) with its
    // plumbing (decisions, commands), and the bake (read: solids) stands its own solids (OF22a3)
    features: [] };
}

// HOST-AUDIT HA19: with no wake row the page reads no wake file either, so `unwake` rides on `panel`
const UNWAKE = haPort('unwake');
if (UNWAKE && !haPort('panel')) throw new Error('HA19: unwake needs panel (the page reads the wake file without it)');

/** FORMAT-PRUNE FP16 (ONE-FORMAT OF17b3): the quest family's rows, in install order, as the `server/quest` section holds
 *  them. HOST-AUDIT HA19 (`quests`, lane dw-quests-2, format 0.118): none, as the quest table's `servers` row serves the
 *  quest (driftwoodQuestServers) and the engine stands these very rows from it. */
export function driftwoodQuestServer(): { version: 1; hosts: NativeAssemblyPlan['features'] } | undefined {
  return QUESTS ? undefined : driftwoodQuestSection();
}
/** The section's rows, as written off; on, the rows the engine derives from the table (the proof's old side). */
export function driftwoodQuestSection(): { version: 1; hosts: NativeAssemblyPlan['features'] } {
  const quest = driftwoodNativeInputs().nativeQuest;
  return { version: 1, hosts: [
    // HOST-AUDIT HA19 (switch `unwake`): the Captain's fight names its own flags and the page draws its panel, so no wake row
    { host: 'quest.chapter', id: quest.reward.director, rows: QUESTS ? TABLE_DIRECTOR : { file: 'quests/chapter-director.json' }, ...(UNWAKE ? {} : { wake: { file: 'quests/wake-boss.json' } }), reward: quest.reward.channels },
    { host: 'quest.kill-steps', rows: { file: 'server/kill-steps.json' }, counters: { file: 'quests/achievements.json' } },
    // HOST-AUDIT HA19 (switch `bodies`): the engine stands the body scripts from their sections, at this row's place
    ...(haPort('bodies') ? [] : [{ host: 'quest.body-scripts' } as const]),
    // HOST-AUDIT HA19 (`quests`): the director and the interactables are quest table rows (questTableParts.ts)
    { host: 'quest.composition', table: QUESTS ? TABLE_INTERACT : { file: 'quests/interaction-source.json', path: ['constants', 'interact'] }, rows: { file: 'server/quest-policy.json' }, spots: { file: 'server/quest-spots.json' }, readSpots: true,
      counters: { file: 'quests/achievements.json' }, nativeFeats: true, props: { file: 'server/quest-props.json' }, restoring: true }] };
}

/** HOST-AUDIT HA19 (`quests`, lane dw-quests-2, format 0.118): the quest table's `servers` row: the quest policy as the
 *  composition's frame (Driftwood's has no owner rows), its spot table, its props, its kill steps, and the two switches
 *  its section's composition row set. The engine derives the section's three rows from it: the reward director's chapter
 *  over the table's director row, the kill steps, and the composition. None off. */
export function driftwoodQuestServers(): readonly Record<string, unknown>[] {
  if (!QUESTS) return [];
  // the derived rows name no wake file and stand no body-scripts row
  if (!UNWAKE || !haPort('bodies')) throw new Error('HA19 quests: the table serves the quest only with unwake and bodies on');
  const inputs = driftwoodNativeInputs();
  return [{ id: 'driftwood', frame: inputs.nativeQuest, spots: inputs.nativeQuestSpots, props: inputs.questProps, kills: inputs.questKillSteps,
    nativeFeats: true, restoring: true }];
}

/** The server class's rows by file name; with `quests` on, only the physics (the quest's four are the table's). */
export function driftwoodServerRows(): ReadonlyMap<string, unknown> {
  const inputs = driftwoodNativeInputs();
  return new Map<string, unknown>([['server/physics.json', inputs.physics], ...(QUESTS ? [] : [
    ['server/kill-steps.json', inputs.questKillSteps], ['server/quest-policy.json', inputs.nativeQuest], ['server/quest-spots.json', inputs.nativeQuestSpots], ['server/quest-props.json', inputs.questProps]] as const)]);
}
/** Driftwood's server class (J91): the plan and the rows it names, on no client path. */
export function driftwoodServerFiles(): ServerBlob[] {
  // FORMAT-PRUNE FP21: no plan file; the world's settings are the server/world section (driftwoodServerWorld)
  return [...driftwoodServerRows()].map(([name, value]) => serverBlob(name, { schema: NATIVE_ASSEMBLY_DATA_SCHEMA, value }));
}

/** FORMAT-PRUNE FP21: the native world's own settings (level, terrain, bake, collision, entries), as `server/world` holds them. */
export function driftwoodServerWorld(): Record<string, unknown> {
  const { kind: _kind, features: _features, ...world } = driftwoodNativeAssembly(driftwoodNativeInputs());
  return { version: 1, ...world };
}
