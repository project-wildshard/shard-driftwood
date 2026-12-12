import { STATIC_BOAT } from './staticWorld';

/** Fixed-step presentation binds the original construction-owned bodies and look. */
export function driftwoodMoverOwners(): {
  system: string;
  bindings: readonly [
    { id: string; kind: 'object'; owner: string; moor: { look: string; water: number; cleats: [number, number] } },
    { id: string; kind: 'chain'; owner: string },
  ];
} {
  const [bow, stern] = STATIC_BOAT.cleats;
  if (bow === undefined || stern === undefined) throw new Error('Boat mooring requires both original cleats');
  return { system: 'shard.driftwood.movers', bindings: [
    { id: 'driftwood.boat', kind: 'object', owner: 'boat', moor: {
      look: 'driftwood-kit-moor', water: STATIC_BOAT.spec.waterY, cleats: [bow, stern] } },
    { id: 'driftwood.bridge', kind: 'chain', owner: 'bridge.deck' },
  ] };
}

/** HOST-AUDIT HA13 (switch `movers`, haPorts.ts): each mover row names the owner it poses (`view`, format 0.112), where the
 *  `world.movers` plan row bound them by id; the plan row goes. */
export function withMoverViews<Row extends { readonly id: string }>(movers: readonly Row[]): (Row & { view: object })[] {
  const byId = new Map<string, object>(driftwoodMoverOwners().bindings.map(({ id, ...view }): [string, object] => [id, view]));
  return movers.map(row => { const view = byId.get(row.id); if (view === undefined) throw new Error(`Mover ${row.id} has no owner`); return { ...row, view }; });
}
