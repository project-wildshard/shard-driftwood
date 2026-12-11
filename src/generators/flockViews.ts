import { GULL_FLOCK } from './gullsLook';
import { haPort } from './haPorts';
import { GULL_GUIDE_SOURCE } from './discovery';
import { FISH_DRAW, FISH_FLOCK } from './fishDraw';
import { WORLD_GULL_PERCHES } from './staticWorld';
import { FIXED_DRAW_ROWS } from './modelFiles';
import { driftwoodGroundSampler } from './groundSampling';
import { hashImmutableBytes } from '@wildshard/format/immutable';
import type { ProjectGenerationContext } from '@wildshard/sdk/projectGeneration';

/**
 * HOST-AUDIT HA16: the island's ambient flocks as its own view module (`behaviour/flocks.as`), in place of the engine's
 * page-life host (`world.ambient-life` over `actors/page-life.json`). This writes the module's data file
 * (`flockData.ts`: each flock's row in the layout flocks.as reads, its loops, perches and guide formation, and the
 * ground grid the guide's clearance reads) from the same rows the world stages and page life declared, and the
 * view program's rows: the gulls' and the fish school's posed draws as batches, the player and the place guide's
 * requests as samples, and the gulls' call as a view sound.
 */

type FlockRow = typeof GULL_FLOCK | typeof FISH_FLOCK.row;
interface FlockView { readonly row: FlockRow; readonly perches: readonly { x: number; y: number; z: number }[]; readonly lookYaw: number; readonly draw: string; readonly cue: string | null }

/** the flocks in batch order: the gulls (the island's ambient-flock stage) and the reef fish school (its own stage) */
export const FLOCK_VIEWS: readonly FlockView[] = [
  { row: GULL_FLOCK, perches: WORLD_GULL_PERCHES, lookYaw: 0, draw: 'driftwood.gulls', cue: GULL_FLOCK.call.cue },
  { row: FISH_FLOCK.row, perches: [], lookYaw: FISH_DRAW.yaw, draw: 'driftwood.fish', cue: null },
];
/** the guide's system id: the quest page lends its place-guide requests to view programs under it */
// HOST-AUDIT HA19 (switch `gulls`): the quest table's place guide lends its asks under its own source
export const FLOCK_GUIDE_SOURCE: string = haPort('gulls') ? GULL_GUIDE_SOURCE : 'shard.driftwood-isle.installGullGuide';
/** the ground grid the guide's clearance samples: every second post of the island's 500 m terrain (3.9 m cells) */
export const FLOCK_GROUND = { x0: -250, z0: -250, step: 500 / 128, nx: 129, nz: 129 } as const;
/** the module's fixed memory (its IO, the baked ground grid and the flocks' state) */
export const FLOCK_PAGES = 2;
/** the module's IO bytes, as its view program's budget names them */
export const FLOCK_IO_BYTES = 8192;
/** the cues a frame may play, by index */
export const FLOCK_CUES: readonly string[] = [...new Set(FLOCK_VIEWS.flatMap(view => view.cue === null ? [] : [view.cue]))];

const LANE_CODES: Readonly<Record<string, number>> = { flap: 0, fold: 1, head: 2, legs: 3, peck: 4, body: 5 };
const pair = (value: readonly number[] | undefined): number[] => [value?.[0] ?? 0, value?.[1] ?? 0];

