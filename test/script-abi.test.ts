// WASM-HOST H13 (R2-09): every decision row ships on ABI v2, and its AssemblyScript source still compiles and admits under
// ABI v1 and v2 alike until v1 leaves, so the port changes the host under the script and never the script.
// oxlint-disable-next-line import/no-nodejs-modules -- The check reads the authored sources the build reads.
import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { compileDecisionScripts } from '@wildshard/sdk/buildDecisionScripts';
import { SCRIPT_V1_REFERENCE_KINDS } from '@wildshard/format/decisionScripts';
import { BARREL_DECISION } from '../src/generators/barrelDecision';
import { CAPTAIN_DECISION } from '../src/generators/captainDecision';

const ROWS: readonly { readonly id: string; readonly abi: string; readonly source: string }[] = [...BARREL_DECISION, ...CAPTAIN_DECISION];

/** Each row's own alias targets, numbered: the names it binds, standing in for the shard's catalogues. */
function ownRegistries(row: object): Record<string, ReadonlyMap<string, number>> {
  const fields = row as Readonly<Record<string, unknown>>;
  return Object.fromEntries(SCRIPT_V1_REFERENCE_KINDS.flatMap(kind => {
    const aliases = fields[kind];
    if (aliases === undefined || aliases === null || typeof aliases !== 'object') return [];
    return [[kind, new Map([...new Set(Object.values(aliases as Record<string, string>))].map((target, index) => [target, index + 1]))]];
  }));
}

test('every decision row ships on ABI v2', () => { expect(ROWS.map(row => `${row.id} ${row.abi}`)).toEqual(ROWS.map(row => `${row.id} 2.0`)); });

for (const row of ROWS) for (const abi of ['1.0', '2.0'] as const) test(`${row.id} admits under ABI ${abi}`, async () => {
  const authored = new Map([[row.source, readFileSync(`src/${row.source}`, 'utf8')]]);
  const built = await compileDecisionScripts([{ ...row, abi }], ownRegistries(row), authored, { asLineCeiling: 10_000 });
  expect(built.blobs.map(blob => blob.script?.abi)).toEqual([abi === '2.0' ? 2 : 1]);
}, 60_000);
