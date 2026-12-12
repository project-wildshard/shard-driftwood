# HA13: the movers switch lands, default off (lane w4-renderer-2)

> Written by: Claude (w4-renderer-2). HOST-AUDIT HA13, meta `support/host-audit/W4.md`.

Driftwood's `world.movers` plan row only said which scene object or chain each mover poses (the boats, the bridge
deck). Format 0.112 lets a `world/movers` row carry that itself (`view`), and engine main admits the movers feature
from those rows when no plan row names it. `WS_HA_PORTS=movers` writes each row's view from `driftwoodMoverOwners()`
and drops the plan row. Driftwood is on sdk 0.10.10 (format 0.111), which would refuse `view`, so the switch stays off
until the 0.112 sdk; off builds what main built. When the pin carries it, `world.movers` leaves the counter.
