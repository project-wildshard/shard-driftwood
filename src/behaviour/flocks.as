// HOST-AUDIT HA16: the island's ambient flocks (the gulls, the reef fish school) as a SCRIPT-ABI v2 view module (lane
// 3), in place of the engine's page-life host. Each flock is the ambient-flock law the engine ran (engine
// shared/engine/ai/ambientFlock.ts and ambientFlight.ts, same seed, same draws in the same order): perched, hop,
// flushed takeoff, wheeling on harmonic loops, landing on a free perch, and the place guide's V. Its rows and perches
// come from flockData.ts, written by generators/flockViews.ts from the same rows the world stages declare.
//
// The one binding's current columns: the player's x, y, z, then the place guide's lent `requests`, `x` and `z`. Each
// scheduled frame steps every flock by the frame's dt, writes each flock's batch (its visible copies packed from the
// front, each a column-major matrix and its four pose lanes) and proposes its calls as view sounds (kind 10: op
// view.sound, the cue's index, at the bird, gain 1), at most the lent capacity. ABI v2 memory never grows, so nothing
// is allocated: the flocks, birds, loops and perch state are unmanaged views over the memory past the static data
// (__heap_base), laid out once in ws_init.
import {
  FLOCKS, PAGES, config, loops, perches, formation, GROUND_X0, GROUND_Z0, GROUND_STEP, GROUND_NX, GROUND_NZ, ground,
  SOUND_OP, GUIDE_FLOCK,
} from './flockData';

const IO: i32 = 1024;
const HEADER: i32 = 128;
const ENTRY: i32 = 24;
const COMMANDS: i32 = 10;
const SAMPLE_DIRECTORY: i32 = 15;
const BATCHES: i32 = 24;
const TAU: f64 = Math.PI * 2;
const FAR: f64 = 1e300;
const MAX_CALLS: i32 = 8;

// the row layout flockData writes (one StaticArray<f64> a flock; flockViews.flockConfig names the same order)
const SEED = 0, COUNT = 1, SCALE = 2, FOOT = 3, LOOK_YAW = 4, PITCH = 5, PITCH_RATE = 6, BANK_LIMIT = 8,
  BANK_RATE = 9, EPSILON = 10, PHASES = 11, PHASE0 = 12, AMPLITUDE = 15, FOLD_PHASE = 16, FOLD_AMPLITUDE = 17,
  REST0 = 18, RATES0 = 20, GLIDE0 = 22, BEATS0 = 24, WHEEL = 26, CENTRE_X = 27, CENTRE_Z = 28, RADIUS = 29,
  LOOP_RADIUS0 = 30, SPEED0 = 32, ALTITUDE0 = 34, BODY_SCALE0 = 36, BODY_ALTITUDE0 = 38, PERCH_AFTER0 = 40,
  WHEEL_BANK = 42, X_AMPLITUDE = 43, X_FREQUENCY = 44, Z_SCALE = 45, Z_AMPLITUDE = 46, Z_FREQUENCY = 47,
  ALT_FREQUENCY = 48, ALT_AMPLITUDE = 49, DETAIL_FREQUENCY = 50, DETAIL_AMPLITUDE = 51,
  PERCH = 53, SHARE = 54, FLUSH = 55, FLUSH_JITTER0 = 56, SETTLE = 58, CLEAR = 59, IDLE0 = 60, EVERY0 = 62,
  HOP_CHANCE = 64, HOP_DURATION = 65, HOP_HEIGHT = 66, HOP_TURN = 67, HEAD_RATE = 68, HEAD_RANGE = 69, HEAD_DURATION0 = 70,
  TAKEOFF_DURATION = 72, TAKEOFF_OUT = 73, TAKEOFF_UP = 74, TAKEOFF_BEATS = 75, TAKEOFF_BANK = 76,
  LANDING_SPEED = 77, LANDING_MINIMUM = 78, LANDING_RISE = 79, LANDING_FLARE = 80, LANDING_BANK = 81,
  GUIDE = 82, G_SPEED = 83, G_BORROW = 84, G_START0 = 85, G_PASS0 = 88, G_END_MIN = 91, G_END_MAX = 92, G_END_UP = 93,
  G_STAGGER = 94, G_CALL = 95, G_BANK = 96, G_AFTER = 97, G_AFTER_AHEAD = 98, G_AFTER_UP = 99, G_AFTER_SPEED = 100,
  CALL = 102, CALL_EVERY0 = 103, CALL_FIRST = 105, CALL_CUE = 106, LANES = 107, BATCH = 111;

const HIDDEN = 0, PERCHED = 1, HOP = 2, TAKEOFF = 3, WHEELING = 4, LANDING = 5, GUIDING = 6;

