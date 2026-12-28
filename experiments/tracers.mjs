// Paired ordinary trials, fixed in docs/pollen.md before the first run.
// Neither the markers nor the deposited area affect light or water here.
import assert from 'node:assert/strict';
import { columnRate, ds, nx, Pool, poolStep as dt } from '../site/pool.js';
import { Pollen } from '../site/pollen.js';
import { surfaceVelocity } from '../site/vendor/motion.js';
import { World } from '../site/world.js';

const sum = (arr) => arr.reduce((s, x) => s + x, 0);
const square = (a, b) => a * a + b * b;

// Modify outputs of the original face update before the height
// calculation. Pressure is live on every copy.
function variant(initial, name) {
  const p = Object.assign(Object.create(Pool.prototype), structuredClone(initial));
  const directions = {};
  for (const stride of [1, nx]) {
    const edges = directions[stride] = [];
    const contrast = stride === nx ? p.sz : p.sx;
    for (const i of p.wet) {
      if (!p.depth[i + stride]) continue;
      const h = (p.depth[i] + p.depth[i + stride]) / 2, t = columnRate * dt / (h * h);
      if (name === 'lower' || name === 'higher') {
        contrast[i] += h * (name === 'lower' ? -1 : 1) * 1e-12;
      }
      edges.push({
        i,
        h,
        U: 0,
        V: 0,
        slow: Math.exp(-t),
        fast: Math.exp(-9 * t),
        cos: Math.cos(t),
        sin: Math.sin(t),
      });
    }
  }
  if (name === 'lower' || name === 'higher') return p;
  p.faces = (stride, m, s, wind) => {
    const edges = directions[stride];
    for (const e of edges) {
      const i = e.i, impulse = wind[i] * dt;
      e.U = m[i] + impulse - 9.81 * dt * e.h * (p.eta[i + stride] - p.eta[i]) / ds;
      e.V = s[i] + impulse;
    }
    Pool.prototype.faces.call(p, stride, m, s, wind);
    for (const { i, U, V, slow, fast, cos, sin } of edges) {
      const x = m[i], z = s[i];
      if (name === 'separate') {
        m[i] = U * slow;
        s[i] = V * fast;
      } else if (name === 'matched') {
        const k = x || z ? Math.sqrt(square(x, z) / square(U, V)) : 0;
        m[i] = k * U;
        s[i] = k * V;
      } else {
        assert.equal(name, 'rotation');
        m[i] = cos * x - sin * z;
        s[i] = sin * x + cos * z;
      }
      if (name !== 'separate') {
        assert.ok(Math.abs(square(x, z) - square(m[i], s[i])) <= 1e-13 * square(x, z));
      }
    }
  };
  return p;
}

// Positions in cells. Linearly interpolate the two normal components
// across each wet cell. This has zero normal velocity at the rock wall.
function launch(pool, name, average = false) {
  const x = Float64Array.from(pool.wet, (i) => i % nx + .5);
  const z = Float64Array.from(pool.wet, (i) => Math.floor(i / nx) + .5);
  // The original six trials specify only final velocities. A rotation
  // imposed at the end cannot inherit the integral of the unrotated coast.
  const field = average ? pool : { ...pool, topX: pool.topX.slice(), topZ: pool.topZ.slice() };
  function observe() {
    if (average) return;
    for (const i of pool.wet) {
      field.topX[i] = surfaceVelocity(pool.mx[i], pool.sx[i]);
      field.topZ[i] = surfaceVelocity(pool.mz[i], pool.sz[i]);
    }
  }
  return { pool, name, x, z, pollen: new Pollen(field), observe, corners: 0 };
}
function drift(trial, parts) {
  const { x, z, pool, pollen: { u, w } } = trial;
  const fraction = dt / (parts * ds);
  for (let n = 0; n < parts; n++) {
    for (let j = 0; j < x.length; j++) {
      const l = Math.floor(x[j]), k = Math.floor(z[j]), i = l + nx * k;
      const a = x[j] - l, b = z[j] - k;
      const X = x[j] + fraction * ((1 - a) * u[i - 1] + a * u[i]);
      const Z = z[j] + fraction * ((1 - b) * w[i - nx] + b * w[i]);
      if (pool.depth[Math.floor(X) + nx * Math.floor(Z)]) {
        x[j] = X;
        z[j] = Z;
      } else trial.corners++;
    }
  }
}

