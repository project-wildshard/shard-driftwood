// HOST-AUDIT HA7 (`look.toon-day`, switch `looks`): the toon sky's day and its length leave look/toon for the one
// `world/days` row, the row the format's own repairs write from the off build's look. `looks` is in ON (lane zone-fix):
// the repairs' equality with the off look was proven before the flip (da0fa48); on, they find nothing left to write.
import { FORMAT_MIGRATIONS } from '@wildshard/format/formatMigrations';
import { afterEach, expect, test, vi } from 'vitest';

const saved = process.env['WS_HA_PORTS'];
afterEach(() => { if (saved === undefined) delete process.env['WS_HA_PORTS']; else process.env['WS_HA_PORTS'] = saved; });

interface Built { readonly look: { readonly sky: Record<string, unknown> }; readonly days: unknown }
async function built(on: boolean): Promise<Built> {
  vi.resetModules();
  if (on) process.env['WS_HA_PORTS'] = 'looks'; else delete process.env['WS_HA_PORTS'];
  const { TOON_LOOK } = await import('../src/generators/toonPresentation');
  const { LOOK_DAY_ROW, toonDayRow } = await import('../src/generators/toonDay');
  return { look: TOON_LOOK, days: LOOK_DAY_ROW ? { rows: { days: [toonDayRow()] } } : undefined };
}

test('looks is on (format 0.118): with no switch named, look/toon names no day and the build writes the world/days row', async () => {
  const on = await built(false);
  expect(on.look.sky).not.toHaveProperty('day');
  expect(on.look.sky).not.toHaveProperty('cycleSeconds');
  expect(on.days).toEqual(structuredClone((await built(true)).days));
  expect((on.days as { rows: { days: unknown[] } }).rows.days).toHaveLength(1);
  // the repairs find nothing left to write on the switched build
  const after = { index: {}, sections: new Map<string, unknown>([['look/toon', structuredClone(on.look)], ['world/days', structuredClone(on.days)]]), mounts: new Map<string, unknown>() };
  expect(FORMAT_MIGRATIONS.filter(step => step.id.startsWith('ha6-') && step.repairs?.(after) === true).map(step => step.id)).toEqual([]);
});
