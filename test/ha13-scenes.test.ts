import { readFileSync } from 'node:fs';
import { afterEach, expect, test, vi } from 'vitest';

// HOST-AUDIT HA13 `scenes` (lane ha13-2): on, the baked plans, building life and streamed cover take the format's
// folders (0.118) and the rows that read them name those; off, the shipped fixed names. Read at module load.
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

test('scenes off: the shipped fixed names', async () => {
  const { files, plans } = await load('');
  expect(files).toEqual({ plans: { phone: 'world/island/plan-phone.json', desktop: 'world/island/plan-desktop.json' },
    buildingLife: 'world/building-life.json', cover: 'world/cover-composition.json' });
  expect(plans).toEqual({ phone: 'world/island/plan-phone.json', desktop: 'world/island/plan-desktop.json' });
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
