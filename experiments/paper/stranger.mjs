// Can another brush's real memory buy the same gain? Use the first match
// in each of eight one-second intervals. Select before reading outcomes.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fork } from '../../site/fork.js';
import { makeFilm } from '../../site/studio.js';
import { paintStep } from '../../site/simulation.js';
import { balance, tape } from '../../tools/reunion-tape.mjs';
import { hash, rgb } from './first-look.mjs';

const colour = (a, i) => Array.from(a.subarray(4 * i, 4 * i + 3));
const distance = ([r, g, b], [x, y, z]) => .9 * (r - x) ** 2 + 1.2 * (g - y) ** 2 + (b - z) ** 2;
const order = (b, seconds) => ({
  seconds,
  wipe: b.returnWell?.id ?? null,
  base: b.loadWell?.id ?? null,
  tint: b.tint?.id ?? null,
  cut: b.tint ? b.part : 0,
});
const starts = Array.from({ length: 8 }, (_, i) => 15 + 30 * i);
const cuts = [1, 5, 15];
const last = starts.at(-1) + 14 + cuts.at(-1) - 1;

// A speculative plan may touch scratch values. Give it its own scratch
// and no opportunity to buy material or change any brush's register.
function select(s, play) {
  const { mind: m, tools: t, brush: b } = s;
  const { contact, load } = t, { stroke } = m;
  const trials = starts.map((from) => ({ from, eligible: 0 }));
  const misses = s.surface.heads.map(() => []);
  const probe = Object.assign(Object.create(b), { tools: null, rgb: b.rgb.slice(), trial: b.trial.slice() });
  const memory = t.slots[0].memory;
  t.contact = function (i, moved, give, take, mm) {
    if (!moved) misses[this.current].push({ site: i, aim: colour(this.aim, i), look: t.frame, mm });
    contact.call(this, i, moved, give, take, mm);
  };
  t.load = function (h) {
    misses[h.number] = [];
    load.call(this, h);
  };
  function match(row, h, site, seconds) {
    const p = 4 * h.number;
    if (!memory[p + 3] || !b.loadWell) return;
    const aim = colour(m.aim, site), own = Array.from(t.colour);
    const radius = distance(aim, own), actual = order(b, seconds);
    if (!radius) return;
    row.eligible++;
    // Later brushes have yet to work at this look. Read but never clear
    // their own registers. No stretching, clipping or invented colour.
    for (let q = p + 4; q < memory.length; q += 4) {
      const w = memory[q + 3];
      if (!w) continue;
      const r = .25 * (memory[q] / w - aim[0]),
        g = .25 * (memory[q + 1] / w - aim[1]),
        blue = .25 * (memory[q + 2] / w - aim[2]);
      if (Math.abs(.9 * r * r + 1.2 * g * g + blue * blue - radius) > 1e-10) continue;
      const other = [aim[0] + r, aim[1] + g, aim[2] + blue];
      const alt = order(probe, probe.plan(h, ...other));
      if (alt.seconds !== seconds || alt.wipe !== actual.wipe || alt.base === null) continue;
      if (alt.base === actual.base && alt.tint === actual.tint && alt.cut === actual.cut) continue;
      assert.ok(Math.abs(distance(aim, other) - radius) <= 1e-10);
      const missed = misses[h.number];
      assert.ok(missed.length);
      assert.ok(missed.every((x) => x.site !== site));
      row.match = {
        look: t.frame,
        brush: h.number,
        donor: q / 4,
        site,
        aim,
        radius,
        own,
        other,
        actual,
        alt,
        missed,
        borrowed: misses[q / 4],
      };
      break;
    }
  }
  let row;
  m.stroke = function (h, brush, easel, now, i, options) {
    if (row && !row.match) match(row, h, i, options.service);
    return stroke.call(this, h, brush, easel, now, i, options);
  };
  play('ordinary', (v, k) => {
    if (k > last) return;
    row = trials.find((x) => x.from <= k && k < x.from + 15);
    s.apply(v, paintStep);
  });
  balance(s);
  return { trials, finish: hash(rgb(s)) };
}

// The accepted service has the same price in both rooms. The materials
// on the brush, and everything that follows payment, can now differ.
function buy(s, bytes, trial, borrow) {
  const { mind: m, tools: t, brush: b, surface: f } = s;
  const { service, stroke } = m;
  const target = borrow ? trial.alt : trial.actual;
  let paid = false;
  const hits = [];
  m.service = function (h, brush, i) {
    if (h.number !== trial.brush || i !== trial.site || paid) return service.call(this, h, brush, i);
    const seconds = service.call(this, h, brush, i);
    assert.deepEqual(order(b, seconds), trial.actual);
    assert.deepEqual(Array.from(t.colour), trial.own);
    if (borrow) {
      const plan = t.plan;
      t.plan = () => trial.other;
      const price = service.call(this, h, brush, i);
      delete t.plan;
      assert.equal(t.plan, plan);
      assert.deepEqual(order(b, price), trial.alt);
    }
    return seconds;
  };
  m.stroke = function (h, brush, easel, now, i, options) {
    if (h.number !== trial.brush || i !== trial.site || paid) {
      return stroke.call(this, h, brush, easel, now, i, options);
    }
    assert.deepEqual(order(b, options.service), target);
    f.observe = (site, give, take, pressure) => {
      if (!hits.length) {
        trial[borrow ? 'borrowedLoadNL' : 'ownLoadNL'] = Array.from(f.load, (x) => 50 * x);
      }
      hits.push({ site, aim: colour(m.aim, site), give: 50 * give, take: 50 * take, pressure });
    };
    const result = stroke.call(this, h, brush, easel, now, i, options);
    delete f.observe;
    paid = true;
    return result;
  };
  s.apply(bytes, paintStep);
  delete m.service;
  delete m.stroke;
  assert.ok(paid && hits.length);
  return hits;
}

