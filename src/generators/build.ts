import { driftwoodNavigation } from './navigation';
import { driftwoodGuestFiles, driftwoodGuestRows } from './guestPrograms';
import type { ProjectGenerationContext } from '@wildshard/sdk/projectGeneration';
import type { Shardfile } from '@wildshard/format/shardSchema';
import { driftwoodShardfileRows } from './shardfile';
import { QUESTS, driftwoodPageRows, driftwoodQuestTableRows } from './questTableParts';
import { driftwoodFixedShardfile } from './fixedShardfile';
import { driftwoodFixedFiles } from './fixedProgram';
import { driftwoodFixedLayouts } from './fixedLayouts';
import { driftwoodAudio } from './audio';
import { driftwoodIslandFacts } from './islandFacts';
import { driftwoodCreatureSkinStep, skinSpecies } from './rows/creatureSkins';
import { ROSTER_SPECIES } from './rows/declaredRoster';
import { CAPTAIN_SPECIES } from './declaredCaptain';
import captainCoat from '../data/captainCoat.json' with { type: 'json' };

/** The declaration receives original fixed-world rows and bytes from its own source producer. */
export async function build(ctx: ProjectGenerationContext): Promise<Shardfile> {
  const layouts = driftwoodFixedLayouts(await driftwoodFixedFiles(ctx));
  const shard = driftwoodShardfileRows(await driftwoodFixedShardfile(ctx), driftwoodAudio(layouts.wreck, await driftwoodIslandFacts(ctx)), driftwoodGuestRows(await driftwoodGuestFiles(ctx)), await driftwoodNavigation(ctx),
    // ONE-FORMAT OF27d: the six kinds' skin looks over their baked bodies
    await driftwoodCreatureSkinStep(ctx, skinSpecies([...ROSTER_SPECIES, CAPTAIN_SPECIES]), captainCoat.file.hash));
  // HOST-AUDIT HA19 (`quests`): the quest page's files join the quest table (questTableParts.ts); the format past the
  // pin admits the rows, so the shard's own type does not name them
  return QUESTS ? { ...shard, quests: { ...shard.quests, ...driftwoodQuestTableRows(driftwoodPageRows(layouts)) } as unknown as Shardfile['quests'] } : shard;
}
