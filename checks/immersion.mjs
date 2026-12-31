import assert from 'node:assert/strict';
import { passage } from '../site/refraction.js';
import { bedReturn, hemisphere, scatteringRatio, soaked, waterIndex } from '../site/immersion.js';

const close = (x, y, d = 2e-12) => assert.ok(Math.abs(x - y) < d, x + ' vs ' + y);
const test = hemisphere(), fine = hemisphere(4096);
assert.throws(() => test(-1, 1), RangeError);
assert.throws(() => scatteringRatio(2), RangeError);
assert.throws(() => bedReturn(1, { sky: 0, back: 1 }), RangeError);
const gap = 2 ** -53;
assert.throws(() => bedReturn(1, { sky: 2 ** -40, back: 1 - gap }), RangeError);
assert.equal(bedReturn(1, { sky: gap / 2, back: 1 - gap }), .5);
assert.equal(bedReturn(1, { sky: gap * (1 + 1e-13), back: 1 - gap }), 1);
assert.equal(bedReturn(1, hemisphere(128, 1e5)(1, 0)), 1);
close(hemisphere(8, 1)(0, 0).sky, 1);
const grazing = hemisphere(128, 1 + Number.EPSILON);
for (const cavity of [grazing(0, 1), grazing(1, 0)]) {
  close(cavity.sky + cavity.back, 1);
  close(bedReturn(1, cavity), 1);
}
const clear = test(0, .34);
close(clear.sky + clear.back, 1);
close(bedReturn(1, clear), 1);
let flux = 0;
for (let i = 0; i < 8192; i++) {
  const u = (i + .5) / 8192;
  flux += 2 * u * passage(1, waterIndex, Math.sqrt(1 - u * u)) / 8192;
}
close(flux, waterIndex ** 2 * clear.sky, .00025);

for (const k of [.00922, .0565, .34, 1.39, 1.68, 2.8]) {
  let previous = 1;
  for (const d of [0, .001, .03, .1, .25, .4]) {
    const a = test(d, k), ref = fine(d, k);
    assert.ok(a.sky + a.back <= previous + 1e-12);
    previous = a.sky + a.back;
    close(a.sky, ref.sky, .00015);
    close(a.back, ref.back, .0005);
    for (let j = 0; j <= 20; j++) {
      const r = j / 20, full = bedReturn(r, a);
      assert.ok(full >= 0 && full <= r + 1e-12);
      let sum = 0;
      for (let i = 0; i < 16; i++) {
        close(full - sum, full * (r * a.back) ** i);
        sum = r * (a.sky + a.back * sum);
      }
    }
  }
}
for (let j = 0; j <= 100; j++) {
  const r = j / 100;
  let last = r;
  for (const v of [0, .01, .25, .5, 1]) {
    const ratio = scatteringRatio(v), m = soaked(r, ratio);
    assert.ok(m >= 0 && m <= last + 1e-12);
    if (m) close((1 - m) ** 2 / (2 * m) * ratio, (1 - r) ** 2 / (2 * r));
    last = m;
  }
}
console.log('Pore scattering, projected angular measure, diffuse recycling and white equilibrium passed.');
