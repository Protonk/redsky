// node experiments/paper/service.mjs RECORD ...   after remember.mjs
// Use the running brush's own load, wells, planner and travel rule. The
// observers below are for the gallery schedule only (no relay or prepay).
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { speed } from '../../site/attention.js';
import { liftSeconds } from '../../site/box.js';
import { studioDigest } from '../../site/compare/compare.js';
import { compilePainter } from '../../site/compare/program.js';
import { fork } from '../../site/fork.js';
import { present } from '../../site/instrument.js';
import { stride } from '../../site/paint.js';
import { paintStep } from '../../site/simulation.js';
import { makeFilm } from '../../site/studio.js';
import { Instruments } from '../../site/tools.js';
import { balance, saveFilm, tape } from '../../tools/reunion-tape.mjs';
import { hand } from './windows.mjs';

const silent = compilePainter(`(instrument heard (at contact) (when miss)
  (remember aim (weighted-by distance)) (offer none) (forget on-load))
  (painter mute plain (tools heard))`);
const transfer = hand('distance', 'on-transfer');
const rgb = (a, i) => Array.from(a.subarray(4 * i, 4 * i + 3));
const bytes = (v) => Buffer.from(v.buffer, v.byteOffset, v.byteLength);
const filmKeys = ['color', 'direction', 'height'];
function check(f) {
  const hash = createHash('sha256');
  for (const key of filmKeys) hash.update(bytes(f[key]));
  return { ...balance(f), sha256: hash.digest('hex') };
}

// A quote writes only to the planner and its two scratch arrays. Neither
// a reservation nor a speculative draw may alter anyone's next purchase.
function planner(brush) {
  const probe = Object.assign(Object.create(brush), {
    tools: null,
    trial: brush.trial.slice(),
    rgb: brush.rgb.slice(),
  });
  return (head, request) => order(probe, probe.plan(head, ...request));
}
function order(b, seconds) {
  return {
    seconds,
    wipe: b.returnWell?.id ?? null,
    base: b.loadWell?.id ?? null,
    tint: b.tint?.id ?? null,
    cut: b.tint ? b.part : 0,
  };
}
function same(a, b) {
  return a.seconds === b.seconds && a.wipe === b.wipe && a.base === b.base &&
    a.tint === b.tint && a.cut === b.cut;
}
const outcomes = () => ({ same: 0, recipe: 0, cheaper: 0, dearer: 0 });
function affordable(a, b, left, right) {
  if (a && b) return 'both';
  if (a) return left;
  return b ? right : 'neither';
}
function classify(row, a, b) {
  if (same(a, b)) row.same++;
  else if (a.seconds === b.seconds) row.recipe++;
  else if (a.seconds > b.seconds) row.cheaper++;
  else row.dearer++;
}

// Read the two water proposals at services the gallery actually paid for.
// The water observers never feed the running hand.
function waterListener(f, record) {
  const t = f.tools, { contact } = t, quote = planner(f.brush);
  const pair = ['flow', 'sweep'].map((key) => new Instruments(f, hand(key, 'on-transfer')));
  const gaps = outcomes(), starts = { neither: 0, flow: 0, sweep: 0, both: 0 };
  let largest = null;
  t.contact = function (...args) {
    for (const meter of pair) {
      meter.current = t.current;
      meter.contact(...args);
    }
    contact.apply(this, args);
  };
  return {
    look(k) {
      for (const meter of pair) {
        const { flow, sweep } = record.looks[k - 1];
        meter.flow = flow;
        meter.sweep = sweep;
        meter.look(f, paintStep);
      }
    },
    accepted(h, i, canStart, actual) {
      const aim = rgb(f.mind.aim, i);
      const [a, b] = pair.map((m) => m.plan(h, ...aim));
      const gap = Math.max(...a.map((x, j) => Math.abs(x - b[j])));
      if (gap < .5) return;
      const flow = quote(h, a), sweep = quote(h, b);
      classify(gaps, flow, sweep);
      starts[affordable(canStart(flow), canStart(sweep), 'flow', 'sweep')]++;
      if (!largest || largest.gap < gap) {
        largest = {
          look: t.frame,
          brush: h.number,
          site: i,
          aim,
          gap,
          actual,
          flow: { request: Array.from(a), ...flow },
          sweep: { request: Array.from(b), ...sweep },
        };
      }
    },
    finish() {
      delete t.contact;
      const ref = record.listening.results.find((r) => r.forget === 'on-transfer');
      assert.equal(Object.values(gaps).reduce((a, b) => a + b, 0), ref.half);
      if (largest) assert.ok(Math.abs(largest.gap - ref.maximum) < 1e-12);
      return { gaps, starts, largest };
    },
  };
}

