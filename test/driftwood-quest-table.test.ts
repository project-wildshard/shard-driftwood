import { afterEach, expect, test, vi } from 'vitest';
import { DRIFTWOOD_LAYOUTS } from './fixtures/driftwood-layout-source';

// HOST-AUDIT HA19 `quests` (lane dw-quests, format 0.118): on, the quest page's nine named files are quest table rows,
// one per file, each holding the very value its file held; the page, the entry rows and the server rows name the rows
// by id or section path. `quests` is in ON (lane zone-fix), so the off files are no longer built; each row's value was
// proven equal to its file before the flip (da0fa48) and on the walk (W4-zone-int.md "zone-on"). Read at module load.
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

test('quests is on (format 0.118): no switch named, each file is its table row', async () => {
  const { parts, server } = await load('');
  expect(parts.driftwoodQuestPartFiles()).toEqual({});
  const page = parts.driftwoodPageRows(DRIFTWOOD_LAYOUTS) as Json, table = parts.driftwoodQuestTableRows(page) as Json, ids = parts.PAGE_TABLE;
  for (const [member, id, key] of [['interactionSources', ids.assembly, 'source'], ['directors', ids.director, 'director'], ['stalls', ids.stall, 'stall'],
    ['pageInteractions', ids.trader, 'page'], ['hintSets', ids.hints, 'hints'], ['serviceActions', ids.services, 'actions'], ['stories', ids.story, 'story'],
    ['discoveries', ids.discovery, 'discovery']] as const) expect(row(table, member, id)?.[key], member).toBeDefined();
  // the page: its files named by row, the continuation's shop by the stall row
  const onPage = row(table, 'pages', page['id'] as string)?.['rows'] as Json;
  expect(onPage['files']).toEqual({ returns: (page['files'] as Json)['returns'] });
  expect(onPage['table']).toEqual({ stall: ids.stall, services: ids.services, director: ids.director, story: ids.story, assembly: ids.assembly, discovery: ids.discovery, hints: ids.hints, trader: ids.trader });
  const { continuation } = onPage['entryResources'] as { continuation: { loot: Json } };
  expect(continuation.loot['stall']).toBe(ids.stall);
  expect(continuation.loot).not.toHaveProperty('shop');
  // the entry rows and the server rows name the table
  // (lane dw-quests-2: the composition row is the page row's entry, so it goes; lane f114-dw2: `entries` is in ON, so
  // the other three go too, into the entry, below)
  expect(parts.questTableEntryRows(PLAN)).toEqual([]);
  const text = JSON.stringify(server);
  for (const file of PARTS) expect(text).not.toContain(file);
  expect(text).toContain(JSON.stringify({ section: 'quests/quests', path: ['quests', 'directors', '0', 'director'] }));
  expect(text).toContain(JSON.stringify({ section: 'quests/quests', path: ['quests', 'interactionSources', '0', 'source', 'constants', 'interact'] }));
});

// HOST-AUDIT HA19 `entries` (lane dw-quest-rows, format 0.120): the page row's entry also stands the continuation, the
// quest world and the places reference, so the plan writes none of the three. `entries` is in ON (lane f114-dw2, sdk
// 0.10.17), so the off rows are no longer built: `written` is what the plan wrote before the flip (1f334ad's off side,
// proven equal on ha-port-compare, saves across the flip and the chain driver). Each row the engine stands from the
// entry (its `withTablePages`) is that very row.
test('entries is on (format 0.120): no switch named, the entry stands the three rows the plan wrote', async () => {
  const { parts } = await load('');
  expect(parts.ENTRIES).toBe(true);
  const page = parts.driftwoodPageRows(DRIFTWOOD_LAYOUTS) as Json, id = page['id'] as string;
  const written: Json[] = [{ kind: 'quest.continuation', table: id }, { kind: 'quest.world', table: id, ambient: 'gulls' }, PLAN[2] as Json];
  expect(parts.questTableEntryRows(PLAN)).toEqual([]);
  const entry = parts.driftwoodPageEntry(PLAN) as Json;
  expect(entry).toEqual({ reference: 'ref', figures: { draws: 'draws' }, continuation: true, world: {}, referenceOwner: true });
  expect((await load('entries')).parts.driftwoodPageEntry(PLAN)).toEqual(entry);
  // as the engine stands them; the world's ambient goes as `views` drops it from the plan row (viewPlanFeatures)
  const stood = [{ kind: 'quest.continuation', table: id }, { kind: 'quest.world', table: id, ...entry['world'] as Json }, { kind: 'quest.reference', id: entry['reference'] }];
  expect(stood).toEqual(written.map(row => row['kind'] === 'quest.world' ? { kind: row['kind'], table: row['table'] } : row));
  expect(() => parts.driftwoodPageEntry([...PLAN, { kind: 'quest.reference', id: 'other' }])).toThrow(/reference/);
});
