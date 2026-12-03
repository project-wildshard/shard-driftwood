# ci21-source reads a release engine's commit from its tag

> Written by: Claude (lane opus-dev-tools, meta DEV-TOOLS DT3f)

ci21-source has been red since the sdk 0.9.12 bump (ci 47040987052,
then 47041363554, 47042390049, 47053250720 and 47069681749). The job's
candidate is the exact commit of the engine the SDK installs, read from
the npm package's gitHead. The -next engines named one; the releases
from 0.1.116 on are published from their tag's export with no .git, so
0.1.117 names none, the step threw, and the upload step then said "No
files were found with the provided path: tmp/ci21-source/".

The same fix as shard-nalati b1708ee: a release engine's exact commit
is its tag's, so with no gitHead the script asks the engine repo for
`v<version>` (peeled) with `git ls-remote`; the job already points
github.com at the app token. A prerelease with no gitHead, or a release
with no tag, still refuses and asks for the engine input. 0.1.117 reads
as 2792d370b, and the producer assertion takes it locally.

Guard: test/installed-engine.test.mjs in `pnpm check:candidate`, which
`pnpm check` (the pre-push) now runs.

ring-2-cook, red since 0.9.14 (47069681749), is not this. Its failing
stage is the author check's lint: 0.9.14's `wildshard check` turns
type-aware lint on wherever oxlint-tsgolint is installed, and reports
104 error-typed findings in 8 files no tsconfig includes (their JSON
imports resolve to `error`). The props tile caps and the "declare it
explicitly" lines are report-only and were printed by the green 0.9.13
cook too. The fix is the SDK's (meta DEV-TOOLS DT3e, sharddev
7dfbfa68) and arrives with the next SDK release; the tsconfig stays.
