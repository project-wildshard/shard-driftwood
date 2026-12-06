import { expect, test } from 'vitest';
import { returnComposition } from '../src/generators/output';
import { driftwoodDeclaredRoster } from '../src/generators/rows/declaredRoster';
import { driftwoodGuestRows } from '../src/generators/guestPrograms';
import { DRIFTWOOD_GUEST_FILES, DRIFTWOOD_GUEST_ROWS } from './fixtures/driftwood-guest-programs';

// WASM-HOST H13: the returns run their v2 projection; the ABI-1 row is only the witness it names. Every file that writes
// the return program must carry that v2 (Nalati's timed-encounters writer once dropped it, so the night ran the witness),
// and the rows refuse a cache that lost it.
const { returnProgram } = DRIFTWOOD_GUEST_ROWS;

test('every written return program carries its v2 projection', () => {
  expect(returnProgram.v2.artifact.hash).toMatch(/^[a-f0-9]{64}$/u);
  const written = returnComposition(DRIFTWOOD_GUEST_ROWS).map(blob => ({ name: blob.file.name,
    program: (JSON.parse(new TextDecoder().decode(blob.bytes)) as { program: { v2?: unknown } }).program }));
  expect(written.map(row => row.name)).toEqual(['sim/returns.json', 'poses/monkey.json']);
  for (const { name, program } of written) expect(program.v2, name).toEqual(returnProgram.v2);
  for (const body of driftwoodDeclaredRoster(returnProgram).perchBodies) expect(body.program.v2).toBe(returnProgram.v2);
});

test('the guest rows refuse return metadata without v2', () => {
  const files = new Map(DRIFTWOOD_GUEST_FILES), name = 'behaviour/returns.generated.json';
  const metadata = JSON.parse(new TextDecoder().decode(files.get(name))) as Record<string, unknown>;
  delete metadata['v2'];
  files.set(name, new TextEncoder().encode(JSON.stringify(metadata)));
  expect(() => driftwoodGuestRows(files)).toThrow();
});
