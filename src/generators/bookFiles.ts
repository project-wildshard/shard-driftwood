import { haPort } from './haPorts';

// HOST-AUDIT HA22 `names` (lane ha22-2; HA11, HA13): the island's books under the format's generic folders (0.117):
// `people/catalogue/<id>`, `people/cards/<id>`, `models/fixed-geometry/<id>`, `models/world-scenes/<id>`. Every row that
// reads one names it (the island library's `figures` and `groups`, the card book's `catalogue`, the explorer card's
// `file`, the world/scenes and world.assembly `catalogue`, the continuation's cosmetics `file`), and the quest page's
// figures name the catalogue and model rows the engine used to know by name. Off, the shipped fixed names.
const NAMED = haPort('names');
export const BOOK_FILES = NAMED
  ? { catalogue: 'people/catalogue/figures.json', cards: 'people/cards/kit.json', groups: 'models/fixed-geometry/groups.json',
    models: 'models/world-scenes/sites.json' } as const
  : { catalogue: 'people/catalogue.json', cards: 'people/cards.json', groups: 'models/fixed-geometry.json',
    models: 'models/world-scenes.json' } as const;

// HOST-AUDIT HA11 `names` (lane dw-books): the baked book and its displays under the format's generic sections (0.117),
// `models/baked-blocks` and `models/displays`; the kit cards' `draws` and the continuation's `collections` name them.
export const BOOK_SECTIONS = NAMED
  ? { book: 'models/baked-blocks', displays: 'models/displays' } as const
  : { book: 'models/island-library', displays: 'collections/displays' } as const;

/** The plan's rows with the quest composition's figures naming their catalogue and model rows (`names` on). */
export function namedFigureFiles<Row extends { readonly kind: string }>(rows: readonly Row[]): Row[] {
  if (!NAMED) return [...rows];
  return rows.map((row): Row => row.kind === 'quest.composition' && 'figures' in row && typeof row.figures === 'object' && row.figures !== null
    ? { ...row, figures: { ...row.figures, catalogue: BOOK_FILES.catalogue, models: BOOK_FILES.models } } : row);
}
