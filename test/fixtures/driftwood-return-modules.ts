import {driftwoodGuestFile,RETURN_PROGRAM} from './driftwood-guest-programs';
import {DRIFTWOOD_RETURN_WITNESS} from '../../src/generators/guestPrograms';
import {returnProjectionRow} from '../../src/generators/returnProgram';
import type {Scope} from '@wildshard/sdk/headless/app/scope';
import {ReturnProgram} from '@wildshard/sdk/internal/engine/game/population/returnProgram';
import {parseDecisionScripts} from '@wildshard/format/decisionScripts';
import {hashImmutableBytes} from '@wildshard/format/immutable';

// WASM-HOST H13: the returns run their v2 projection; the ABI-1 module is only the witness it names, lent beside it
export const driftwoodReturnBytes=driftwoodGuestFile('behaviour/returns.generated.wasm');
export const driftwoodReturnWitness=driftwoodGuestFile(DRIFTWOOD_RETURN_WITNESS);
const hash=hashImmutableBytes(driftwoodReturnBytes),witness=hashImmutableBytes(driftwoodReturnWitness);
const rows=[...parseDecisionScripts([RETURN_PROGRAM.script]),returnProjectionRow(RETURN_PROGRAM)];
if(rows.length!==2||RETURN_PROGRAM.script.module!==`blobs/wasm/${witness}.wasm`||RETURN_PROGRAM.v2.artifact.hash!==hash)throw new Error('Original return module differs');
const assets=new Map([[witness,driftwoodReturnWitness],[hash,driftwoodReturnBytes]]);
/** Reuse each fixture's actual native or entered owner and the same verified byte map. */
export function lendDriftwoodReturns(owner:Scope):Scope {ReturnProgram.lendModules(owner,assets,rows);return owner;}
