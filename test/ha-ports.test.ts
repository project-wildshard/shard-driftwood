// HOST-AUDIT Z step (lane ha-zones): ports land behind generators/haPorts.ts switches, off until the pin that reads them.
import { afterEach, expect, test } from 'vitest';
import { haPort } from '../src/generators/haPorts';

const saved = process.env['WS_HA_PORTS'];
afterEach(() => { if (saved === undefined) delete process.env['WS_HA_PORTS']; else process.env['WS_HA_PORTS'] = saved; });

test('a port outside ON is off until WS_HA_PORTS names it for a proof build; the pinned ports are on', () => {
  delete process.env['WS_HA_PORTS'];
  // Wave 2 (engine v0.1.138, format 0.110) put every proven port in ON but `stands`: it reorders a live room's bodies,
  // so a save from the live build would be refused at the level fingerprint
  for (const port of ['camps', 'views', 'swell', 'posts', 'debug', 'swept', 'verbs', 'tabs', 'wake', 'light'] as const) expect(haPort(port), port).toBe(true);
  expect(haPort('stands')).toBe(false);
  // HA19 (Wave 3, built ahead): the Captain's panel, the server's wake row gone, the gull guide's row; off until the cut
  for (const port of ['panel', 'unwake', 'gulls', 'bodies'] as const) expect(haPort(port), port).toBe(false);
  process.env['WS_HA_PORTS'] = 'views, stands';
  expect(haPort('stands')).toBe(true);
});

test('switch bodies: the quest family names no body-scripts row, every other row in its place', async () => {
  const { driftwoodQuestServer } = await import('../src/generators/nativeServer');
  delete process.env['WS_HA_PORTS'];
  const base = driftwoodQuestServer().hosts.map(row => row.host);
  process.env['WS_HA_PORTS'] = 'bodies';
  const bodies = driftwoodQuestServer().hosts.map(row => row.host);
  expect(base).toContain('quest.body-scripts');
  expect(bodies).toEqual(base.filter(host => host !== 'quest.body-scripts'));
});
