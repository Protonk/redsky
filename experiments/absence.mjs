import assert from 'node:assert/strict';
import { attendLater } from '../site/absence.js';
import { instrument } from '../site/instrument.js';
import { oil, stride } from '../site/paint.js';
import { paintStep } from '../site/simulation.js';
import { fork } from '../site/soundings/state.js';
import { makeFilm, Studio } from '../site/studio.js';

// Two brushes, a primed ground and moving bands of colour. The first five
// impressions are preparatory. Both heads have travel credit at departure.
const w = 12, h = 8;
const light = (t) =>
  Uint8Array.from(
    { length: 4 * w * h },
    (_, j) => j % 4 === 3 ? 128 : 35 + (Math.floor(j / 16) * 13 + t * (1 + j % 4) * 17) % 185,
  );
function prepare(mode) {
  const { studioTemperature, reach, hand, prime } = instrument;
  const s = makeFilm(w, h, mode, undefined, hand, studioTemperature, reach, prime);
  for (let t = 0; t < 16; t++) s.apply(light(t), paintStep, t < 5 ? t : -1);
  return s;
}

const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, a + ' vs ' + b);
function ledger(s) {
  for (const row of s.account().rows) {
    near(50 * row.error, 0);
    if (s.mode === 'C') assert.equal(row.added, 0);
  }
}

// Observe the first real contact. The load, site, pressure and mobile
// volume must match. The oil fraction can change whether the site yields.
function resume(s) {
  const f = s.surface;
  let first;
  f.observe = (i, give, take, pressure) => {
    delete f.observe;
    const volume = f.mobile[i];
    assert.ok(volume > 0);
    const yieldPoint = .08 + .58 * (1 - Math.min(1, f.free[i] / (.35 * volume)));
    first = { contact: { i, volume, pressure, give, load: [...f.load], free: f.loadFree }, yieldPoint, take };
  };
  s.apply(light(16), paintStep);
  ledger(s);
  return first;
}

for (const mode of ['B', 'C']) {
  const s = prepare(mode), f = s.surface;
  assert.ok(f.heads.every((head) => head.credit > 0 && head.volume > 0));
  const open = fork(s), sealed = fork(s), direct = fork(s);
  for (const control of [false, true]) {
    assert.deepEqual(attendLater(s, 0, control), { seconds: 0, sealed: control, boundNL: 0, setSites: 0 });
    assert.deepEqual(s, direct);
  }

  const seconds = 60;
  const receipt = attendLater(open, seconds);
  assert.deepEqual(attendLater(sealed, seconds, true), { seconds, sealed: true, boundNL: 0, setSites: 0 });
  // Compare the entire studios, including attention, motion credit and kit.
  direct.surface.rest(seconds);
  assert.deepEqual(open, direct);
  const clock = fork(s);
  clock.surface.time += seconds;
  assert.deepEqual(sealed, clock);
  assert.equal(open.surface.time, sealed.surface.time);
  for (const key of ['color', 'direction', 'height']) assert.deepEqual(open[key], s[key]);
  ledger(open);
  ledger(sealed);

  // The primer already covers every site. Count mobile layers that set,
  // including their last free oil in the binding receipt.
  let boundNL = 0, setSites = 0;
  for (let i = 0; i < f.n; i++) {
    if (!f.mobile[i]) continue;
    const remaining = f.free[i] * Math.exp(-seconds * f.rate[i]);
    const set = remaining <= .05 * f.mass[i * stride + oil];
    if (set) setSites++;
    boundNL += 50 * (f.free[i] - (set ? 0 : remaining));
  }
  assert.ok(setSites > 0 && setSites < f.n && boundNL > 0);
  near(receipt.boundNL, boundNL);
  assert.equal(receipt.seconds, seconds);
  assert.equal(receipt.sealed, false);
  assert.equal(receipt.setSites, setSites);

  // Splitting this wait preserves material up to rounding. lastSet
  // records the end of the interval that found the threshold crossed.
  const whole = fork(s), split = fork(open);
  const once = attendLater(whole, 240), rest = attendLater(split, 180);
  near(receipt.boundNL + rest.boundNL, once.boundNL);
  assert.equal(receipt.setSites + rest.setSites, once.setSites);
  assert.ok(rest.setSites > 0);
  for (const key of ['mass', 'setMass', 'base', 'mobile', 'dry']) {
    assert.deepEqual(whole.surface[key], split.surface[key]);
  }
  let earlier = 0;
  for (let i = 0; i < f.n; i++) {
    near(whole.surface.free[i], split.surface.free[i]);
    if (whole.surface.lastSet[i] === split.surface.lastSet[i]) continue;
    assert.equal(split.surface.lastSet[i], f.time + seconds);
    assert.equal(whole.surface.lastSet[i], f.time + 240);
    earlier++;
  }
  assert.equal(earlier, setSites);

  const a = resume(open), b = resume(sealed);
  assert.deepEqual(a.contact, b.contact);
  assert.ok(a.yieldPoint > a.contact.pressure && b.yieldPoint < b.contact.pressure);
  assert.ok(a.take === 0 && b.take > 0);
  // Removing a fraction of a nearly opaque mixture can change relief
  // without changing even one rounded RGB count.
  assert.ok(open.height[a.contact.i] > sealed.height[b.contact.i]);
}

const s = prepare('B'), before = fork(s);
for (const seconds of [-1, NaN, Infinity, '60']) assert.throws(() => attendLater(s, seconds), RangeError);
assert.throws(() => attendLater(s, 60, 'false'), TypeError);
assert.deepEqual(s, before);
assert.throws(() => attendLater(new Studio(w, h), 60), TypeError);
assert.throws(() => attendLater(prepare('A'), 60), TypeError);
assert.throws(() => attendLater(s.surface, 60), TypeError);
before.surface.time = before.prehistory - 1;
assert.throws(() => attendLater(before, 60, true), RangeError);
const damaged = fork(s);
damaged.surface.free[w * h - 1] = NaN;
assert.throws(() => attendLater(damaged, 60), RangeError);
assert.equal(damaged.surface.time, s.surface.time);
s.brush.begin(s.surface.heads[0], 1);
assert.throws(() => attendLater(s, 60), /park/i);
console.log('Absence passed for both continuing hands, including matched return contacts.');