// Count the first quote with a nonempty memory, including the ones which
// cannot pay. The next affordable quote may be for another destination.
function census(f, live, play, record) {
  const { mind, brush, tools: t, surface } = f, { work, service, stroke } = mind;
  const quote = planner(brush), offer = new Instruments(f, present);
  const { memory } = t.slots[0];
  offer.slots[0].memory = memory;
  const water = live ? waterListener(f, record) : null;
  const pending = new Set(), first = outcomes(), bought = outcomes();
  const starts = { neither: 0, share: 0, plain: 0, both: 0 };
  const saving = { keep: 0, wipe: 0, tint: 0 };
  const base = surface.contacts - brush.failed, failed = brush.failed;
  let resisted = 0;
  // Same pressure check as the comparison reader in site/compare/bench.js.
  surface.observe = (i, give, take, pressure) => {
    if (!give && !take && surface.loaded > 0 && surface.free[i] > 0 && !surface.movable(i, pressure)) {
      resisted++;
    }
  };
  let credit, expected = false;
  mind.work = function (h, b, easel, now, dt, ...rest) {
    credit = h.credit + dt * speed;
    const result = work.call(this, h, b, easel, now, dt, ...rest);
    assert.ok(!expected);
    return result;
  };
  mind.service = function (h, b, i) {
    assert.ok(!expected && !h.ready);
    const seconds = service.call(this, h, b, i), air = this.travel(h, i);
    const canStart = (plan) => credit >= air + speed * plan.seconds + 1;
    const actual = order(b, seconds);
    expected = canStart(actual);
    if (expected) water?.accepted(h, i, canStart, actual);
    if (memory[h.number * 4 + 3]) {
      const aim = rgb(this.aim, i), a = quote(h, aim), c = quote(h, offer.plan(h, ...aim));
      assert.ok(same(actual, live ? c : a));
      if (!pending.has(h)) {
        pending.add(h);
        classify(first, a, c);
        const which = affordable(canStart(a), canStart(c), 'plain', 'share');
        starts[which]++;
        if (which === 'share') {
          if (c.seconds === liftSeconds) saving.keep++;
          else if (a.wipe !== null && c.wipe === null) saving.wipe++;
          else {
            assert.ok(a.tint !== null && c.tint === null);
            saving.tint++;
          }
        }
      }
      if (expected) classify(bought, a, c);
    }
    return seconds;
  };
  mind.stroke = function (h, b, easel, now, i, options) {
    assert.ok(expected);
    expected = false;
    credit -= options.air + speed * options.service;
    assert.equal(credit, options.limit);
    pending.delete(h);
    const distance = stroke.call(this, h, b, easel, now, i, options);
    credit -= distance;
    return distance;
  };
  play('ordinary', (v, k) => {
    water?.look(k);
    f.apply(v, paintStep);
  });
  delete mind.work;
  delete mind.service;
  delete mind.stroke;
  delete surface.observe;
  const sum = (r) => Object.values(r).reduce((a, b) => a + b, 0);
  assert.equal(sum(first), sum(starts));
  assert.equal(sum(saving), starts.share);
  assert.equal(sum(first), sum(bought) + pending.size);
  assert.equal(t.uses, live ? sum(bought) : 0);
  return {
    first,
    starts,
    saving,
    bought,
    pending: pending.size,
    transfers: surface.contacts - brush.failed - base,
    misses: brush.failed - failed,
    resisted,
    water: water?.finish(),
    film: check(f),
  };
}

