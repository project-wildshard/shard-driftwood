// ONE-FORMAT OF22d3: Driftwood's swords leave its native plan. The plan's `item.swept` host read the swept sword policy
// from a server file (`server/swords.json`); engine 53686ff1b (OF22d2) stands a native plan's sword from the format's
// `held/melee` section when no `item.swept` host is named. The swords policy (`data/nativeSwords.json`) was that section.
// HOST-AUDIT HA14 (switch `swept`, on since Wave 2): the policy is the items' own `swept` (shardfile.ts), engine v0.1.138
// reads it before any section, and the `held/melee` section goes.
import { expect, test } from 'vitest';
import { parsePlatformDataSection } from '@wildshard/format/platformDataSections';
import swords from '../src/data/nativeSwords.json' with { type: 'json' };
import { output } from '../src/generators/output';
import { driftwoodServerFiles } from '../src/generators/nativeServer';
import { haPort } from '../src/generators/haPorts';

test('Driftwood\'s swords are the items\' swept policy, not a held/melee section or a native item.swept host', () => {
  expect(haPort('swept')).toBe(true);
  expect(output.platform.sections.find(row => row.name === 'held/melee'), 'no held/melee section beside the items\' policy').toBeUndefined();
  // the items carry the policy the section carried, so it still reads as that shape
  expect(parsePlatformDataSection('held/melee', swords)).toBeDefined();
  const files = driftwoodServerFiles().map(row => row.file.name);
  expect(files).not.toContain('server/swords.json');
  // FORMAT-PRUNE FP16b: no plan file names any host, item.swept included
  expect(files).not.toContain('server/native-assembly.json');
});