function compare(base, copy, delivery) {
  const { pool: p, pollen: dust, x, z, name, corners } = copy;
  const ref = base.pollen;
  const count = p.wet.length;
  let height = 0, velocity = 0, position = 0, travel = 0, displaced = 0, faces = 0;
  for (let k = 0; k < count; k++) {
    const i = p.wet[k];
    height += (p.eta[i] - base.pool.eta[i]) ** 2;
    velocity += square(dust.u[i] - ref.u[i], dust.w[i] - ref.w[i]);
    if (p.depth[i + 1]) faces++;
    if (p.depth[i + nx]) faces++;
    position += square(x[k] - base.x[k], z[k] - base.z[k]);
    travel += square(x[k] - i % nx - .5, z[k] - Math.floor(i / nx) - .5);
    displaced += Math.abs(dust.floating[i] - ref.floating[i]);
  }
  displaced += Math.abs(dust.stranded - ref.stranded);
  assert.ok(Math.abs(p.inspect().error) < 1e-12);
  assert.ok(Math.abs(sum(dust.floating) + dust.stranded - delivery) <= 1e-11 * delivery);
  assert.ok(dust.floating.every((v) => v >= 0) && dust.coverage.every((v) => v >= 0 && v <= 1));
  return {
    name,
    corners,
    travelRmsMm: 1e3 * ds * Math.sqrt(travel / count),
    positionDifferenceRmsMm: 1e3 * ds * Math.sqrt(position / count),
    heightDifferenceRmsUm: 1e6 * Math.sqrt(height / count),
    faceVelocityDifferenceRmsMmPerS: 1e3 * Math.sqrt(velocity / faces),
    areaMovedM2: displaced / 2,
    shareMoved: delivery > 0 ? displaced / (2 * delivery) : null,
  };
}

function paired(profile) {
  // Keep the ordinary prehistory, then introduce all tracers at once.
  const weatherModel = process.argv.includes('--coupled') ? 'coupled' : 'historical';
  const world = new World({ profile, pollen: false, weatherModel });
  world.prepare();
  const p = world.pool, base = launch(p, 'A pulso');
  const average = launch(p, 'coast mean', true);
  const trials = ['lower', 'higher', 'separate', 'matched', 'rotation'].map((name) =>
    launch(variant(p, name), name)
  );
  const step = p.step.bind(p);
  p.step = (head) => {
    assert.equal(head, null);
    step(head);
    base.observe();
    const fall = base.pollen.step(world.forest, world.weather);
    drift(base, base.pollen.parts);
    drift(average, average.pollen.surfaceStep(fall));
    for (const trial of trials) {
      trial.pool.windX.set(p.windX);
      trial.pool.windZ.set(p.windZ);
      trial.pool.step();
      trial.observe();
      drift(trial, trial.pollen.surfaceStep(fall));
    }
  };
  for (const seconds of process.argv.includes('--long') ? [60, 210, 600] : [1, 10]) {
    while (world.ticks < seconds * 30) world.step();
    const inventory = base.pollen.inspect();
    assert.ok(Math.abs(inventory.error) < inventory.initial * 1e-10);
    const readings = [base, ...trials, average].map((t) => compare(base, t, inventory.delivered));
    const maxCoverage = Math.max(...base.pollen.coverage);
    console.log(JSON.stringify({ profile, weatherModel, seconds, inventory, maxCoverage, readings }));
  }
}

for (const profile of ['firline', 'monkeys-birthday', 'the-ledge']) paired(profile);
