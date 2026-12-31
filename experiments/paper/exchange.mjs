// At a common exposure boundary, exchange complete parts of two prepared B
// studios. No original state is returned or mutated. Purchases stay on the
// books of the studio that made them, so use audit() after the intervention.
import assert from 'node:assert/strict';
import { capacity, oil, stride } from '../../site/paint.js';
import { makeFilm, Studio } from '../../site/studio.js';
import { fork } from '../../site/soundings/state.js';

const film = [
  'tooth',
  'mass',
  'setMass',
  'mobile',
  'dry',
  'free',
  'base',
  'linear',
  'color',
  'under',
  'direction',
  'previous',
  'height',
  'rate',
  'lastMove',
  'lastSet',
  'drySpots',
];
const kit = ['tray', 'reserveFree', 'cup', 'stock', 'load'];
const charge = ['mass', 'volume', 'free', 'well'];
const travel = ['end', 'cursor', 'credit', 'spent', 'preparation'];
const counters = ['wipes', 'dips', 'continued', 'failed', 'mixTime', 'blends'];

function compatible(a, b) {
  for (const s of [a, b]) {
    // Hand-prepared drawdowns can have paid contacts before their first exposure.
    assert.ok(s instanceof Studio && s.mode === 'B' && s.surface.contacts > 0, 'Need two prepared B studios');
    assert.ok(!s.surface.transfers && !s.surface.observe, 'Detach observers first');
  }
  for (const key of ['w', 'h', 'hand', 'reach', 'frames', 'prehistory']) assert.equal(a[key], b[key], key);
  assert.deepEqual(a.rule, b.rule);
  const x = a.surface, y = b.surface;
  for (const key of ['time', 'prime', 'temperature', 'thermal']) assert.equal(x[key], y[key], key);
  assert.deepEqual(x.hand, y.hand);
  assert.equal(x.heads.length, y.heads.length);
  x.heads.forEach((head, i) => assert.deepEqual(head.sites, y.heads[i].sites, 'Different starting sites'));
}

// Shared references are essential inside a studio. Check the owners of both
// views and their backing buffers, including stale well pointers and scratch.
function separate(...roots) {
  const owner = new WeakMap();
  function visit(value, id) {
    if (!value || typeof value !== 'object') return;
    if (owner.has(value)) {
      assert.equal(owner.get(value), id, 'Shared state across studios');
      return;
    }
    owner.set(value, id);
    if (ArrayBuffer.isView(value)) visit(value.buffer, id);
    else for (const child of Object.values(value)) visit(child, id);
  }
  roots.forEach(visit);
}

// Compare the ledger against actual charges and stocks. Also check each
// location's stated volume and that free oil is a subset of the oil there.
// The accounting unit is a 50 μm coat over 1 mm², or 50 nL.
function inventory(studio) {
  const { surface: f, brush } = studio, { wells } = brush.box;
  const { tools, mind, easel } = studio;
  if (tools) {
    assert.ok(
      tools.aim === mind.aim && tools.light === mind.light && tools.face === easel.face,
      'Detached reading',
    );
    tools.slots.forEach((slot, i) => assert.equal(slot.def, studio.rule.tools[i]));
  }
  assert.ok(brush.f === f && brush.box.f === f, 'Detached canvas');
  assert.ok(
    f.load === brush.station && f.loaded === 0 && f.loadFree === 0 && f.load.every((v) => v === 0),
    'Exchange only between strokes',
  );
  const checkWell = (w) => assert.ok(wells[w.id] === w, 'Wrong box');
  for (const well of [brush.loadWell, brush.returnWell, brush.tint]) if (well) checkWell(well);

  const blank = () => new Float64Array(stride);
  const wet = blank(), set = blank(), held = blank(), tray = blank();
  let error = 0;
  function count(values, start, totals, amount, free) {
    let total = 0;
    for (let j = 0; j < stride; j++) {
      const v = values[start + j];
      total += v;
      totals[j] += v;
      error = Math.max(error, -v);
    }
    error = Math.max(error, Math.abs(total - amount), -free, free - values[start + oil]);
  }
  for (let i = 0; i < f.n; i++) {
    count(f.mass, i * stride, wet, f.mobile[i], f.free[i]);
    count(f.setMass, i * stride, set, f.dry[i], 0);
  }
  for (const head of f.heads) {
    checkWell(head.well);
    count(head.mass, 0, held, head.volume, head.free);
    error = Math.max(error, head.volume - capacity);
  }
  for (let i = 0; i < f.reserveFree.length; i++) {
    const w = wells[i];
    if (w) assert.ok(w.id === i && w.k === i * stride, 'Moved well address');
    count(f.tray, i * stride, tray, w?.v ?? 0, f.reserveFree[i]);
  }
  const rows = studio.account().rows;
  rows.forEach((r, j) => {
    error = Math.max(
      error,
      Math.abs(wet[j] - r.mobile),
      Math.abs(set[j] - r.set),
      Math.abs(tray[j] - r.cup),
      Math.abs(held[j] - r.brush),
      -r.stock,
    );
  });
  return { rows, storesNL: 50 * error };
}