/** One flock's row in flocks.as's layout (its indices name each field). */
export function flockConfig(view: FlockView, batch: number): number[] {
  const row = view.row, beat = row.wingbeats[row.wingbeat as keyof typeof row.wingbeats] as { phase: number[]; amplitude: number; foldPhase: number; foldAmplitude: number; rest: number[]; rates: number[]; glide: number[]; beats: number[] } | undefined;
  if (beat === undefined) throw new Error(`Flock ${view.draw} lacks its wingbeat`);
  const lanes = row.channels[0];
  if (lanes === null || lanes === undefined || lanes.length !== 4 || lanes.some(lane => typeof lane !== 'string' || LANE_CODES[lane] === undefined)) throw new Error(`Flock ${view.draw} lanes are not pose fields`);
  const w = row.wheeling, flight = row.flight as { pitch: number; pitchRate: number; bank: number; bankLimit: number; bankRate: number; directionEpsilon?: number };
  const pr = 'perch' in row && row.perch !== null ? row.perch as typeof GULL_FLOCK.perch : null;
  const gd = 'guide' in row && row.guide !== null ? row.guide as typeof GULL_FLOCK.guide : null;
  const call = 'call' in row && row.call !== null ? row.call as typeof GULL_FLOCK.call : null;
  const out = [
    row.seed, row.count, row.scale, row.foot, view.lookYaw, flight.pitch, flight.pitchRate, flight.bank, flight.bankLimit, flight.bankRate, flight.directionEpsilon ?? 1e-5,
    beat.phase.length, beat.phase[0] ?? 1, beat.phase[1] ?? 1, beat.phase[2] ?? 1, beat.amplitude, beat.foldPhase, beat.foldAmplitude, ...pair(beat.rest), ...pair(beat.rates), ...pair(beat.glide), ...pair(beat.beats),
    w === null ? 0 : 1, w?.centre.x ?? 0, w?.centre.z ?? 0, w?.radius ?? 0, ...pair(w?.loopRadius), ...pair(w?.speed), ...pair(w?.altitude), ...pair(w?.bodyScale), ...pair(w?.bodyAltitude), ...pair(w?.perchAfter), w?.bank ?? 0,
    w?.wheel.xAmplitude ?? 0, w?.wheel.xFrequency ?? 0, w?.wheel.zScale ?? 0, w?.wheel.zAmplitude ?? 0, w?.wheel.zFrequency ?? 0, w?.wheel.altitudeFrequency ?? 0, w?.wheel.altitudeAmplitude ?? 0, w?.wheel.detailFrequency ?? 0, w?.wheel.detailAmplitude ?? 0, w?.loops.length ?? 0,
    pr === null ? 0 : 1, pr?.share ?? 0, pr?.flush ?? 0, ...pair(pr?.flushJitter), pr?.settle ?? 0, pr?.clear ?? 0, ...pair(pr?.idle), ...pair(pr?.every), pr?.hop.chance ?? 0, pr?.hop.duration ?? 1, pr?.hop.height ?? 0, pr?.hop.turn ?? 0,
    pr?.head.rate ?? 0, pr?.head.range ?? 0, ...pair(pr?.head.duration), pr?.takeoff.duration ?? 1, pr?.takeoff.out ?? 0, pr?.takeoff.up ?? 0, pr?.takeoff.beats ?? 0, pr?.takeoff.bank ?? 0.35,
    pr?.landing.speed ?? 1, pr?.landing.minimum ?? 0, pr?.landing.rise ?? 0, pr?.landing.flare ?? 1, pr?.landing.bank ?? 0,
    gd === null ? 0 : 1, gd?.speed ?? 1, gd?.borrow ?? 0, gd?.start[0] ?? 0, gd?.start[1] ?? 0, gd?.start[2] ?? 0, gd?.pass[0] ?? 0, gd?.pass[1] ?? 0, gd?.pass[2] ?? 0, gd?.end.min ?? 0, gd?.end.max ?? 0, gd?.end.up ?? 0,
    gd?.stagger ?? 0, gd?.call ?? -1, gd?.bank ?? 0, gd?.after === undefined || gd.after === null ? 0 : 1, gd?.after?.ahead ?? 0, gd?.after?.up ?? 0, gd?.after?.speed ?? 1, gd?.formation.length ?? 0,
    call === null ? 0 : 1, ...pair(call?.every), call?.first ?? 0, call === null ? 0 : FLOCK_CUES.indexOf(call.cue),
    ...lanes.map(lane => LANE_CODES[lane as string] ?? 0), batch,
  ];
  if (out.length !== 112 || out.some(value => !Number.isFinite(value))) throw new Error(`Flock ${view.draw} row is not the module's layout`);
  return out;
}

