// Independent original author leaves, never a copied output snapshot.
import {parseShardfileField} from '@wildshard/format/shardSchema';
import {DRIFTWOOD_QUESTS} from '../../src/generators/quests.ts';
import {DRIFTWOOD_FEATS} from '../../src/generators/questInventory.ts';
import {GULL_GUIDE} from '../../src/generators/discovery.ts';
import {haPort} from '../../src/generators/haPorts.ts';
// HA19 (switch `gulls`): the gull guide is the quest table's `placeGuides` row.
export function questSource(slug){return parseShardfileField('quests',{...DRIFTWOOD_QUESTS,achievements:DRIFTWOOD_FEATS,...(haPort('gulls')?{placeGuides:[GULL_GUIDE]}:{})});}
