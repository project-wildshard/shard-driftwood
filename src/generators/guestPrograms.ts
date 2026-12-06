import { generateDecisionBindings } from '@wildshard/sdk/decisionScriptBindings';
import { hashImmutableBytes } from '@wildshard/format/immutable';
import { parseReturnProjectionV2 } from '@wildshard/format/returnProjectionV2';
import type { ProjectGenerationContext } from '@wildshard/sdk/projectGeneration';

const text = new TextEncoder(), decode = new TextDecoder('utf-8', { fatal: true });
type GuestCompiler = Pick<ProjectGenerationContext, 'compileReturnProjection' | 'compileScriptV2' | 'compileNumericScript'>;
type Projection = Awaited<ReturnType<NonNullable<ProjectGenerationContext['compileReturnProjection']>>>['candidate'];
/** The returns' ABI-1 witness, which their v2 projection names as its dependency (WASM-HOST H13). */
export const DRIFTWOOD_RETURN_WITNESS = 'behaviour/returns-witness.bin';
/** The finale director's pages on ABI v2's numeric frame. */
export const DRIFTWOOD_DIRECTOR_PAGES = 1;
/** The return ABI's original registration order; numeric registries sort these names before assigning IDs. */
export const DRIFTWOOD_RETURN_FIELDS = ['candidates', 'away', 'draw', 'due', 'fixed', 'maximum', 'minimum', 'night', 'nocturnal', 'now', 'playerX', 'playerZ', 'water', 'x', 'z',
  'ground', 'awayDistance', 'distance', 'occupied', 'y', 'dead', 'alive', 'deadDt', 'delay', 'hidden'];
export const DRIFTWOOD_RETURN_CHANNELS = ['due', 'eligible', 'retry', 'x', 'z', 'index', 'score', 'perchH', 'dead', 'action'];
export const DRIFTWOOD_RETURN_SIGNALS = ['eligible', 'place', 'schedule', 'perchScore', 'perchHeight', 'practice'];
const aliases = (values: readonly string[]): Record<string, string> => Object.fromEntries(values.map(name => [name, name]));
const registry = (values: readonly string[]): ReadonlyMap<string, number> => new Map([...values].sort((a, b) => a < b ? -1 : a > b ? 1 : 0).map((name, index) => [name, index + 1]));

/** Compile the original three guest programs from explicit authored bytes; no copied metadata or module is read. */
export async function driftwoodGuestBytes(inputs: ReadonlyMap<string, Uint8Array>, compiler: GuestCompiler): Promise<ReadonlyMap<string, Uint8Array>> {
  const project = compiler.compileReturnProjection;
  if (project === undefined) throw new Error('Guest programs require the injected projection compiler');
  const read = (path: string): string => {
    const bytes = inputs.get(path);
    if (bytes === undefined || bytes.byteLength === 0) throw new Error(`Missing Driftwood guest input: ${path}`);
    return decode.decode(bytes);
  };
  const authored = new Map<string, string>();
  for (const [path, bytes] of inputs) {
    if (path.startsWith('behaviour/') && path.endsWith('.as')) authored.set(path, decode.decode(bytes));
    else if (path !== 'data/director.json') throw new Error(`Unexpected Driftwood guest input: ${path}`);
  }
  const source = { id: 'driftwood.returns', abi: '1.0', side: 'sim', module: `blobs/wasm/${'0'.repeat(64)}.wasm`, source: 'behaviour/returns.as',
    binding: { shard: true }, pages: 1, onFail: 'hold', on: ['signal'], tick: null, stateVersion: 1, state: [], params: {},
    reads: ['field', 'random', 'groundHeight', 'radial'], commands: ['channel'], fields: aliases(DRIFTWOOD_RETURN_FIELDS),
    channels: aliases(DRIFTWOOD_RETURN_CHANNELS), signals: aliases(DRIFTWOOD_RETURN_SIGNALS) };
  // WASM-HOST H13: the returns run as a v2 projection; the v1 row and its module stay only as the witness it names
  const dual = await project(source, { fields: registry(DRIFTWOOD_RETURN_FIELDS), channels: registry(DRIFTWOOD_RETURN_CHANNELS),
    signals: registry(DRIFTWOOD_RETURN_SIGNALS) }, authored, { asLineCeiling: 1716, outputCapacity: DRIFTWOOD_RETURN_CHANNELS.length });
  const script = dual.legacy.script, binary = dual.binary;
  if (script.module !== `blobs/wasm/${hashImmutableBytes(dual.witness)}.wasm`) throw new Error('Invalid owned return witness');
  const v2: Projection & { bytes: '' } = { ...dual.candidate, bytes: '' };
  const files = new Map<string, Uint8Array>([
    ['behaviour/returns.generated.wasm', binary], [DRIFTWOOD_RETURN_WITNESS, dual.witness],
    ['behaviour/returns.generated.json', text.encode(`${JSON.stringify({ script, bytes: '', v2, compiled: { source: 'behaviour/returns.generated.wasm', bytes: binary.length, hash: hashImmutableBytes(binary) } }, null, 2)}\n`)],
  ]);
  const sway = await compiler.compileScriptV2(read('behaviour/bridgeSway.as'), { lane: 'view', ioBytes: 4096 });
  files.set('behaviour/bridgeSway.generated.wasm', sway);
  files.set('behaviour/bridgeSway.generated.json', text.encode(`${JSON.stringify({ lane: 'view', pages: 1, ioBytes: 4096, bytes: '',
    compiled: { source: 'behaviour/bridgeSway.generated.wasm', bytes: sway.length, hash: hashImmutableBytes(sway) } }, null, 2)}\n`));
  const declaration: unknown = JSON.parse(read('data/director.json'));
  // WASM-HOST H13: the finale director is an ABI v2 numeric script; its globals are the host's state slots
  const directorBytes = await compiler.compileNumericScript('director', { 'director.ts': read('behaviour/director.as') }, { pages: DRIFTWOOD_DIRECTOR_PAGES });
  const director = { bytes: directorBytes, module: hashImmutableBytes(directorBytes) };
  if (typeof declaration !== 'object' || declaration === null || !('module' in declaration) || declaration.module !== director.module)
    throw new Error('Driftwood director author module hash differs');
  const notice = 'DO NOT EDIT: behaviour/director.as compiled by ctx.compileNumericScript (ABI v2); data/director.json names its hash';
  files.set(`assets/${director.module}`, director.bytes);
  files.set('behaviour/director.json', text.encode(`${JSON.stringify({ generated: notice, module: director.module, bytes: '' }, null, 2)}\n`));
  return files;
}

