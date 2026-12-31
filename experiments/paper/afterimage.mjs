// A timing experiment at the bench. Use the public materials and brushes.
// We choose when and where to put down two measured charges, then either
// specify a probe stroke or let the ordinary hand make its first pass.
import assert from 'node:assert/strict';
import { instrument } from '../../site/instrument.js';
import { oil, stride } from '../../site/paint.js';
import { fork } from '../../site/fork.js';
import { testCard } from '../../site/card.js';
import { makeFilm, Studio } from '../../site/studio.js';

const site = 20, next = site + 1;
const unit = 50; // nL in a unit coat on 1 mm²
const rgb = (s, i) => Array.from(s.color.slice(i * 4, i * 4 + 3));
const sum = (a) => a.reduce((x, y) => x + y, 0);
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-10, a + ' vs ' + b);

// Recount all nine constituents after the brush parks. Free oil is part
// of total oil in the well, on the head and in the mobile layer.
function audit(s) {
  const f = s.surface, { rows } = s.account();
  assert.equal(f.loaded, 0);
  for (const [j, row] of rows.entries()) {
    let tray = 0;
    for (let k = j; k < f.tray.length; k += stride) tray += f.tray[k];
    near(tray, row.cup);
    near(row.brush, sum(f.heads.map((h) => h.mass[j])));
    near(row.error, 0);
    assert.ok(Math.min(row.mobile, row.set, row.stock, row.brush, tray) >= -1e-10);
    if (s.mode === 'C') assert.equal(row.added, 0);
  }
  for (const head of f.heads) {
    near(sum(head.mass), head.volume);
    assert.ok(head.free >= 0 && head.free <= head.mass[oil] + 1e-10);
  }
  for (const { id, k } of s.brush.box.wells) {
    assert.ok(f.reserveFree[id] >= 0 && f.reserveFree[id] <= f.tray[k + oil] + 1e-10);
  }
  assert.ok(f.free.every((v, i) => v >= 0 && v <= f.mass[i * stride + oil] + 1e-10));
  return unit * Math.max(...rows.map((r) => Math.abs(r.error)));
}

// Use the current chip of a real well and the normal dip. Each contact
// deposits the whole small charge. The next well stays sealed until use.
function begin(s, id, nL) {
  const b = s.brush, h = s.surface.heads[0];
  b.mixTime += b.plan(h, ...b.box.wells[id].rgb);
  b.begin(h, nL / unit);
  assert.equal(h.well.id, id);
  near(s.surface.loaded * unit, nL);
  return h;
}

function prepare(mode, when) {
  const { studioTemperature, reach, hand, prime } = instrument;
  const s = makeFilm(8, 8, mode, undefined, hand, studioTemperature, reach, prime);
  const f = s.surface;
  function red(nL, pressure) {
    const h = begin(s, 11, nL); // vermilion
    assert.equal(h.end, site);
    s.brush.press(site, 128, pressure, .78, 1);
    s.brush.end(h);
    assert.equal(h.volume, 0);
    assert.equal(f.picked, 0);
    audit(s);
  }
  f.rest(when);
  red(16, .58);
  f.rest(181 - when);
  red(5, .2); // same last transfer time on both surfaces
  f.rest(1);
  s.easel.observe(f);
  return s;
}

export function twins(mode = 'B') {
  const early = prepare(mode, 1), late = prepare(mode, 166);
  assert.ok(early.surface.free[site] > 0 && early.surface.free[site] < late.surface.free[site]);
  // Remove this one number only in disposable copies. Everything else,
  // including unrounded reflectance, relief, kit and memory, must agree.
  const copies = [early, late].map((s) => structuredClone(s));
  for (const c of copies) c.surface.free[site] = 0;
  assert.deepEqual(...copies);
  return [early, late];
}

