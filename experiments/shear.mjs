import assert from 'node:assert/strict';
import { coast, depth, transmit } from '../site/studies/shear.js';
import { columnRate } from '../site/pool.js';

// Read the two amplitudes independently. The mean is zero, so b = 3a.
// The integral over the upper half then determines a. Quadrature of
// velocity is deliberately separate from the emitted exponential means.
const a = .035 * Math.PI / (4 * Math.SQRT2);
const k = Math.PI / (2 * depth);
const near = (x, y, eps) => assert.ok(Math.abs(x - y) < eps, x + ' ≠ ' + y);
for (const seconds of [0, 1e-9, 1 / 15, .5, 2, 4]) {
  const flow = coast(seconds), mirror = coast(seconds, true);
  for (let j = 0; j <= 32; j++) {
    const z = j * depth / 32;
    const n = 4096;
    let sum = 0;
    for (let i = 0; i < n; i++) {
      const t = columnRate * seconds * (i + .5) / n / depth ** 2;
      sum += a * Math.exp(-t) * Math.cos(k * z) + 3 * a * Math.exp(-9 * t) * Math.cos(3 * k * z);
    }
    near(flow.travel(z), seconds * sum / n, 4e-9);
    const h = 1e-6;
    near(flow.slope(z), (flow.travel(z + h) - flow.travel(z - h)) / (2 * h), 1e-9);
    near(flow.travel(z), -mirror.travel(z), 1e-15);
    near(flow.slope(z), -mirror.slope(z), 1e-15);
  }
  near(flow.travel(depth), 0, 1e-15);
  near(flow.slope(0), 0, 1e-15);
}
const section = (t) => transmit(new Float32Array(320 * 144 * 4), 320, 144, coast(t));
const lamp = section(0), bent = section(2);
assert.notDeepEqual(lamp, bent);
assert.ok(bent.every((x) => Number.isFinite(x) && x > 0));
console.log('Column travel, depth derivative, reversal and transmitted light checked.');
