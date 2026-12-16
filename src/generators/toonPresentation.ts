import { toonSceneLook as parseToonLook } from '@wildshard/sdk/worldScenes';
import held from '../data/heldArms.json' with { type: 'json' };
import puffs from '../data/cumulusPuffs.json' with { type: 'json' };
import DRIFTWOOD_SKY_DAY from '../data/skyDay.json' with { type: 'json' };
import MIDDAY_SKY_ROWS from '../data/skyPalette.json' with { type: 'json' };
import { RAMP_FOG } from './toonLook';
import { GROUND_LOOK } from './groundLook';
import { KIT_LENDS } from './kitLook';
import { SKY_DOME_LOOK, SKY_CLOUD_LOOK } from './skyLook';
import { DRIFTWOOD_ASSET_NAMES } from './assets';
import { STYLE_LIGHT } from './toonLight';
import { LOOK_DAY_ROW } from './toonDay';

function draw(id: string): string {
  const file = DRIFTWOOD_ASSET_NAMES[id];
  if (file === undefined) throw new Error(`Missing toon ground draw: ${id}`);
  return file;
}
/** QA 11-23 row 11 (Jake: "can we make driftwood a day only zone?"): the toon sky starts at `fixed.midday` (skyDay.json
 *  `start`) and one cycle lasts about 31 years, so page and server keep the authored midday light. Was 48 * 60. */
const DAY_ONLY_CYCLE_SECONDS = 1e9;
/** Build-only composition of authored rows; the admitted host receives no native owner or callback. */
export const TOON_LOOK: ReturnType<typeof parseToonLook> = parseToonLook({
  id: 'driftwood.toon', ...(STYLE_LIGHT ? {} : { lighting: held.look.lighting }), // HA7 (switch `light`): the style's preset
  fog: { ...RAMP_FOG, order: 200 },
  // DW (engine-performance section 10): the phone's last cascade ends at 60 m, not 80 (fewer far casters a far tick)
  shadows: { rig: 'phoneSplits', filter: 'tent', fade: true, normalBias: .14, radius: .6, texelBias: 'phone', depth16: 'phone', phoneFar: 60 },
  ground: { materials: GROUND_LOOK.materials, files: { ground: draw('draw:ground:ground'), slab: draw('draw:ground:slab') }, kit: KIT_LENDS },
  // HA7 (switch `looks`): the day and its length are the `world/days` row's (toonDay.ts)
  sky: { ...(LOOK_DAY_ROW ? {} : { day: DRIFTWOOD_SKY_DAY, cycleSeconds: DAY_ONLY_CYCLE_SECONDS }), name: 'driftwood-isle', channels: 'driftwood.sky',
    dome: { look: SKY_DOME_LOOK, radius: 2200, segments: [48, 24], order: -20 },
    clouds: { look: SKY_CLOUD_LOOK, order: -15, puffs, detail: 2 }, midday: { zenith: MIDDAY_SKY_ROWS.zenith, horizon: MIDDAY_SKY_ROWS.horizon, cloudLit: MIDDAY_SKY_ROWS.cloudLit, sunGlow: MIDDAY_SKY_ROWS.sunGlow },
    environment: { near: 1, far: 3000 }, crisp: 1 },
});

/** HOST-AUDIT HA7 (lane ha7-5, switch `looks`): the toon section's rest as `look/look` rows (format 0.118): its fog and
 *  shadow rig on the style, its ground, and its sky (the day is the `world/days` row's) as the backdrop. With the
 *  switch on, the build writes these and no look/toon. */
export const TOON_SECTION = !LOOK_DAY_ROW;

/** The look rows the switch writes (undefined when off): the same values the section holds. */
export function toonLookRows(): { fog: typeof TOON_LOOK.fog; shadows: typeof TOON_LOOK.shadows; ground: typeof TOON_LOOK.ground; backdrop: Omit<typeof TOON_LOOK.sky, 'day' | 'cycleSeconds'> } | undefined {
  if (TOON_SECTION) return undefined;
  const { fog, shadows, ground, sky } = structuredClone(TOON_LOOK);
  const { day: _day, cycleSeconds: _cycle, ...backdrop } = sky;
  return { fog, shadows, ground, backdrop };
}

/** The declaration as the pinned format (0.112) parses it: the toon look rows (format 0.118) held out, as Nalati's
 *  `parseLowered` holds its lowered rows. The build hands the rows on unchanged. */
export function withoutToonRows<Declaration extends { readonly look: object }>(declaration: Declaration): Declaration {
  if (TOON_SECTION) return declaration;
  const { ground: _ground, backdrop: _backdrop, style, ...look } = declaration.look as { ground?: unknown; backdrop?: unknown; style?: { fog?: unknown; shadows?: unknown } };
  const { fog: _fog, shadows: _shadows, ...kept } = style ?? {};
  return { ...declaration, look: { ...look, ...(style === undefined ? {} : { style: kept }) } };
}