function proceed(s, pressure) {
  const f = s.surface, contacts = [];
  const old = f.inspect(site).mobileNL;
  assert.equal(f.mobile[next], 0);
  f.observe = (i, give, take, p) => {
    if (contacts.length === 2) return;
    contacts.push({
      i,
      pressure: p,
      load: Array.from(f.load, (x) => unit * x),
      free: unit * f.loadFree,
      give: unit * give,
      take: unit * take,
    });
  };
  if (pressure === undefined) {
    // A fresh policy starts on this prepared ground. The two samples are
    // identical. The physical response can affect actual delivery here.
    const light = Uint8Array.from({ length: 4 * f.n }, (_, j) => j % 4 === 3 ? 128 : 240);
    s.apply(light, 1 / 15);
  } else {
    const h = begin(s, 0, 10); // flake white
    s.brush.press(site, 128, pressure, .78, 1);
    s.brush.press(next, 128, pressure, .78, 1);
    s.brush.end(h);
    h.end = next;
    near(contacts[0].give, 10);
    near(contacts[1].give, contacts[0].take);
    near(h.volume, 0);
  }
  delete f.observe;
  const [a, b] = contacts;
  assert.equal(a.i, site);
  assert.equal(b.i, next);
  assert.equal(b.take, 0);
  // Each constituent in the second contact must come from retained
  // incoming paint or from the first site's original mobile layer.
  const deposited = f.inspect(next).mobileNL;
  const out = a.give / sum(a.load), back = a.take ? a.take / sum(old) : 0;
  const fraction = b.give ? b.give / sum(b.load) : 0;
  for (let j = 0; j < stride; j++) {
    near(b.load[j], a.load[j] * (1 - out) + old[j] * back);
    near(deposited[j], b.load[j] * fraction);
  }
  return {
    incoming: { pressure: a.pressure, chargeNL: a.load, freeOilNL: a.free },
    giveNL: a.give,
    takeNL: a.take,
    nextVermilionNL: deposited[2],
    rgb: [rgb(s, site), rgb(s, next)],
    microns: [site, next].map((i) => s.inspect(i).heightMicrons),
    maxLedgerErrorNL: audit(s),
  };
}

function paired(mode, pressure, wait = 0) {
  const pair = twins(mode);
  if (wait) {
    // When both have set there is no free binder left to distinguish them.
    for (const s of pair) s.surface.rest(wait);
    assert.deepEqual(structuredClone(pair[0]), structuredClone(pair[1]));
    assert.equal(pair[0].surface.mobile[site], 0);
  }
  const [a, b] = pair.map((s) => proceed(s, pressure));
  assert.deepEqual(a.incoming, b.incoming);
  return [a, b];
}

// One pressure on two independent rose madder preparations. Each date
// gets fresh copies, so lifting at one date cannot affect another.
export function deposit(age) {
  const studio = new Studio(2, 1, 'B', undefined, 19, 'overlap', 'following', 5);
  const { surface: f, brush: { box } } = studio;
  f.rest(60 - age);
  box.draw(box.wells[31], 1); // Uncut rose madder.
  f.contact(0, 128, 0, 1);
  f.rest(age);
  assert.ok(f.mass[4] > 0 && f.free[0] >= .35 * f.mobile[0]);
  return studio;
}

export function probe(seconds, pressure) {
  return [60, 0].map((age) => {
    const studio = deposit(age);
    studio.surface.rest(seconds);
    // Control with the original two adjacent contacts on one support.
    const f = fork(studio.surface);
    f.contact(0, 128, pressure, 0);
    f.contact(1, 128, pressure, f.loaded);
    const { reading: nextRGB, receipt } = testCard(studio, {
      site: 0,
      pressure,
      where: 'live',
      view: 'sighted',
    });
    near(receipt.liftNL, unit * f.mobile[1]);
    assert.deepEqual(nextRGB, [...f.color.slice(4, 7)]);
    assert.deepEqual(f.inspect(0), studio.surface.inspect(0));
    for (const row of studio.account().rows) near(row.error, 0);
    return { liftNL: receipt.liftNL, nextRGB };
  });
}

if (import.meta.main && process.argv[2] === '--wait') {
  const waits = process.argv.slice(3).map(Number);
  for (const seconds of waits.length ? waits : [0, 60, 1000]) {
    assert.ok(Number.isFinite(seconds) && seconds >= 0, 'Choose nonnegative waits in seconds');
    const pressure = .1;
    const [older, younger] = probe(seconds, pressure);
    console.log(JSON.stringify({ seconds, pressure, older, younger }));
  }
} else if (import.meta.main) {
  for (const mode of ['B', 'C']) {
    const pair = twins(mode);
    const before = pair.map((s) => ({ rgb: rgb(s, site), ...s.surface.inspect(site) }));
    const probe = paired(mode, .36);
    assert.equal(probe[0].takeNL, 0);
    assert.ok(probe[1].takeNL > 0);
    assert.equal(probe[0].nextVermilionNL, 0);
    assert.ok(probe[1].nextVermilionNL > 0);
    assert.notDeepEqual(probe[0].rgb[1], probe[1].rgb[1]);
    for (const quiet of [paired(mode, .2), paired(mode, .36, 1000)]) {
      assert.deepEqual(...quiet);
      assert.equal(quiet[0].takeNL, 0);
    }
    const hand = paired(mode);
    near(hand[0].giveNL - hand[0].takeNL, hand[1].giveNL - hand[1].takeNL);
    assert.deepEqual(hand[0].microns, hand[1].microns);
    assert.notDeepEqual(hand[0].rgb[1], hand[1].rgb[1]);
    console.log(JSON.stringify({ mode, before, probe, hand }));
  }
}
