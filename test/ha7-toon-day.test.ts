// HOST-AUDIT HA7 (`look.toon-day`, switch `looks`): the toon sky's day and its length leave look/toon for the one
// `world/days` row, the row the format's own repairs write from the off build's look. Off, nothing moves.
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

test('off: the toon look keeps its day and length, and the build writes no world/days row', async () => {
  const off = await built(false);
  expect(off.look.sky['day']).toBeDefined();
  expect(off.look.sky['cycleSeconds']).toBe(1e9);
  expect(off.days).toBeUndefined();
});

test('on: look/toon names no day; the world/days row is what ha6-day-sky and ha6-sky-leftovers write from the off look', async () => {
  const off = await built(false), on = await built(true);
  const shard = { index: {}, sections: new Map<string, unknown>([['look/toon', structuredClone(off.look)], ['world/days', { rows: { days: [] } }]]), mounts: new Map<string, unknown>() };
  const ran = FORMAT_MIGRATIONS.filter(step => ['ha6-day-sky', 'ha6-held-day', 'ha6-sky-leftovers'].includes(step.id) && step.repairs?.(shard) === true && (step.apply(shard), true)).map(step => step.id);
  expect(ran).toEqual(['ha6-day-sky', 'ha6-sky-leftovers']);
  expect(on.days).toEqual(shard.sections.get('world/days'));
  const { day: _day, cycleSeconds: _cycle, ...sky } = off.look.sky;
  expect(on.look).toEqual({ ...off.look, sky });
  // the repairs find nothing left to write on the switched build
  const after = { index: {}, sections: new Map<string, unknown>([['look/toon', structuredClone(on.look)], ['world/days', structuredClone(on.days)]]), mounts: new Map<string, unknown>() };
  expect(FORMAT_MIGRATIONS.filter(step => step.id.startsWith('ha6-') && step.repairs?.(after) === true).map(step => step.id)).toEqual([]);
});
