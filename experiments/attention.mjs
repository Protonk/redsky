// Two hands have seen identical light. What difference does a mark on one canvas make?
import assert from 'node:assert/strict';
import { Studio } from '../site/studio.js';
import { Film } from '../site/paint.js';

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
for (const reach of ['square', 'overlap']) {
  for (const mode of ['A', 'B', 'C']) {
    const s = new Studio(24, 21, mode, undefined, 19, reach), a = new Uint8Array(24 * 21 * 4);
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
    assert.equal(ledger.hand, 'looking');
    assert.equal(ledger.reach, reach);
    assert.ok(ledger.rows.every((r) => Math.abs(r.error) < 1e-7 && r.brush >= 0));
    if (mode === 'C') assert.ok(ledger.rows.every((r) => !r.added && r.stock >= 0));
    if (mode === 'B') {
      assert.ok(ledger.blends > 0 && ledger.wipes > 0 && ledger.reused > 0);
      assert.ok(Math.abs(ledger.longestActiveTime) <= 145 / 15 + 1e-8);
    }
  }
}
const empty = new Studio(5, 5, 'C', Array(8).fill(0));
empty.apply(new Uint8Array(100), .2);
assert.equal(empty.inspect(3).lastMove, null);
assert.ok(empty.inspect(3).lastAttempt > 0);
console.log('Controls, stopped light, head clocks, blends, recovery and failed contacts passed.');
