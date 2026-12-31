// RedSky.detects in formal/Face.lean. Fork the pool before an actual
// accepted step. Change one contrast discharge, never its neighbours.
// The fork closes before pressure can reply on the next step.
import { crossWeight, fast, slow } from '../../site/vendor/motion.js';
import { random } from '../../site/math.js';
import { coastFace, ds, nx, poolStep } from '../../site/pool.js';
import { getProfile } from '../../site/profiles.js';
import { settingsFrom } from '../../site/settings.js';
import { fork, recorder } from '../../site/soundings/state.js';
import { watches } from '../../site/soundings/watch.js';
import { World } from '../../site/world.js';

const seats = ['firline', 'monkeys-birthday', 'the-ledge'];
const ratio = poolStep / ds;
const slot = (axis) => axis === 'x' ? 0 : 2;

// This module also runs against the built browser modules.
function check(condition, message = 'Invalid water trial') {
  if (!condition) throw Error(message);
}
function equal(a, b, field = 'value') {
  if (a === null && b === null) return; // closed inlet
  check(Number.isFinite(a) && Number.isFinite(b), 'Nonfinite ' + field);
  check(Object.is(a, b), field + ' differs: ' + a + ' vs ' + b);
}
function edges(pool, axis) {
  const d = axis === 'x' ? 1 : nx;
  return pool.wet.filter((i) => pool.depth[i + d]).map((i) => ({
    i,
    j: i + d,
    axis,
    x: i % nx,
    z: Math.floor(i / nx),
    h: (pool.depth[i] + pool.depth[i + d]) / 2,
  })).sort((a, b) => a.h - b.h);
}

// Same Watch implementation as open(), installed at the pool boundary
// to take a snapshot even halfway through an exposure.
function watch(pool, edge, step) {
  const records = recorder(1, () => {}, () => {});
  const listener = watches({ world: { pool } }, records.listen, () => ({ step }), () => {});
  const sensor = listener.watch.face(edge.x, edge.z, edge.axis);
  listener.beforePool();
  return () => {
    listener.afterPool();
    const row = sensor.latest();
    records.close();
    const { i, j, axis } = edge;
    const neighbours = [pool.mx[j - 1], pool.mx[j], pool.mz[j - nx], pool.mz[j]];
    const discharge = neighbours[slot(axis)];
    neighbours[slot(axis)] = 0;
    return { row, discharge, shear: pool['s' + axis][i], neighbours };
  };
}

function trial(pool, edge, step, proposal) {
  const { i, h, axis, x, z } = edge;
  const m = pool['m' + axis][i], s = pool['s' + axis][i];
  equal(pool['q' + axis][i], 0);
  const copy = fork(pool);
  copy['s' + axis][i] = proposal.r;
  const base = watch(pool, edge, step), changed = watch(copy, edge, step);
  copy.step();
  return () => {
    const a = base(), b = changed();
    a.neighbours.forEach((v, i) => equal(v, b.neighbours[i], 'neighbour'));
    for (const k of ['windKick', 'pressure', 'clock', 'leftBefore', 'rightBefore', 'h']) {
      equal(a.row[k], b.row[k], k);
    }
    const { windKick: stress, pressure, clock: t, rightBefore } = a.row;
    const data = {
      x,
      z,
      axis,
      step,
      h,
      m,
      s,
      ...proposal,
      stress,
      head: -pressure,
      t,
      ratio,
      rightBefore,
      neighbours: a.neighbours,
    };
    check(h > 0 && data.t > 0 && data.r !== s && ratio > 0);
    const actual = measure(data);
    for (const [sensor, replay] of [[a, actual.base], [b, actual.changed]]) {
      equal(replay.discharge, sensor.discharge);
      equal(replay.shear, sensor.shear);
      for (const key of ['mean', 'contrast', 'surfaceMean', 'rise']) {
        equal(replay[key], sensor.row[key], key);
      }
    }
    return { ...data, actual };
  };
}

// Reproduce the exact arithmetic order at the receiving cell from one
// compact sample. Do not reconstruct m as Watch.mean times depth.
export function measure(sample, r = sample.r) {
  const { h, stress, head, axis, rightBefore, ratio } = sample;
  function close(contrast) {
    const m = [sample.m], s = [contrast], top = [0];
    coastFace(m, s, [0], top, [0], 0, h, stress, -head);
    const q = sample.neighbours.slice();
    q[slot(axis)] = m[0];
    const divergence = q[0] - q[1] + q[2] - q[3];
    const increment = ratio * divergence;
    const rise = rightBefore + increment;
    return {
      kicked: contrast + stress,
      coupled: crossWeight(slow(sample.t), fast(sample.t)) * (contrast + stress),
      discharge: m[0],
      shear: s[0],
      mean: m[0] / h,
      contrast: s[0] / h,
      surfaceMean: top[0] / h,
      divergence,
      increment,
      rise,
    };
  }
  return { base: close(sample.s), changed: close(r) };
}

