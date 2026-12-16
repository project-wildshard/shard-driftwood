import { haPort } from './haPorts';

// HOST-AUDIT HA13 `scenes` (lane ha13-2): the island's baked placement plans, the shrine's building life and the ground
// cover's composition under the format's generic folders (0.118): `world/baked-plans/<id>`, `world/building-lives/<id>`,
// `world/compositions/<id>`. A row already names each (the baked row's `plan.<tier>.source.file`, the world assembly's
// building-life and streamed-cover stages' `file`), so the engine reads them as it did. Off, the shipped fixed names.
const SCENES = haPort('scenes');
export const SCENE_FILES = SCENES
  ? { plans: { phone: 'world/baked-plans/phone.json', desktop: 'world/baked-plans/desktop.json' },
    buildingLife: 'world/building-lives/shrine.json', cover: 'world/compositions/cover.json' } as const
  : { plans: { phone: 'world/island/plan-phone.json', desktop: 'world/island/plan-desktop.json' },
    buildingLife: 'world/building-life.json', cover: 'world/cover-composition.json' } as const;

// HOST-AUDIT HA13 `scenes` (lane ha13-3): the named-place binding's fields ride on the sets row as `bind` (format 0.118);
// the engine stands the binding from it, so the plan drops its `world.bind-sets` row. Off, the shipped row.
interface Row { readonly kind: string }
export function sceneBinding<Feature extends Row, Sets extends Row>(features: readonly Feature[], sets: Sets): { features: readonly Feature[]; sets: Sets } {
  if (!SCENES) return { features, sets };
  const binding = features.find(row => row.kind === 'world.bind-sets');
  if (binding === undefined) return { features, sets };
  const { kind: _kind, ...bind } = binding;
  return { features: features.filter(row => row !== binding), sets: { ...sets, bind } };
}
