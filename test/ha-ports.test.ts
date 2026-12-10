// HOST-AUDIT Z step (lane ha-zones): ports land behind generators/haPorts.ts switches, off until the pin that reads them.
import { afterEach, expect, test } from 'vitest';
import { haPort } from '../src/generators/haPorts';

const saved = process.env['WS_HA_PORTS'];
afterEach(() => { if (saved === undefined) delete process.env['WS_HA_PORTS']; else process.env['WS_HA_PORTS'] = saved; });

test('the camps port is off until the pin, and WS_HA_PORTS switches it on for a proof build', () => {
  delete process.env['WS_HA_PORTS'];
  expect(haPort('camps')).toBe(false);
  process.env['WS_HA_PORTS'] = 'views, camps';
  expect(haPort('camps')).toBe(true);
});
