# HA13 (lane ha13-3): `scenes` puts the binding on the sets row

Our `world.bind-sets` row was a one-zone kind that only repeats what the
`world.sets` row declares. With `scenes` on, its fields ride on that row
as `bind` (format 0.118) and the plan drops the row; the engine stands
the binding from the sets. Off, the shipped plan, byte for byte.
`sceneBinding` in `sceneFiles.ts` is the one place that knows both.
