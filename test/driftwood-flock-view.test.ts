// HOST-AUDIT HA16: the island's flocks move in its own view module (behaviour/flocks.as) and must look and sound as
// the engine's page-life host made them. This compiles the module, runs it through the installed engine's view lane
// frame by frame beside the engine's own flock law (engine ai/ambientFlock, the same rows, perches and seed), and
// compares every drawn copy's matrix and pose lanes and every call. The view lane that lands sound records is engine
// main's (HA7 commands, HA16 sounds); WS_VIEW_LANE names one to prove the calls before the installed engine has it.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { expect, test } from 'vitest';
import { Euler, Matrix4, Quaternion, Vector3 } from 'three';
import { compileScriptV2 } from '@wildshard/sdk/compileScriptV2';
import { enginePackagePath } from '@wildshard/sdk/headless';
import { parseAmbientFlock } from '@wildshard/format/ambientLife';
import { FLOCK_BATCHES, FLOCK_CUES, FLOCK_GROUND, FLOCK_VIEWS, flockDataSource, flockGround, flockViewRows, withFishStage } from '../src/generators/flockViews';
import { FIXED_DRAW_ROWS } from '../src/generators/modelFiles';
import { driftwoodGroundSampler } from '../src/generators/groundSampling';

interface Bird { state: number; x: number; y: number; z: number; yaw: number; pitch: number; roll: number; flap: number; fold: number; head: number; legs: number; peck: number; body: number }
interface Call { x: number; y: number; z: number; cue: string }
interface Flock { readonly birds: readonly Bird[]; readonly calls: readonly Call[]; update: (dt: number, player: { x: number; y: number; z: number }) => void; guide: (player: { x: number; y: number; z: number }, x: number, z: number) => boolean }
interface Lane { frame: (dt: number, alpha: number, tick: number, samples: readonly { previousTick: number; currentTick: number; values: ArrayLike<number> }[], displayHz: number, now: () => number) => boolean; readonly isFrozen: boolean }

const engine = path.dirname(enginePackagePath);
const lanePath = process.env['WS_VIEW_LANE'] ?? path.join(engine, 'src/shared/engine/script/viewLane.ts');
const sounding = readFileSync(lanePath, 'utf8').includes('readonly commands?:');
const { AmbientFlock } = await import(path.join(engine, 'src/shared/engine/ai/ambientFlock.ts')) as { AmbientFlock: new (row: unknown, perches: readonly unknown[], heightAt: (x: number, z: number) => number) => Flock };
const { ViewLane } = await import(lanePath) as { ViewLane: new (bytes: Uint8Array, pages: number, rows: unknown, targets: unknown, seed?: readonly [number, number]) => Lane };

const ground = flockGround();
/** the module's own bilinear read of the baked grid */
function gridHeight(x: number, z: number): number {
  const g = FLOCK_GROUND;
  const fx = Math.max(0, Math.min(g.nx - 1, (x - g.x0) / g.step)), fz = Math.max(0, Math.min(g.nz - 1, (z - g.z0) / g.step));
  const i = Math.min(g.nx - 2, Math.floor(fx)), k = Math.min(g.nz - 2, Math.floor(fz)), u = fx - i, v = fz - k;
  const at = (a: number, b: number): number => ground[b * g.nx + a] ?? 0;
  return (at(i, k) * (1 - u) + at(i + 1, k) * u) * (1 - v) + (at(i, k + 1) * (1 - u) + at(i + 1, k + 1) * u) * v;
}

/** a walk over the beach through the perches (flushing them), then out along the lagoon, at 5 m/s */
function walk(frames: number): { x: number; y: number; z: number }[] {
  const perches = FLOCK_VIEWS[0]?.perches ?? [], stops = [...perches.slice(0, 40).filter((_, i) => i % 4 === 0), { x: 0, y: 0, z: -205 }];
  const out: { x: number; y: number; z: number }[] = [];
  let at = { x: (stops[0]?.x ?? 0) + 30, z: stops[0]?.z ?? 0 }, next = 0;
  for (let f = 0; f < frames; f++) {
    const goal = stops[next % stops.length] ?? { x: 0, z: 0 }, dx = goal.x - at.x, dz = goal.z - at.z, d = Math.hypot(dx, dz), step = 5 / 60;
    if (d < step) next++; else at = { x: at.x + dx / d * step, z: at.z + dz / d * step };
    out.push({ x: at.x, y: gridHeight(at.x, at.z) + 1.6, z: at.z });
  }
  return out;
}

