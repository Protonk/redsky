import assert from 'node:assert/strict';
import { coast } from '../site/shore.js';
import { face, release } from '../site/studies/column.js';
import { columnRate, ds, nx, poolStep } from '../site/pool.js';
import { fastMean, slowMean, surfaceVelocity } from '../site/vendor/motion.js';

const near = (x, y, eps = 1e-13) => assert.ok(Math.abs(x - y) < eps, x + ' vs ' + y);
const shore = coast(61);
for (const t of [0, 1e-18]) {
  near(slowMean(t), 1);
  near(fastMean(t), 1);
}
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
    assert.equal(initial[j].lastMean, null);
    const t = columnRate * poolStep / h ** 2;
    // Independent numerical integration of all three signed modes.
    let integrated = 0, fading = 0;
    const count = 1024;
    for (let n = 0; n <= count; n++) {
      const weight = n === 0 || n === count ? 1 : n % 2 ? 4 : 2;
      for (const [k, v] of coefficients.entries()) {
        const value = weight * v * Math.exp(-((2 * k + 1) ** 2) * t * n / count);
        integrated += value;
        fading += value * Math.exp(-(1 - n / count) * poolStep / .8);
      }
    }
    near(now[j].lastMean, integrated / (3 * count));
    for (const i of [face, face + 1]) {
      const drift = fading / (3 * count) * poolStep / 2;
      near(pair[j].read(i).surfaceMean[0], now[j].lastMean / 2);
      near(pair[j].read(i).surface[0], now[j].top / 2);
      near(pair[j].driftX[i], drift);
      near(pair[j].driftZ[i], 0);
    }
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
// Equal face velocities across a slope. Mutate resting depths after construction
// so even a cached reconstruction must agree with the current wet graph.
for (const slope of [0, .05]) {
  const { pair: [p] } = release({ height: () => -.2, edge: () => -1 }, 0, 0);
  for (const offset of [1, nx]) {
    p.depth[face - offset] -= slope;
    p.depth[face + offset] += 2 * slope;
    const [m, s, q] = offset === 1 ? [p.mx, p.sx, p.qx] : [p.mz, p.sz, p.qz];
    for (const i of [face - offset, face]) {
      const h = (p.depth[i] + p.depth[i + offset]) / 2;
      m[i] = .02 * h;
      s[i] = -.01 * h;
      q[i] = .003 * h;
    }
  }
  const reading = p.read(face);
  for (const axis of [0, 1]) {
    near(reading.upper[axis], .01);
    near(reading.lower[axis], .03);
    near(reading.surface[axis], surfaceVelocity(.02, -.01) + 8 * .003);
  }
  const wall = p.wet[0];
  assert.equal(p.depth[wall - 1], 0);
  assert.equal(p.depth[wall - nx], 0);
  p.mx[wall] = p.mz[wall] = .004;
  p.step();
  for (const [axis, offset, top, fading] of [[0, 1, p.topX, p.fadingX], [1, nx, p.topZ, p.fadingZ]]) {
    assert.ok(top[wall] > 0);
    near(p.read(wall).surfaceMean[axis], top[wall] / .4);
    near(p.read(wall).drift[axis], poolStep * fading[wall] / .4);
    near(p.read(face).surfaceMean[axis], top[face] / (.4 + 2 * slope) + top[face - offset] / (.4 - slope));
    near(
      p.read(face).drift[axis],
      poolStep * (fading[face] / (.4 + 2 * slope) + fading[face - offset] / (.4 - slope)),
    );
  }
}
// A single cosine decays at exactly the rate of the memory. Its
// weighted integrand is constant. Include a previous displacement.
for (const k of [1, 3]) {
  const h = k * Math.sqrt(columnRate * .8);
  const { pair: [p] } = release({ height: () => -h, edge: () => -1 }, 0, 0);
  const m = 2 * Math.sin(k * Math.PI / 2) / (k * Math.PI);
  p.mx[face] = h * m;
  p.sx[face] = h * (4 * Math.sin(k * Math.PI / 4) / (k * Math.PI) - m);
  p.driftX[face] = .1;
  p.step();
  near(p.driftX[face], Math.exp(-poolStep / .8) * (.1 + poolStep / 2));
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