@unmanaged class Loop { cx: f64; cz: f64; r: f64; alt: f64; w: f64; p1: f64; p2: f64; p3: f64; p4: f64; }

@unmanaged class Bird {
  x: f64; y: f64; z: f64; yaw: f64; pitch: f64; roll: f64;
  flap: f64; fold: f64; head: f64; legs: f64; peck: f64; body: f64;
  phase: f64; scale: f64; altOff: f64;
  t: f64; dur: f64; timer: f64; flush: f64; flapT: f64; burst: f64; glide: f64;
  headFrom: f64; headTo: f64; headT: f64; headDur: f64;
  ax: f64; ay: f64; az: f64; bx: f64; by: f64; bz: f64; tx: f64; ty: f64; tz: f64;
  yaw0: f64; state: i32; perch: i32; loop: i32; call: i32;
}

/** this frame's calls: x, y, z and the cue's index (as f64), laid out in ws_init */
let callsAt: usize = 0;
let calls: i32 = 0;

/** a 3-vector's length (the engine's Math.hypot of three) */
function hypot3(a: f64, b: f64, c: f64): f64 { return Math.sqrt(a * a + b * b + c * c); }

/** bilinear over the baked ground grid (the guide's clearance) */
function heightAt(x: f64, z: f64): f64 {
  let fx = (x - GROUND_X0) / GROUND_STEP, fz = (z - GROUND_Z0) / GROUND_STEP;
  fx = Math.max(0, Math.min(<f64>(GROUND_NX - 1), fx)); fz = Math.max(0, Math.min(<f64>(GROUND_NZ - 1), fz));
  const i = <i32>Math.min(<f64>(GROUND_NX - 2), Math.floor(fx)), k = <i32>Math.min(<f64>(GROUND_NZ - 2), Math.floor(fz));
  const u = fx - <f64>i, v = fz - <f64>k;
  const h00 = <f64>ground(k * GROUND_NX + i), h10 = <f64>ground(k * GROUND_NX + i + 1);
  const h01 = <f64>ground((k + 1) * GROUND_NX + i), h11 = <f64>ground((k + 1) * GROUND_NX + i + 1);
  return (h00 * (1 - u) + h10 * u) * (1 - v) + (h01 * (1 - u) + h11 * u) * v;
}

function call(x: f64, y: f64, z: f64, cue: f64): void {
  if (calls >= MAX_CALLS) return;
  const at = callsAt + <usize>calls * 32;
  store<f64>(at, x); store<f64>(at + 8, y); store<f64>(at + 16, z); store<f64>(at + 24, cue); calls++;
}

@unmanaged class Flock {
  index: i32; nBirds: i32; nLoops: i32; nPerches: i32; rngS: u32; perCall: i32;
  birdsAt: usize; loopsAt: usize; yawAt: usize; occupiedAt: usize; orderAt: usize;
  time: f64; callTimer: f64;
  px: f64; py: f64; pz: f64; qx: f64; qy: f64; qz: f64;

  bird(i: i32): Bird { return changetype<Bird>(this.birdsAt + <usize>i * offsetof<Bird>()); }
  loopRow(i: i32): Loop { return changetype<Loop>(this.loopsAt + <usize>i * offsetof<Loop>()); }
  occupied(i: i32): i32 { return load<i32>(this.occupiedAt + <usize>i * 4); }
  occupy(i: i32, value: i32): void { store<i32>(this.occupiedAt + <usize>i * 4, value); }
  perchAt(i: i32, k: i32): f64 { return unchecked(perches(this.index)[i * 3 + k]); }

  /** mulberry32, as @wildshard/format/seededRng: the same draws for the same seed */
  next(): f64 {
    this.rngS = this.rngS + 0x6d2b79f5;
    let t: u32 = this.rngS;
    t = (t ^ (t >>> 15)) * (t | 1);
    t ^= t + (t ^ (t >>> 7)) * (t | 61);
    return <f64>(t ^ (t >>> 14)) / 4294967296.0;
  }
  range(a: f64, b: f64): f64 { return a + (b - a) * this.next(); }
  int(a: f64, b: f64): i32 { return <i32>Math.floor(this.range(a, b + 1)); }

