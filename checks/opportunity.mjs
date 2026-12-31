// The open pressure interval and a two-crossing depth mean. Each
// destructive test receives a new pair. No normalisation or hand here.
import assert from 'node:assert/strict';
import { deposit, probe } from '../experiments/paper/afterimage.mjs';
import { oil } from '../site/paint.js';
import { fast } from '../site/vendor/motion.js';
import { amplitudes, fifthDecay, fifthReflect, fifthShift } from '../site/vendor/reading.js';

function first(l, r, t, b, step) {
  const k = Math.max(0, Math.floor((l - t) / step) + 1);
  return k * step <= b && t + k * step < r ? k : null;
}
const canWait = (l, r, t, b) => l < t + b && t < r;
for (
  const [t, b, yes, tick] of [[1, 1, false, null], [1, 2, true, 2], [2, 0, false, null], [3, 0, true, 0], [
    4,
    2,
    false,
    null,
  ]]
) {
  assert.equal(canWait(2, 4, t, b), yes);
  assert.equal(first(2, 4, t, b, 1), tick);
}
assert.equal(first(2, 4, 0, 6, 2), null);
const a = deposit(60).surface, b = deposit(0).surface;
const k = a.rate[0], s = .35 * a.mobile[0];
const l = Math.log(a.free[0] / s) / k, r = Math.log(b.free[0] / (.05 * b.mass[oil])) / k;
const tick = first(l, r, 0, 60, 1 / 15);
assert.ok(tick > 0 && (tick - 1) / 15 < l && tick / 15 > l);
function threshold(f, t) {
  return .08 + .58 * (1 - Math.min(1, f.free[0] * Math.exp(-k * t) / s));
}
for (const t of [(tick - 1) / 15, tick / 15, Math.floor(r * 15) / 15, Math.ceil(r * 15) / 15]) {
  const pressure = (threshold(a, t) + threshold(b, t)) / 2;
  const [old, fresh] = probe(t, pressure);
  assert.equal(old.liftNL === 0 && fresh.liftNL > 0, l < t && t < r);
}
console.log('Oil · seconds', { l, r, tick });

const q = fifthReflect(amplitudes(0, .12).b);
const mean = (t) => Math.abs(fifthShift(q, fast(t), fifthDecay(t)));
const peak = Math.log(25 / 9) / 16;
const resolution = .001; // m/s
assert.ok(mean(peak) > resolution);
function crossing(lo, hi, rising) {
  assert.equal(mean(lo) < resolution, rising);
  assert.equal(mean(hi) > resolution, rising);
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    if ((mean(mid) > resolution) === rising) hi = mid;
    else lo = mid;
  }
  return (lo + hi) / 2;
}
const open = crossing(0, peak, true), close = crossing(peak, 4, false);
for (const x of [open, close]) assert.ok(Math.abs(mean(x) - resolution) < 1e-16);
for (const step of [.01, .5]) {
  const j = first(open, close, 0, 1, step);
  const hits = Array.from({ length: 1 + Math.floor(1 / step) }, (_, i) => i).filter((i) =>
    mean(i * step) > resolution
  );
  assert.equal(j, hits[0] ?? null);
  console.log('Water · dimensionless time', { open, peak, close, step, first: j, last: hits.at(-1) ?? null });
}
