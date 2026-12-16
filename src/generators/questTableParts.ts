// HOST-AUDIT HA19 (`quests`, lane dw-quests, format 0.118): the quest page's nine named files as quest table rows, one
// per file, each holding the very value its file held, so `quests.zone-files` frees Driftwood. The page names its rows by
// id (`table`), the continuation its stall row, the three entry rows the `pages` row, and the server's chapter and
// composition read their rows by section path. The rows' words (the castaway's actions, the stall's goods, the places)
// stay in this data: the table names none. Off, the files and every row as they were.
import { questPageCompositionRows, questHintRows as parseQuestHintRows, questServiceRows as parseQuestServiceActions, questPageInteractionRows as parseQuestPageInteractions } from '@wildshard/sdk/rows';
import pageComposition from '../data/questPageComposition.json' with { type: 'json' };
import questFrames from '../data/questFrames.json' with { type: 'json' };
import questEvents from '../data/questEvents.json' with { type: 'json' };
import questDeaths from '../data/questDeaths.json' with { type: 'json' };
import authoredSpots from '../data/spotsRows.json' with { type: 'json' };
import questHints from '../data/questHints.json' with { type: 'json' };
import { CHAPTER_DIRECTOR } from './chapterDirector';
import { QUEST_SERVICES } from './questServiceEffects';
import { TRADER_STALL } from './questShop';
import { PAGE_STORY } from './pageStory';
import { TRADER_PAGE } from './traderPage';
import { DRIFTWOOD_PLACES, GUIDE } from './discovery';
import { DRIFTWOOD_INTERACT, SEA_GLASS_COUNT, SHARD_FLAGS } from './interactables';
import { driftwoodQuestWorld } from './questWorld';
import { driftwoodQuestFigures } from './questFigures';
import { driftwoodQuestContinuation } from './lootBag';
import { haPort } from './haPorts';
import type { DriftwoodFixedLayouts } from './fixedLayouts';

/** Whether the quest page's files are quest table rows. */
export const QUESTS: boolean = haPort('quests');
/** The page rows' one id; the trader's page program is a `pageInteractions` row of its own. */
const ROW = 'driftwood', TRADER = 'trader';
/** The quest table rows the page names in place of its files (its `table`). */
export const PAGE_TABLE = { stall: ROW, services: ROW, director: ROW, story: ROW, assembly: ROW, discovery: ROW, hints: ROW, trader: TRADER } as const;
/** Where the server's chapter reads its director, and its composition its interactables, on the quest table. */
export const TABLE_DIRECTOR = { section: 'quests/quests', path: ['quests', 'directors', '0', 'director'] } as const;
export const TABLE_INTERACT = { section: 'quests/quests', path: ['quests', 'interactionSources', '0', 'source', 'constants', 'interact'] } as const;
const PAGE_FILE = 'quests/page-composition.json', STALL_FILE = 'quests/stall.json';
/** The page's `files` keys that become table rows (`returns` stays a file: it is the return program's). */
const PART_KEYS = ['assembly', 'director', 'discovery', 'hints', 'services', 'stall', 'trader'] as const;

/** The eight part files' values by name, as the files hold them; none when the table holds them. */
export function driftwoodQuestPartFiles(): Record<string, unknown> {
  if (QUESTS) return {};
  return questPartValues();
}
function questPartValues(): Record<string, unknown> {
  return {
    'quests/interaction-source.json': { constants: { interact: DRIFTWOOD_INTERACT, interactSpots: authoredSpots.rows } },
    'quests/chapter-director.json': CHAPTER_DIRECTOR,
    [STALL_FILE]: TRADER_STALL,
    'quests/trader.json': parseQuestPageInteractions(TRADER_PAGE),
    'quests/hints.json': parseQuestHintRows(questHints),
    'quests/services.json': parseQuestServiceActions(QUEST_SERVICES),
    'quests/story.json': PAGE_STORY,
    'quests/discovery.json': { places: DRIFTWOOD_PLACES, ...(haPort('gulls') ? {} : { guide: GUIDE }), glassCount: SEA_GLASS_COUNT, shardFlags: SHARD_FLAGS },
  };
}

/** HOST-AUDIT HA19: the quest page's rows with the Wave 3 switches. `panel`: the page runs the chapter director itself
 *  (`files.director`) and reads no wake file (the fight's `ui` panel draws the bar and says its moments); `gulls`: the
 *  gull guide is the quest table's place guide, so the page names no guide system or height. */
function haPagePorts(rows: typeof pageComposition): Record<string, unknown> {
  const { encounter: _encounter, ...files } = rows.files, { guide: _guide, ...systems } = rows.systems, { guideHeight: _height, ...rest } = rows;
  // HA15 (`creatures`): no returns file, so the page names none
  const { returns: _returns, ...unreturned } = files, { returns: _rowReturns, ...rowFiles } = rows.files;
  const paged = haPort('creatures') ? unreturned : files;
  return { ...(haPort('gulls') ? { ...rest, systems } : rows), ...(haPort('panel') ? { files: { ...paged, director: 'quests/chapter-director.json' } } : haPort('creatures') ? { files: rowFiles } : {}) };
}
/** The page composition's rows, as its file holds them (the off shape). */
export function driftwoodPageRows(layouts: DriftwoodFixedLayouts): ReturnType<typeof questPageCompositionRows> {
  return questPageCompositionRows({ ...haPagePorts(pageComposition), frames: questFrames, events: questEvents, deaths: questDeaths.page,
    entryResources: { world: driftwoodQuestWorld(layouts), figures: driftwoodQuestFigures(), continuation: driftwoodQuestContinuation() } });
}
/** The page rows the table holds: each part file named by its row, the continuation's shop by the stall row. */
function tablePage(page: Record<string, unknown>): Record<string, unknown> {
  const { files, entryResources, ...rest } = page as { files: Record<string, unknown>; entryResources: { continuation: { loot: Record<string, unknown> } & Record<string, unknown> } & Record<string, unknown> } & Record<string, unknown>;
  const kept = Object.fromEntries(Object.entries(files).filter(([key]) => !(PART_KEYS as readonly string[]).includes(key)));
  const { shop, ...loot } = entryResources.continuation.loot;
  if (shop !== STALL_FILE) throw new Error(`HA19 quests: the continuation's shop is ${String(shop)}, not the stall file`);
  return { ...rest, files: kept, table: { ...PAGE_TABLE }, entryResources: { ...entryResources, continuation: { ...entryResources.continuation, loot: { ...loot, stall: PAGE_TABLE.stall } } } };
}
/** HOST-AUDIT HA19 `entries` (lane dw-quest-rows, format 0.120): the page row's entry stands the continuation, the quest
 *  world and the places reference, so the plan names none of the three. */
