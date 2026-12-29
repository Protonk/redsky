// A square millimetre of clear set oil can lift the surface without
// changing the diffuse colour of the primer in the three-band model.
import assert from 'node:assert/strict';
import { Brushes } from '../site/box.js';
import { fork } from '../site/fork.js';
import { Oil } from '../site/oil.js';
import { capacity, oil } from '../site/paint.js';
import { atLimit, request, revisionTarget } from '../site/relief.js';
import { Studio } from '../site/studio.js';

function near(a, b) {
  assert.ok(Math.abs(a - b) < 1e-9, a + ' != ' + b);
}
function balance(brush) {
  for (const row of brush.ledger().rows) near(row.error, 0);
}
function ground(centre, others) {
  const s = new Studio(3, 3, 'B', undefined, 19, 'overlap', 'following', 5);
  const f = s.surface;
  for (let i = 0; i < f.n; i++) {
    const v = (i === 4 ? centre : others) / 50;
    f.supplied[oil] += v;
    f.load[oil] = f.loaded = f.loadFree = v;
    f.contact(i, 128, 0, v);
  }
  f.rest(8000);
  s.easel.observe(f);
  assert.ok(f.mobile.every((x) => !x));
  balance(s.brush);
  return s;
}

const low = ground(10, 10), high = ground(20, 20), bump = ground(20, 10);
assert.deepEqual(low.easel, high.easel);
assert.deepEqual(low.easel.face, bump.easel.face);
assert.equal(low.easel.rake[4], bump.easel.rake[4]);
assert.notDeepEqual(low.easel.rake, bump.easel.rake);
assert.deepEqual(low.surface.linear, high.surface.linear);
assert.deepEqual(high.surface.linear, bump.surface.linear);

// Varying only the height of this site leaves the centred rake *here*
// unchanged. Probe it with the same pressure, mixture and 25 µm target.
function delivery(s, rule, load = 1) {
  const { brush, surface: f } = fork(s);
  brush.relief = rule;
  const head = f.heads[0];
  brush.plan(head, 230, 225, 210);
  brush.begin(head, load);
  brush.press(4, 128, .5, .5 / f.tooth[4], 1);
  brush.end(head);
  balance(brush);
  return 50 * f.mobile[4];
}
for (
  const [rule, expected] of Object.entries({
    mobile: [25, 25, 25],
    ground: [15, 5, 5],
    level: [12.5, 12.5, 7.5],
    half: [12.5, 12.5, 12.5],
  })
) {
  const values = [low, high, bump].map((s, i) => {
    const v = delivery(s, rule);
    near(v, expected[i]);
    near(delivery(s, rule, .04), 2); // Empty the hairs in all cases.
    return Number(v.toFixed(2));
  });
  console.log(rule, values, 'nL');
}

// A ridge can divert the ordinary hand one site over. Prime the memory
// with the current sample so that the error is exactly 14 counts at site 1.
function reaches(s) {
  const { mind, easel, surface: f, brush } = s;
  const light = easel.face.slice();
  light[4] -= 14;
  mind.see(light, easel, f.time, 1 / 15, true);
  mind.see(light, easel, f.time, 1 / 15, false);
  mind.work(f.heads[0], brush, easel, f.time, 1, false, false);
  balance(brush);
  return Number.isFinite(mind.lastTried[1]);
}
assert.ok(reaches(ground(10, 10)));
assert.ok(!reaches(ground(30, 10)));

// Once the set film exceeds every revision, all a loaded brush can
// do here under the primer rule is take from a remaining mobile layer.
assert.equal(atLimit(low.surface), 0);
for (const pressure of [0, .5, 1]) {
  const { brush, surface: f } = ground(50, 10);
  assert.equal(atLimit(f), 1);
  brush.box.draw(brush.box.wells[31], .5);
  f.contact(4, 128, 0, .5);
  brush.box.draw(brush.box.wells[0], 1);
  brush.relief = 'ground';
  const pull = f.movable(4, pressure);
  const h = f.mobile[4];
  brush.press(4, 128, pressure, revisionTarget(1), 1);
  near(f.mobile[4], h - pull);
  near(f.loaded, 1 + pull);
  balance(brush);
}

