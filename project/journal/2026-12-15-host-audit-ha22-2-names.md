# HOST-AUDIT HA22 (lane ha22-2): the island's books under generic names

The format's `registeredJson.ts` lists four names only Driftwood (and
Pine) carry: `people/catalogue`, `people/cards`,
`models/fixed-geometry`, `models/world-scenes`. Format plan/ha22-2
(0.117) gives each a folder (`<old name>/<id>.json`, the same
contract), and the quest composition row's `figures` may name its
catalogue and model rows (engine plan/ha22-2 reads them).

A switch, `names`, off: on, the books are
`people/catalogue/figures.json`, `people/cards/kit.json`,
`models/fixed-geometry/groups.json` and
`models/world-scenes/sites.json` (`bookFiles.ts`). Every row that reads
one names it: the island library's `figures` and `groups`, the card
book's `catalogue`, the explorer card's `file`, world/scenes and
world.assembly `catalogue`, the continuation's cosmetics `file`, and
the quest page's `figures.catalogue` and `figures.models`.

Off is the shipped build: `build:shards` against main differs only in
`build.sourceHash` and the map's `tilesHash` section. On is refused by
format 0.111 (`figures.catalogue` is unknown there), as expected.

At the 0.117 pin (sdk, format and the engine reader): add `names` to
ON, build, walk the quest page (the figures), the explorer's kit card
and the island library, upload, pin.
