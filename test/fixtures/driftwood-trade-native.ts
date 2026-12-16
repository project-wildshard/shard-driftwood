import {installPortableMath} from '@wildshard/sdk/internal/engine/core/portableMath';
import {retainRestoredWalkBodies} from '@wildshard/sdk/internal/engine/test/headless/ropeBodies';
import { prepareNativeCoinRecipe } from './native-coin-recipe';
import * as v from 'valibot';
import type { PrepareHeadlessRuntime } from '@wildshard/sdk/headless/host/headlessRuntime';

/** The ordinary native continuation plus the original coin/shop owners. */
export const prepareHeadlessRuntime: PrepareHeadlessRuntime = async preparation => {
  installPortableMath();
  const {prepareFolderPlan: prepareProductPlan} = await import('@wildshard/sdk/internal/engine/test/headless-native');
  const plan = await prepareProductPlan(preparation);
  const { installNativeEconomy } = await import('./native-hosts/loot/nativeEconomy');
  const { installCoinModel } = await import('@wildshard/sdk/internal/engine/game/loot/coinModel');
  const coinGeometry = await prepareNativeCoinRecipe();
  // HOST-AUDIT HA19 (`quests`): the quest policy is the quest table's `servers` row's frame, the stall its `stalls` row
  const table = v.parse(v.object({ quests: v.object({ servers: v.tuple([v.object({ frame: v.unknown() })]), stalls: v.tuple([v.object({ stall: v.unknown() })]) }) }),
    preparation.product.section('quests/quests')).quests;
  const nativeQuest = v.parse(v.object({step:v.string()}), table.servers[0].frame);
  const trader = v.parse(v.object({ view: v.object({ closeDistance: v.pipe(v.number(), v.finite(), v.minValue(Number.MIN_VALUE)) }) }),
    table.stalls[0].stall);
  const creatures = preparation.product.section('actors/creatures').creatures;
  const species = new Map(preparation.product.section('actors/species').rows.species.map(row => [row.id, row.kind]));
  const herdOf = (group: string | undefined): number => { const herd = /^driftwood\.herd\.(\d+)$/u.exec(group ?? '')?.[1]; return herd === undefined ? -1 : Number(herd); };
  const roster = creatures.spawns.map(row => {
    const kind = species.get(row.species);
    if (kind === undefined) throw new Error(`Trade spawn ${row.id} has no admitted species`);
    return { id: row.id, kind, herd: herdOf(row.group) };
  });
  // HOST-AUDIT HA15: a herd camp's points are the herd's bodies, the camp id its herd slot (the rows' old `group`).
  for (const camp of creatures.camps ?? []) for (const point of camp.points ?? []) {
    const kind = species.get(camp.species);
    if (kind === undefined || point.id === undefined) throw new Error(`Trade camp ${camp.id} has no admitted species or point id`);
    roster.push({ id: point.id, kind, herd: herdOf(camp.id) });
  }
  return { ...plan, install: (host, context) => {
    plan.install(host, context);
    if(context.restoring)retainRestoredWalkBodies(host);
    installCoinModel(coinGeometry);
    const bodies = () => roster.map(({ id, kind, herd }) => ({ kind, herd, actor: host.entities.get(id) }));
    installNativeEconomy(host, preparation.product, bodies, nativeQuest.step, trader.view.closeDistance);
  } };
};