async function compiled(): Promise<Uint8Array> {
  const rows = flockViewRows();
  return compileScriptV2(readFileSync('src/behaviour/flocks.as', 'utf8'), { lane: 'view', ioBytes: rows.budget.ioBytes, maximumPages: rows.budget.pages, sources: { 'flockData.ts': flockDataSource(ground) } });
}

const FRAMES = 2400, GUIDES = new Map([[240, { x: 120, z: -320 }], [1500, { x: -150, z: -120 }]]);

test('the island flocks module draws and calls as the engine flock law did, frame by frame (HA16)', async () => {
  const rows = flockViewRows(), bytes = await compiled();
  const reference = FLOCK_VIEWS.map(view => new AmbientFlock(parseAmbientFlock(view.row), view.perches, gridHeight));
  const drawn = FLOCK_BATCHES.map(row => ({ total: -1, matrices: new Float32Array(row.capacity * 16), lanes: new Float32Array(row.capacity * 4) }));
  const sounds: number[][] = [];
  const lane = new ViewLane(bytes, rows.budget.pages, {
    bindings: [{ handle: 1, columns: rows.samples.length }], transforms: [], channels: 0,
    batches: FLOCK_BATCHES.map(row => ({ instances: row.capacity, capacity: row.capacity, itemSize: row.attribute.itemSize })),
    commands: { capacity: rows.sounds.capacity, ops: [103] }, bounds: rows.bounds, targetMs: 16, fuel: rows.budget.fuel,
  }, {
    write: () => undefined, channels: () => undefined, upload: () => undefined,
    batch: (index: number, total: number, first: number, changed: number, matrices: Float32Array, lanes: Float32Array) => {
      const out = drawn[index]; if (out === undefined) return;
      out.total = total; out.matrices.set(matrices.subarray(0, changed * 16), first * 16); out.lanes.set(lanes.subarray(0, changed * 4), first * 4);
    },
    command: (binding: number, op: number, target: number, operands: Float64Array) => { sounds.push([binding, op, target, ...operands]); },
  });
  const path = walk(FRAMES), m = new Matrix4(), q = new Quaternion(), e = new Euler(), p = new Vector3(), s = new Vector3();
  let requests = 0, worst = 0, calls = 0, flushed = 0, guided = 0, target = { x: 0, z: 0 };
  const values = new Float64Array(2 * rows.samples.length);
  for (let f = 0; f < FRAMES; f++) {
    const player = path[f] ?? { x: 0, y: 0, z: 0 }, request = GUIDES.get(f);
    if (request !== undefined) { requests++; if (reference[0]?.guide(player, request.x, request.z) === true) guided++; }
    for (const flock of reference) flock.update(1 / 60, player);
    if (request !== undefined) target = request;
    values.copyWithin(0, 6, 12); values.set([player.x, player.y, player.z, requests, target.x, target.z], 6);
    sounds.length = 0;
    expect(lane.frame(1 / 60, 0, f + 1, [{ previousTick: f, currentTick: f + 1, values }], 60, () => 0)).toBe(true);
    expect(lane.isFrozen).toBe(false);
    for (const [k, flock] of reference.entries()) {
      const view = FLOCK_VIEWS[k], out = drawn[k], scale = view?.row.scale ?? 1;
      const visible = flock.birds.filter(bird => bird.state !== 0), lanes = view?.row.channels[0] ?? [];
      expect(out?.total, `flock ${String(k)} frame ${String(f)} count`).toBe(visible.length);
      for (const [i, bird] of visible.entries()) {
        q.setFromEuler(e.set(-bird.pitch, bird.yaw + (view?.lookYaw ?? 0), bird.roll, 'YXZ'));
        m.compose(p.set(bird.x, bird.y, bird.z), q, s.setScalar(scale));
        for (let c = 0; c < 16; c++) worst = Math.max(worst, Math.abs((m.elements[c] ?? 0) - (out?.matrices[i * 16 + c] ?? 0)));
        for (const [c, field] of lanes.entries()) worst = Math.max(worst, Math.abs(Reflect.get(bird, field as string) - (out?.lanes[i * 4 + c] ?? 0)));
        if (bird.state === 3) flushed++;
      }
    }
    const heard = reference.flatMap(flock => flock.calls.map(call => [0, 103, FLOCK_CUES.indexOf(call.cue), call.x, call.y, call.z, 1, 1, 0]));
    calls += heard.length;
    if (sounding) {
      expect(sounds.length, `frame ${String(f)} calls`).toBe(heard.length);
      for (const [i, call] of heard.entries()) for (let c = 0; c < 9; c++) worst = Math.max(worst, Math.abs((call[c] ?? 0) - (sounds[i]?.[c] ?? 0)));
    }
  }
  if (process.env["WS_FLOCK_REPORT"] !== undefined) console.log(JSON.stringify({ worst, calls, flushed, guided, sounding }));
  // f32 matrices of positions a few hundred metres out: the module and the engine law agree to a millimetre
  expect(worst).toBeLessThan(1e-3);
  // the walk exercised what the flock does: flushed takeoffs, both guide passes and the gulls' calls
  expect(flushed).toBeGreaterThan(0);
  expect(guided).toBe(2);
  expect(calls).toBeGreaterThan(10);
});

