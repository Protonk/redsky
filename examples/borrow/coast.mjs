import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { coastFace, pressureKick } from '@protonk/redsky/water';
import { bedReturn, hemisphere } from '@protonk/redsky/light';

// Half a metre deep, a centimetre uphill over one cell. Initial
// contrast in m²/s, zero stress and fifth mode. Head lowers the mean.
const depth = 0.5;
const pressure = pressureKick([0, 0.01], 0, 1, depth);
function coast(contrast) {
  const m = [0], s = [contrast], top = [], fading = [];
  coastFace(m, s, [0], top, fading, 0, depth, 0, pressure);
  const height = (1 / 60) / 0.08 * m[0];
  return { mean: m[0], shear: s[0], top: top[0], fading: fading[0], height };
}
const low = coast(0).height;
const { mean, shear, top, fading, height } = coast(0.1);
assert(pressure < mean && mean < 0);
assert(low < height);

const rule = hemisphere();
const c = rule(depth, 0.25); // extinction in inverse metres
const response = bedReturn(0.5, c);
assert(0 < response && response < 0.5);
assert(Math.abs(bedReturn(1, rule(depth, 0)) - 1) < 1e-12);
assert.throws(() => bedReturn(1, { sky: 0, back: 1 }), RangeError);

const row = readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const values = [low, mean, shear, top, fading, height, height - low, c.sky, c.back, response];
assert.equal(row.length, values.length);
// Absolute regression tolerance for these sub-unit readings, allowing
// roundoff across 256 midpoint terms. Both clients use the same grid.
values.forEach((x, i) => assert(Math.abs(x - row[i]) < 1e-12, `${x} vs ${row[i]}`));
console.log('receiving heights (m)', low, height, 'bed response', response);
