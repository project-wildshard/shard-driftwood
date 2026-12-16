import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { afterEach, expect, test, vi } from 'vitest';
import clientPlan from '../src/data/clientPlan.json' with { type: 'json' };
import { DRIFTWOOD_LAYOUTS } from './fixtures/driftwood-layout-source';

// HOST-AUDIT HA19 `quests` (lane dw-quests-2, format 0.118): on, the server quest is the quest table's `servers` row (the
// policy as its frame, the spot table, the props, the kill steps and the two switches) and the page row's `entry`, so
// Driftwood writes no `server/quest` section, no server quest file and no `quest.composition` plan row. Each holds the
// very value its file or row held off. `quests` is in ON (lane zone-fix): the off files are the server inputs the row
// holds, and the off build was proven equal before the flip (da0fa48, W4-zone-int.md "zone-on"). `WS_DW_QUESTS_OUT`
// writes the rows for the engine's own proof.
afterEach(() => { vi.unstubAllEnvs(); vi.resetModules(); });
type Json = Record<string, unknown>;
const SERVER_FILES = ['server/kill-steps.json', 'server/quest-policy.json', 'server/quest-spots.json', 'server/quest-props.json'];

const load = async (ports: string) => {
  vi.stubEnv('WS_HA_PORTS', ports);
  vi.resetModules();
  return { parts: await import('../src/generators/questTableParts'), server: await import('../src/generators/nativeServer') };
};
const fileValues = (rows: ReadonlyMap<string, unknown>): Json => Object.fromEntries(rows);

test('quests is on (format 0.118): no switch named, the servers row and the page entry hold what the files and plan row held', async () => {
  const { parts, server } = await load('');
  const inputs = server.driftwoodNativeInputs();
  const files: Json = { 'server/kill-steps.json': inputs.questKillSteps, 'server/quest-policy.json': inputs.nativeQuest,
    'server/quest-spots.json': inputs.nativeQuestSpots, 'server/quest-props.json': inputs.questProps };
  // no section, no server quest file, no composition plan row
  expect(server.driftwoodQuestServer()).toBeUndefined();
  expect(Object.keys(fileValues(server.driftwoodServerRows()))).toEqual(['server/physics.json']);
  const plan = parts.questTableEntryRows(clientPlan.features);
  expect(plan.some(row => row.kind === 'quest.composition')).toBe(false);
  // the servers row: each part the very value its file held
  const [row, ...more] = server.driftwoodQuestServers();
  expect(more).toEqual([]);
  expect(row).toEqual({ id: 'driftwood', frame: files['server/quest-policy.json'], spots: files['server/quest-spots.json'],
    props: files['server/quest-props.json'], kills: files['server/kill-steps.json'], nativeFeats: true, restoring: true });
  // the page row's entry: the composition row past its kind, its id, its page and its figures' file
  const page = parts.driftwoodPageRows(DRIFTWOOD_LAYOUTS) as Json;
  const table = parts.driftwoodQuestTableRows(page, parts.driftwoodPageEntry(clientPlan.features)) as Json;
  const [pageRow] = table['pages'] as Json[];
  const composition = clientPlan.features.find(feature => feature.kind === 'quest.composition') as Json | undefined;
  expect(pageRow?.['id']).toBe(composition?.['id']);
  const entry = pageRow?.['entry'] as Json & { figures: Json };
  for (const key of ['kind', 'id', 'file']) expect(entry).not.toHaveProperty(key);
  expect(entry.figures).not.toHaveProperty('file');
  // the section the table replaces (the engine derives it from these rows)
  const onSection = server.driftwoodQuestSection();
  const out = process.env['WS_DW_QUESTS_OUT'];
  if (out !== undefined) {
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, `${JSON.stringify({ section: onSection, files,
      quests: { servers: [row], directors: table['directors'], interactionSources: table['interactionSources'], pages: [{ id: pageRow?.['id'], entry: pageRow?.['entry'] }] },
      plan: { on: plan.filter(feature => feature.kind.startsWith('quest.')) } }, null, 2)}\n`);
  }
});

test('quests on needs unwake and bodies: the table stands no wake row and no body-scripts row', async () => {
  const { server } = await load('quests');
  expect(JSON.stringify(server.driftwoodQuestSection())).not.toContain('wake');
  expect(JSON.stringify(server.driftwoodQuestSection())).not.toContain('quest.body-scripts');
});