/** Capture every authored AS source for the unchanged line budget, then retain only owned program files in the cache. */
export function driftwoodGuestFiles(ctx: Pick<ProjectGenerationContext, 'cached' | 'inputFiles'> & GuestCompiler): Promise<ReadonlyMap<string, Uint8Array>> {
  if (ctx.inputFiles === undefined) throw new Error('Guest programs require their complete authored input inventory');
  const inputs = [...ctx.inputFiles(['behaviour/']).filter(path => path.endsWith('.as')), 'data/director.json'];
  return ctx.cached({ id: 'guest-programs', native: true, inputs }, bytes => driftwoodGuestBytes(bytes, ctx));
}

interface CompiledGuest { source: string; bytes: number; hash: string }
export interface DriftwoodGuestRows {
  /** WASM-HOST H13: the returns run their v2 projection; `script` is the witness row it names. */
  returnProgram: { script: ReturnType<typeof generateDecisionBindings>['row']; bytes: ''; v2: Projection & { bytes: '' } };
  returns: { script: ReturnType<typeof generateDecisionBindings>['row']; bytes: ''; v2: Projection & { bytes: '' }; compiled: CompiledGuest; witness: CompiledGuest };
  bridge: { lane: 'view'; pages: 1; ioBytes: 4096; bytes: ''; compiled: CompiledGuest };
  director: { module: string; bytes: '' };
}
const record = (value: unknown): value is Readonly<Record<string, unknown>> => typeof value === 'object' && value !== null && !Array.isArray(value);

/** Validate cached metadata against its owned raw files and the defining capability bindings before admission. */
export function driftwoodGuestRows(files: ReadonlyMap<string, Uint8Array>): DriftwoodGuestRows {
  const json = (name: string): unknown => {
    const bytes = files.get(name); if (bytes === undefined) throw new Error(`Missing owned guest metadata: ${name}`);
    return JSON.parse(decode.decode(bytes));
  };
  const compiled = (input: unknown, source: string): CompiledGuest => {
    const bytes = files.get(source);
    if (!record(input) || input.source !== source || bytes === undefined || bytes.byteLength === 0 || input.bytes !== bytes.byteLength
      || input.hash !== hashImmutableBytes(bytes)) throw new Error(`Invalid owned guest compilation: ${source}`);
    return { source, bytes: bytes.byteLength, hash: hashImmutableBytes(bytes) };
  };
  const returns = json('behaviour/returns.generated.json');
  if (!record(returns) || returns.bytes !== '') throw new Error('Invalid owned return metadata');
  const script = generateDecisionBindings(returns.script, { fields: registry(DRIFTWOOD_RETURN_FIELDS), channels: registry(DRIFTWOOD_RETURN_CHANNELS),
    signals: registry(DRIFTWOOD_RETURN_SIGNALS) }).row;
  const returnCompiled = compiled(returns.compiled, 'behaviour/returns.generated.wasm'), witnessBytes = files.get(DRIFTWOOD_RETURN_WITNESS);
  if (witnessBytes === undefined || script.module !== `blobs/wasm/${hashImmutableBytes(witnessBytes)}.wasm`) throw new Error('Return declaration and its witness differ');
  const parsed = parseReturnProjectionV2(returns.v2);
  if (parsed.bytes !== '' || parsed.artifact.hash !== returnCompiled.hash) throw new Error('Return projection and raw module differ');
  const v2: Projection & { bytes: '' } = { ...parsed, bytes: '' };
  const witness = { source: DRIFTWOOD_RETURN_WITNESS, bytes: witnessBytes.byteLength, hash: hashImmutableBytes(witnessBytes) };
  const bridge = json('behaviour/bridgeSway.generated.json');
  if (!record(bridge) || bridge.lane !== 'view' || bridge.pages !== 1 || bridge.ioBytes !== 4096 || bridge.bytes !== '')
    throw new Error('Invalid owned bridge metadata');
  const director = json('behaviour/director.json');
  if (!record(director) || typeof director.module !== 'string' || director.bytes !== '') throw new Error('Invalid owned director metadata');
  const module = director.module, binary = files.get(`assets/${module}`);
  if (binary === undefined || hashImmutableBytes(binary) !== module) throw new Error('Director declaration and raw module differ');
  return { returnProgram: { script, bytes: '', v2 }, returns: { script, bytes: '', v2, compiled: returnCompiled, witness },
    bridge: { lane: 'view', pages: 1, ioBytes: 4096, bytes: '', compiled: compiled(bridge.compiled, 'behaviour/bridgeSway.generated.wasm') },
    director: { module, bytes: '' } };
}
