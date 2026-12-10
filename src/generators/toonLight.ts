import held from '../data/heldArms.json' with { type: 'json' };
import { haPort } from './haPorts';

/** HOST-AUDIT HA7 (switch `light`): the toon light is the `look/look` style's `toon` preset, from the same numbers the
 *  lighting row holds; `look/toon`, the held arms and the ground cover then name no lighting row and follow the preset,
 *  which the engine admits under one id of its own. The row's sea level and cloud clock are the engine's defaults. */
export const STYLE_LIGHT: boolean = haPort('light');

const initial = held.look.lighting.initial;
if (STYLE_LIGHT && (initial.uSeaLevel !== -10000 || initial.uCloudTime !== 0)) throw new Error('The toon preset keeps the engine\'s sea level and cloud clock');
function triple(values: readonly number[]): [number, number, number] {
  const [r, g, b] = values;
  if (values.length !== 3 || r === undefined || g === undefined || b === undefined) throw new Error('A toon light colour is three numbers');
  return [r, g, b];
}

/** `look/look`'s style when the switch is on: the toon preset's lift, rim, cloud shadow and night. */
export function toonLightStyle(): { lighting: { preset: 'toon'; params: { lift: [number, number, number]; rim: [number, number, number]; cloudShadow: number; night: number } } } {
  return { lighting: { preset: 'toon', params: { lift: triple(initial.uToonLift), rim: triple(initial.uToonRim), cloudShadow: initial.uCloudShadow, night: initial.uToonNight } } };
}

/** A row as authored, or with its `lighting` dropped when the switch is on (it then follows the look's). */
export function lightless<Row extends { readonly lighting?: unknown }>(row: Row): Row | Omit<Row, 'lighting'> {
  if (!STYLE_LIGHT) return row;
  const { lighting: dropped, ...rest } = row;
  return dropped === undefined ? row : rest;
}