function balance(a, b, netNL) {
  let leftNL = 0, rightNL = 0, jointNL = 0;
  for (let j = 0; j < stride; j++) {
    const x = a.rows[j].error * 50, y = b.rows[j].error * 50;
    leftNL = Math.max(leftNL, Math.abs(x + netNL[j]));
    rightNL = Math.max(rightNL, Math.abs(y - netNL[j]));
    jointNL = Math.max(jointNL, Math.abs(x + y));
  }
  const result = { leftNL, rightNL, jointNL, storesNL: Math.max(a.storesNL, b.storesNL) };
  for (const [name, value] of Object.entries(result)) {
    if (!(value <= .001)) throw Error('Material discrepancy ' + name + ' = ' + value);
  }
  return result;
}

function swap(a, b, keys) {
  for (const key of keys) [a[key], b[key]] = [b[key], a[key]];
}

export function exchange(a, b, parts = []) {
  compatible(a, b);
  assert.ok(
    Array.isArray(parts) && new Set(parts).size === parts.length &&
      parts.every((p) => ['film', 'kit', 'mind'].includes(p)),
    'Choose distinct parts',
  );
  const x = inventory(a), y = inventory(b);
  balance(x, y, new Float64Array(stride));
  // Compute the signed shipment into the left studio BEFORE moving anything.
  const cargo = (r) =>
    (parts.includes('film') ? r.deposited : 0) +
    (parts.includes('kit') ? r.cup + r.brush + r.stock : 0);
  const netNL = Object.freeze(x.rows.map((r, j) => 50 * (cargo(y.rows[j]) - cargo(r))));
  const left = fork(a), right = fork(b);
  const f = left.surface, g = right.surface;
  if (parts.includes('film')) swap(f, g, film);
  if (parts.includes('kit')) {
    // The well lookup, last well, ferrule charge and free binder travel
    // together. Actual strokes and purchases remain in the local history.
    swap(f, g, kit);
    swap(left, right, ['brush']);
    swap(left.brush, right.brush, counters);
    left.brush.f = left.brush.box.f = f;
    right.brush.f = right.brush.box.f = g;
    f.heads.forEach((head, i) => swap(head, g.heads[i], charge));
  }
  if (parts.includes('mind')) {
    // The last look and memories of missed strokes belong to the hand.
    // Keep each instrument connected to its own light and its own rule.
    swap(left, right, ['mind', 'easel']);
    if (left.tools) swap(left, right, ['tools', 'rule']);
    f.heads.forEach((head, i) => swap(head, g.heads[i], travel));
  }
  separate([a, b], left, right);
  function audit() {
    separate(left, right);
    return balance(inventory(left), inventory(right), netNL);
  }
  audit();
  return { left, right, netNL, audit };
}

