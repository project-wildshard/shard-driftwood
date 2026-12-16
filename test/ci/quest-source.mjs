// Independent original author leaves, never a copied output snapshot.
import {parseShardfileField} from '@wildshard/format/shardSchema';
import {DRIFTWOOD_QUESTS} from '../../src/generators/quests.ts';
import {DRIFTWOOD_FEATS} from '../../src/generators/questInventory.ts';
import {GULL_GUIDE} from '../../src/generators/discovery.ts';
import {haPort} from '../../src/generators/haPorts.ts';
import {driftwoodQuestServers} from '../../src/generators/nativeServer.ts';
// HA19 (switch `gulls`): the gull guide is the quest table's `placeGuides` row.
// HA19 (switch `quests`): the quest policy is the table's `servers` row, and the quest page's part files are the rows
// below (questTableParts.ts), whose values are the page's own; the journey checks they are there, by name.
export const QUEST_PAGE_ROWS=haPort('quests')?['directors','discoveries','hintSets','interactionSources','pageInteractions','pages','serviceActions','stalls','stories']:[];
export function questSource(slug){return parseShardfileField('quests',{...DRIFTWOOD_QUESTS,achievements:DRIFTWOOD_FEATS,...(haPort('gulls')?{placeGuides:[GULL_GUIDE]}:{}),
  ...(haPort('quests')?{servers:driftwoodQuestServers()}:{})});}