test('the baked ground grid the guide reads stays near the island height law', () => {
  const height = driftwoodGroundSampler(), g = FLOCK_GROUND;
  let worst = 0;
  for (let k = 0; k < 400; k++) {
    const x = g.x0 + 8 + ((k * 37) % 97) / 97 * (g.nx - 3) * g.step, z = g.z0 + 8 + ((k * 61) % 89) / 89 * (g.nz - 3) * g.step;
    worst = Math.max(worst, Math.abs(gridHeight(x, z) - height(x, z)));
  }
  // the guide flies 10 to 20 m above the highest of its samples; a metre either way is not seen
  expect(worst).toBeLessThan(2);
});

// W1 fix: engine v0.1.137's prepare refused the fish stage's slot `reef-fish` ("Undeclared fixed draw"), which no headless
// proof draws. The stage names a slot the fixed-draw library declares (the build key `reef-fish` is not one).
test('the fish stage draws a declared fixed draw', () => {
  const { stages } = withFishStage({ stages: [] as unknown[] }) as { stages: { draw: { slot: string } }[] };
  const slot = stages[0]?.draw.slot;
  expect(slot).toBe('reefFish');
  expect(FIXED_DRAW_ROWS.map(row => row.slot)).toContain(slot);
});

// HOST-AUDIT HA16 wiring (switch `views`): WS_FLOCK_PRODUCT names a built folder made with WS_HA_PORTS=views. It must
// carry this exact module (the one proven above), the view program's rows, the fish stage, and no page life.
const flockProduct = process.env['WS_FLOCK_PRODUCT'];
test.skipIf(flockProduct === undefined)('a views build wires the proven module in place of page life', async () => {
  const dir = flockProduct ?? '', json = (file: string): unknown => JSON.parse(readFileSync(path.join(dir, file), 'utf8'));
  const plan = json('sections/client/plan.json') as { features: { kind: string; id?: string; module?: string; rows?: unknown; ambient?: string }[] };
  const kinds = plan.features.map(row => row.kind);
  expect(kinds).not.toContain('world.ambient-life');
  expect(plan.features.find(row => row.kind === 'quest.world')?.ambient).toBeUndefined();
  const program = plan.features.find(row => row.kind === 'view.program' && row.id === 'flocks');
  expect(program?.rows).toEqual(flockViewRows());
  const assembly = plan.features.find(row => row.kind === 'world.assembly') as { rows: { stages: { kind: string; id: string; draw?: { tints?: number[] } }[] } } | undefined;
  const fish = assembly?.rows.stages.find(stage => stage.kind === 'ambient-flock' && stage.id === 'driftwood.fish');
  expect(fish?.draw?.tints?.length).toBe(FLOCK_VIEWS[1]?.row.count);
  // every ambient-flock stage draws a slot the product's fixed-draw library declares (the client's prepare refuses others)
  const library = json('sections/models/island-library.json') as { draws: { slot: string }[] };
  const slots = new Set(library.draws.map(draw => draw.slot));
  for (const stage of assembly?.rows.stages ?? []) if (stage.kind === 'ambient-flock') expect(slots, stage.id).toContain((stage as { draw?: { slot?: string } }).draw?.slot);
  const modules = json('sections/view/modules.json') as { id: string; module: string }[];
  const row = modules.find(entry => entry.id === 'driftwood.flocks');
  expect(row).toBeDefined();
  const bytes = readFileSync(path.join(dir, row?.module ?? ''));
  expect(Buffer.compare(bytes, Buffer.from(await compiled())), 'the product carries the module this file proves').toBe(0);
}, 120_000);
