import assert from 'node:assert/strict';
import { Studio } from '../site/studio.js';
import { interval, second, Workshop } from '../site/studies/workshop.js';
import { readFileSync } from 'node:fs';
import { profiles } from '../site/profiles.js';
import { choices, height, hoursRule, Sitting, width } from '../site/studies/hours-clock.js';
import { places as countPlaces } from '../site/compare/program.js';
import { random } from '../site/math.js';
function start(w, h) {
  const s = new Studio(w, h, 'B', undefined, 19, 'overlap', 'following', 5);
  for (let i = 0; i < 5; i++) s.apply(new Uint8Array(4 * w * h).fill(140), 1 / 15, i);
  return s;
}
const s = start(16, 8);
for (const k of [0, 1.5, 3, NaN]) assert.throws(() => new Workshop(s, k), RangeError);
const workshop = new Workshop(s, 1);
const sample = new Uint8Array(4 * 16 * 8);
const { mind, brush, surface } = s;
// Make two individual marks, one for each head. Wipe, dip and tint
// take 63 ms. Even the first millimetre won't fit in one look.
for (const job of workshop.jobs) job.head.end = job.head.sites[0];
// The idle opening rotates the starting head once.
const [next, first] = workshop.jobs.map((a) => a.head.end);
let requests = false;
mind.see = () => {
  mind.visited.fill(0);
  mind.score.fill(0);
  if (requests) mind.score[first] = mind.score[next] = 200;
  mind.aim.fill(requests ? 255 : 0);
};
const plan = brush.plan.bind(brush);
brush.plan = (...args) => {
  plan(...args);
  return .063;
};
workshop.apply(sample);
assert.equal(workshop.ledger().idle, interval);
requests = true;
workshop.apply(sample);
let a = workshop.ledger();
assert.equal(a.service, 189000);
assert.equal(a.contact, 11000);
assert.equal(a.contacts, 0);
assert.equal(a.waiting, interval);
assert.equal(a.active, 1);
assert.equal(a.queued, 1);
const cut = workshop.time;
requests = false;
workshop.reunite();
workshop.apply(sample);
a = workshop.ledger();
assert.equal(a.faded, 1);
assert.equal(a.contacts, 1);
assert.equal(a.active, 0);
assert.equal(a.contact, 12000);
assert.equal(a.idle, interval * 3 - 1000);
assert.equal(mind.lastTried[first], workshop.origin + (cut + 1000) / second);
assert.equal(mind.intent[first * 4], 255);
assert.equal(surface.time, workshop.origin + 3 * interval / second);

