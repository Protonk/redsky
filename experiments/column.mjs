import assert from 'node:assert/strict';
import { coast } from '../site/shore.js';
import { face, release } from '../site/studies/column.js';
import { columnRate, ds, poolStep } from '../site/pool.js';

const near = (x, y, eps = 1e-13) => assert.ok(Math.abs(x - y) < eps, x + ' vs ' + y);
const shore = coast(61);
for (const contrast of [-.12, 0, .12]) {
  const { initial, now, prediction, pair } = release(shore, 1, contrast);
  near(initial[0].energy, initial[1].energy);
  near(initial[0].m, initial[1].m);
  near(initial[0].s, initial[1].s);
  near(now[1].height - now[0].height, prediction);
  if (contrast) {
    assert.ok(initial[0].top * initial[1].top < 0);
    assert.ok(prediction !== 0);
  }
  // Independent projection of the three actual cosine integrals.
  for (let j = 0; j < 2; j++) {
    const { coefficients, h } = initial[j];
    const t = columnRate * poolStep / h ** 2;
    for (const time of [0, t]) {
      const [a, b, c] = coefficients.map((v, i) => v * Math.exp(-((2 * i + 1) ** 2) * time));
      const mean = 2 / Math.PI * (a - b / 3 + c / 5);
      const upper = 4 / Math.PI *
        (a * Math.sin(Math.PI / 4) + b * Math.sin(3 * Math.PI / 4) / 3 + c * Math.sin(5 * Math.PI / 4) / 5);
      const reading = time ? now[j] : initial[j];
      near(reading.m, mean);
      near(reading.s, upper - mean);
      near(reading.top, a + b + c);
      if (time) near(reading.height, h * mean * poolStep / ds);
    }
    near(pair[j].eta[face], -now[j].height);
    assert.ok(now[j].energy <= initial[j].energy);
    for (let k = 0; k < 599; k++) pair[j].step();
    near(pair[j].inspect().error, 0, 1e-12);
  }
  if (!contrast) assert.deepEqual(pair[0].eta, pair[1].eta);
}
const a = release(shore, 20, .12), b = release(shore, 20, -.12);
for (let i = 0; i < 2; i++) {
  const drift = a.pair[i].read(face).drift[0];
  assert.ok(drift !== 0);
  near(drift, -b.pair[i].read(face).drift[0]);
}
console.log(
  'Equal energy, independent modal projection, receiver, signed displacement and closed inventory passed.',
);