// Let the public hand search both flat supports in changing light.
const n = low.surface.n;
function watch(s) {
  const log = [];
  s.surface.observe = (...entry) => log.push(entry);
  return log;
}
const first = watch(low), second = watch(high);
for (let frame = 0; frame < 90; frame++) {
  const light = Uint8Array.from(
    { length: 4 * n },
    (_, i) => i % 4 === 3 ? 128 : 40 + (7 * frame + 11 * i) % 170,
  );
  for (const s of [low, high]) s.apply(light, 1 / 15);
  assert.deepEqual(low.surface.linear, high.surface.linear);
  assert.deepEqual(low.surface.mass, high.surface.mass);
  assert.deepEqual(low.surface.heads, high.surface.heads);
  assert.deepEqual(low.mind.lastTried, high.mind.lastTried);
  assert.deepEqual(low.mind.lastMoved, high.mind.lastMoved);
}
for (const s of [low, high]) balance(s.brush);
assert.deepEqual(first, second);
assert.ok(low.surface.contacts > 2 * n);
console.log(low.surface.contacts - n, 'matched touches on the flat supports.');

// Full hairs can make an exchange at zero net change. The next square
// receives a different mixture. Compare two independently loaded strokes.
function trade(delta) {
  const f = new Oil(2, 1, 'B'), brush = new Brushes(f);
  brush.box.draw(brush.box.wells[31], 1);
  f.contact(0, 128, 0, 1);
  brush.box.draw(brush.box.wells[0], capacity);
  near(f.loaded, capacity);
  const pull = f.movable(0, .9);
  const give = delta + pull;
  assert.ok(give > 0 && give < capacity);
  brush.press(0, 128, .9, (1 + delta) / f.tooth[0], 1);
  near(f.mobile[0], 1);
  near(f.picked, give);
  near(f.loaded, capacity);
  const pigment = f.load[4];
  f.contact(1, 128, 0, f.loaded);
  balance(brush);
  return { pickupNL: 50 * f.picked, pigment, next: [...f.color.slice(4, 7)] };
}
const a = trade(-.5), b = trade(-.1);
assert.ok(a.pigment < b.pigment);
assert.notDeepEqual(a.next, b.next);
console.log(a, b);

// The request from a real contact and the interval in Contact.lean.
// Include empty, full and overloaded pickup, both limits, and all edges.
const surface = new Oil(2, 2, 'B', undefined, 19, 5);
for (let i = 0; i < 4; i++) surface.dry[i] = .1 + .2 * i;
near(request(surface, 0, 0, 'level'), .15);
near(request(surface, 3, 0, 'level'), -.15);
assert.throws(() => request(surface, 1, .5, 'bad'), RangeError);
for (const h of [.125, 1, 16]) {
  const paper = new Oil(1, 1, 'B');
  const brush = new Brushes(paper);
  for (let left = h; left > 0; left -= capacity) {
    const v = Math.min(left, capacity);
    brush.box.draw(brush.box.wells[31], v);
    paper.contact(0, 128, 0, v);
  }
  for (const load of [0, .2, 4, capacity]) {
    for (const pressure of [0, .4, 1]) {
      for (const target of [0, .1, .5, 2]) {
        const br = fork(brush), f = br.f;
        br.box.draw(br.box.wells[0], load);
        const pull = f.movable(0, pressure), x = request(f, 0, target), room = capacity - load;
        const lo = Math.max(-room, -pull), hi = Math.max(-room, load - pull);
        const expected = Math.min(hi, Math.max(lo, x));
        br.press(0, 128, pressure, target, 1);
        near(f.mobile[0] - h, expected);
        near(f.loaded, load - expected);
        balance(br);
      }
    }
  }
}
console.log('Contact constraint and inventory passed.');
