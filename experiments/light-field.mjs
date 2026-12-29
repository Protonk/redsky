import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { LightField } from '../site/light-field.js';
import { opening, sitting } from '../site/studies/section.js';

const record = JSON.parse(readFileSync(new URL('../site/studies/records/section-sky.json', import.meta.url)));
const close = (x, y, eps = 2e-12) => assert.ok(Math.abs(x - y) < eps, x + ' vs ' + y);
const slab = {
  width: 12,
  height: 8,
  level: 4,
  spacing: .03,
  bed: Array(12).fill(-.12),
  albedo: Array(36).fill(0),
  tilt: Array(12).fill(0),
  bins: 12,
  index: 1.333,
  loss: [0, 0, 0],
};
const dark = new LightField(slab);
for (let i = 0; i < 10; i++) dark.step();
assert.ok(Object.values(dark.account()).flat().every((x) => x === 0));
assert.throws(() => dark.step([-1]), RangeError);
assert.throws(() => new LightField({ ...slab, albedo: Array(36).fill(1.1) }), RangeError);

// Flux through each face is proportional to n cos(theta) d theta.
// Speed is 1/n. Thus the uniform-density equilibrium has n² energy
// per angle in a planar cell. The middle rows cannot see the ends yet.
for (let i = 0; i < dark.material.length; i++) {
  if (dark.material[i] === 2) dark.first.fill(slab.index ** 2, i * dark.stride, (i + 1) * dark.stride);
  else dark.first.fill(1, i * dark.stride, (i + 1) * dark.stride);
}
const initial = dark.first.slice();
dark.step();
for (let y = 1; y < slab.height - 1; y++) {
  for (let x = 1; x < slab.width - 1; x++) {
    const k = (x + y * slab.width) * dark.stride;
    for (let j = 0; j < dark.stride; j++) close(dark.first[k + j] + dark.under[k + j], initial[k + j]);
  }
}

// A grazing, upward band entirely beyond the critical angle reaches
// the interface from below. Newly turned light stays at that face
// until the next step, even though its new direction points down.
const grazing = new LightField(slab);
const from = (3 * slab.width + 5) * grazing.stride;
grazing.returned[from] = 1;
grazing.step();
const share = .625 * grazing.directions[0].y / slab.index;
close(grazing.under[from + 3 * slab.bins], share);
close(grazing.account().turned[0], share);
close(grazing.account().internal[0], share);
close(grazing.account().flight[0], 1);
assert.equal(grazing.account().emerged[0], 0);

// A single incoming bin. Test displacement, then loss in water without
// contact, and finally repeated visits with and without diffuse return.
const water = new LightField({ ...slab, loss: [.34, .0565, .00922] });
const start = (2 * slab.width + 4) * water.stride;
water.first.fill(1, start, start + 3);
water.step();
const inv = water.account();
for (let b = 0; b < 3; b++) {
  const survive = Math.exp(-[.34, .0565, .00922][b] * water.travel / slab.index);
  close(inv.flight[b], survive);
  close(inv.water[b], 1 - survive);
  close(
    water.first[start - 3 * slab.bins * 2 + b],
    survive * .625 * Math.abs(water.directions[0].x) / slab.index,
  );
}
for (const colour of [0, 1]) {
  const field = new LightField({ ...slab, albedo: Array(36).fill(colour) });
  const source = new Float64Array(36);
  source[3 * 5] = 1;
  field.step(source);
  for (let i = 0; i < 170; i++) field.step();
  const a = field.account();
  close(a.input[0], slab.spacing * slab.width);
  assert.ok(a.hit[0] > 0);
  assert.ok(Object.values(a).every(([r, g, b]) => Number.isFinite(r) && g === 0 && b === 0));
  if (colour) {
    assert.equal(a.stone[0], 0);
    assert.ok(a.emerged[0] > 0 && a.again[0] > 0 && a.internal[0] > 0 && a.fromStone[0] > 0);
  } else {
    for (const key of ['emerged', 'again', 'internal', 'fromStone', 'turned', 'afterTurn']) {
      assert.equal(a[key][0], 0);
    }
  }
  close(a.error[0], 0);
}

