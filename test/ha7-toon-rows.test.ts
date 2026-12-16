// HOST-AUDIT HA7 (`look/toon`, G5, lane ha7-5): with `looks` on, the toon section's rest (fog, shadow rig, ground, sky
// dome and puffs) is `look/look` rows (format 0.118): `look.style.fog`, `look.style.shadows`, `look.ground` and
// `look.backdrop`, the same values the off section holds, and the build writes no `look/toon`. `looks` is in ON (lane
// zone-fix): the rows are the toon look's own values, as the off section held them (proven before the flip, da0fa48).
import { afterEach, expect, test, vi } from 'vitest';

const saved = process.env['WS_HA_PORTS'];
afterEach(() => { if (saved === undefined) delete process.env['WS_HA_PORTS']; else process.env['WS_HA_PORTS'] = saved; });

async function built(on: boolean): Promise<typeof import('../src/generators/toonPresentation')> {
  vi.resetModules();
  if (on) process.env['WS_HA_PORTS'] = 'looks'; else delete process.env['WS_HA_PORTS'];
  return import('../src/generators/toonPresentation');
}

test('looks is on (format 0.118): with no switch named, the look rows are the toon look\'s fog, rig, ground and sky (less its day), and no look/toon', async () => {
  const on = await built(false);
  expect(on.TOON_SECTION).toBe(false);
  const { TOON_LOOK: look } = on;
  expect(look.sky).not.toHaveProperty('day');
  expect(look.sky).not.toHaveProperty('cycleSeconds');
  expect(on.toonLookRows()).toEqual({ fog: look.fog, shadows: look.shadows, ground: look.ground, backdrop: look.sky });
  expect(JSON.stringify(on.toonLookRows()?.backdrop)).toBe(JSON.stringify(look.sky));
});
