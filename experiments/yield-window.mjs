// Numerical companion to RedSky.Oil.window. Use the working box and
// contact law with fresh specimens for each reading. Volumes in 50 nL coats.
import assert from 'node:assert/strict';
import { Box } from '../site/box.js';
import { Oil } from '../site/oil.js';
import { oil } from '../site/paint.js';

function deposit(age) {
  const f = new Oil(2, 1, 'B', undefined, 19, 5);
  const box = new Box(f);
  f.rest(60 - age);
  box.draw(box.wells[31], 1); // Uncut rose madder.
  f.contact(0, 128, 0, 1);
  f.rest(age);
  assert.ok(f.mass[4] > 0 && f.free[0] >= .35 * f.mobile[0]);
  return f;
}

const older = deposit(60), younger = deposit(0);
for (const key of ['linear', 'height', 'mass', 'rate', 'color']) {
  assert.deepEqual(older[key], younger[key]);
}
assert.ok(older.free[0] < younger.free[0]);
const k = older.rate[0], h = older.mobile[0], cut = .05 * older.mass[oil];
const opens = Math.log(older.free[0] / (.35 * h)) / k;
const closes = Math.log(younger.free[0] / cut) / k;
assert.ok(0 < opens && opens < closes);
function probe(seconds, pressure) {
  return [60, 0].map((age) => {
    const f = deposit(age);
    f.rest(seconds);
    f.contact(0, 128, pressure, 0);
    const liftNL = 50 * f.loaded;
    f.contact(1, 128, pressure, f.loaded);
    assert.ok(Math.abs(liftNL - 50 * f.mobile[1]) < 1e-10);
    assert.ok(f.account().rows.every((r) => Math.abs(r.error) < 1e-10));
    return { liftNL, nextRGB: [...f.color.slice(4, 7)] };
  });
}

// Probe both sides of each analytic endpoint, away from roundoff.
for (let i = 0; i <= 32; i++) {
  for (const wait of [0, opens - .01, closes + .01]) {
    const [a, b] = probe(wait, i / 32);
    assert.deepEqual(a, b);
  }
}
for (const t of [opens + .01, 60, (opens + closes) / 2, closes - .01]) {
  const y = (f) => .08 + .58 * (1 - Math.min(1, f.free[0] * Math.exp(-k * t) / (.35 * h)));
  const [a, b] = probe(t, (y(older) + y(younger)) / 2);
  assert.ok(a.liftNL === 0 && b.liftNL > 0);
}
const reading = probe(60, .1);
assert.ok(reading[0].liftNL === 0 && reading[1].liftNL > 0);
assert.notDeepEqual(reading[0].nextRGB, reading[1].nextRGB);
console.log({ opens, closes, reading });
