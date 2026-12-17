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
  // Z1 (sdk 0.10.10) put `unplace` on; Z2 (sdk 0.10.11, engine 0.1.144 reads them) the Captain's panel, the server's wake
  // row gone, the gull guide's row and the body scripts. `movers` joined on engine v0.1.145, which serves its save fix
  for (const port of ['unplace', 'panel', 'unwake', 'gulls', 'bodies', 'movers'] as const) expect(haPort(port), port).toBe(true);
  process.env['WS_HA_PORTS'] = 'views, stands';
  expect(haPort('stands')).toBe(true);
});

// the quest family's server rows are the quest table's once `quests` is on (dw-quests-2); this half goes with its delete
test.skipIf(haPort('quests'))('switch bodies: the quest family names no body-scripts row, every other row in its place', async () => {
  const { driftwoodQuestServer } = await import('../src/generators/nativeServer');
  // `bodies` is in ON (Z2): the quest family's hosts stand without the body-scripts row (the engine reader stands the
  // scripts from `sim/bodies` and `sim/scripts`); the other rows were proven in their place before the flip
  delete process.env['WS_HA_PORTS'];
  const hosts = driftwoodQuestServer().hosts.map(row => row.host);
  expect(hosts).not.toContain('quest.body-scripts');
  expect(hosts).toContain('quest.chapter');
});

test('switch creatures (HA15): on from the 0.118 upload (lane zone-fix), with no switch named, so no return files ship', async () => {
  delete process.env['WS_HA_PORTS'];
  for (const port of ['names', 'quests', 'scenes', 'looks', 'creatures'] as const) expect(haPort(port), port).toBe(true);
  const { readFileSync } = await import('node:fs');
  // the page composition writes the return files only with `creatures` off
  expect(readFileSync(new URL('../src/generators/output.ts', import.meta.url), 'utf8')).toContain("haPort('creatures') ? [] : returnComposition(guests)");
});

test('switch entries (HA19): on from round 2 (lane f114-dw2, sdk 0.10.17), with no switch named', () => {
  delete process.env['WS_HA_PORTS'];
  expect(haPort('entries')).toBe(true);
});
