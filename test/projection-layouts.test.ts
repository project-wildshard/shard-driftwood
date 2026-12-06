import { expect, test } from 'vitest';
// oxlint-disable-next-line import/no-nodejs-modules -- Compile the same committed behaviour inputs as the author program.
import { readFileSync, readdirSync } from 'node:fs';
import { compileReturnProjectionV2 } from '@wildshard/sdk/returnProjectionV2';
import { compileNumericScriptV2 } from '@wildshard/sdk/numericScriptV2';
import { compileScriptV2 } from '@wildshard/sdk/compileScriptV2';
import { returnProjectionV2Layout } from '@wildshard/format/returnProjectionV2';
import { driftwoodGuestBytes } from '../src/generators/guestPrograms';

// WASM-HOST H13: every Driftwood v2 projection compiles through the real SDK compiler, and its declared frame (fields,
// outputs, groups, ground queries, batch) lays out inside its own pages, as shard-nalati's guard proves for its own. A
// frame that does not fit fails here, not only in a full shard build.
const root = 'src';
const inputs = new Map([...readdirSync(`${root}/behaviour`).filter(name => name.endsWith('.as')).map(name => `behaviour/${name}`), 'data/director.json']
  .map(name => [name, Uint8Array.from(readFileSync(`${root}/${name}`))] as const));
const built: { id: string; candidate: Awaited<ReturnType<typeof compileReturnProjectionV2>>['candidate'] }[] = [];
const project: typeof compileReturnProjectionV2 = async (input, registries, sources, options) => {
  const dual = await compileReturnProjectionV2(input, registries, sources, options);
  built.push({ id: typeof input === 'object' && input !== null && 'id' in input ? String(input.id) : '?', candidate: dual.candidate });
  return dual;
};

test('every Driftwood v2 projection lays out inside its own pages', async () => {
  await driftwoodGuestBytes(inputs, { compileReturnProjection: project, compileNumericScript: compileNumericScriptV2, compileScriptV2 });
  expect(built.map(row => row.id)).toEqual(['driftwood.returns']);
  for (const { id, candidate } of built) {
    const { artifact } = candidate;
    const layout = returnProjectionV2Layout(candidate.fields.length, artifact.pages, candidate.outputCapacity, candidate.groups, candidate.queries, candidate.batch);
    expect({ id, ioBytes: layout.bytes }).toEqual({ id, ioBytes: artifact.ioBytes });
    expect(layout.bytes, id).toBeLessThanOrEqual(artifact.pages * 65_536);
    // one project() call fills a dense frame of nine actors of every field: the field bank holds it
    expect(layout.regions[5]?.capacity ?? 0, id).toBeGreaterThanOrEqual(candidate.fields.length * 9);
  }
}, 600_000);
