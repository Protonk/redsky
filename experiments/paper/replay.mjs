// Replay the worked example and the recorded sample in MIXING.md.
// Run on a fresh directory from reunion-record.cjs. Never write to the archive.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { balance, tape } from '../../tools/reunion-tape.mjs';
import { oneOffer } from '../service.mjs';
import { makeFilm } from '../../site/studio.js';
import { paintStep } from '../../site/simulation.js';
import { fork } from '../../site/fork.js';
import { present } from '../../site/instrument.js';
import { compilePainter } from '../../site/compare/program.js';
import { Instruments } from '../../site/tools.js';

const rgb = (array, i) => Array.from(array.subarray(4 * i, 4 * i + 3));

// Reconstruct the contact table from the studio before comparing it with
// the prose. Keep the abandoned quotes as well as the accepted ones.
function witness(start, play, service) {
  const target = service.gallery.water.largest;
  const { brush, look } = target;
  const gallery = fork(start);
  const { tools, mind } = gallery;
  const events = [], next = {}, following = {};
  const { contact, load } = tools, quote = mind.service;
  let last;
  play('ordinary', (v, k) => {
    if (k < look - 3) {
      gallery.apply(v, paintStep);
      return;
    }
    if (k > look + 1) return;
    if (k === look) {
      for (const key of ['flow', 'sweep']) {
        const room = fork(gallery);
        assert.deepEqual(oneOffer(room, v, target, key), service.single[key]);
        next[key] = room;
      }
    }
    if (k === look + 1) {
      const miss = events.filter((e) => e.look < look && e.moved === false).at(-1).contact;
      for (const [key, room] of Object.entries(next)) {
        const b = room.brush, begin = b.begin;
        const orders = [];
        b.begin = function (head, volume) {
          const before = head.volume;
          begin.call(this, head, volume);
          if (head.number === brush) {
            orders.push({
              wipe: this.returnWell?.id ?? null,
              well: this.loadWell?.id ?? null,
              added: this.f.loaded - before,
            });
          }
        };
        room.apply(v, paintStep);
        const { site } = service.single.example;
        const face = rgb(room.color, site);
        assert.deepEqual(face, service.single.example[key]);
        following[key] = { orders, site, face, miss, atMiss: rgb(room.color, miss) };
      }
      return;
    }
    mind.service = function (head, b, i) {
      const seconds = quote.call(this, head, b, i);
      if (head.number === brush && !head.ready) {
        last = { look: k, quote: i, aim: rgb(this.aim, i), request: Array.from(tools.colour), paid: false };
        events.push(last);
      }
      return seconds;
    };
    tools.load = function (head) {
      if (head.number === brush) last.paid = true;
      load.call(this, head);
    };
    tools.contact = function (i, moved, give, take, mm) {
      if (this.current === brush) {
        events.push({ look: k, contact: i, moved, mm, aim: rgb(this.aim, i) });
      }
      contact.call(this, i, moved, give, take, mm);
    };
    gallery.apply(v, paintStep);
    delete tools.load;
    delete tools.contact;
    delete mind.service;
  });
  return { inputs: service.inputs, brushes: start.surface.heads.length, brush, look, events, following };
}

const silent = compilePainter(`(instrument heard (at contact) (when miss)
  (remember aim (weighted-by distance)) (offer none) (forget on-load))
  (painter mute plain (tools heard))`);

function change(f, row, live) {
  const { tools: t, mind: m } = f, { plan, load } = t, { service } = m;
  const share = new Instruments(f, present);
  share.slots[0].memory = t.slots[0].memory;
  let armed = false;
  m.service = function (h, b, i) {
    if (t.frame === row.look && h.number === row.brush && i === row.site) {
      assert.ok(m.score[i] && t.slots[0].memory[4 * h.number + 3]);
      armed = true;
    }
    return service.call(this, h, b, i);
  };
  t.plan = function (h, ...aim) {
    if (!armed || h.number !== row.brush) return plan.call(this, h, ...aim);
    return live ? aim : share.plan(h, ...aim);
  };
  t.load = function (h) {
    if (armed && h.number === row.brush) {
      assert.equal(t.frame, row.accepted);
      delete t.plan;
      delete t.load;
      delete m.service;
    }
    load.call(this, h);
  };
}

