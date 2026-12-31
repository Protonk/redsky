// Follow one face's signed record. Check individual updates on every face.
// Reconstruct independently by integrating cosines over the two layers.
import assert from 'node:assert/strict';
import { World } from '../site/world.js';
import { columnRate, ds, nx, poolStep as dt } from '../site/pool.js';
import { amplitudes } from '../site/vendor/reading.js';
import { travelParts } from '../site/soundings/turn.js';

function observation(fraction) {
  const end = Math.PI / 2, cut = fraction * end;
  const avg = (k, l, r) => (Math.sin(k * r) - Math.sin(k * l)) / (k * (r - l));
  const u = avg(1, 0, cut), v = avg(3, 0, cut);
  const w = avg(1, cut, end), z = avg(3, cut, end);
  const det = u * z - v * w;
  const dot = (a, b, c, d) => fraction * a * c + (1 - fraction) * b * d;
  return {
    cosine: dot(u, w, v, z) / Math.sqrt(dot(u, w, u, w) * dot(v, z, v, z)),
    read: (a, b) => [u * a + v * b, w * a + z * b],
    invert: (top, bottom) => [(z * top - v * bottom) / det, (u * bottom - w * top) / det],
  };
}

const halves = observation(.5);
const square = (a, b) => a * a + b * b;
const gradient = (a, b) => a * a + 9 * b * b;
const tol = 2e-12;

// Compare coefficients immediately after vertical mixing. The two sums
// refer to the fitted profile, distinct from two-layer energy.
function passes(a, b, A, B) {
  const scale = square(a, b);
  return Math.abs(square(a, b) - square(A, B)) <= tol * scale &&
    Math.abs(gradient(a, b) - gradient(A, B)) <= 9 * tol * scale &&
    A * a >= -tol * scale && B * b >= -tol * scale;
}

// Keep the actual pressure recording fixed when separating contributions.
function station(face) {
  const { h, M, S, i, slow, fast } = face;
  const initial = halves.invert((M[i] + S[i]) / h, (M[i] - S[i]) / h);
  const wind = [0, 0], pressure = [0, 0];
  let worst = 0;
  const add = (p, j, s) => {
    const [a, b] = halves.invert((j + s) / h, (j - s) / h);
    p[0] = (p[0] + a) * slow;
    p[1] = (p[1] + b) * fast;
  };
  return {
    observe() {
      add(initial, 0, 0);
      add(wind, face.j, face.j);
      add(pressure, face.pressure, 0);
      const { a, b } = amplitudes(M[i] / h, S[i] / h);
      const error = Math.hypot(
        a - initial[0] - wind[0] - pressure[0],
        b - initial[1] - wind[1] - pressure[1],
      );
      worst = Math.max(worst, error);
      assert.ok(error < 1e-12);
    },
    read() {
      return { face: i, h, initial, wind, pressure, maxErrorMetresPerSecond: worst };
    },
  };
}

