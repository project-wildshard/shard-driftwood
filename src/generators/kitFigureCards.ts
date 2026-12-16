import { driftwoodQuestFigures } from './questFigures';
import { authorFormatRows } from '@wildshard/sdk/formatJsonSchema';
import { BOOK_FILES, BOOK_SECTIONS } from './bookFiles';

type KitFigureCardsRows = ReturnType<typeof authorFormatRows<'questFigures.KitFigureCardsSchema'>>;

/** The Explorer keeps the original own-space kit card, including the unlit
 * flames and the conditional borrowed smoke. Its explicit view owns its cold
 * fixed draws; the live composition continues borrowing its resident library. */
export function driftwoodKitFigureCards(): KitFigureCardsRows {
  const castaway = driftwoodQuestFigures().figures.find(row => row.id === 'castaway');
  if (castaway === undefined) throw new Error('Missing castaway card bindings');
  return authorFormatRows('questFigures.KitFigureCardsSchema', {
    catalogue: BOOK_FILES.catalogue, draws: BOOK_SECTIONS.book as KitFigureCardsRows['draws'] /* `names` on: format 0.117 admits the generic section */,
    cards: { castaway: {
      model: { id: 'driftwood-isle/castaway', name: 'Wendell, the castaway', category: 'people', pipeline: 'code',
        file: 'src/shards/driftwood-isle/generators/kitFigureCards.ts', surface: 'flesh', defaults: {} },
      figure: { ...castaway, feet: { poi: 'origin', x: 0, y: 0, z: 0, yaw: 0 }, fire: { poi: 'origin', x: -1.2, y: 0, z: -1.1 } },
    } },
  });
}