  /** lay the flock out from `at` (its birds, loops, perch yaws, occupancy and perch order) and draw its first state in
   *  the engine flock's order of draws; the next free address */
  init(index: i32, at: usize): usize {
    this.index = index;
    const row = config(index), ls = loops(index), np = perches(index).length / 3, nl = ls.length / 2;
    const wheel = row[WHEEL] == 1, perch = row[PERCH] == 1, count = <i32>row[COUNT];
    const n = !wheel || !perch ? count : min(count, np + 16);
    this.nBirds = n; this.nLoops = wheel ? nl : 0; this.nPerches = np;
    this.rngS = <u32>row[SEED]; this.time = 0; this.callTimer = row[CALL] == 1 ? row[CALL_FIRST] : 0;
    this.birdsAt = at; at += <usize>n * offsetof<Bird>();
    this.loopsAt = at; at += <usize>max(1, nl) * offsetof<Loop>();
    this.yawAt = at; at += <usize>np * 8;
    this.occupiedAt = at; at += <usize>np * 4;
    this.orderAt = at; at += (<usize>np * 4 + 15) & ~15;
    if (at > <usize>PAGES * 65536) unreachable();
    for (let i = 0; i < np; i++) { store<f64>(this.yawAt + <usize>i * 8, this.range(0, TAU)); this.occupy(i, 0); }
    if (wheel) {
      const radius = row[RADIUS];
      for (let i = 0; i < nl; i++) {
        const o = this.loopRow(i), r = radius * this.range(row[LOOP_RADIUS0], row[LOOP_RADIUS0 + 1]);
        const speed = this.range(row[SPEED0], row[SPEED0 + 1]) / r;
        o.cx = row[CENTRE_X] + ls[i * 2] * radius; o.cz = row[CENTRE_Z] + ls[i * 2 + 1] * radius; o.r = r;
        o.alt = this.range(row[ALTITUDE0], row[ALTITUDE0 + 1]); o.w = speed * ((i % 2) != 0 ? -1.0 : 1.0);
        o.p1 = this.range(0, 6.28); o.p2 = this.range(0, 6.28); o.p3 = this.range(0, 6.28); o.p4 = this.range(0, 6.28);
      }
    }
    const perched = !perch ? 0 : min(np, <i32>Math.round(<f64>n * row[SHARE]));
    for (let i = 0; i < np; i++) store<i32>(this.orderAt + <usize>i * 4, i);
    for (let i = np - 1; i > 0; i--) {
      const j = this.int(0, <f64>i), oi = load<i32>(this.orderAt + <usize>i * 4), oj = load<i32>(this.orderAt + <usize>j * 4);
      store<i32>(this.orderAt + <usize>i * 4, oj); store<i32>(this.orderAt + <usize>j * 4, oi);
    }
    for (let i = 0; i < n; i++) {
      const b = this.bird(i);
      b.state = wheel ? WHEELING : HIDDEN; b.x = 0; b.y = 0; b.z = 0; b.yaw = 0; b.pitch = 0; b.roll = 0;
      b.flap = 0.12; b.fold = 0; b.head = 0; b.legs = 1; b.peck = 0; b.body = 0; b.perch = -1;
      b.loop = this.loopAt(i);
      b.phase = this.range(0, 6.28);
      b.scale = wheel ? this.range(row[BODY_SCALE0], row[BODY_SCALE0 + 1]) : 1;
      b.altOff = wheel ? this.range(row[BODY_ALTITUDE0], row[BODY_ALTITUDE0 + 1]) : 0;
      b.t = 0; b.dur = 1;
      b.timer = wheel ? this.range(row[PERCH_AFTER0], row[PERCH_AFTER0 + 1]) : 0;
      b.flush = perch ? row[FLUSH] * this.range(row[FLUSH_JITTER0], row[FLUSH_JITTER0 + 1]) : 0;
      b.flapT = 0; b.burst = 0; b.glide = this.range(1, 4);
      b.headFrom = 0; b.headTo = 0; b.headT = 1; b.headDur = 1;
      b.ax = 0; b.ay = 0; b.az = 0; b.bx = 0; b.by = 0; b.bz = 0; b.tx = 0; b.ty = 0; b.tz = 0; b.yaw0 = 0; b.call = 0;
      if (i < perched && i < np) this.perchOn(b, load<i32>(this.orderAt + <usize>i * 4));
      else if (wheel) { b.t = this.range(0, 100); this.wheelAt(b); b.x = this.px; b.y = this.py; b.z = this.pz; }
    }
    return at;
  }