export const ENTRIES: boolean = QUESTS && haPort('entries');
const ENTRY_KINDS: ReadonlySet<string> = new Set(['quest.continuation', 'quest.world', 'quest.reference']);
/** The quest page's files as quest table rows (none when off). HOST-AUDIT HA19 (lane dw-quests-2, format 0.118): the page
 *  row carries its `entry` (driftwoodPageEntry), so no plan row names the page. */
export function driftwoodQuestTableRows(page: { readonly id: string } & Record<string, unknown>, entry?: Record<string, unknown>): Record<string, readonly unknown[]> {
  if (!QUESTS) return {};
  const values = questPartValues();
  return { interactionSources: [{ id: PAGE_TABLE.assembly, source: values['quests/interaction-source.json'] }], directors: [{ id: PAGE_TABLE.director, director: values['quests/chapter-director.json'] }],
    stalls: [{ id: PAGE_TABLE.stall, stall: values[STALL_FILE] }], pageInteractions: [{ id: PAGE_TABLE.trader, page: values['quests/trader.json'] }],
    hintSets: [{ id: PAGE_TABLE.hints, hints: values['quests/hints.json'] }], serviceActions: [{ id: PAGE_TABLE.services, actions: values['quests/services.json'] }],
    stories: [{ id: PAGE_TABLE.story, story: values['quests/story.json'] }], discoveries: [{ id: PAGE_TABLE.discovery, discovery: values['quests/discovery.json'] }],
    pages: [{ id: page.id, rows: tablePage(page), ...entry === undefined ? {} : { entry } }] };
}

type PlanRow = { readonly kind: string } & Record<string, unknown>;
/** The plan's entry rows: on, each that read the page file names the `pages` row instead (the page's id). HOST-AUDIT
 *  HA19 (lane dw-quests-2): and the `quest.composition` row goes, as the page row's `entry` holds it. */
export function questTableEntryRows<Row extends PlanRow>(rows: readonly Row[]): Row[] {
  if (!QUESTS) return [...rows];
  return tableEntryRows(rows).filter(row => row.kind !== 'quest.composition' && !(ENTRIES && ENTRY_KINDS.has(row.kind)));
}
/** HOST-AUDIT HA19 (lane dw-quests-2, format 0.118): the page row's `entry`, what its composition plan row held past its
 *  kind, its id and its page: the places reference and the figures, which read the page row's own rows. One source:
 *  the plan's own row, so the two cannot drift. */
export function driftwoodPageEntry<Row extends PlanRow>(rows: readonly Row[]): Record<string, unknown> {
  const composition = tableEntryRows(rows).find(row => row.kind === 'quest.composition');
  if (composition === undefined) throw new Error('HA19 quests: the plan has no quest composition');
  const { kind: _kind, id: _id, table: _table, ...entry } = composition as PlanRow;
  return ENTRIES ? { ...entry, ...entryRows(tableEntryRows(rows), entry['reference']) } : entry;
}
/** HOST-AUDIT HA19 `entries`: the entry's halves of the three rows: each row past its kind and its page. The world's
 *  ambient goes with `views`, as viewPlanFeatures drops it from the plan row; the reference must be the one the page
 *  publishes to. */
function entryRows(rows: readonly PlanRow[], reference: unknown): Record<string, unknown> {
  const world = rows.find(row => row.kind === 'quest.world'), references = rows.filter(row => row.kind === 'quest.reference');
  if (references.some(row => row['id'] !== reference)) throw new Error('HA19 entries: a quest reference the page does not publish to');
  const { kind: _kind, table: _table, ambient, ...rest } = world ?? { kind: '' };
  return { ...rows.some(row => row.kind === 'quest.continuation') ? { continuation: true } : {},
    ...world === undefined ? {} : { world: { ...rest, ...haPort('views') || ambient === undefined ? {} : { ambient } } },
    ...references.length === 0 ? {} : { referenceOwner: true } };
}
function tableEntryRows<Row extends PlanRow>(rows: readonly Row[]): Row[] {
  const page = rows.find(row => row.kind === 'quest.composition')?.['id'];
  if (typeof page !== 'string') throw new Error('HA19 quests: the plan has no quest composition');
  return rows.map((row): Row => {
    if (row['file'] !== PAGE_FILE) return row;
    const { file: _file, ...rest } = row;
    if (row.kind !== 'quest.composition') return { ...rest, table: page } as unknown as Row;
    const { file: _figures, ...figures } = row['figures'] as Record<string, unknown>;
    return { ...rest, table: page, figures } as unknown as Row;
  });
}
