// WASM-HOST H13: the finale director runs on ABI v2's numeric frame. Built from the authored source as the build builds
// it, it matches the declared hash, exports ws_step and never ABI v0's on_tick, and through the real DirectorLane it
// publishes the finale's four beats in order across a snapshot and restore (its save is four state slots, not memory).
// Engine's script-director-v2 test proves the same source publishes what the ABI v0 build did, tick for tick.
import '@wildshard/sdk/headless/scripts/sim-node-loader.mjs';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const { compileNumericScriptV2 } = await import('@wildshard/sdk/numericScriptV2');
const { hashImmutableBytes } = await import('@wildshard/format/immutable');
const { parseDirector } = await import('@wildshard/format/director');
const { DirectorLane } = await import('@wildshard/sdk/internal/engine/game/plugin/director');
const { DRIFTWOOD_DIRECTOR_PAGES } = await import('../../src/generators/guestPrograms.ts');

const declaration = parseDirector(JSON.parse(readFileSync('src/data/director.json', 'utf8')));
const bytes = await compileNumericScriptV2('director', { 'director.ts': readFileSync('src/behaviour/director.as', 'utf8') }, { pages: DRIFTWOOD_DIRECTOR_PAGES });

/** The finale: the altar lights at tick 30, the captain dies at 90, the player walks into the reward ring after. */
function observation(tick) {
  const near = tick >= 120;
  return { altar: tick >= 30 ? 1 : 0, dead: tick >= 90 ? 1 : 0, seen: 0, 'player-x': near ? 2 : 40, 'player-z': 0, 'reward-x': 0, 'reward-z': 0 };
}
/** @param {InstanceType<typeof DirectorLane>} lane @param {number} from @param {number} to */
function play(lane, from, to) {
  const out = [];
  for (let tick = from; tick < to; tick++) {
    out.push(...lane.step(tick, observation(tick), tick === 0 ? 0 : 1 / 10));
    if (tick === 60) out.push(...lane.dispatch(observation(tick)));
  }
  return out.map(row => row.key);
}

test('the director is the declared ABI v2 numeric module', () => {
  assert.equal(hashImmutableBytes(bytes), declaration.module);
  const exported = WebAssembly.Module.exports(new WebAssembly.Module(Uint8Array.from(bytes))).map(row => row.name);
  assert.ok(exported.includes('ws_step'));
  assert.ok(!exported.includes('on_tick'));
});

test('the finale beats play in order through a snapshot and restore', () => {
  const first = new DirectorLane(declaration, bytes, 77);
  const before = play(first, 0, 100);
  const second = new DirectorLane(declaration, bytes, 77);
  second.restore(first.snapshot());
  assert.deepEqual([...before, ...play(second, 100, 260)], ['captain.wake', 'captain.dead', 'reward.start', 'reward.finish']);
});