  loopAt(i: i32): i32 { return this.nLoops == 0 ? 0 : i % this.nLoops; }
  voice(x: f64, y: f64, z: f64): void { const row = config(this.index); if (row[CALL] == 1) call(x, y, z, row[CALL_CUE]); }
  perchOn(b: Bird, perch: i32): void {
    const row = config(this.index);
    if (perch < 0 || perch >= this.nPerches || row[PERCH] != 1) return;
    this.occupy(perch, 1);
    b.perch = perch; b.state = PERCHED; b.x = this.perchAt(perch, 0); b.y = this.perchAt(perch, 1) + row[FOOT]; b.z = this.perchAt(perch, 2);
    b.yaw = load<f64>(this.yawAt + <usize>perch * 8); b.pitch = 0; b.roll = 0; b.flap = -0.3; b.fold = 0.2; b.legs = 0; b.head = 0;
    b.t = 0; b.timer = this.range(row[IDLE0], row[IDLE0 + 1]); b.headFrom = 0; b.headTo = 0; b.headT = 1; b.headDur = 1;
  }
  freePerch(b: Bird, x: f64, z: f64, clear: f64): i32 {
    let best = -1, bestScore = FAR;
    for (let i = 0; i < this.nPerches; i++) {
      const qx = this.perchAt(i, 0), qz = this.perchAt(i, 2);
      if (this.occupied(i) != 0 || Math.hypot(qx - x, qz - z) < clear) continue;
      const score = Math.hypot(qx - b.x, qz - b.z) * (0.5 + this.next());
      if (score < bestScore) { bestScore = score; best = i; }
    }
    return best;
  }
  /** the flight law's wingbeat bursts (CirclingFlyer.burst, gliding) */
  wings(b: Bird, dt: f64): void {
    const row = config(this.index);
    let flap = b.flap, fold = b.fold;
    if (b.burst > 0) {
      let phase = dt; const n = <i32>row[PHASES];
      for (let k = 0; k < n; k++) phase *= row[PHASE0 + k];
      b.flapT += phase;
      flap = Math.sin(b.flapT) * row[AMPLITUDE]; fold = Math.max(0, -Math.sin(b.flapT - row[FOLD_PHASE])) * row[FOLD_AMPLITUDE];
      if (b.flapT >= TAU) {
        b.flapT -= TAU; b.burst--;
        if (b.burst == 0) b.glide = row[GLIDE0] == row[GLIDE0 + 1] ? row[GLIDE0] : this.range(row[GLIDE0], row[GLIDE0 + 1]);
      }
    } else {
      flap += (row[REST0] - flap) * Math.min(1, dt * row[RATES0]); fold += (row[REST0 + 1] - fold) * Math.min(1, dt * row[RATES0 + 1]);
      b.glide -= dt;
      if (b.glide <= 0) { b.burst = row[BEATS0] == row[BEATS0 + 1] ? row[BEATS0] : <f64>this.int(row[BEATS0], row[BEATS0 + 1]); b.flapT = 0; }
    }
    b.flap = flap; b.fold = fold;
  }
  /** the heading law (CirclingFlyer.face) */
  face(b: Bird, dx: f64, dy: f64, dz: f64, dt: f64, bank: f64): void {
    const row = config(this.index), dh = Math.hypot(dx, dz);
    if (dh < row[EPSILON]) return;
    const turn = Math.atan2(dx, dz) - b.yaw, dyaw = Math.atan2(Math.sin(turn), Math.cos(turn));
    b.yaw += dyaw;
    b.pitch += (Math.atan2(dy, dh) * row[PITCH] - b.pitch) * Math.min(1, dt * row[PITCH_RATE]);
    const limit = row[BANK_LIMIT], turnBank = Math.max(-limit, Math.min(limit, dyaw / Math.max(dt, 1e-3) * bank));
    b.roll += (turnBank - b.roll) * Math.min(1, dt * row[BANK_RATE]);
  }
  /** the moving wheel (CirclingFlyer.wheel) at the flock's clock, into (px, py, pz) */
  wheelAt(b: Bird): void {
    const row = config(this.index), o = this.loopRow(b.loop);
    const phase = o.w * this.time + b.phase, radius = o.r * b.scale;
    this.px = o.cx + radius * (Math.sin(phase + o.p1) + row[X_AMPLITUDE] * Math.sin(row[X_FREQUENCY] * phase + o.p2));
    this.pz = o.cz + radius * row[Z_SCALE] * (Math.cos(phase + o.p1) + row[Z_AMPLITUDE] * Math.cos(row[Z_FREQUENCY] * phase + o.p3));
    this.py = o.alt + b.altOff + row[ALT_AMPLITUDE] * Math.sin(row[ALT_FREQUENCY] * phase + o.p4) + row[DETAIL_AMPLITUDE] * Math.sin(row[DETAIL_FREQUENCY] * phase + b.phase);
  }
  headTurn(b: Bird, dt: f64): void {
    const row = config(this.index);
    b.headT += dt / b.headDur;
    if (b.headT >= 1) {
      b.head = b.headTo;
      if (this.next() < dt * row[HEAD_RATE]) {
        b.headFrom = b.head; b.headTo = this.range(-row[HEAD_RANGE], row[HEAD_RANGE]); b.headT = 0;
        b.headDur = this.range(row[HEAD_DURATION0], row[HEAD_DURATION0 + 1]);
      }
    } else { const u = b.headT; b.head = b.headFrom + (b.headTo - b.headFrom) * u * u * (3 - 2 * u); }
  }
  rejoin(b: Bird): void {
    b.loop = this.loopAt(this.int(0, <f64>max(0, this.nLoops - 1))); b.phase = this.range(0, 6.28);
  }
  takeoff(b: Bird, x: f64, z: f64): void {
    const row = config(this.index);
    if (row[PERCH] != 1 || row[WHEEL] != 1) return;
    if (b.perch >= 0) this.occupy(b.perch, 0);
    b.perch = -1;
    let ax = b.x - x, az = b.z - z, d = Math.hypot(ax, az);
    if (d == 0) d = 1;
    ax /= d; az /= d;
    b.ax = b.x; b.ay = b.y; b.az = b.z; b.bx = b.x + ax * row[TAKEOFF_OUT]; b.by = b.y + row[TAKEOFF_UP]; b.bz = b.z + az * row[TAKEOFF_OUT];
    this.rejoin(b);
    b.state = TAKEOFF; b.t = 0; b.dur = row[TAKEOFF_DURATION]; b.legs = 0; b.burst = row[TAKEOFF_BEATS]; b.flapT = 0;
    b.timer = this.range(row[PERCH_AFTER0], row[PERCH_AFTER0 + 1]);
    this.voice(b.x, b.y, b.z);
  }
  land(b: Bird, perch: i32): void {
    const row = config(this.index);
    this.occupy(perch, 1); b.perch = perch;
    b.ax = b.x; b.ay = b.y; b.az = b.z; b.tx = this.perchAt(perch, 0); b.ty = this.perchAt(perch, 1) + row[FOOT]; b.tz = this.perchAt(perch, 2);
    const d = hypot3(b.tx - b.x, b.tz - b.z, b.ty - b.y);
    b.bx = b.x + Math.sin(b.yaw) * d * 0.45; b.bz = b.z + Math.cos(b.yaw) * d * 0.45; b.by = Math.max(b.y, b.ty + row[LANDING_RISE]) + d * 0.08;
    b.state = LANDING; b.t = 0; b.dur = Math.max(row[LANDING_MINIMUM], d / row[LANDING_SPEED]); b.burst = 0; b.glide = 0.5;
  }
  /** the quadratic from (a) through control (b) to (cx, cy, cz) at u, into (px, py, pz) */
  bez(b: Bird, cx: f64, cy: f64, cz: f64, u: f64): void {
    const v = 1 - u, w0 = v * v, w1 = 2 * v * u, w2 = u * u;
    this.px = b.ax * w0 + b.bx * w1 + cx * w2; this.py = b.ay * w0 + b.by * w1 + cy * w2; this.pz = b.az * w0 + b.bz * w1 + cz * w2;
  }
  /** face toward (px, py, pz) and step there */
  move(b: Bird, dt: f64, bank: f64): void {
    this.face(b, this.px - b.x, this.py - b.y, this.pz - b.z, dt, bank); b.x = this.px; b.y = this.py; b.z = this.pz;
  }

