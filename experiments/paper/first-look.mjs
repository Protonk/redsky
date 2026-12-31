// Independent, single-exposure sitting. Stop here before continuing a tape.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { tape } from '../../tools/reunion-tape.mjs';
import { presentSource } from '../../site/instrument.js';
import { paintStep } from '../../site/simulation.js';
import { stride } from '../../site/paint.js';
import { sign, studios } from '../../site/studies/deal.js';
import { exchange } from './exchange.mjs';

export const hash = (bytes) => createHash('sha256').update(bytes).digest('hex');
export const parts = ['none', 'film', 'kit', 'mind'];
export const corners = [0, 1, 2, 4];
export function recording(dir) {
  const t = tape(dir);
  const { grid, hold, mark, receipts } = t.info;
  assert.deepEqual(grid, [384, 252]);
  assert.deepEqual([hold, mark.width, mark.height, mark.settings.hand, mark.settings.meterMode], [
    'sea',
    640,
    420,
    'following',
    'instant',
  ]);
  assert.equal(receipts.ordinary.count, 900);
  const light = {};
  for (const [code, key] of [['A', 'first'], ['B', 'released']]) {
    assert.equal(receipts[key].count, 1);
    t.play(key, (bytes) => light[code] = bytes.slice());
  }
  return { ...t, light };
}

export function rgb(film) {
  const a = film.color, out = new Uint8Array(3 * a.length / 4);
  for (let i = 0, j = 0; i < a.length; i += 4) {
    out[j++] = a[i];
    out[j++] = a[i + 1];
    out[j++] = a[i + 2];
  }
  return out;
}

function summary(v) {
  let signed = 0, square = 0, nonzero = 0, peak = 0, at = null;
  for (let i = 0; i < v.length; i++) {
    const x = v[i];
    if (!x) continue;
    nonzero++;
    signed += x;
    square += x * x;
    if (Math.abs(x) > Math.abs(peak)) {
      peak = x;
      at = i;
    }
  }
  return { signed, square, nonzero, peak, at };
}

// Save every proposal and receipt in order, including transfers too small
// to be felt. A frozen replay uses the same wells, not the same contents.
function observe(s, input) {
  const { brush, surface: f } = s, actions = [], contacts = [];
  const give = new Float64Array(f.n), take = give.slice(), net = new Float64Array(f.n * stride);
  const { begin, press } = brush;
  // Remove each canvas's common starting values before alternating.
  // This avoids counting cancellation noise in untouched places.
  const open = f.linear.slice(), oil = f.free.slice();
  const work = f.heads.map((h) => [h.end, h.spent]);
  brush.begin = function (head, volume) {
    actions.push({
      head: head.number,
      volume,
      load: this.loadWell?.id,
      wipe: this.returnWell?.id,
      tint: this.tint?.id,
      part: this.tint ? this.part : 0,
      path: [],
    });
    begin.call(this, head, volume);
  };
  brush.press = function (...args) {
    actions.at(-1).path.push(args);
    return press.apply(this, args);
  };
  f.observe = (i, g, t, p, moved) => {
    const out = f.loaded ? g / f.loaded : 0, back = f.mobile[i] ? t / f.mobile[i] : 0;
    give[i] += 50 * g;
    take[i] += 50 * t;
    for (let j = 0; j < stride; j++) {
      const k = stride * i + j;
      net[k] += 50 * (f.load[j] * out - f.mass[k] * back);
    }
    contacts.push([s.tools.current, i, p, g * 50, t * 50, moved]);
  };
  const before = f.strokes;
  s.apply(input.slice(), paintStep);
  delete f.observe;
  delete brush.begin;
  delete brush.press;
  assert.equal(actions.length, f.strokes - before);
  const heads = f.heads.map((h, i) => [work[i][0], h.end, h.spent - work[i][1]]);
  return {
    actions,
    contacts,
    heads,
    fields: {
      deliveryNL: give,
      pickupNL: take,
      netNL: net,
      freeNL: f.free.map((x, k) => 50 * (x - oil[k])),
      linear: f.linear.map((x, k) => x - open[k]),
      continuous: f.linear.map((x, k) => 255 * (x ** (1 / 2.1) - open[k] ** (1 / 2.1))),
      rgb: rgb(s),
    },
  };
}

