// A timing experiment at the bench. Use the public materials and brushes.
// We choose when and where to put down two measured charges, then either
// specify a probe stroke or let the ordinary hand make its first pass.
import assert from 'node:assert/strict';
import { instrument } from '../site/instrument.js';
import { oil, stride } from '../site/paint.js';
import { fork } from '../site/fork.js';
import { testCard } from '../site/card.js';
import { makeFilm, Studio } from '../site/studio.js';

const site = 20;
const unit = 50; // nL in a unit coat on 1 mm²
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
  // Remove free oil and its starting value only in disposable copies. Everything else,
  // including unrounded reflectance, relief, kit and memory, must agree.
  const copies = [early, late].map((s) => structuredClone(s));
  for (const c of copies) {
    c.surface.free[site] = 0;
    c.surface.initialFree[site] = 0;
  }
  assert.deepEqual(...copies);
  return [early, late];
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

export { audit, begin, near, site, sum, unit };
