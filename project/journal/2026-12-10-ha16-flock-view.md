# HA16: the gulls and the fish move in Driftwood's own view module

HOST-AUDIT HA16 takes the page-life host out of the engine. Driftwood's
36 gulls and 28 reef fish were the last two flocks that host still drove
here, so they now have their own view module: `src/behaviour/flocks.as`.
Its data file comes from `src/generators/flockViews.ts`, built from the
same `GULL_FLOCK`, `FISH_FLOCK` and `WORLD_GULL_PERCHES` rows the world
already declares.

The module is a line-for-line port of the engine's flock law. Each step
is there: perch, hop, flushed takeoff, wheeling on harmonic loops,
landing, and the place guide's V. The rng is the same mulberry32 and
draws in the same order. View memory never grows, so nothing is
allocated: every flock, bird and loop sits in unmanaged memory past the
static data.

Two things the host got from the page the module now gets as lent
values. The first is the guide's `requests`, `x` and `z` (the quest page
lends them when no ambient flock is named). The second is the ground
height, baked as every second post of the island's 500 m terrain; it is
within 2 m of the real sampler, and the guide flies 10 to 20 m above
the highest sample it reads anyway. The gulls' call is now a view sound
(format `view.sound`, op 103).

The proof is `test/driftwood-flock-view.test.ts`. It compiles the
module, runs it through the engine's view lane for 2400 frames of a
walk, and runs the engine's own `AmbientFlock` beside it on the same
rows. The walk flushes perches and fires two guide passes. Every drawn
copy's matrix and four pose lanes match to 1.5e-5. The test also checks
every call (16 on this walk). Sound records only land in a view lane
that has HA16's commands (engine main, past 0.1.134). With
`WS_VIEW_LANE` pointed at that lane, all 16 match.

Held: the wiring in clientPlan.json and output.ts. That means dropping
`world.ambient-life`, dropping the `quest.world` ambient name, adding a
fish ambient-flock stage with its tints, and adding the view.program
row with `sounds`. It needs a format that has view sounds and flock
tints (0.104.0), and an sdk and engine that carry it.
