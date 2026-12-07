import {driftwoodGuestFile,RETURN_PROGRAM} from './driftwood-guest-programs';
import {returnProjectionRow} from '../../src/generators/returnProgram';
import type {Scope} from '@wildshard/sdk/headless/app/scope';
import {ReturnProgram} from '@wildshard/sdk/internal/engine/game/population/returnProgram';
import {hashImmutableBytes} from '@wildshard/format/immutable';

// WASM-HOST H13: the returns run their v2 projection, the one module lent; the program's script names it (no witness)
export const driftwoodReturnBytes=driftwoodGuestFile('behaviour/returns.generated.wasm');
const hash=hashImmutableBytes(driftwoodReturnBytes);
const rows=[returnProjectionRow(RETURN_PROGRAM)];
if(RETURN_PROGRAM.script.module!==`blobs/wasm/${hash}.wasm`||RETURN_PROGRAM.v2.artifact.hash!==hash)throw new Error('Original return module differs');
const assets=new Map([[hash,driftwoodReturnBytes]]);
/** Reuse each fixture's actual native or entered owner and the same verified byte map. */
export function lendDriftwoodReturns(owner:Scope):Scope {ReturnProgram.lendModules(owner,assets,rows);return owner;}