const world = opening();
const report = [], arrivals = [];
function trial(width, bins, medium = 'clear', grey = false, flat = false) {
  const { field, step, seconds } = sitting(world, record, { width, bins, medium, grey, flat });
  let maxError = 0;
  for (let k = 0; k < 600 / seconds; k++) {
    step();
    if ((k + 1) % 8 === 0) {
      const a = field.account();
      for (let b = 0; b < 3; b++) maxError = Math.max(maxError, Math.abs(a.error[b]) / a.input[b]);
    }
  }
  const a = field.account();
  assert.ok(maxError < 1e-10);
  assert.ok(
    field.first.every((x) => x >= 0 && Number.isFinite(x)) &&
      field.returned.every((x) => x >= 0 && Number.isFinite(x)) &&
      field.under.every((x) => x >= 0 && Number.isFinite(x)),
  );
  assert.ok(a.again.every((x) => x > 0) && a.internal.every((x) => x > 0));
  for (let b = 0; b < 3; b++) {
    assert.ok(a.afterTurn[b] > 0 && a.afterTurn[b] < a.turned[b] && a.afterTurn[b] < a.emerged[b]);
  }
  const percent = (v) => v.map((x, i) => +(100 * x / a.input[i]).toFixed(3));
  const label = [width + '×' + width / 4, 2 * bins, medium, grey ? 'grey' : flat ? 'flat' : 'shale'].join(
    ' ',
  );
  report.push({
    label,
    emerged: percent(a.emerged),
    water: percent(a.water),
    afterTurn: a.afterTurn.map((v, i) => +(100 * v / a.emerged[i]).toFixed(3)),
    maxError: maxError.toExponential(2),
  });
  // Compare arrivals in the first and second ten minutes. Restrict
  // the denominator to the observed window. Light is still in flight.
  for (let k = 0; k < 600 / seconds; k++) step();
  const end = field.account();
  const fraction = (x, y) => x.map((v, i) => +(100 * v / y[i]).toFixed(3));
  const up = fraction(a.emerged, end.emerged), turned = fraction(a.afterTurn, end.afterTurn);
  const late = fraction(
    end.afterTurn.map((v, i) => v - a.afterTurn[i]),
    end.emerged.map((v, i) => v - a.emerged[i]),
  );
  arrivals.push({ label, up, turned, late });
  for (let i = 0; i < 3; i++) {
    assert.ok(turned[i] > 0 && turned[i] < up[i] && up[i] < 100);
    assert.ok(Math.abs(end.error[i]) / a.input[i] < 1e-10);
    close(a.input[i], end.input[i]);
  }
  return a;
}
const base = trial(128, 16);
const coarse = trial(64, 16);
const few = trial(128, 8);
const many = trial(128, 32);
const fine = trial(256, 16);
const neutral = trial(128, 16, 'clear', true);
const pool = trial(128, 16, 'pool');
const flat = trial(128, 16, 'clear', false, true);
console.table(report);
console.log(
  'Percent of twenty-minute returns already through at ten (all, after a turn), then percent of late returns after a turn.',
);
console.table(arrivals);
console.log(
  'Effect of held pool normals on ten-minute return versus flat (%)',
  base.emerged.map((v, i) => 100 * (v / flat.emerged[i] - 1)),
);
assert.notDeepEqual(flat.emerged, base.emerged);
for (const run of [coarse, few, many, fine, base]) {
  assert.ok(run.input[2] > run.input[0] && run.emerged[0] > run.emerged[2]);
  for (let b = 0; b < 3; b++) close(run.input[b], base.input[b]);
}
assert.ok(neutral.emerged[0] < neutral.emerged[2]);
assert.ok(pool.water.every((e, b) => e > base.water[b]));
console.log('Slab equilibrium, dark field, diffuse returns and the held Ledge section passed.');