function fixed(s, actions) {
  const { brush, surface: f } = s;
  f.rest(paintStep);
  for (const { head, volume, load, wipe, tint, part, path } of actions) {
    const h = f.heads[head];
    brush.loadWell = brush.box.wells[load];
    brush.returnWell = brush.box.wells[wipe];
    brush.tint = brush.box.wells[tint];
    brush.part = part;
    brush.begin(h, volume);
    for (const args of path) brush.press(...args);
    brush.end(h);
  }
}

function run(dir) {
  const { info, light, prepare } = recording(dir);
  const diff = Int16Array.from(light.A, (x, i) => x - light.B[i]);
  const [a, b] = prepare();
  assert.equal(a.surface.heads.length, 1536);
  const report = {
    painter: presentSource,
    node: process.version,
    source: info.revision,
    inputs: Object.fromEntries(Object.entries(info.receipts).filter(([k]) => k !== 'future')),
    difference: summary(diff),
    nullIntervention: !diff.some(Boolean),
    studios: {},
    audits: [],
  };
  const totals = { A: {}, B: {} };
  let script, original;
  const frozen = [];
  for (const [m, part] of parts.entries()) {
    const keys = m ? [part] : [];
    const copy = () => exchange(a, b, keys);
    const sham = exchange(a, a, keys);
    for (const s of [sham.left, sham.right]) s.apply(light.A.slice(), paintStep);
    assert.deepEqual(sham.left, sham.right);
    report.audits.push(sham.audit());
    const ordinary = copy(), released = copy(), repeat = copy(), forced = copy();
    for (const side of ['left', 'right']) {
      const i = corners[m] ^ (side === 'left' ? 0 : 7);
      const code = studios[i];
      const entry = report.studios[code] = {};
      assert.equal(hash(ordinary[side].color), hash(released[side].color));
      for (const [look, s] of [['A', ordinary[side]], ['B', released[side]]]) {
        const { actions, contacts, heads, fields } = observe(s, light[look]);
        script ??= actions;
        const receipt = gzipSync(JSON.stringify({ actions, contacts, heads }));
        writeFileSync(join(dir, code + look + '.json.gz'), receipt);
        entry[look] = {
          rgb: hash(fields.rgb),
          receipt: hash(receipt),
          strokes: actions.length,
          work: heads.reduce((sum, row) => sum + row[2], 0),
          contacts: contacts.length,
          misses: contacts.filter((x) => !x[5]).length,
          residues: contacts.filter((x) => !x[5] && (x[3] || x[4])).length,
          deliveryNL: summary(fields.deliveryNL).signed,
          pickupNL: summary(fields.pickupNL).signed,
        };
        for (const [key, v] of Object.entries(fields)) {
          const sum = totals[look][key] ??= new Float64Array(v.length);
          for (let j = 0; j < v.length; j++) sum[j] += sign[i] * v[j];
        }
      }
      repeat[side].apply(light.A.slice(), paintStep);
      assert.deepEqual(ordinary[side], repeat[side]);
      fixed(forced[side], script);
      if (!i) {
        assert.deepEqual(ordinary[side].surface.linear, forced[side].surface.linear);
        assert.deepEqual(ordinary[side].color, forced[side].color);
      }
      frozen[i] = hash(forced[side].surface.linear);
    }
    for (const room of [ordinary, released, repeat, forced]) report.audits.push(room.audit());
    if (!m) original = ordinary;
  }
  // Changing the hand alone under the frozen script has zero effect.
  assert.deepEqual(frozen.slice(0, 4), frozen.slice(4));
  report.fixed = frozen;
  for (const [s, side] of [[a, 'left'], [b, 'right']]) {
    s.apply(light.A.slice(), paintStep);
    assert.deepEqual(original[side], s);
  }
  report.contrast = {};
  for (const [key, x] of Object.entries(totals.A)) {
    const y = totals.B[key];
    report.contrast[key] = { A: summary(x), B: summary(y), change: summary(x.map((v, i) => v - y[i])) };
  }
  writeFileSync(join(dir, 'first-look.json'), JSON.stringify(report, null, 2) + '\n');
  console.log(info.mark.settings.profile, report.difference, report.contrast);
}
if (import.meta.main) run(process.argv[2]);
