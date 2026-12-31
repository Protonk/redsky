import assert from 'node:assert/strict';
import { Easel, Oil } from '../site/oil.js';
import { makeFilm } from '../site/studio.js';
import { Brushes } from '../site/box.js';
import { drawdowns } from '../site/studies/swatch.js';
import { fork } from '../site/lib/base/fork.js';

const white = [1, 0, 0, 0, 0, 0, 0, 0], black = [0, 1, 0, 0, 0, 0, 0, 0];
const put = (f, i, m, v) => {
  f.dip(m, v);
  f.contact(i, 128, .08, v);
  f.lift();
};
// Fresh paint above the target can still resist a light touch.
const spot = new Oil(1, 1, 'B');
const brush = new Brushes(spot);
put(spot, 0, white, 1);
spot.dip(black, .1);
const load = spot.loaded;
assert.ok(load > 0);
const target = .5 * spot.mobile[0] / spot.tooth[0];
assert.ok(spot.free[0] >= .35 * spot.mobile[0] && spot.mobile[0] > 0);
assert.equal(brush.press(0, 128, .05, target, 1), false);
assert.equal(spot.loaded, load);
assert.equal(brush.press(0, 128, 1, target, 1), true);
assert.ok(spot.loaded > load);

// The pale ground is paid, fully set and the same at every site.
// An empty or undersupplied C starts with less. A primes every fresh canvas.
const primed = new Oil(4, 2, 'B', undefined, 19, 7);
assert.ok(primed.height.every((h) => Math.abs(50 * h - 7) < 1e-6));
assert.ok(primed.drySpots === 8 && primed.mobile.every((x) => x === 0));
assert.ok(primed.color[0] > new Oil(1, 1, 'B').color[0]);
const coat = primed.account();
assert.ok(Math.abs(coat.rows[0].added - 8 * 7 / 72) < 1e-12);
assert.ok(coat.rows.every((row) => Math.abs(row.error) < 1e-12 && Math.abs(row.set - row.added) < 1e-12));
put(primed, 2, black, .12);
primed.clear();
assert.deepEqual(primed.account(), coat);
for (const supply of [0, .04, .12]) {
  const c = new Oil(3, 2, 'C', white.map((x) => x * supply), 19, 7);
  const a = c.account();
  assert.ok(Math.abs(a.primerMicrons - Math.min(supply * 72, 7)) < 1e-9);
  assert.ok(a.rows.every((row) => row.added === 0 && row.stock >= 0 && Math.abs(row.error) < 1e-12));
}
for (const hand of ['historical', 'following']) {
  const fresh = makeFilm(4, 4, 'A', undefined, hand, 19, 'overlap', 7);
  const gray = new Uint8Array(64).fill(132);
  const first = fresh.apply(gray, 1 / 15).slice();
  const next = fresh.apply(gray, 1 / 15);
  assert.deepEqual(next, first);
  const book = fresh.account();
  assert.ok(Math.abs(book.primerMicrons - 7) < 1e-10);
  assert.ok(book.rows.every((row) => Math.abs(row.error) < 1e-9));
}
const twins = drawdowns().map(({ mixture }) => {
  const f = new Oil(1, 1, 'B');
  put(f, 0, mixture, 1);
  assert.deepEqual([...f.color], [60, 60, 60, 180]);
  put(f, 0, white, .2);
  return f.color[0];
});
assert.deepEqual(twins, [74, 68]);
const f = new Oil(4, 1, 'B', undefined, 20);
for (const i of [0, 1, 2, 3]) put(f, i, i % 2 ? black : white, i < 2 ? .5 : 1);
assert.ok(f.rate[0] > f.rate[2] && f.rate[2] > f.rate[3]);
const cool = new Oil(1, 1, 'B', undefined, 10);
put(cool, 0, white, 1);
assert.ok(cool.rate[0] < f.rate[2]);
// Cool an existing coat without touching it. Only the second interval is cold.
const moved = new Oil(1, 1, 'B', undefined, 20);
put(moved, 0, white, 1);
moved.rest(1);
const opening = moved.free[0];
moved.setTemperature(10);
assert.equal(moved.free[0], opening);
assert.equal(moved.rate[0], cool.rate[0]);
moved.rest(1);
assert.equal(moved.free[0], opening * Math.exp(-cool.rate[0]));
// One rounding step at the cutoff used to change whether a brush could lift oil.
const edge = new Oil(1, 1, 'B', undefined, 20);
edge.mass[8] = edge.mobile[0] = 1;
edge.free[0] = .05021824496197296;
edge.read(0);
const split = fork(edge);
edge.rest(1);
split.rest(.5);
assert.equal(split.contact(0, 128, 0, 0), false);
split.rest(.5);
assert.deepEqual(split.inspect(0), edge.inspect(0));
assert.equal(split.movable(0, 1), edge.movable(0, 1));
const cutoff = new Oil(1, 1, 'B', undefined, 20);
cutoff.mass[8] = cutoff.mobile[0] = 1;
cutoff.free[0] = .05;
cutoff.read(0);
cutoff.rest(0);
assert.equal(cutoff.dry[0], 1);

// Fork a working coat made entirely through brush operations.
const untouched = new Oil(1, 1, 'B', undefined, 20);
put(untouched, 0, white, 1);
const initial = untouched.free[0], warmRate = untouched.rate[0];
untouched.rest(1.5);
const painted = fork(untouched);
put(painted, 0, black, .2);
const mixed = painted.free[0];
painted.rest(10);
assert.equal(painted.free[0], mixed * Math.exp(-10 * painted.rate[0]));
untouched.rest(1.5);
assert.equal(untouched.free[0], initial * Math.exp(-3 * warmRate));
f.rest(350);
assert.ok(f.dry[0] && f.mobile[3]);
f.rest(1500);
for (const i of [0, 1, 2, 3]) put(f, i, white, .032);
assert.ok(f.color[0] > f.color[4], 'thin white retains the dark below it');
for (let coat = 0; coat < 4; coat++) {
  f.rest(1500);
  put(f, 0, white, 1);
}
const e = new Easel(4, 1);
e.observe(f);
assert.ok(f.height[0] > 4 && f.color[3] === 255 && e.rake[1] < 0);
for (const mode of ['B', 'C']) {
  const a = new Oil(64, 32, mode), br = new Brushes(a), h = a.heads[0];
  br.plan(h, 210, 182, 96);
  br.begin(h, 1.8);
  br.press(0, 100, .5, .6, 1);
  br.end(h);
  assert.ok(h.volume > 0 && h.volume < 1.8);
  br.plan(h, 40, 60, 100);
  br.begin(h, 1.8);
  br.press(0, 128, .55, .7, 1);
  br.end(h);
  assert.ok(br.wipes > 0 && a.picked > 0);
  for (const row of br.ledger().rows) assert.ok(Math.abs(row.error) < 1e-8);
}
console.log(
  'Aging by pigment, temperature and thickness, pocketed charges, coloured backing and deep relief passed.',
);