// Signed rank among finite doubles. Both zeroes occupy one position.
function rank(x) {
  check(Number.isFinite(x));
  const bits = new BigUint64Array(new Float64Array([Math.abs(x)]).buffer)[0];
  return x < 0 ? -bits : bits;
}
function atRank(n) {
  const x = new Float64Array(new BigUint64Array([n < 0 ? -n : n]).buffer)[0];
  check(Number.isFinite(x));
  return n < 0 ? -x : x;
}

export function shift(s, offset) {
  return atRank(rank(s) + BigInt(offset));
}
function perturb(s, h, n, rng) {
  if (n % 4 < 2) {
    const offset = (n % 4 ? -1 : 1) * 2 ** (n < 4 ? 0 : Math.floor(rng() * 40));
    return { r: shift(s, offset), kind: 'steps', offset };
  }
  const delta = (rng() < .5 ? 1 : -1) * h * 2 ** (-8 - Math.floor(35 * rng()));
  if (n % 4 === 2 && s !== 0) return { r: -s, kind: 'reverse' };
  return { r: s + delta, kind: 'speed' };
}

// Count is per seat. A prefix for one seat reproduces a shorter run.
export function* cases({ seed = 0x51e7, count = 48 } = {}) {
  check(Number.isSafeInteger(seed) && seed >= 0 && seed < 2 ** 32);
  check(Number.isSafeInteger(count) && count > 0);
  for (const profile of seats) {
    const settings = settingsFrom(getProfile(profile));
    const world = new World(settings);
    world.prepare();
    const { pool } = world;
    const rng = random(seed ^ settings.seed);
    const groups = [edges(pool, 'x'), edges(pool, 'z')];
    let n = 0, step = 0, target = 1, finish;
    const batch = [];
    const observer = {
      beforePool(head) {
        equal(head, null);
        if (++step !== target || n === count) return;
        const list = groups[n % 2];
        const position = n < 2 ? 0 : n < 4 ? list.length - 1 : Math.floor(list.length * rng());
        const edge = list[position];
        const proposal = perturb(pool['s' + edge.axis][edge.i], edge.h, Math.floor(n / 2), rng);
        finish = trial(pool, edge, step, proposal);
        target += 1 + Math.floor(rng() * 5);
      },
      afterPool() {
        if (!finish) return;
        batch.push({ profile, seed, index: n++, ...finish() });
        finish = null;
      },
    };
    while (n < count) {
      world.exposure(observer);
      yield* batch;
      batch.length = 0;
    }
  }
}

export function collision(sample) {
  const { base, changed } = sample.actual ?? measure(sample);
  return ['kicked', 'coupled', 'discharge', 'divergence', 'increment', 'rise'].find((k) =>
    base[k] === changed[k]
  ) ??
    null;
}

// Reduce only the contrast, keeping every other quantity fixed. Bisection
// finds a witness, with no minimality claim for a nonmonotone predicate.
export function shrink(sample, fails = (p) => collision(p) === collision(sample)) {
  const { offset: _, actual: _actual, ...rest } = sample, start = rank(sample.s), end = rank(sample.r);
  const sign = end > start ? 1n : -1n;
  function candidate(n) {
    return { ...rest, kind: 'reduced', r: atRank(start + sign * n) };
  }
  let lo = 0n, hi = (end - start) * sign;
  check(hi > 0n && fails(candidate(hi)));
  if (fails(candidate(1n))) return candidate(1n);
  while (hi > lo + 1n) {
    const mid = (lo + hi) / 2n;
    if (fails(candidate(mid))) hi = mid;
    else lo = mid;
  }
  return candidate(hi);
}

// The documented Firline face at the first step after .4 seconds.
// Two adjacent offsets in the same direction. Replay both in whole pools.
export function approach(WorldType = World) {
  const world = new WorldType(settingsFrom(getProfile('firline')));
  world.prepare();
  for (let n = 0; n < 6; n++) world.exposure();
  return world;
}

export function crossing(first = 44261) {
  const profile = 'firline';
  const world = approach();
  const pool = world.pool;
  const edge = edges(pool, 'z').find((p) => p.x === 10 && p.z === 17);
  const s = pool.sz[edge.i], pair = [];
  let step = 24;
  world.exposure({
    beforePool(head) {
      equal(head, null);
      if (++step !== 25) return;
      for (const offset of [first, first + 1]) {
        const r = shift(s, offset);
        pair.push(trial(pool, edge, step, { r, kind: 'steps', offset }));
      }
    },
    afterPool() {
      if (step === 25) { for (const [i, finish] of pair.entries()) pair[i] = { profile, ...finish() }; }
    },
  });
  return pair;
}
