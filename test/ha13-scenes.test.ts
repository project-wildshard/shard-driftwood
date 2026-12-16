import { readFileSync } from 'node:fs';
import { afterEach, expect, test, vi } from 'vitest';

// HOST-AUDIT HA13 `scenes` (lane ha13-2): on, the baked plans, building life and streamed cover take the format's
// folders (0.118) and the rows that read them name those. `scenes` is in ON (lane zone-fix). Read at module load.
afterEach(() => { vi.unstubAllEnvs(); vi.resetModules(); });

const load = async (ports: string): Promise<{ files: unknown; plans: unknown }> => {
  vi.stubEnv('WS_HA_PORTS', ports);
  vi.resetModules();
  const { SCENE_FILES } = await import('../src/generators/sceneFiles');
  const { DRIFTWOOD_PLAN_FILES } = await import('../src/generators/pageFiles');
  return { files: SCENE_FILES, plans: DRIFTWOOD_PLAN_FILES };
};

test('scenes on: each file takes its folder and its row names it', async () => {
  const { files, plans } = await load('scenes');
  expect(files).toEqual({ plans: { phone: 'world/baked-plans/phone.json', desktop: 'world/baked-plans/desktop.json' },
    buildingLife: 'world/building-lives/shrine.json', cover: 'world/compositions/cover.json' });
  expect(plans).toEqual({ phone: 'world/baked-plans/phone.json', desktop: 'world/baked-plans/desktop.json' });
});

test('scenes is on (format 0.118): with no switch named, the files are in their folders', async () => {
  expect(await load('')).toEqual(await load('scenes'));
});

test('no generator names the files but sceneFiles; the stages and blobs name its files', () => {
  const read = (file: string): string => readFileSync(new URL(`../src/generators/${file}.ts`, import.meta.url), 'utf8');
  for (const file of ['worldAssembly', 'output']) {
    expect(read(file), file).toContain('SCENE_FILES.buildingLife');
    expect(read(file), file).toContain('SCENE_FILES.cover');
  }
  for (const file of ['output', 'pageFiles', 'worldAssembly', 'namedSchemas', 'bakedCove']) {
    expect(read(file), file).not.toMatch(/world\/(?:island\/plan-|building-life\.json|cover-composition\.json)/u);
  }
});

// HOST-AUDIT HA13 `scenes` (lane ha13-3): on, the named-place binding rides on the sets row as `bind` (format 0.118) and
// the plan has no `world.bind-sets` row, with no switch named.
test('scenes moves the binding onto the sets row', async () => {
  const plan = { version: 1, features: [{ kind: 'world.bind-sets', placed: ['hut'], groups: [], quest: 'q' }, { kind: 'world.updates' }] };
  const sets = { kind: 'world.sets', rows: [] };
  vi.stubEnv('WS_HA_PORTS', ''); vi.resetModules();
  const on = await import('../src/generators/sceneFiles');
  expect(on.sceneBinding(plan.features, sets)).toEqual({ features: [{ kind: 'world.updates' }], sets: { ...sets, bind: { placed: ['hut'], groups: [], quest: 'q' } } });
});

// HOST-AUDIT HA13 `scenes` (lane ha13-3): on, the baked tile rows live in `world/scenes` as `bakedTiles` (format 0.118)
// and the plan has no `world.baked` row, with no switch named.
test('scenes moves the baked rows into the scene section', async () => {
  const rows = [{ id: 'cove' }], scenes = { version: 1 };
  vi.stubEnv('WS_HA_PORTS', ''); vi.resetModules();
  const on = await import('../src/generators/sceneFiles');
  expect(on.sceneBaked(rows, scenes)).toEqual({ plan: [], scenes: { version: 1, bakedTiles: rows } });
  expect(on.sceneBaked([], scenes)).toEqual({ plan: [], scenes });
});
