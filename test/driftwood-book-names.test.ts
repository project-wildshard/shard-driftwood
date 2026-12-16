import { afterEach, expect, test, vi } from 'vitest';

// HOST-AUDIT HA22 `names` (lane ha22-2; HA11, HA13): on, the island's books take the format's generic folders and the
// quest page's figures name the catalogue and model rows; off, the shipped fixed names and the plan as it was. Read at
// module load, as a build does.
afterEach(() => { vi.unstubAllEnvs(); vi.resetModules(); });

const ROWS = [{ kind: 'quest.reference', id: 'ref' },
  { kind: 'quest.composition', id: 'page', file: 'quests/page-composition.json', figures: { file: 'quests/page-composition.json', draws: 'draws' } }];

const books = async (ports: string): Promise<{ files: unknown; rows: unknown }> => {
  vi.stubEnv('WS_HA_PORTS', ports);
  vi.resetModules();
  const { BOOK_FILES, namedFigureFiles } = await import('../src/generators/bookFiles');
  return { files: BOOK_FILES, rows: namedFigureFiles(ROWS) };
};

test('names on: the books take their folders and the figures name them', async () => {
  const { files, rows } = await books('names');
  expect(files).toEqual({ catalogue: 'people/catalogue/figures.json', cards: 'people/cards/kit.json',
    groups: 'models/fixed-geometry/groups.json', models: 'models/world-scenes/sites.json' });
  expect(rows).toEqual([ROWS[0], { ...ROWS[1], figures: { file: 'quests/page-composition.json', draws: 'draws',
    catalogue: 'people/catalogue/figures.json', models: 'models/world-scenes/sites.json' } }]);
});

test('names off: the shipped fixed names and the plan unchanged', async () => {
  const { files, rows } = await books('');
  expect(files).toEqual({ catalogue: 'people/catalogue.json', cards: 'people/cards.json',
    groups: 'models/fixed-geometry.json', models: 'models/world-scenes.json' });
  expect(rows).toEqual(ROWS);
});

// HOST-AUDIT HA11 `names` (lane dw-books): the island's baked book and its displays take the format's generic sections
// (0.117), and the rows that name a section (the kit cards' `draws`, the continuation's `collections`) follow them.
test('names on: the baked book and displays take the generic sections; off, the shipped ones', async () => {
  vi.stubEnv('WS_HA_PORTS', 'names'); vi.resetModules();
  expect((await import('../src/generators/bookFiles')).BOOK_SECTIONS).toEqual({ book: 'models/baked-blocks', displays: 'models/displays' });
  vi.stubEnv('WS_HA_PORTS', ''); vi.resetModules();
  expect((await import('../src/generators/bookFiles')).BOOK_SECTIONS).toEqual({ book: 'models/island-library', displays: 'collections/displays' });
  const { readFileSync } = await import('node:fs');
  for (const file of ['clientSections.ts', 'kitFigureCards.ts', 'lootBag.ts']) {
    const source = readFileSync(new URL(`../src/generators/${file}`, import.meta.url), 'utf8');
    expect(source, file).not.toMatch(/'(models\/island-library|collections\/displays)'/u);
    expect(source, file).toMatch(/BOOK_SECTIONS\.(book|displays)/u);
  }
});
