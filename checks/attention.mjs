// Two hands have seen identical light. What difference does a mark on one canvas make?
import assert from 'node:assert/strict';
import { Studio } from '../site/studio.js';
import { Film } from '../site/paint.js';
import { Following } from '../site/following.js';

const samples = new Uint8Array(16 * 16 * 4).fill(142);
const site = 117;
function blot(f) {
  f.dip([0, 1, 0, 0, 0, 0, 0, 0], 1.2);
  f.contact(site, 128, .4, 1);
  f.lift();
}
function experiment(defaced) {
  const s = new Studio(16, 16);
  for (let k = 0; k < 5; k++) s.apply(samples, 1 / 15, k);
  const f = s.surface;
  // Isolate a passage already left within tolerance. Nothing has moved in the incoming light.
  if (defaced) blot(f);
  const before = f.color[4 * site], t0 = f.time;
  const start = s.account().contacts;
  for (let k = 0; k < 90; k++) s.apply(samples, 1 / 15);
  const a = s.account(), d = s.inspect(site);
  assert.ok(a.longestActiveTime <= 6 + 1e-9);
  assert.equal(d.lastAttempt > t0, defaced);
  return {
    before,
    after: f.color[4 * site],
    contacts: a.contacts - start,
    localTime: d.lastAttempt,
    now: f.time,
  };
}
const control = experiment(false), intervention = experiment(true);
assert.ok(intervention.before < control.before - 40);
assert.ok(intervention.contacts > control.contacts);
assert.ok(intervention.after > intervention.before);
console.log('Fixed light', { control, intervention });
const vintage = new Film(16, 16);
vintage.apply(samples, 0);
blot(vintage);
const old = vintage.contacts;
for (let i = 0; i < 90; i++) vintage.apply(samples, 1 / 15);
assert.equal(vintage.contacts, old);

// A new observation can corroborate an earlier one at another site.
// Neither an isolated change nor two simultaneous first changes do so.
function priority(leader, follower, value, delay) {
  const mind = new Following(5, 5);
  const input = new Uint8Array(100).fill(120);
  const easel = { face: input.slice(), rake: new Float32Array(25) };
  mind.see(input, easel, 0, 1 / 15, true);
  input.fill(value, 4 * leader, 4 * leader + 3);
  for (let k = 1; k <= delay; k++) mind.see(input, easel, k / 15, 1 / 15, false);
  input.fill(240, 4 * follower, 4 * follower + 3);
  input[4 * follower + 3] = 253;
  mind.see(input, easel, (delay + 1) / 15, 1 / 15, false);
  assert.equal(mind.aim[4 * follower + 3], 253);
  assert.ok(mind.score[follower] > 0);
  return mind.priority[follower];
}
assert.equal(priority(11, 12, 120, 2), 0);
assert.equal(priority(11, 12, 240, 0), 0);
assert.equal(priority(11, 12, 0, 2), 0);
assert.equal(priority(9, 10, 240, 2), 0);
for (const i of [11, 13, 7, 17]) assert.ok(priority(i, 12, 240, 2) > 0);

const opening = ['looking', 'following'].map((hand) => {
  const s = new Studio(16, 16, 'B', undefined, 19, 'overlap', hand);
  for (let k = 0; k < 5; k++) {
    s.apply(samples.map((v, j) => (v + j + 9 * k) % 256), 1 / 15, k);
  }
  return [s.color, s.height, s.direction, s.account().rows];
});
assert.deepEqual(opening[0], opening[1]);

for (const hand of ['looking', 'following']) {
  for (const reach of ['square', 'overlap']) {
    for (const mode of ['A', 'B', 'C']) {
      const s = new Studio(24, 21, mode, undefined, 19, reach, hand), a = new Uint8Array(24 * 21 * 4);
      const starts = s.surface.heads.flatMap((head) => head.sites);
      assert.deepEqual(starts.slice().sort((a, b) => a - b), Array.from({ length: 24 * 21 }, (_, i) => i));
      const squares = new Film(24, 21).heads;
      assert.deepEqual(s.surface.heads.map((h) => h.sites.length), squares.map((h) => h.sites.length));
      const oldStarts = squares.flatMap((h) => h.sites);
      assert.equal(starts.some((i, j) => i !== oldStarts[j]), reach === 'overlap');
      for (let k = 0; k < 150; k++) {
        for (let j = 0; j < a.length; j++) a[j] = (j * 47 + k * 19) % 256;
        s.apply(a, 1 / 15, k < 5 ? k : -1);
      }
      const ledger = s.account();
      assert.equal(ledger.hand, hand);
      assert.equal(ledger.reach, reach);
      assert.ok(ledger.rows.every((r) => Math.abs(r.error) < 1e-7 && r.brush >= 0));
      if (mode === 'C') assert.ok(ledger.rows.every((r) => !r.added && r.stock >= 0));
      if (mode === 'B') {
        assert.ok(ledger.blends > 0 && ledger.wipes > 0 && ledger.reused > 0);
        assert.ok(Math.abs(ledger.longestActiveTime) <= 145 / 15 + 1e-8);
      }
    }
  }
}
const empty = new Studio(5, 5, 'C', Array(8).fill(0));
empty.apply(new Uint8Array(100), .2);
assert.equal(empty.inspect(3).lastMove, null);
assert.ok(empty.inspect(3).lastAttempt > 0);
console.log('Controls, stopped light, head clocks, blends, recovery and failed contacts passed.');