// Small deterministic checks. A and B here are two histories of the
// continuing hand. No external tape, browser or file writes are needed.
function selfTest() {
  const w = 26, h = 17;
  const light = (frame) =>
    Uint8Array.from(
      { length: 4 * w * h },
      (_, i) => 35 + (Math.floor(i / 16) * 13 + frame * (i % 4 + 1) * 17) % 185,
    );
  function prepare(start) {
    const studio = makeFilm(w, h, 'B', undefined, 'following', 19, 'overlap', 5);
    for (let i = 0; i < 24; i++) studio.apply(light(start + i), 1 / 15, i < 5 ? i : -1);
    return studio;
  }
  const a = prepare(0), b = prepare(17), originals = [fork(a), fork(b)];
  assert.notDeepEqual(a.surface.base, b.surface.base);
  assert.notDeepEqual(a.surface.tray, b.surface.tray);
  assert.notDeepEqual(a.mind.recent, b.mind.recent);

  function compare(s, canvas, box, hand) {
    for (const key of film) assert.deepEqual(s.surface[key], canvas.surface[key], key);
    for (const key of kit) assert.deepEqual(s.surface[key], box.surface[key], key);
    assert.deepEqual(s.brush.box.wells, box.brush.box.wells);
    assert.deepEqual(s.mind, hand.mind);
    assert.deepEqual(s.easel, hand.easel);
    assert.deepEqual(s.tools, hand.tools);
    s.surface.heads.forEach((head, i) => {
      for (const key of charge) assert.deepEqual(head[key], box.surface.heads[i][key], key);
      for (const key of travel) assert.equal(head[key], hand.surface.heads[i][key], key);
    });
  }
  // Eight combinations from four pairs. The complementary exchange,
  // read from the other seat, must have the same entire future state
  // except for the receipts of past work and supply.
  const all = ['film', 'kit', 'mind'];
  for (let mask = 0; mask < 4; mask++) {
    const select = (i) => !!(mask & (1 << i));
    const p = exchange(a, b, all.filter((_, i) => select(i)));
    const q = exchange(a, b, all.filter((_, i) => !select(i)));
    compare(p.left, select(0) ? b : a, select(1) ? b : a, a);
    compare(p.right, select(0) ? a : b, select(1) ? a : b, b);
    for (const s of [p, q]) {
      assert.deepEqual(s.left.surface.supplied, a.surface.supplied);
      assert.deepEqual(s.right.surface.supplied, b.surface.supplied);
      for (let i = 1; i <= 16; i++) {
        const input = light(91 + i);
        s.left.apply(input, 1 / 15);
        s.right.apply(input, 1 / 15);
      }
      s.audit();
    }
    compare(p.left, q.right, q.right, q.right);
    compare(p.right, q.left, q.left, q.left);
    if (!mask) {
      // Untouched continuation against the no-exchange sham, byte for byte.
      const expected = [fork(a), fork(b)];
      for (let i = 1; i <= 16; i++) for (const s of expected) s.apply(light(91 + i), 1 / 15);
      assert.deepEqual([p.left, p.right], expected);
    }
  }
  assert.deepEqual([a, b], originals);
  const sham = exchange(a, a, all);
  assert.deepEqual(sham.left, sham.right);
  assert.ok(sham.netNL.every((x) => x === 0));

  // Moving a supply receipt to the wrong studio leaves the joint total
  // unchanged. Require the individual books to catch it.
  const bad = exchange(a, b, ['film']);
  bad.left.surface.supplied[0] += .1;
  bad.right.surface.supplied[0] -= .1;
  assert.throws(bad.audit, /leftNL/);
  sham.left.mind.recent = sham.right.mind.recent.subarray();
  assert.throws(sham.audit, /Shared state/);
  const broken = exchange(a, b, ['kit']);
  broken.left.surface.tray[0] += .1;
  assert.throws(broken.audit, /storesNL/);
  const detached = exchange(a, b, ['mind']);
  detached.left.tools.aim = detached.left.tools.aim.slice();
  assert.throws(detached.audit, /Detached reading/);
  assert.throws(() => exchange(a, b, ['kit', 'kit']), /distinct/);
  const future = fork(a);
  future.apply(light(33), 1 / 15);
  assert.throws(() => exchange(a, future), /frames/);
  console.log('Exchange passed. Independent stores, unchanged inputs, shams and complementary futures.');
}

if (import.meta.main) selfTest();