const list = (values: readonly number[]): string => values.map(value => Object.is(value, -0) ? '0.0' : Number.isInteger(value) ? `${String(value)}.0` : String(value)).join(', ');
const f64Array = (name: string, values: readonly number[]): string => `const ${name}: StaticArray<f64> = [${list(values)}];\n`;

/** The ground grid the module samples (bilinear between its posts), from the island's own height law. */
export function flockGround(heightAt: (x: number, z: number) => number = driftwoodGroundSampler()): number[] {
  const g = FLOCK_GROUND, out: number[] = [];
  for (let k = 0; k < g.nz; k++) for (let i = 0; i < g.nx; i++) out.push(Math.fround(heightAt(g.x0 + i * g.step, g.z0 + k * g.step)));
  return out;
}

/** flockData.ts: the rows flocks.as imports (a virtual source beside its main file). */
export function flockDataSource(ground: readonly number[] = flockGround()): string {
  const g = FLOCK_GROUND;
  if (ground.length !== g.nx * g.nz) throw new Error('The flock ground grid has the wrong size');
  const guide = FLOCK_VIEWS.findIndex(view => 'guide' in view.row && view.row.guide !== null);
  let source = '// DO NOT EDIT: written by generators/flockViews.ts (HOST-AUDIT HA16) for behaviour/flocks.as\n';
  source += `export const FLOCKS: i32 = ${String(FLOCK_VIEWS.length)};\nexport const GUIDE_FLOCK: i32 = ${String(guide)};\nexport const SOUND_OP: u32 = 103;\nexport const PAGES: i32 = ${String(FLOCK_PAGES)};\n`;
  source += `export const GROUND_X0: f64 = ${list([g.x0])};\nexport const GROUND_Z0: f64 = ${list([g.z0])};\nexport const GROUND_STEP: f64 = ${list([g.step])};\n`;
  source += `export const GROUND_NX: i32 = ${String(g.nx)};\nexport const GROUND_NZ: i32 = ${String(g.nz)};\n`;
  source += `const GROUND: StaticArray<f32> = [${list(ground)}];\nexport function ground(i: i32): f32 { return GROUND[i]; }\n`;
  for (const [i, view] of FLOCK_VIEWS.entries()) {
    const w = view.row.wheeling, gd = 'guide' in view.row ? view.row.guide : null;
    source += f64Array(`CONFIG_${String(i)}`, flockConfig(view, i));
    source += f64Array(`LOOPS_${String(i)}`, (w?.loops ?? []).flat());
    source += f64Array(`PERCHES_${String(i)}`, view.perches.flatMap(p => [p.x, p.y, p.z]));
    source += f64Array(`FORMATION_${String(i)}`, (gd?.formation ?? []).flat());
  }
  for (const name of ['config', 'loops', 'perches', 'formation']) {
    const upper = name.toUpperCase();
    source += `export function ${name}(i: i32): StaticArray<f64> {\n${FLOCK_VIEWS.map((_, i) => `  if (i == ${String(i)}) return ${upper}_${String(i)};\n`).join('')}  return ${upper}_0;\n}\n`;
  }
  return source;
}

/** the batch capacities in order (each flock's copies) */
export const FLOCK_BATCHES: readonly { readonly draw: string; readonly capacity: number; readonly attribute: { readonly name: string; readonly itemSize: number } }[] =
  FLOCK_VIEWS.map(view => ({ draw: view.draw, capacity: view.row.count, attribute: { name: view.row.attributes[0] ?? 'aAnim', itemSize: 4 } }));