  update(dt: f64, x: f64, z: f64): void {
    if (dt <= 0) return;
    this.time += dt;
    const row = config(this.index), perch = row[PERCH] == 1, wheel = row[WHEEL] == 1, guide = row[GUIDE] == 1;
    let flying = 0;
    for (let i = 0; i < this.nBirds; i++) {
      const b = this.bird(i);
      if (b.state == PERCHED) {
        if (!perch) continue;
        if (Math.hypot(b.x - x, b.z - z) < b.flush && b.t > row[SETTLE]) { this.takeoff(b, x, z); continue; }
        b.t += dt; this.headTurn(b, dt);
        b.flap += (-0.3 - b.flap) * Math.min(1, dt * 5); b.fold += (0.2 - b.fold) * Math.min(1, dt * 5);
        b.timer -= dt;
        if (b.timer <= 0) {
          b.timer = this.range(row[EVERY0], row[EVERY0 + 1]);
          if (this.next() < row[HOP_CHANCE]) {
            b.state = HOP; b.t = 0; b.dur = row[HOP_DURATION]; b.yaw0 = b.yaw; b.ay = b.y; b.head = 0; b.headTo = 0; b.headFrom = 0; b.headT = 1;
            b.bx = this.range(-row[HOP_TURN], row[HOP_TURN]);
          }
        }
      } else if (b.state == HOP) {
        if (!perch) continue;
        b.t += dt;
        const u = Math.min(1, b.t / b.dur), s = Math.sin(u * Math.PI);
        b.y = b.ay + s * row[HOP_HEIGHT]; b.yaw = b.yaw0 + b.bx * u; b.flap = -0.3 + s * 0.8; b.fold = 0.2; b.legs = s * 0.5;
        if (u >= 1) { b.state = PERCHED; b.y = b.ay; }
      } else if (b.state == TAKEOFF) {
        b.t += dt;
        const u = Math.min(1, b.t / b.dur);
        this.wheelAt(b);
        this.bez(b, this.px, this.py, this.pz, u * u * (3 - 2 * u));
        this.move(b, dt, perch ? row[TAKEOFF_BANK] : 0.35);
        b.legs += (1 - b.legs) * Math.min(1, dt * 2); this.wings(b, dt);
        if (u >= 1) { b.state = WHEELING; b.glide = 0; }
        flying++;
      } else if (b.state == WHEELING) {
        if (!wheel) { b.state = HIDDEN; continue; }
        this.wheelAt(b);
        this.move(b, dt, row[WHEEL_BANK]); b.legs = 1; this.wings(b, dt);
        b.timer -= dt;
        if (b.timer <= 0 && perch) { const k = this.freePerch(b, x, z, row[CLEAR]); if (k >= 0) this.land(b, k); else b.timer = 5; }
        flying++;
      } else if (b.state == GUIDING) {
        if (!guide) continue;
        b.t += dt;
        const u = Math.max(0, Math.min(1, b.t / b.dur));
        this.bez(b, b.tx, b.ty, b.tz, u); this.move(b, dt, row[G_BANK]); this.wings(b, dt);
        if (b.call != 0 && row[G_CALL] >= 0 && u > row[G_CALL]) { b.call = 0; this.voice(b.x, b.y, b.z); }
        if (u >= 1) this.endGuide(b);
        flying++;
      } else if (b.state == LANDING) {
        if (!perch) continue;
        b.t += dt;
        const u = Math.min(1, b.t / b.dur), e = u < 0.5 ? 2 * u * u : 1 - (2 * (1 - u) * (1 - u)) * 0.85 - 0.15 * (1 - u);
        this.bez(b, b.tx, b.ty, b.tz, e); this.move(b, dt, row[LANDING_BANK]);
        if (u > row[LANDING_FLARE]) {
          b.legs += (0 - b.legs) * Math.min(1, dt * 4); b.pitch += (0.45 - b.pitch) * Math.min(1, dt * 3);
          if (b.burst == 0 && b.glide > 0.2) { b.burst = 3; b.flapT = 0; }
        }
        this.wings(b, dt);
        if (u >= 1) { this.perchOn(b, b.perch); b.roll = 0; }
        flying++;
      }
    }
    if (row[CALL] != 1) return;
    this.callTimer -= dt;
    if (this.callTimer > 0) return;
    this.callTimer = this.range(row[CALL_EVERY0], row[CALL_EVERY0 + 1]);
    const n = this.nBirds, k = this.int(0, <f64>(n - 1));
    if (k < 0 || k >= n) return;
    let b = this.bird(k);
    if (b.state == HIDDEN) return;
    if (flying > 0 && b.state == PERCHED) for (let j = 0; j < n; j++) { const h = this.bird((k + j) % n); if (h.state == WHEELING) { b = h; break; } }
    this.voice(b.x, b.y, b.z);
  }

