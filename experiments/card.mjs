// A brush test of RedSky.Oil.window and the four ways of using a test card.
import assert from 'node:assert/strict';
import { testCard } from '../site/card.js';
import { compare, studioDigest } from '../site/compare/compare.js';
import { fork } from '../site/fork.js';
import { oil } from '../site/paint.js';
import { followers } from '../site/soundings/follow.js';
import { recorder } from '../site/soundings/state.js';
import { Studio } from '../site/studio.js';

const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-10, a + ' vs ' + b);
const card = { site: 0, pressure: .1, where: 'live', view: 'sighted' };

function deposit(age) {
  const studio = new Studio(2, 1, 'B', undefined, 19, 'overlap', 'following', 5);
  const { surface: f, brush: { box } } = studio;
  f.rest(60 - age);
  box.draw(box.wells[31], 1); // Uncut rose madder.
  f.contact(0, 128, 0, 1);
  f.rest(age);
  assert.ok(f.mass[4] > 0 && f.free[0] >= .35 * f.mobile[0]);
  return studio;
}

const older = deposit(60).surface, younger = deposit(0).surface;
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
    const studio = deposit(age);
    studio.surface.rest(seconds);
    // Control with the original two adjacent contacts on one support.
    const f = fork(studio.surface);
    f.contact(0, 128, pressure, 0);
    f.contact(1, 128, pressure, f.loaded);
    const { reading: nextRGB, receipt } = testCard(studio, { ...card, pressure });
    near(receipt.liftNL, 50 * f.mobile[1]);
    assert.deepEqual(nextRGB, [...f.color.slice(4, 7)]);
    assert.deepEqual(f.inspect(0), studio.surface.inspect(0));
    for (const row of studio.account().rows) near(row.error, 0);
    return { liftNL: receipt.liftNL, nextRGB };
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

// Keep the substrate and all other state fixed until the sampler acts.
// Neither the act of reading nor the absence of a reading may change a touch.
const parent = deposit(0);
parent.surface.rest(60);
const before = await studioDigest(parent);
for (const where of ['fork', 'live']) {
  const sighted = fork(parent), blind = fork(parent);
  const a = testCard(sighted, { ...card, where });
  const b = testCard(blind, { ...card, where, view: 'blind' });
  assert.deepEqual(a.reading, reading[1].nextRGB);
  assert.notEqual(a.reading, a.receipt.rgb);
  assert.equal(b.reading, null);
  assert.deepEqual(a.receipt, { ...b.receipt, view: 'sighted' });
  near(a.receipt.seconds, .016);
  near(a.receipt.liftNL, reading[1].liftNL);
  const after = await studioDigest(sighted);
  assert.equal(await studioDigest(blind), after);
  assert.equal(before === after, where === 'fork');
  const rows = blind.account().rows;
  for (const [j, row] of rows.entries()) {
    const debit = where === 'live' ? a.receipt.massNL[j] : 0;
    near(50 * (row.card ?? 0), debit);
    near(50 * (parent.surface.mass[j] - blind.surface.mass[j]), debit);
    near(row.error, 0);
  }
  near(50 * (parent.surface.free[0] - blind.surface.free[0]), where === 'live' ? a.receipt.freeOilNL : 0);
}

// Sampling a tagged site moves the label onto the actual cards only.
{
  const film = fork(parent);
  const ready = () => {};
  const journal = recorder(16, ready, ready);
  const labels = followers({ film }, journal.listen, () => ({ frame: 0 }), ready);
  const tag = labels.follow.mixture(0, 0);
  const nextPickup = labels.follow.pickup();
  testCard(film, { ...card, where: 'fork' });
  assert.equal(tag.count, 0);
  let volume = 0;
  for (const pressure of [.1, .2, 1]) {
    volume += testCard(film, { ...card, pressure }).receipt.liftNL;
    labels.check();
    assert.ok(nextPickup.account().pending);
    assert.equal(tag.latest().kind, 'card');
    near(tag.account().cardNL, volume);
    near(tag.account().errorNL, 0);
    near(tag.account().maxExcessNL, 0);
    for (const row of film.account().rows) near(row.error, 0);
  }
  journal.close();
  film.surface.clear();
  assert.equal(film.surface.card, undefined);
}
for (const bad of [{ pressure: NaN }, { pressure: 1.1 }, { site: 2 }, { where: 'copy' }, { view: true }]) {
  assert.throws(() => testCard(parent, { ...card, ...bad }));
}
assert.equal(await studioDigest(parent), before);

