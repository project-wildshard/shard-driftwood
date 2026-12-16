# dw-books: the baked book and displays join `names`

HOST-AUDIT HA11 (G6), lane dw-books. ha22-2's `names` switch moves the
island's books to generic folders. This adds the two sections it could
not move: `models/island-library` becomes `models/baked-blocks` and
`collections/displays` becomes `models/displays` (format 0.117). The
kit cards' `draws` and the quest continuation's `collections` name the
new sections. Off is the shipped build.

The switch stays off until the 0.117 sdk: format 0.116 refuses the new
names. Built on ha22-2's dd346a1, which dw-quests-2 also carries, so
merge plan/ha22-2 or plan/dw-quests-2 first; a conflict would be
`bookFiles.ts`' export list.