function inspect(profile, seconds) {
  const world = new World({ profile });
  world.prepare();
  const pool = world.pool;
  const faces = [];
  let deepest;
  for (
    const [stride, M, S, stress] of [[1, pool.mx, pool.sx, pool.windX], [nx, pool.mz, pool.sz, pool.windZ]]
  ) {
    for (const i of pool.wet) {
      const l = i + stride;
      if (!pool.depth[l]) continue;
      const h = (pool.depth[i] + pool.depth[l]) / 2, tau = columnRate * dt / (h * h);
      const face = {
        i,
        l,
        M,
        S,
        top: stride === 1 ? pool.topX : pool.topZ,
        stress,
        h,
        tau,
        j: 0,
        pressure: 0,
        U: 0,
        V: 0,
        slow: Math.exp(-tau),
        fast: Math.exp(-9 * tau),
        c: Math.cos(tau),
        s: Math.sin(tau),
      };
      faces.push(face);
      if (stride === 1 && (!deepest || h > deepest.h)) deepest = face;
    }
  }
  const record = station(deepest);
  const step = pool.step.bind(pool);
  let observed = 0, rotatedFailures = 0, maxSignedError = 0, maxLayerDifference = 0;
  let opposite = 0, maxOppositeTravelMm = 0, turns = 0, maxCancelledMm = 0;
  pool.step = (head) => {
    assert.equal(head, null);
    for (const f of faces) {
      f.j = f.stress[f.i] * dt;
      f.pressure = -9.81 * dt * f.h * (pool.eta[f.l] - pool.eta[f.i]) / ds;
      f.U = f.M[f.i] + f.j + f.pressure;
      f.V = f.S[f.i] + f.j;
    }
    step(head);
    for (const { i, U, V, M, S, c, s, slow, fast, top, h, tau } of faces) {
      const [a, b] = halves.invert(U + V, U - V);
      const [A, B] = halves.invert(M[i] + S[i], M[i] - S[i]);
      assert.ok(passes(a * slow, b * fast, A, B));
      // Integrate each exponential by its loss of amplitude over the coast.
      const mean = ((a - A) + (b - B) / 9) / tau;
      assert.ok(Math.abs(mean - top[i]) * tau <= tol * Math.hypot(a, b));
      if ((A + B) * top[i] < 0) {
        opposite++;
        maxOppositeTravelMm = Math.max(maxOppositeTravelMm, 1000 * dt * Math.abs(top[i]) / h);
      }
      // Opposite endpoints imply one interior turn for two modes.
      // Keep both speeds clear of roundoff when checking the strict signs.
      if ((a + b) * (A + B) < 0 && Math.min(Math.abs(a + b), Math.abs(A + B)) > h * 1e-10) {
        const { forward, backward } = travelParts(U / h, V / h, 0, tau, dt);
        assert.ok(forward > 0 && backward > 0);
        assert.ok(Math.abs((forward - backward) * h - top[i] * dt) < tol * dt * Math.hypot(a, b));
        maxCancelledMm = Math.max(maxCancelledMm, 2000 * Math.min(forward, backward));
        turns++;
      }
      const energy = square(M[i], S[i]);
      if (!energy) continue;
      observed++;
      const error = square(a * slow - A, b * fast - B) / square(a, b);
      maxSignedError = Math.max(maxSignedError, Math.sqrt(error));
      const x = c * M[i] - s * S[i], z = s * M[i] + c * S[i];
      const [R, T] = halves.invert(x + z, x - z);
      if (!passes(a * slow, b * fast, R, T)) rotatedFailures++;
      maxLayerDifference = Math.max(maxLayerDifference, Math.abs(square(x, z) / energy - 1));
    }
    record.observe();
  };
  while (world.ticks < 30 * seconds) world.step();
  assert.ok(observed && rotatedFailures === observed);
  assert.ok(maxLayerDifference < 1e-14 && maxSignedError < 1e-13);
  console.log(
    profile,
    JSON.stringify({
      seconds,
      observed,
      opposite,
      maxOppositeTravelMm,
      turns,
      maxCancelledMm,
      rotatedFailures,
      maxLayerDifference,
      maxSignedError,
      station: record.read(),
    }),
  );
}

for (const f of [.25, .4, .5, .6, .75]) {
  const o = observation(f);
  const [a, b] = o.invert(...o.read(1, -2));
  assert.ok(Math.abs(a - 1) < 1e-14 && Math.abs(b + 2) < 1e-14);
  if (f === .5) assert.ok(Math.abs(o.cosine) < 1e-14);
  else assert.ok(Math.abs(o.cosine) > .01);
  console.log('Layer fraction', f, 'weighted cosine between vertical modes', o.cosine);
}
assert.ok(!passes(1, -2, 1, 2)); // Both squared readings alone pass.
for (const profile of ['firline', 'monkeys-birthday', 'the-ledge']) {
  inspect(profile, process.argv.includes('--long') ? 120 : 1);
}