// A clean sampler has its own hairs even when the studio has finite
// stock and an unfinished load. Removing a whole deposit reveals its ground.
{
  const s = new Studio(2, 2, 'C', undefined, 19, 'overlap', 'following', 0);
  const f = s.surface;
  s.brush.box.draw(s.brush.box.wells[31], .1);
  f.contact(3, 104, 0, .04);
  const load = f.load.slice(), tray = f.tray.slice(), stock = f.stock.slice();
  const { receipt } = testCard(s, { ...card, site: 3, pressure: 1 });
  near(receipt.liftNL, 2);
  near(f.mobile[3], 0);
  assert.equal(f.direction[3], f.under[3]);
  assert.deepEqual(f.load, load);
  assert.deepEqual(f.tray, tray);
  assert.deepEqual(f.stock, stock);
  for (const row of s.account().rows) near(row.error, 0);
}

// The same two-touch instrument in the comparison language. A blind fork
// pays for the sampler but can change neither a decision nor a paint store.
function program(where, view, source = 'pulse', every = '', site = 0) {
  return `(instrument blot
    (at card (site ${site}) (pressure 500) (where ${where}) (view ${view}) ${every})
    (remember reading (scope room))
    (offer mean-colour (at next-mix))
    (forget on-load))
  (painter tested plain (tools blot))
  (compare plain tested (on ${source})
    (require (more probes)) (require (more sampler-seconds)) (require (same budget)))`;
}
let specimen;
for (const where of ['fork', 'live']) {
  for (const view of ['blind', 'sighted']) {
    const { passed, evidence: { reports, pairs } } = await compare(program(where, view));
    assert.ok(passed);
    const [plain, tested] = reports;
    const { totals, tools: { cards } } = tested;
    assert.equal(totals.probes, 1);
    assert.equal(cards.length, 1);
    const [sample] = cards;
    assert.equal(sample.frame, 1);
    assert.equal(sample.pressure, .5);
    assert.ok(sample.liftNL > 0);
    specimen ??= sample;
    assert.deepEqual(sample, { ...specimen, where, view });
    near(totals['sampler-seconds'], .016);
    near(totals['card-nl'], where === 'live' ? sample.liftNL : 0);
    assert.equal(totals.samples, Number(view === 'sighted'));
    assert.equal(totals.uses, totals.samples);
    // Here the live cut is visible first in relief and the offer in the
    // next mixture. Neither sight nor a purchase is needed to lose height.
    assert.equal(pairs[0].first.height?.frame, where === 'live' ? 1 : undefined);
    assert.equal(pairs[0].first.rgb?.frame, view === 'sighted' ? 2 : undefined);
    for (const [j, row] of tested.rows.entries()) {
      near(50 * (row.card ?? 0), where === 'live' ? sample.massNL[j] : 0);
      near(row.error, 0);
    }
    if (where === 'fork' && view === 'blind') {
      for (const key of ['rows', 'film', 'time']) assert.deepEqual(plain[key], tested[key]);
      assert.deepEqual(
        tested.intervals,
        plain.intervals.map((cut) => ({ ...cut, probes: Number(cut.frame === 1) })),
      );
    }
    if (view === 'sighted') assert.notEqual(plain.film.rgba, tested.film.rgba);
  }
}
const repeated = await compare(program('live', 'blind', 'rose 7', '(every 3)', 3));
assert.ok(repeated.passed);
const run = repeated.evidence.reports[1];
assert.deepEqual(run.tools.cards.map((x) => x.frame), [1, 4, 7]);
assert.equal(run.totals.samples, 0);
near(run.totals['sampler-seconds'], .048);
near(run.totals['card-nl'], run.tools.cards.reduce((t, x) => t + x.liftNL, 0));
await assert.rejects(compare(program('fork', 'blind', 'pulse', '', 1)), /[Ss]ite/);
await assert.rejects(compare(program('live', 'blind', 'pulse', '(every 0)')));
console.log('Test cards agree on pickup, display, cost, inventory and who receives the reading.');