  free(b: Bird, x: f64, z: f64): bool {
    return b.state == HIDDEN || ((b.state == WHEELING || b.state == PERCHED) && Math.hypot(b.x - x, b.z - z) >= config(this.index)[G_BORROW]);
  }
  /** the place guide's pass toward (tx, tz) past the player (AmbientFlock.guide) */
  guide(x: f64, y: f64, z: f64, tx: f64, tz: f64): bool {
    const row = config(this.index);
    if (row[GUIDE] != 1) return false;
    let dx = tx - x, dz = tz - z;
    const dist = Math.hypot(dx, dz);
    if (dist < 1) return false;
    dx /= dist; dz /= dist;
    const rx = dz, rz = -dx, gy = Math.max(y, heightAt(x, z));
    const sx = x - dx * row[G_START0] + rx * row[G_START0 + 1], sz = z - dz * row[G_START0] + rz * row[G_START0 + 1];
    const sy = Math.max(gy, heightAt(sx, sz)) + row[G_START0 + 2];
    const px = x + dx * row[G_PASS0] + rx * row[G_PASS0 + 1], pz = z + dz * row[G_PASS0] + rz * row[G_PASS0 + 1], py = gy + row[G_PASS0 + 2];
    const L = Math.min(row[G_END_MAX], Math.max(row[G_END_MIN], dist));
    let floor = gy;
    for (let k = 1; k <= 6; k++) { const f = (L * <f64>k) / 6; floor = Math.max(floor, heightAt(x + dx * f, z + dz * f)); }
    const ex = x + dx * L, ez = z + dz * L, ey = floor + row[G_END_UP];
    const a = hypot3(px - sx, py - sy, pz - sz), c = hypot3(ex - px, ey - py, ez - pz);
    const t = Math.min(0.8, Math.max(0.2, a / (a + c))), k2 = 2 * t * (1 - t), s2 = (1 - t) * (1 - t);
    const cx = (px - s2 * sx - t * t * ex) / k2, cy = Math.max(py, (py - s2 * sy - t * t * ey) / k2), cz = (pz - s2 * sz - t * t * ez) / k2;
    const dur = (a + c) / row[G_SPEED];
    const fs = formation(this.index), nf = fs.length / 3;
    let free = 0;
    for (let i = 0; i < this.nBirds; i++) if (this.free(this.bird(i), x, z)) free++;
    if (free < nf) return false;
    for (let k = 0; k < nf; k++) {
      const back = fs[k * 3], side = fs[k * 3 + 1], up = fs[k * 3 + 2];
      let best = -1, bestScore = -FAR;
      for (let i = 0; i < this.nBirds; i++) {
        const b = this.bird(i);
        if (!this.free(b, x, z)) continue;
        const score = Math.hypot(b.x - x, b.z - z) + (b.state == PERCHED ? 0 : 1e6);
        if (score > bestScore) { bestScore = score; best = i; }
      }
      if (best < 0) continue;
      const b = this.bird(best);
      if (b.perch >= 0) this.occupy(b.perch, 0);
      b.perch = -1;
      const ox = -dx * back + rx * side, oz = -dz * back + rz * side;
      b.ax = sx + ox; b.ay = sy + up; b.az = sz + oz; b.bx = cx + ox; b.by = cy + up; b.bz = cz + oz; b.tx = ex + ox; b.ty = ey + up; b.tz = ez + oz;
      b.x = b.ax; b.y = b.ay; b.z = b.az; b.yaw = Math.atan2(dx, dz); b.pitch = 0; b.roll = 0; b.legs = 1; b.head = 0;
      b.state = GUIDING; b.t = -<f64>k * row[G_STAGGER]; b.dur = dur; b.call = k == 0 ? 1 : 0; b.burst = 3 + <f64>k; b.flapT = <f64>k * 1.3; b.glide = 0;
    }
    return true;
  }
  /** a guide pass is over: hidden, or on along the heading and up, then back into a loop (the takeoff curve) */
  endGuide(b: Bird): void {
    const row = config(this.index);
    if (row[G_AFTER] != 1 || row[WHEEL] != 1) { b.state = HIDDEN; return; }
    const hx = Math.sin(b.yaw), hz = Math.cos(b.yaw);
    b.ax = b.x; b.ay = b.y; b.az = b.z; b.bx = b.x + hx * row[G_AFTER_AHEAD]; b.by = b.y + row[G_AFTER_UP]; b.bz = b.z + hz * row[G_AFTER_AHEAD];
    this.rejoin(b);
    this.wheelAt(b);
    b.state = TAKEOFF; b.t = 0; b.dur = Math.max(8, Math.hypot(this.px - b.x, this.pz - b.z) / row[G_AFTER_SPEED]);
    b.timer = this.range(row[PERCH_AFTER0], row[PERCH_AFTER0 + 1]); b.call = 0;
  }