function loss(room, marks) {
  let sum = 0;
  for (const { site, aim } of marks) {
    for (let j = 0; j < 3; j++) {
      sum += (room.surface.linear[3 * site + j] - (aim[j] / 255) ** 2.1) ** 2;
    }
  }
  return sum / (3 * marks.length);
}

function run(dir) {
  const { info, play } = tape(dir), { mark: { settings: p }, grid } = info;
  assert.ok(info.receipts.ordinary.count >= last);
  const room = makeFilm(...grid, p.mode, p.budget, p.hand, p.studioTemperature, p.reach, p.prime);
  play('prep', (v, k) => room.apply(v, paintStep, k - 1));
  const result = select(fork(room), play);
  let trial, copy;
  play('ordinary', (v, k) => {
    if (k > last) return;
    const fresh = result.trials.find((row) => row.match?.look === k)?.match;
    if (fresh) {
      assert.ok(!copy);
      trial = fresh;
      copy = fork(room);
      const a = buy(room, v, trial, false), b = buy(copy, v, trial, true);
      assert.deepEqual(a.map((x) => [x.site, x.aim, x.pressure]), b.map((x) => [x.site, x.aim, x.pressure]));
      assert.ok(a.every((x) => !trial.missed.some((y) => y.site === x.site)));
      trial.received = a;
      trial.alternate = b;
      trial.scores = [];
    } else {
      room.apply(v, paintStep);
      copy?.apply(v, paintStep);
    }
    if (!copy) return;
    const age = k - trial.look + 1;
    if (!cuts.includes(age)) return;
    assert.deepEqual(room.mind.aim, copy.mind.aim);
    const costs = (marks) => [loss(room, marks), loss(copy, marks)];
    trial.scores.push({ age, miss: costs(trial.missed), receive: costs(trial.received) });
    if (age === cuts.at(-1)) {
      balance(copy);
      copy = null;
    }
  });
  assert.equal(hash(rgb(room)), result.finish);
  balance(room);
  result.seat = p.profile;
  result.source = info.receipts.ordinary;
  result.preparation = info.receipts.prep;
  result.instrument = info.mark.version;
  const path = join(dir, 'stranger.json');
  if (process.argv.includes('--check')) assert.deepEqual(JSON.parse(readFileSync(path)), result);
  else writeFileSync(path, JSON.stringify(result, null, 2) + '\n');
  console.log(p.profile, result.trials.map((x) => [x.eligible, x.match?.look, x.match?.brush]));
}

function saved() {
  for (const id of ['the-ledge', 'firline', 'monkeys-birthday']) {
    const root = new URL('../../docs/stills/remember/' + id + '/', import.meta.url);
    const result = JSON.parse(readFileSync(new URL('stranger.json', root)));
    assert.equal(result.seat, id);
    assert.deepEqual(result.trials.map((x) => x.from), starts);
    const totals = cuts.map((age) => ({ age, own: 0, other: 0, tied: 0, mixed: 0 }));
    let loads = 0, delivered = 0;
    for (const { from, match: m } of result.trials) {
      if (!m) continue;
      assert.ok(m.look >= from && m.look < from + 15 && m.brush < m.donor);
      for (const [events, request] of [[m.missed, m.own], [m.borrowed, m.other]]) {
        const weight = events.reduce((a, x) => a + x.mm, 0);
        assert.ok(weight > 0);
        for (let j = 0; j < 3; j++) {
          const remembered = events.reduce((a, x) => a + x.aim[j] * x.mm, 0) / weight;
          assert.equal(request[j], m.aim[j] + .25 * (remembered - m.aim[j]));
        }
        assert.ok(Math.abs(distance(m.aim, request) - m.radius) <= 1e-10);
      }
      assert.equal(m.actual.seconds, m.alt.seconds);
      assert.equal(m.actual.wipe, m.alt.wipe);
      assert.notDeepEqual(m.actual, m.alt);
      assert.deepEqual(
        m.received.map((x) => [x.site, x.aim, x.pressure]),
        m.alternate.map((x) => [x.site, x.aim, x.pressure]),
      );
      if (m.ownLoadNL.some((v, i) => v !== m.borrowedLoadNL[i])) {
        loads++;
        if (m.received.some((h) => h.give > 5e-9)) delivered++;
      }
      assert.deepEqual(m.scores.map((s) => s.age), cuts);
      for (const [i, { miss, receive }] of m.scores.entries()) {
        const delta = ([x, y]) => Math.abs(x - y) <= 1e-12 ? 0 : Math.sign(x - y);
        const a = delta(miss), b = delta(receive);
        const key = a * b < 0 ? 'mixed' : a + b < 0 ? 'own' : a + b > 0 ? 'other' : 'tied';
        totals[i][key]++;
      }
    }
    console.log(id, { loads, delivered, totals });
  }
}
if (process.argv[2] === '--saved') saved();
else run(process.argv[2]);
