import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { afterEach, expect, test, vi } from 'vitest';
import clientPlan from '../src/data/clientPlan.json' with { type: 'json' };
import { DRIFTWOOD_LAYOUTS } from './fixtures/driftwood-layout-source';

// HOST-AUDIT HA19 `quests` (lane dw-quests-2, format 0.118): on, the server quest is the quest table's `servers` row (the
// policy as its frame, the spot table, the props, the kill steps and the two switches) and the page row's `entry`, so
// Driftwood writes no `server/quest` section, no server quest file and no `quest.composition` plan row. Each holds the
// very value its file or row held off. `WS_DW_QUESTS_OUT` writes the old and new rows for the engine's own proof.
afterEach(() => { vi.unstubAllEnvs(); vi.resetModules(); });
type Json = Record<string, unknown>;
const SERVER_FILES = ['server/kill-steps.json', 'server/quest-policy.json', 'server/quest-spots.json', 'server/quest-props.json'];

const load = async (ports: string) => {
  vi.stubEnv('WS_HA_PORTS', ports);
  vi.resetModules();
  return { parts: await import('../src/generators/questTableParts'), server: await import('../src/generators/nativeServer') };
};
const fileValues = (rows: ReadonlyMap<string, unknown>): Json => Object.fromEntries(rows);

test('quests off: the section, the four files, the composition row, no servers row', async () => {
  const { parts, server } = await load('');
  expect(server.driftwoodQuestServer()).toBeDefined();
  expect(server.driftwoodQuestServers()).toEqual([]);
  expect(Object.keys(fileValues(server.driftwoodServerRows()))).toEqual(expect.arrayContaining(SERVER_FILES));
  expect(parts.questTableEntryRows(clientPlan.features).some(row => row.kind === 'quest.composition')).toBe(true);
});

test('quests on: the servers row and the page entry hold what the files and the plan row held', async () => {
  const off = await load('');
  const offFiles = fileValues(off.server.driftwoodServerRows()), offSection = off.server.driftwoodQuestServer();
  const offComposition = off.parts.questTableEntryRows(clientPlan.features).find(row => row.kind === 'quest.composition') as Json;
  const page = off.parts.driftwoodPageRows(DRIFTWOOD_LAYOUTS) as Json;
  const { parts, server } = await load('quests');
  // no section, no server quest file, no composition plan row
  expect(server.driftwoodQuestServer()).toBeUndefined();
  expect(Object.keys(fileValues(server.driftwoodServerRows()))).toEqual(['server/physics.json']);
  const plan = parts.questTableEntryRows(clientPlan.features);
  expect(plan.some(row => row.kind === 'quest.composition')).toBe(false);
  // the servers row: each part the very value its file held
  const [row, ...more] = server.driftwoodQuestServers();
  expect(more).toEqual([]);
  expect(row).toEqual({ id: 'driftwood', frame: offFiles['server/quest-policy.json'], spots: offFiles['server/quest-spots.json'],
    props: offFiles['server/quest-props.json'], kills: offFiles['server/kill-steps.json'], nativeFeats: true, restoring: true });
  // the page row's entry: the composition row past its kind, its id and its page
  const table = parts.driftwoodQuestTableRows(page, parts.driftwoodPageEntry(clientPlan.features)) as Json;
  const [pageRow] = table['pages'] as Json[];
  const { kind: _kind, id, file: _file, figures: { file: _figures, ...figures }, ...entry } = offComposition as Json & { figures: Json };
  expect(pageRow?.['id']).toBe(id);
  expect(pageRow?.['entry']).toEqual({ ...entry, figures });
  // the section the table replaces, as `quests` alone wrote it (the engine derives it from these rows)
  const onSection = server.driftwoodQuestSection();
  const out = process.env['WS_DW_QUESTS_OUT'];
  if (out !== undefined) {
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, `${JSON.stringify({ offSection, section: onSection, files: Object.fromEntries(SERVER_FILES.map(name => [name, offFiles[name]])),
      quests: { servers: [row], directors: table['directors'], interactionSources: table['interactionSources'], pages: [{ id: pageRow?.['id'], entry: pageRow?.['entry'] }] },
      plan: { off: off.parts.questTableEntryRows(clientPlan.features).filter(feature => feature.kind.startsWith('quest.')), on: plan.filter(feature => feature.kind.startsWith('quest.')) } }, null, 2)}\n`);
  }
});

test('quests on needs unwake and bodies: the table stands no wake row and no body-scripts row', async () => {
  const { server } = await load('quests');
  expect(JSON.stringify(server.driftwoodQuestSection())).not.toContain('wake');
  expect(JSON.stringify(server.driftwoodQuestSection())).not.toContain('quest.body-scripts');
});