  /** a pose lane's value: 0 flap, 1 fold, 2 head, 3 legs, 4 peck, 5 body */
  lane(b: Bird, code: i32): f64 {
    if (code == 0) return b.flap;
    if (code == 1) return b.fold;
    if (code == 2) return b.head;
    if (code == 3) return b.legs;
    if (code == 4) return b.peck;
    return b.body;
  }
  /** the batch: visible birds packed from the front, each its matrix (position, Euler (-pitch, yaw + look yaw, roll)
   *  in YXZ order, the row's scale) and its four lanes; the drawn count is the visible birds */
  draw(record: usize, capacity: i32): void {
    const row = config(this.index), scale = row[SCALE], lookYaw = row[LOOK_YAW];
    const matrices = record + 16, lanes = matrices + <usize>capacity * 64;
    let n = 0;
    for (let i = 0; i < this.nBirds && n < capacity; i++) {
      const b = this.bird(i);
      if (b.state == HIDDEN) continue;
      const ex = -b.pitch / 2, ey = (b.yaw + lookYaw) / 2, ez = b.roll / 2;
      const c1 = Math.cos(ex), c2 = Math.cos(ey), c3 = Math.cos(ez), s1 = Math.sin(ex), s2 = Math.sin(ey), s3 = Math.sin(ez);
      const qx = s1 * c2 * c3 + c1 * s2 * s3, qy = c1 * s2 * c3 - s1 * c2 * s3, qz = c1 * c2 * s3 - s1 * s2 * c3, qw = c1 * c2 * c3 + s1 * s2 * s3;
      const x2 = qx + qx, y2 = qy + qy, z2 = qz + qz, xx = qx * x2, xy = qx * y2, xz = qx * z2, yy = qy * y2, yz = qy * z2, zz = qz * z2;
      const wx = qw * x2, wy = qw * y2, wz = qw * z2;
      const m = matrices + <usize>n * 64;
      store<f32>(m, <f32>((1 - (yy + zz)) * scale)); store<f32>(m + 4, <f32>((xy + wz) * scale)); store<f32>(m + 8, <f32>((xz - wy) * scale)); store<f32>(m + 12, 0);
      store<f32>(m + 16, <f32>((xy - wz) * scale)); store<f32>(m + 20, <f32>((1 - (xx + zz)) * scale)); store<f32>(m + 24, <f32>((yz + wx) * scale)); store<f32>(m + 28, 0);
      store<f32>(m + 32, <f32>((xz + wy) * scale)); store<f32>(m + 36, <f32>((yz - wx) * scale)); store<f32>(m + 40, <f32>((1 - (xx + yy)) * scale)); store<f32>(m + 44, 0);
      store<f32>(m + 48, <f32>b.x); store<f32>(m + 52, <f32>b.y); store<f32>(m + 56, <f32>b.z); store<f32>(m + 60, 1);
      const a = lanes + <usize>n * 16;
      for (let k = 0; k < 4; k++) store<f32>(a + <usize>k * 4, <f32>this.lane(b, <i32>row[LANES + k]));
      n++;
    }
    store<u32>(record, n); store<u32>(record + 4, 0); store<u32>(record + 8, n); store<u32>(record + 12, 0);
  }
}

