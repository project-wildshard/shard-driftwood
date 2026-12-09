# sdk 0.10.1: the format's version-neutral script names

HOST-AUDIT HA27, lane ha-sdk. sdk 0.10.1 pins shard-format 0.91.0, which renamed the script ABI ids: `scriptAbiV1`'s
`SCRIPT_V1_READS`, `ScriptV1ReadName` and `ScriptV1Command` are `scriptAbiIds`' `SCRIPT_READS`, `ScriptReadName` and
`ScriptCommand`, and `SCRIPT_V1_REFERENCE_KINDS` is `SCRIPT_REFERENCE_KINDS`. The old names are deprecated aliases for
one release, so the two tests that used them (`script-abi`, `driftwood-barrel-watch`) take the new ones now. Same
objects, same results.

`wildshard upgrade 0.10.1` moved the pins and passed check (no migration: a patch). The build now stamps the hero's
`look` hash in `src/hero.json`; the curated cards are unchanged.

The engine pin stays 0.1.129 (the sdk's). CI's ci21-source stays red until engine 0.1.130 is deployed: staging still
refuses a format-0.88+ shard at publish preflight. The next sdk (on 0.1.130) moves the pins again.