// A return requires an earlier miss, positive score and a free site when
// this brush goes to work. Scores are fixed and visits only accumulate
// within a look. Ignore ownership, cost and whether a path can get there.
function returns(f) {
  const { tools: t, mind } = f, { contact } = t, { work, score, visited } = mind;
  const pending = f.surface.heads.map(() => ({ sites: new Set(), possible: false }));
  const row = { clears: 0, possible: 0, same: 0, near: 0, pickup: 0, awayPickup: 0 };
  mind.work = function (h, ...args) {
    const entry = pending[h.number];
    for (const i of entry.sites) if (score[i] && !visited[i]) entry.possible = true;
    return work.call(this, h, ...args);
  };
  t.contact = function (i, moved, give, take, mm) {
    const entry = pending[t.current], { sites, possible } = entry;
    if (moved && sites.size) {
      row.clears++;
      if (possible) row.possible++;
      if (sites.has(i)) {
        assert.ok(possible);
        row.same++;
      }
      const close = [...sites].some((j) =>
        Math.abs(j % f.w - i % f.w) <= 1 &&
        Math.abs(Math.floor(j / f.w) - Math.floor(i / f.w)) <= 1
      );
      if (close) row.near++;
      if (!give && take) {
        row.pickup++;
        if (!close) row.awayPickup++;
      }
      sites.clear();
      entry.possible = false;
    }
    if (!moved) sites.add(i);
    contact.call(this, i, moved, give, take, mm);
    assert.equal(t.slots[0].memory[t.current * 4 + 3] > 0, sites.size > 0);
  };
  return () => {
    delete mind.work;
    delete t.contact;
    return { ...row, open: pending.filter((e) => e.sites.size).length };
  };
}

// Substitute a different held mean for a single accepted service. Replan
// on the actual head before paying. Require the same bill down to the cut.
function substitute(f, v) {
  const { mind, tools: t, brush } = f, { stroke } = mind, { memory } = t.slots[0];
  const quote = planner(brush);
  let swap;
  mind.stroke = function (h, b, easel, now, i, options) {
    const p = 4 * h.number, w = memory[p + 3];
    if (!swap && w) {
      const aim = rgb(this.aim, i), original = order(b, options.service);
      const before = Array.from(t.plan(h, ...aim));
      for (let k = 4; k < memory.length; k += 4) {
        const q = (p + k) % memory.length, weight = memory[q + 3];
        if (!weight) continue;
        const other = rgb(memory, q / 4).map((x) => x / weight * w);
        const old = memory.slice(p, p + 3);
        memory.set(other, p);
        const request = t.plan(h, ...aim);
        if (request.some((x, j) => Math.abs(x - before[j]) >= 2) && same(quote(h, request), original)) {
          assert.ok(same(order(b, b.plan(h, ...aim)), original));
          swap = {
            look: t.frame,
            brush: h.number,
            donor: q / 4,
            site: i,
            before,
            after: Array.from(request),
            order: original,
          };
          break;
        }
        memory.set(old, p);
      }
    }
    return stroke.call(this, h, b, easel, now, i, options);
  };
  f.apply(v, paintStep);
  delete mind.stroke;
  assert.ok(swap, 'No matching service on scheduled look');
  return swap;
}

// Change one request, before the affordability decision. Later requests
// all use the untouched gallery rule, even in the rest of this look.
export function oneOffer(f, v, target, key) {
  const { tools: t, mind, surface } = f, { service, stroke } = mind, plan = target[key];
  let tried = false, accepted = false;
  const contacts = [];
  mind.service = function (h, b, i) {
    if (h.number !== target.brush || i !== target.site || tried) return service.call(this, h, b, i);
    tried = true;
    assert.deepEqual(rgb(this.aim, i), target.aim);
    t.plan = () => plan.request;
    const seconds = service.call(this, h, b, i);
    delete t.plan;
    assert.ok(same(order(b, seconds), plan));
    return seconds;
  };
  mind.stroke = function (h, b, easel, now, i, options) {
    if (h.number !== target.brush || i !== target.site) {
      return stroke.call(this, h, b, easel, now, i, options);
    }
    accepted = true;
    surface.observe = (site, give, take) => contacts.push({ site, give, take });
    const length = stroke.call(this, h, b, easel, now, i, options);
    delete surface.observe;
    return length;
  };
  f.apply(v, paintStep);
  delete mind.service;
  delete mind.stroke;
  assert.ok(tried);
  return { accepted, contacts };
}

function observe(a, b, k, report, hands) {
  const { first, counts } = report;
  for (const key of ['mass', ...filmKeys]) {
    if (!first[key] && !bytes(a.surface[key]).equals(bytes(b.surface[key]))) first[key] = k;
  }
  if (k === first.mass) {
    let peak = 0, site;
    for (let j = 0; j < a.surface.mass.length; j++) {
      const gap = Math.abs(a.surface.mass[j] - b.surface.mass[j]);
      if (gap > peak) {
        peak = gap;
        site = Math.floor(j / stride);
      }
    }
    report.mass = { peak, site, brush: hands[site] };
  }
  if (![0, 1, 5, 15].includes(k - report.look) && k !== 240 && k !== first.color) return;
  let sites = 0;
  for (let i = 0; i < a.surface.n; i++) {
    const p = 4 * i;
    if (a.color[p] === b.color[p] && a.color[p + 1] === b.color[p + 1] && a.color[p + 2] === b.color[p + 2]) {
      continue;
    }
    if (!report.example) {
      report.example = { look: k, site: i, brush: hands[i], flow: rgb(a.color, i), sweep: rgb(b.color, i) };
    }
    sites++;
  }
  counts[k] = sites;
}