/** The view program's rows (`sounds` once the pinned format admits them). */
export function flockViewRows(): {
  system: string; before: string[]; budget: { pages: number; ioBytes: number; fuel: number; targetMs: number }; pools: never[];
  samples: ({ kind: 'player'; field: 'x' | 'y' | 'z' } | { kind: 'value'; source: string; field: string })[]; channels: never[]; transforms: never[];
  batches: { draw: string; capacity: number; attribute: { name: string; itemSize: number } }[]; bounds: { translation: number; scale: [number, number]; shear: number };
  sounds: { cues: string[]; capacity: number };
} {
  return {
    system: 'shard.driftwood.flocks', before: ['main.world'], budget: { pages: FLOCK_PAGES, ioBytes: FLOCK_IO_BYTES, fuel: 2_000_000, targetMs: 1 }, pools: [],
    samples: [{ kind: 'player', field: 'x' }, { kind: 'player', field: 'y' }, { kind: 'player', field: 'z' },
      { kind: 'value', source: FLOCK_GUIDE_SOURCE, field: 'requests' }, { kind: 'value', source: FLOCK_GUIDE_SOURCE, field: 'x' }, { kind: 'value', source: FLOCK_GUIDE_SOURCE, field: 'z' }],
    channels: [], transforms: [], batches: FLOCK_BATCHES.map(row => ({ draw: row.draw, capacity: row.capacity, attribute: { name: row.attribute.name, itemSize: row.attribute.itemSize } })),
    bounds: { translation: 2000, scale: [0.5, 2], shear: 0.01 }, sounds: { cues: [...FLOCK_CUES], capacity: 8 },
  };
}


/** HA16 (switch `views`): flocks.as compiled for the view lane over its data file; cached on the module's source and on
 *  the data file's hash, so a moved row or perch recompiles it. */
export async function driftwoodFlockModule(ctx: Pick<ProjectGenerationContext, 'cached' | 'compileScriptV2'>): Promise<Uint8Array> {
  const data = flockDataSource(), recipe = hashImmutableBytes(new TextEncoder().encode(data));
  const files = await ctx.cached({ id: 'flock-view', native: true, inputs: ['behaviour/flocks.as'] }, async inputs => {
    const source = inputs.get('behaviour/flocks.as'); if (source === undefined) throw new Error('The flock view needs behaviour/flocks.as');
    const bytes = await ctx.compileScriptV2(new TextDecoder().decode(source), { lane: 'view', ioBytes: FLOCK_IO_BYTES, maximumPages: FLOCK_PAGES, sources: { 'flockData.ts': data } });
    return new Map([['flocks.wasm', bytes]]);
  }, recipe);
  const bytes = files.get('flocks.wasm'); if (bytes === undefined) throw new Error('The flock view compiled nothing');
  return bytes;
}

/** The fish's fixed draw: the library's slot (`data/fixedGeometry.json`), not the geometry's build key `reef-fish`, which
 *  the client never declares (engine v0.1.137's prepare refused `reef-fish`: "Undeclared fixed draw"). */
const FISH_SLOT = 'reefFish';
/** A slot the shard's fixed-draw library declares; the build stops on any other, as the client would at the stage. */
function fixedDrawSlot(slot: string): string {
  if (!FIXED_DRAW_ROWS.some(row => row.slot === slot)) throw new Error(`Driftwood flocks: no fixed draw ${slot} in data/fixedGeometry.json`);
  return slot;
}

/** HA16 (switch `views`): the reef fish school's own ambient-flock stage, the draw page life posed (the baked reef fish
 *  in the still kit look, each fish tinted as laid out), which the view module's `driftwood.fish` batch moves. */
export function withFishStage<T extends { readonly stages: readonly unknown[] }>(rows: T): T {
  const stage = { kind: 'ambient-flock', id: FLOCK_VIEWS[1]?.draw ?? 'driftwood.fish', label: 'Reef fish', rows: FISH_FLOCK.row,
    draw: { slot: fixedDrawSlot(FISH_SLOT), look: FISH_DRAW.name, castShadow: false, tints: [...FISH_FLOCK.tints] }, perches: [] };
  return { ...rows, stages: [...rows.stages, stage] };
}
