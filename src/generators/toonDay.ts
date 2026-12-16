import puffs from '../data/cumulusPuffs.json' with { type: 'json' };
import row from '../data/toonDayRow.json' with { type: 'json' };
import { haPort } from './haPorts';

/** HOST-AUDIT HA7 (`look.toon-day`, switch `looks`): the toon sky's day and its length are the shard's one `world/days`
 *  row, the row the format's `ha6-day-sky` and `ha6-sky-leftovers` repairs write from them (kept as source in
 *  toonDayRow.json), and look/toon names neither. The row's cloud object places the same puffs the look draws. */
export const LOOK_DAY_ROW: boolean = haPort('looks');

/** The `world/days` row the switch writes, its toon dome's clouds placed from cumulusPuffs.json. */
export function toonDayRow(): typeof row & { readonly sky: { readonly objects: readonly (typeof row.sky.objects[number] & { readonly placed: typeof puffs })[] } } {
  const [clouds, ...rest] = row.sky.objects;
  if (clouds === undefined || rest.length > 0) throw new Error('The toon day row draws one cloud object');
  return { ...row, sky: { ...row.sky, objects: [{ ...clouds, placed: puffs }] } };
}
