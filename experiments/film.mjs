import assert from 'node:assert/strict';
import { capacity, Film, oil, recipe, reflectance, stride } from '../site/paint.js';
import { layer } from '../site/palette.js';
import { drawdowns, swatch } from '../site/studies/swatch.js';

const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, [a, b].join(' ≠ '));
function check(f) {
  for (const [i, row] of f.account().rows.entries()) {
    near(row.error, 0);
    assert.ok(Math.min(row.mobile, row.set, row.brush, row.cup, row.stock) > -1e-10);
    let v = 0;
    for (let j = i; j < f.tray.length; j += stride) v += f.tray[j];
    near(v, row.cup);
  }
  assert.ok(f.loaded >= 0 && f.loaded <= capacity + 1e-12);
  assert.ok(f.free.every((v, i) => v >= 0 && v <= f.mass[stride * i + oil] + 1e-12));
}
for (const mode of ['B', 'C']) {
  const f = new Film(29, 1, mode);
  const samples = Uint8Array.from({ length: 4 * f.n }, (_, i) => [90, 115, 135, 121][i % 4]);
  f.apply(samples, 0);
  const image = f.color.slice(), direction = f.direction.slice();
  for (let k = 0; k < 54000; k++) {
    samples[3] = k % 256;
    f.apply(samples, 1 / 15);
  }
  assert.equal(f.contacts, 29);
  assert.equal(f.picked, 0);
  assert.deepEqual(f.direction, direction);
  assert.deepEqual(f.color, image);
  assert.ok(f.mobile.every((x) => x === 0) && f.dry.every((x) => x > 0));
  check(f);
}
const f = new Film(1, 1);
// Every stroke pays for air travel, the dip, and every contact. Idle
// time cannot be spent on a later burst. The first ground has its own clock.
const bank = new Film(27, 13);
const bright = Uint8Array.from({ length: bank.n * 4 }, (_, i) => (i * 17 + 9) % 256);
const changed = bright.map((x) => 255 - x);
bank.apply(bright, 0);
const initial = bank.account();
bank.apply(bright, 60);
bank.apply(changed, 0);
bank.apply(changed, .001);
assert.equal(bank.contacts, initial.contacts);
// A one-tick flash shorter than the minimum service time disappears
// before a stroke can land. A sustained request below does receive paint.
bank.apply(bright, 1 / 60);
bank.apply(changed, 1 / 60);
bank.apply(bright, 1 / 60);
assert.equal(bank.contacts, initial.contacts);
for (let j = 1; j <= 300; j++) {
  bank.apply(Math.floor(j / 10) % 2 ? bright : changed, 1 / 60);
  assert.ok(bank.heads.every((h) => h.spent + h.credit / initial.speedMmPerSecond <= j / 60 + .001 + 1e-9));
}
const ledger = bank.account();
assert.ok(ledger.contacts > initial.contacts && ledger.flightMm > initial.flightMm);
near(
  bank.heads.reduce((v, h) => v + h.spent + h.preparation, 0),
  (ledger.flightMm + ledger.travelMm) / ledger.speedMmPerSecond + ledger.strokes * ledger.liftAndDipSeconds,
);
check(bank);
const dark = recipe(22, 52, 77), light = recipe(217, 180, 141);
f.dip(light, 1);
f.contact(0, 84, 1, 1);
f.rest(480);
const dry = f.color.slice();
f.dip(dark, 1);
f.contact(0, 10, 1, 1);
assert.notDeepEqual(f.color, dry);
f.dip(dark, 0);
f.contact(0, 42, 1, 0);
near(f.loaded, 1);
assert.equal(f.direction[0], 84);
assert.deepEqual(f.color, dry);
check(f);
f.lift();
check(f);
assert.throws(() => f.dip(dark, capacity + .01));
const bare = [.02, .36, .9];
const over = (m, b) => layer(m, 0, b, 0, []);
assert.deepEqual(over(Array(8).fill(0), bare), bare);
const half = light.map((x) => x / 2);
for (let j = 0; j < 3; j++) {
  near(over(half, over(half, bare))[j], over(light, bare)[j]);
  near(over(light.map((x) => x * 1e4), bare)[j], reflectance(light)[j]);
}
assert.notDeepEqual(over(light, over(dark, bare)), over(dark, over(light, bare)));
assert.deepEqual(drawdowns()[0].opaque, drawdowns()[1].opaque);
assert.notDeepEqual(drawdowns(.2)[0].opaque, drawdowns(.2)[1].opaque);
for (const s of [1, 2, 3]) {
  const wet = swatch(0, s), set = swatch(480, s);
  check(wet.film);
  check(set.film);
  assert.equal(set.pickup, 0);
  if (s > 1) assert.ok(wet.pickup > 0);
  assert.ok(wet.section[5].brush > 0 && wet.section[88].brush === 0);
}
console.log('One-hour rest, finite charge, lift, oil ledger, ordered layers, drawdowns and glaze passed.');
