import { SCRIPT_V2_REVISIONS } from '@wildshard/format/scriptAdmissionV2';
import type { DriftwoodGuestRows } from './guestPrograms';

/** WASM-HOST H13: the returns' critical ABI-2 project admission; the module depends on its ABI-1 witness, whose hash is
 *  the witness row's module (as Nalati's kokpar and riding projections do). */
export function returnModuleOptions(program: DriftwoodGuestRows['returnProgram']): {
  dependencies: string[]; critical: true; script: { abi: 2; lane: 'project'; pages: number; ioBytes: number; compilerRevision: 1; admissionRevision: 1 };
} {
  const artifact = program.v2.artifact;
  return { dependencies: [program.script.module.slice('blobs/wasm/'.length, -'.wasm'.length)], critical: true,
    script: { abi: 2, lane: 'project', pages: artifact.pages, ioBytes: artifact.ioBytes, compilerRevision: SCRIPT_V2_REVISIONS.compiler, admissionRevision: SCRIPT_V2_REVISIONS.admission } };
}

/** The returns' `actors/return-scripts` row: their v2 projection, listed as Nalati lists its projections. The ABI-1 row
 *  is only the witness that module names, so it is data, never an executable row of its own. */
export function returnProjectionRow(program: DriftwoodGuestRows['returnProgram']): {
  id: string; module: string; side: 'sim'; abi: 2; lane: 'project'; pages: number; ioBytes: number; compilerRevision: 1; admissionRevision: 1;
} {
  const { script } = returnModuleOptions(program);
  return { id: 'driftwood.returns.projection', module: `blobs/wasm/${program.v2.artifact.hash}.wasm`, side: 'sim', ...script };
}