function continuations(studio, play, record, target, dir) {
  const result = {};
  for (const [name, rule] of [['gallery', present], ['until-transfer', transfer]]) {
    const f = studio(rule), samples = [];
    let altered, trial, flow, sweep;
    play('ordinary', (v, k) => {
      if (k % 30 === 15) {
        altered = fork(f);
        trial = substitute(altered, v);
        samples.push(trial);
      } else altered?.apply(v, paintStep);
      if (rule === present && k === target?.look) {
        flow = fork(f);
        sweep = fork(f);
      }
      // A second brush can draw from an affected well in this very look.
      // Attribute the first differences to the last touch in the net arm.
      let hands;
      if (flow && !(result.single?.first.color && result.single.first.mass)) {
        hands = new Int32Array(f.surface.n).fill(-1);
        const { contact } = flow.tools;
        flow.tools.contact = function (i, ...rest) {
          hands[i] = this.current;
          contact.call(this, i, ...rest);
        };
      }
      if (flow && k === target.look) {
        result.single = {
          look: k,
          flow: oneOffer(flow, v, target, 'flow'),
          sweep: oneOffer(sweep, v, target, 'sweep'),
          first: {},
          counts: {},
        };
      } else if (flow) {
        flow.apply(v, paintStep);
        sweep.apply(v, paintStep);
      }
      if (flow) {
        if (hands) delete flow.tools.contact;
        observe(flow, sweep, k, result.single, hands);
      }
      f.apply(v, paintStep);
      if (altered) {
        if (filmKeys.some((key) => !bytes(f[key]).equals(bytes(altered[key])))) trial.firstDifference ??= k;
        if (rule === present) assert.equal(trial.firstDifference, undefined);
        if (k === trial.look + 15) {
          balance(altered);
          altered = null;
        }
      }
    });
    assert.equal(check(f).sha256, record.books[name].sha256);
    if (flow) {
      result.single.closing = [check(flow), check(sweep)];
      saveFilm(dir, 'single-flow', flow);
      saveFilm(dir, 'single-sweep', sweep);
    }
    result[name + 'Swaps'] = samples;
  }
  const f = studio(transfer), finish = returns(f);
  play('ordinary', (v) => f.apply(v, paintStep));
  result.returns = finish();
  assert.equal(check(f).sha256, record.books['until-transfer'].sha256);
  return result;
}

async function run(dir) {
  const record = JSON.parse(readFileSync(join(dir, 'remember.json')));
  const { info, play } = tape(dir), { grid, mark: { settings: s } } = info;
  assert.deepEqual(record.info, info);
  assert.equal(info.receipts.ordinary.count, 240);
  const opening = makeFilm(...grid, s.mode, s.budget, s.hand, s.studioTemperature, s.reach, s.prime);
  play('prep', (v, i) => opening.apply(v, paintStep, i - 1));
  const studio = (rule) => {
    const f = fork(opening);
    f.equip(rule);
    return f;
  };
  const f = studio(present);
  const gallery = census(f, true, play, record);
  assert.equal(gallery.film.sha256, record.books.gallery.sha256);
  assert.equal(await studioDigest(f), record.closing);
  const plain = census(studio(silent), false, play, record);
  const control = studio(compilePainter('(painter bare plain)'));
  play('ordinary', (v) => control.apply(v, paintStep));
  assert.deepEqual(plain.film, check(control));
  saveFilm(dir, 'plain', control);
  const result = {
    seat: s.profile,
    runtime: [process.version, process.platform, process.arch],
    inputs: info.receipts.ordinary,
    gallery,
    plain,
    ...continuations(studio, play, record, gallery.water.largest, dir),
  };
  writeFileSync(join(dir, 'service.json'), JSON.stringify(result, null, 2) + '\n');
  console.log(s.profile, gallery.starts, plain.starts, result.returns);
}
if (import.meta.main) {
  assert.ok(process.argv.length > 2, 'Supply the directory of a 16 second replay from remember.mjs');
  for (const dir of process.argv.slice(2)) await run(dir);
}