let flocksAt: usize = 0;
let guided: f64 = -1;

function flock(i: i32): Flock { return changetype<Flock>(flocksAt + <usize>i * offsetof<Flock>()); }

export function ws_abi(): i32 { return 2; }
export function ws_io(): i32 { return IO; }
export function ws_init(lo: i32, hi: i32, fuel: i32): i32 {
  if (flocksAt != 0) return fuel;
  let at: usize = (__heap_base + 15) & ~15;
  flocksAt = at; at += (<usize>FLOCKS * offsetof<Flock>() + 15) & ~15;
  callsAt = at; at += <usize>MAX_CALLS * 32;
  for (let i = 0; i < FLOCKS; i++) at = flock(i).init(i, at);
  return fuel;
}

function entry(kind: i32): usize { return <usize>(IO + HEADER + (kind - 1) * ENTRY); }
function region(kind: i32): usize { return <usize>IO + <usize>load<i32>(entry(kind) + 4); }

export function ws_view(dt: f64, alpha: f64, fuel: i32): i32 {
  const stamp = region(SAMPLE_DIRECTORY);
  if (load<i32>(stamp + 4) == 0 || flocksAt == 0) return fuel;
  const c = <usize>IO + <usize>load<i32>(stamp + 20);
  const x = load<f64>(c), y = load<f64>(c + 8), z = load<f64>(c + 16);
  const requests = load<f64>(c + 24), tx = load<f64>(c + 32), tz = load<f64>(c + 40);
  calls = 0;
  // a new place-guide request since the last frame: the guiding flock flies it (the first frame only takes the count)
  if (guided >= 0 && requests > guided && GUIDE_FLOCK >= 0) flock(GUIDE_FLOCK).guide(x, y, z, tx, tz);
  guided = requests;
  for (let i = 0; i < FLOCKS; i++) flock(i).update(dt, x, z);
  // each flock's batch record, in batch order
  let record = region(BATCHES);
  for (let k = 0; k < FLOCKS; k++) {
    for (let i = 0; i < FLOCKS; i++) {
      const f = flock(i), row = config(i);
      if (<i32>row[BATCH] != k) continue;
      const capacity = <i32>row[COUNT];
      f.draw(record, capacity);
      record += <usize>(4 + capacity * 20) * 4;
    }
  }
  // the calls as view sounds, at most the lent capacity
  const capacity = load<i32>(entry(COMMANDS) + 12), out = region(COMMANDS), n = min(calls, capacity);
  for (let i = 0; i < n; i++) {
    const at = out + <usize>i * 64, from = callsAt + <usize>i * 32;
    store<u32>(at, 0); store<u32>(at + 4, SOUND_OP); store<u32>(at + 8, <u32>load<f64>(from + 24)); store<u32>(at + 12, 0);
    store<f64>(at + 16, load<f64>(from)); store<f64>(at + 24, load<f64>(from + 8)); store<f64>(at + 32, load<f64>(from + 16));
    store<f64>(at + 40, 1); store<f64>(at + 48, 1); store<f64>(at + 56, 0);
  }
  if (capacity > 0) { store<i32>(entry(COMMANDS) + 16, n); store<i32>(IO + 56, n); }
  return fuel;
}
