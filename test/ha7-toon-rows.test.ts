// HOST-AUDIT HA7 (`look/toon`, G5, lane ha7-5): with `looks` on, the toon section's rest (fog, shadow rig, ground, sky
// dome and puffs) is `look/look` rows (format 0.118): `look.style.fog`, `look.style.shadows`, `look.ground` and
// `look.backdrop`, the same values the off section holds, and the build writes no `look/toon`. Off, nothing moves.
import { afterEach, expect, test, vi } from 'vitest';

const saved = process.env['WS_HA_PORTS'];
afterEach(() => { if (saved === undefined) delete process.env['WS_HA_PORTS']; else process.env['WS_HA_PORTS'] = saved; });

async function built(on: boolean): Promise<typeof import('../src/generators/toonPresentation')> {
  vi.resetModules();
  if (on) process.env['WS_HA_PORTS'] = 'looks'; else delete process.env['WS_HA_PORTS'];
  return import('../src/generators/toonPresentation');
}

test('off: the build writes look/toon and no look rows', async () => {
  const off = await built(false);
  expect(off.TOON_SECTION).toBe(true);
  expect(off.toonLookRows()).toBeUndefined();
});

test('on: the look rows are the off section\'s fog, rig, ground and sky (less its day), and no look/toon', async () => {
  const { TOON_LOOK: was } = await built(false);
  const on = await built(true);
  expect(on.TOON_SECTION).toBe(false);
  const { day: _day, cycleSeconds: _cycle, ...backdrop } = was.sky;
  expect(on.toonLookRows()).toEqual({ fog: was.fog, shadows: was.shadows, ground: was.ground, backdrop });
  expect(JSON.stringify(on.toonLookRows()?.backdrop)).toBe(JSON.stringify(backdrop));
});
