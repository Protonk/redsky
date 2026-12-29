import assert from 'node:assert/strict';
import { angles, interfaceRows, passage } from '../site/refraction.js';

const close = (x, y) => assert.ok(Math.abs(x - y) < 2e-13, x + ' vs ' + y);
const water = 1.333;
close(passage(1, water, 0), 1 - ((water - 1) / (water + 1)) ** 2);
close(passage(water, 1, 1.15), 0);
for (const p of [.09, .23, .71, .994]) close(passage(1, water, p), passage(water, 1, p));
for (const n of [4, 8, 16, 32, 64]) {
  const into = interfaceRows(n, 1, water), out = interfaceRows(n, water, 1);
  const same = interfaceRows(n, 1, 1);
  const flux = (row, k) => row.span * (row.parts.find((a) => a.cross && a.k === k)?.fraction ?? 0);
  let trapped = 0;
  for (let i = 0; i < n; i++) {
    close(flux(same[i], i), same[i].span);
    trapped += out[i].span * out[i].totalInternal;
    for (let j = 0; j < n; j++) close(flux(into[i], j), flux(out[j], i));
  }
  close(trapped, 2 * (water - 1));
  const boundaries = angles(n);
  for (const tilt of [-.019, 0, .006, .021]) {
    for (const [a, b] of [[1, water], [water, 1]]) {
      const rows = interfaceRows(n, a, b, tilt);
      for (const [i, row] of rows.entries()) {
        assert.ok(row.span > 0 && row.totalInternal >= 0 && row.totalInternal <= 1 + 1e-14);
        close(row.parts.reduce((s, p) => s + p.fraction, 0), 1);
        for (const p of row.parts) {
          assert.ok(p.fraction >= 0 && p.k >= 0 && p.k < n);
          if (p.cross && tilt === 0) {
            assert.ok(b * Math.sin(boundaries[p.k]) <= a * Math.sin(boundaries[i + 1]) + 1e-14);
            assert.ok(b * Math.sin(boundaries[p.k + 1]) >= a * Math.sin(boundaries[i]) - 1e-14);
          }
        }
      }
    }
  }
}
assert.throws(() => interfaceRows(8, 1, water, .3), RangeError);
console.log('Reciprocal flat-interface flux, critical intervals and tilted splits passed.');