const decode = Array.from({ length: 256 }, (_, i) => (i / 255) ** 2.1);
function cost(a, b, site) {
  assert.deepEqual(a.mind.aim, b.mind.aim);
  const { w, h } = a, A = a.surface.linear, B = b.surface.linear;
  const aim = (i, c) => decode[a.mind.aim[4 * i + c]];
  let all = 0;
  for (let j = 0; j < A.length; j++) {
    if (A[j] === B[j]) continue;
    all += (A[j] - B[j]) * (A[j] + B[j] - 2 * aim(Math.floor(j / 3), j % 3));
  }
  function patch(lo, hi) {
    let value = 0;
    for (let c = 0; c < 3; c++) {
      let x = 0, y = 0, n = 0;
      for (let r = lo; r <= hi; r++) {
        for (let s = lo; s <= hi; s++) {
          const u = site % w + r, v = Math.floor(site / w) + s;
          if (u < 0 || u >= w || v < 0 || v >= h) continue;
          const i = u + w * v;
          x += A[3 * i + c] - aim(i, c);
          y += B[3 * i + c] - aim(i, c);
          n++;
        }
      }
      value += (x * x - y * y) / (n * n);
    }
    return value;
  }
  return [all, patch(0, 0), patch(-1, 1), patch(-3, 4)];
}

const trace = process.argv[2] === '--trace';
const dirs = process.argv.slice(trace ? 3 : 2);
if (trace) assert.equal(dirs.length, 1, 'Trace requires only the Ledge recording');
assert.ok(dirs.length, 'Supply at least one recording directory');
for (const dir of dirs) {
  const { info, play } = tape(dir), { grid, mark: { settings: s } } = info;
  assert.ok(['firline', 'monkeys-birthday', 'the-ledge'].includes(s.profile));
  const read = (name) =>
    JSON.parse(
      readFileSync(
        new URL('../../docs/stills/remember/' + s.profile + '/' + name + '.json', import.meta.url),
      ),
    );
  assert.deepEqual(info, read('remember').info);
  const start = makeFilm(...grid, s.mode, s.budget, s.hand, s.studioTemperature, s.reach, s.prime);
  play('prep', (v, k) => start.apply(v, paintStep, k - 1));
  if (trace) assert.equal(s.profile, 'the-ledge');
  if (s.profile === 'the-ledge') {
    const service = read('service');
    assert.deepEqual(service.inputs, info.receipts.ordinary);
    const observed = witness(start, play, service);
    if (trace) {
      console.log(JSON.stringify(observed, null, 2));
      continue;
    }
    assert.deepEqual(observed, read('contact'));
  }
  for (const [history, rows] of Object.entries(read('trials'))) {
    assert.ok(history === 'gallery' || history === 'plain');
    const live = history === 'gallery', f = fork(start);
    f.equip(live ? present : silent);
    let trials = [], completed = 0;
    play('ordinary', (v, k) => {
      for (const row of rows.filter((r) => r.look === k)) {
        const other = fork(f);
        change(other, row, live);
        trials.push({ row, other });
      }
      f.apply(v, paintStep);
      for (const { row, other } of trials) {
        other.apply(v, paintStep);
        const dt = k - row.look;
        if (![1, 5, 15].includes(dt)) continue;
        const result = live ? cost(f, other, row.site) : cost(other, f, row.site);
        result.forEach((v, i) =>
          assert.ok(
            Math.abs(v - row[dt][i]) < 1e-12,
            `${s.profile} ${history} brush ${row.brush} look ${k} channel ${i}: ${v} vs ${row[dt][i]}`,
          )
        );
        if (dt === 15) {
          assert.ok(!Object.hasOwn(other.tools, 'load'));
          balance(other);
          completed++;
        }
      }
      trials = trials.filter(({ row }) => k < row.look + 15);
    });
    assert.equal(trials.length, 0);
    assert.equal(completed, rows.length, 'Missing interventions');
    console.log(s.profile, history, rows.length, 'replayed');
  }
}
