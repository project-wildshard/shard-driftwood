import { afterEach, expect, test, vi } from 'vitest';
import { DRIFTWOOD_LAYOUTS } from './fixtures/driftwood-layout-source';

// HOST-AUDIT HA19 `quests` (lane dw-quests, format 0.118): on, the quest page's nine named files are quest table rows,
// one per file, each holding the very value its file held; the page, the entry rows and the server rows name the rows
// by id or section path. Off, the files and the rows as they were. Read at module load, as a build does.
afterEach(() => { vi.unstubAllEnvs(); vi.resetModules(); });
type Json = Record<string, unknown>;
const PAGE_FILE = 'quests/page-composition.json';
const PARTS = ['quests/interaction-source.json', 'quests/chapter-director.json', 'quests/stall.json', 'quests/trader.json', 'quests/hints.json',
  'quests/services.json', 'quests/story.json', 'quests/discovery.json'];

const load = async (ports: string) => {
  vi.stubEnv('WS_HA_PORTS', ports);
  vi.resetModules();
  const parts = await import('../src/generators/questTableParts');
  // lane dw-quests-2: on, the section is the table's; its rows as the engine derives them
  const { driftwoodQuestSection } = await import('../src/generators/nativeServer');
  return { parts, server: driftwoodQuestSection() };
};
const row = (table: Json, member: string, id: string): Json | undefined => (table[member] as Json[] | undefined)?.find(entry => entry['id'] === id);
const PLAN = [{ kind: 'quest.continuation', file: PAGE_FILE }, { kind: 'quest.world', file: PAGE_FILE, ambient: 'gulls' }, { kind: 'quest.reference', id: 'ref' },
  { kind: 'quest.composition', id: 'driftwood.adventure', file: PAGE_FILE, reference: 'ref', figures: { file: PAGE_FILE, draws: 'draws' } }];

test('quests off: the nine files, and the rows name them', async () => {
  const { parts, server } = await load('');
  expect(Object.keys(parts.driftwoodQuestPartFiles()).sort()).toEqual([...PARTS].sort());
  expect(parts.questTableEntryRows(PLAN)).toEqual(PLAN);
  expect(JSON.stringify(server)).toContain('quests/chapter-director.json');
  expect(JSON.stringify(server)).toContain('quests/interaction-source.json');
});

test('quests on: each file is its table row, the very value it held', async () => {
  const off = await load('');
  const files = off.parts.driftwoodQuestPartFiles(), page = off.parts.driftwoodPageRows(DRIFTWOOD_LAYOUTS) as Json;
  const { parts, server } = await load('quests');
  expect(parts.driftwoodQuestPartFiles()).toEqual({});
  const table = parts.driftwoodQuestTableRows(page) as Json, ids = parts.PAGE_TABLE;
  expect(row(table, 'interactionSources', ids.assembly)?.['source']).toEqual(files['quests/interaction-source.json']);
  expect(row(table, 'directors', ids.director)?.['director']).toEqual(files['quests/chapter-director.json']);
  expect(row(table, 'stalls', ids.stall)?.['stall']).toEqual(files['quests/stall.json']);
  expect(row(table, 'pageInteractions', ids.trader)?.['page']).toEqual(files['quests/trader.json']);
  expect(row(table, 'hintSets', ids.hints)?.['hints']).toEqual(files['quests/hints.json']);
  expect(row(table, 'serviceActions', ids.services)?.['actions']).toEqual(files['quests/services.json']);
  expect(row(table, 'stories', ids.story)?.['story']).toEqual(files['quests/story.json']);
  expect(row(table, 'discoveries', ids.discovery)?.['discovery']).toEqual(files['quests/discovery.json']);
  // the page: its files named by row, the continuation's shop by the stall row, every other key as it was
  const onPage = row(table, 'pages', page['id'] as string)?.['rows'] as Json;
  const { files: offFiles, entryResources: offEntry, ...offRest } = page, { files: onFiles, table: onTable, entryResources: onEntry, ...onRest } = onPage;
  expect(onRest).toEqual(offRest);
  expect(onFiles).toEqual({ returns: (offFiles as Json)['returns'] });
  expect(onTable).toEqual({ stall: ids.stall, services: ids.services, director: ids.director, story: ids.story, assembly: ids.assembly, discovery: ids.discovery, hints: ids.hints, trader: ids.trader });
  const { continuation: offCont, ...offRes } = offEntry as Json, { continuation: onCont, ...onRes } = onEntry as Json;
  expect(onRes).toEqual(offRes);
  const { loot: { shop, ...offLoot }, ...offC } = offCont as { loot: Json } & Json, { loot: onLoot, ...onC } = onCont as { loot: Json } & Json;
  expect(shop).toBe('quests/stall.json');
  expect(onC).toEqual(offC);
  expect(onLoot).toEqual({ ...offLoot, stall: ids.stall });
  // the entry rows and the server rows name the table
  // (lane dw-quests-2: the composition row is the page row's entry, so it goes)
  expect(parts.questTableEntryRows(PLAN)).toEqual([{ kind: 'quest.continuation', table: page['id'] }, { kind: 'quest.world', table: page['id'], ambient: 'gulls' }, PLAN[2]]);
  expect(parts.driftwoodPageEntry(PLAN)).toEqual({ reference: 'ref', figures: { draws: 'draws' } });
  const text = JSON.stringify(server);
  for (const file of PARTS) expect(text).not.toContain(file);
  expect(text).toContain(JSON.stringify({ section: 'quests/quests', path: ['quests', 'directors', '0', 'director'] }));
  expect(text).toContain(JSON.stringify({ section: 'quests/quests', path: ['quests', 'interactionSources', '0', 'source', 'constants', 'interact'] }));
});