// Independent integration by duration of *each individual task*, cut off
// at the observation time. Compare with the place counts between events.
function trial(places) {
  const rng = random(871), s = start(32, 24), w = new Workshop(s, places);
  const n = s.surface.n, light = new Uint8Array(n * 4);
  const base = s.account(), totals = { service: 0, contact: 0, flight: 0 };
  const post = w.post.bind(w);
  w.post = (job, stage, delay) => {
    assert.ok(Number.isSafeInteger(delay) && delay > 0);
    assert.ok(!w.events.includes(job));
    totals[stage] += delay;
    post(job, stage, delay);
  };
  for (let j = 1; j <= 105; j++) {
    for (let i = 0; i < light.length; i++) light[i] = rng() * 256;
    if (j === 91) w.reunite();
    w.apply(light);
    const b = w.ledger();
    assert.equal(b.available, interval * (Math.min(90, j) * places + Math.max(0, j - 90) * w.jobs.length));
    const waiting = w.line.slice(w.front);
    assert.ok(b.active <= b.places);
    assert.equal(new Set([...w.events, ...waiting]).size, b.active + b.queued);
    for (const [stage, t] of Object.entries(totals)) {
      const tail = w.events.reduce((sum, e) => sum + (e.stage === stage ? e.due - w.time : 0), 0);
      assert.equal(b[stage], t - tail);
    }
    assert.equal(b.contacts, s.surface.contacts - base.contacts);
    assert.equal(b.failed, s.brush.failed - base.failed);
    for (const row of s.account().rows) assert.ok(Math.abs(row.error) < 1e-8);
    assert.ok([...s.surface.lastMove].every((t) => t <= s.surface.time));
  }
  return { time: w.ledger(), material: s.account().rows, oil: s.surface.free };
}
for (const k of [1, 5, 12]) {
  const x = trial(k);
  assert.deepEqual(x, trial(k));
  assert.equal(x.time.waiting > 0, k < 12);
}
// The study compiles the workshop settings. Compare a full-size opening
// and the first pair against the earlier hand-built, two-look clock.
{
  const light = (n) => new Uint8Array(width * height * 4).fill(n);
  const p = new Sitting(Array(5).fill(light(140)), 120, 768);
  const direct = new Workshop(start(width, height), 768);
  const a = light(140), b = light(40);
  p.span(a, b);
  for (const sample of [a, a, b, b]) direct.apply(sample);
  assert.deepEqual(p.read().ledger, direct.ledger());
  assert.deepEqual(p.read().rows, direct.studio.account().rows);
  for (const field of ['color', 'height', 'direction', 'free', 'mass']) {
    assert.deepEqual(p.workshop.studio.surface[field], direct.studio.surface[field]);
  }
}
// Probe every choice and source date without involving the renderer.
assert.throws(() => hoursRule(600, 384), RangeError);
for (const [seconds, k] of choices) {
  const seen = [];
  let cut;
  const p = Object.create(Sitting.prototype);
  p.schedule = hoursRule(seconds, k);
  assert.equal(p.schedule.stroke, 'committed');
  assert.equal(p.schedule.rate, seconds / 60);
  assert.equal(countPlaces(p.schedule.places, 1536), k);
  p.frame = 0;
  p.workshop = { apply: (i) => seen.push(i), reunite: () => cut = seen.length };
  for (let j = 0; j < 960; j += 2) p.span(j, j + 1);
  assert.equal(cut, 15 * seconds);
  assert.equal(seen.length, cut + 60);
  for (let k = 0; k < cut; k++) assert.equal(seen[k], Math.floor(k * 60 / seconds));
  assert.deepEqual(seen.slice(cut), Array.from({ length: 60 }, (_, i) => 900 + i));
  assert.throws(() => p.span(0, 0), RangeError);
}
console.log(
  'Partial contact, expired opportunity, no banking, place limits, independent occupation, inventory, optical dates and return passed.',
);

// The public stills are historical observations. Require a single source
// and common opening at every seat, with complete time and material ledgers.
for (const [id] of Object.entries(profiles)) {
  const root = new URL('../site/studies/records/hours/' + id + '/', import.meta.url);
  const { receipt, reports } = JSON.parse(readFileSync(new URL('accounts.json', root)));
  assert.equal(receipt.mark.settings.profile, id);
  assert.equal(receipt.count, 965);
  const opening = reports['30-384'];
  const still = (key, t) => {
    const bytes = readFileSync(new URL(key + '-' + t + '.webp', root));
    assert.equal(bytes.toString('ascii', 8, 16), 'WEBPVP8L');
    const size = bytes.readUInt32LE(21);
    assert.deepEqual([1 + (size & 16383), 1 + ((size >>> 14) & 16383)], [640, 420]);
  };
  for (const t of [0, 10, 20, 40, 60, 64]) {
    still('light', t);
    still('ordinary', t);
    if (!t) continue;
    for (const [seconds, k] of choices) {
      const name = seconds + '-' + k;
      still(name, t);
      const r = reports[name];
      assert.equal(r.start, opening.start);
      assert.deepEqual(r.opening, { ...opening.opening, ledger: { ...opening.opening.ledger, places: k } });
      const { rows, ledger: l } = r[t];
      assert.equal(l.available, second * (Math.min(t, 60) / 60 * seconds * k + Math.max(0, t - 60) * 1536));
      assert.equal(l.service + l.flight + l.contact + l.idle, l.available);
      assert.equal(l.proposed, l.finished + l.active + l.queued + l.faded + l.overtaken);
      assert.ok(
        rows.length === 9 &&
          rows.every((x) => Math.abs(x.initial + x.added - x.mobile - x.set - x.cup - x.brush) < 1e-6),
      );
    }
  }
}
console.log('Verified the lossless plates and time and material accounts for all three mornings.');
