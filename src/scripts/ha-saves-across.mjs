// HOST-AUDIT Wave 2 (lane w2-driftwood): a live room's save across the port switches. Play a tape (per-tick command lists,
// as a recorded quest journey writes) on the old product; at each named tick save the room as a room commit does
// (serializeSimSnapshot of snapshotSimHostBytes), restore that save into the new product (and, with WS_CONTROL, into the
// old one too), and step every restored room with the same commands to the end. Each must go on equal to the old room that
// never stopped: every body (place, hp, life), every player and the world's flags every tick at full precision, and every
// blow, death and flag change. A refused restore prints its error. WS_ENGINE: the engine checkout to run (its own
// sources). Usage, from the shard repo:
//   WS_ENGINE=<engine> WS_TAPE=<tape.json> node --experimental-transform-types src/scripts/ha-saves-across.mjs <old dir> <new dir> <tick,...> [tail ticks]
// tail ticks: still ticks played after the tape (default 600). WS_SHORT=<n>: stop n ticks after the last save.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const engineRoot = process.env.WS_ENGINE; if (engineRoot === undefined) throw new Error('ha-saves-across runs the engine WS_ENGINE names');
const tapeFile = process.env.WS_TAPE; if (tapeFile === undefined) throw new Error('ha-saves-across plays the tape WS_TAPE names');
// the engine this run plays, by its commit (rule 2 of HOST-AUDIT's waves: a proof names the engine it ran)
const engineSha = `${execFileSync('git', ['-C', engineRoot, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim()}${execFileSync('git', ['-C', engineRoot, 'status', '--porcelain', '--untracked-files=no'], { encoding: 'utf8' }).trim() === '' ? '' : ' (dirty)'}`;
await import(join(engineRoot, 'src/scripts/sim-node-loader.mjs'));
const at = file => import(join(engineRoot, file));
const [folder, desc, phys, runtime, snap] = await Promise.all(['src/server/host/headlessFolder.ts', 'src/shared/game/shardfile/outputDescriptor.ts',
  'src/shared/engine/physics/rapier.ts', 'src/server/host/headlessRuntime.ts', 'src/shared/engine/sim/snapshot.ts'].map(at));
const copied = join(engineRoot, 'public/assets/physics/rapier.wasm');
const rapierBytes = readFileSync(existsSync(copied) ? copied : join(engineRoot, 'node_modules/@dimforge/rapier3d-simd/rapier_wasm3d_bg.wasm'));
const [oldDir, newDir, ticksArg = '', tailArg = '600'] = process.argv.slice(2);
async function preparation(dir) {
  const directory = resolve(dir), product = await folder.loadHeadlessFolder(directory), shard = product.shardfile;
  const assets = new Map(desc.outputDescriptor(shard).index.files.map(file => [file.commons === true ? `commons:${file.hash}` : file.hash, Uint8Array.from(readFileSync(join(directory, file.path)))]));
  return { shard, assets, rapier: await phys.loadRapier(rapierBytes), product };
}
const tape = [...JSON.parse(readFileSync(tapeFile, 'utf8')).tape, ...Array.from({ length: Number(tailArg) }, () => [])];
const saveTicks = ticksArg.split(',').map(Number);
const row = host => `${host.state.tick} ${[...host.entities.entries()].sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0)
  .map(([id, body]) => `${id}:${body.position.x},${body.position.y},${body.position.z}:${body.hp}:${body.alive ? 1 : 0}`).join(' ')}`
  + ` | ${[...host.players.values()].map(p => `${p.id}:${p.position.x},${p.position.y},${p.position.z}:${p.hp ?? 0}`).join(' ')}`
  + ` | ${host.flags.all.slice().sort().join(',')}`;
const listen = (host, events) => {
  host.events.on('damage.dealt', ({ req, killed }) => {
    const target = req.target === undefined ? '?' : String(req.target.id ?? '?');
    events.push(`${host.state.tick} blow ${req.source === 'env' ? 'env' : String(req.source.id)}>${target} ${req.amount}${killed ? ' killed' : ''}`);
  }, host.scope);
  host.events.on('actor.died', ({ actor }) => { events.push(`${host.state.tick} died ${String(actor.id)}`); }, host.scope);
  host.flags.onChange((name, on) => { events.push(`${host.state.tick} flag ${on ? '+' : '-'}${name}`); });
};
const oldPrep = await preparation(oldDir), newPrep = await preparation(newDir);
console.log(`engine ${engineSha}; tape ${tape.length} ticks; saves at ${saveTicks.join(', ')}`);
const old = await runtime.createNativeHeadlessResident(oldPrep, undefined, { room: true });
const oldEvents = []; listen(old.host, oldEvents);
/** Each restored room: its label, resident, events since its save, and its first differing tick. */
const restored = [];
const into = [['new', newPrep], ...(process.env.WS_CONTROL ? [['old', oldPrep]] : [])];
for (const commands of tape) {
  if (process.env.WS_SHORT && old.host.state.tick > Math.max(...saveTicks) + Number(process.env.WS_SHORT)) break;
  if (saveTicks.includes(old.host.state.tick)) {
    const saved = snap.serializeSimSnapshot(snap.snapshotSimHostBytes(old.host)), mark = oldEvents.length;
    for (const [label, prep] of into) {
      try {
        const resident = await runtime.createNativeHeadlessResident(prep, saved, { room: true }), events = [];
        listen(resident.host, events);
        restored.push({ label: `save at ${old.host.state.tick} into ${label}`, resident, events, mark, differ: -1, rows: 0 });
      } catch (error) { console.log(`save at ${old.host.state.tick} into ${label}: REFUSED ${String(error)}`); }
    }
  }
  old.step([...commands]);
  const expect = row(old.host);
  for (const r of restored) {
    r.resident.step([...commands]); r.rows++;
    const got = row(r.resident.host);
    if (r.differ === -1 && got !== expect) { r.differ = old.host.state.tick; r.expect = expect.slice(0, 600); r.got = got.slice(0, 600); }
  }
}
for (const r of restored) {
  const want = oldEvents.slice(r.mark), same = want.length === r.events.length && want.every((e, i) => e === r.events[i]);
  const firstEvent = want.findIndex((e, i) => e !== r.events[i]);
  console.log(`${r.label}: ${r.rows} ticks after; rows ${r.differ === -1 ? 'equal every tick' : `first differ at tick ${r.differ}\n  old ${r.expect}\n  new ${r.got}`}; events ${want.length}/${r.events.length} ${same ? 'equal' : `first differ #${firstEvent}: ${want[firstEvent]} vs ${r.events[firstEvent]}`}`);
  r.resident.dispose();
}
console.log(`old events ${oldEvents.length}; last: ${oldEvents.slice(-4).join(' / ')}`);
old.dispose();
