// Node 24. Record what the actual closed-pool steps do, with no change to their inputs.
import assert from 'node:assert/strict';
import { World } from '../site/world.js';
import { ds, nx, poolStep as dt } from '../site/pool.js';
import { surfaceVelocity, work } from '../site/vendor/motion.js';
import { amplitudes } from '../site/vendor/reading.js';
const K = (h, m, s) => (m * m + s * s) / (2 * h);
function columnK(h, m, s) {
  const { a, b } = amplitudes(m / h, s / h);
  return h * (a * a + b * b) / 4;
}
for (const profile of ['firline', 'monkeys-birthday']) {
  const w = new World({ profile });
  w.prepare();
  const p = w.pool, step = p.step.bind(p), area = ds * ds, g = 9.81;
  const faces = [];
  for (const [stride, m, s, stress] of [[1, p.mx, p.sx, p.windX], [nx, p.mz, p.sz, p.windZ]]) {
    for (const i of p.wet) {
      if (p.depth[i + stride]) {
        const l = i + stride, h = (p.depth[i] + p.depth[l]) / 2;
        faces.push({ i, l, h, m, s, stress, oldM: 0, oldS: 0 });
      }
    }
  }
  function energy() {
    let e = 0;
    for (const { i, h, m, s } of faces) e += K(h, m[i], s[i]);
    for (const i of p.wet) e += g * p.eta[i] ** 2 / 2;
    return e * area;
  }
  const start = energy(), z = p.eta.slice();
  let upper = 0,
    top = 0,
    modal = 0,
    mixing = 0,
    split = 0,
    n = 0,
    opposite = 0,
    totalAbs = 0,
    opposedAbs = 0,
    maxWindError = 0;
  p.step = (head) => {
    if (head != null) throw Error('Expected closed basin');
    z.set(p.eta);
    for (const f of faces) {
      f.oldM = f.m[f.i];
      f.oldS = f.s[f.i];
    }
    step(head);
    for (const { i, l, h, m, s, stress, oldM: u, oldS: v } of faces) {
      const j = stress[i] * dt, pressure = -g * dt * h * (z[l] - z[i]) / ds;
      const U = work(j, (u + v) / h, 2, j / h);
      const V = j * surfaceVelocity((u + j / 2) / h, (v + j / 2) / h);
      maxWindError = Math.max(maxWindError, Math.abs(K(h, u + j, v + j) - K(h, u, v) - U));
      upper += area * U;
      top += area * V;
      modal += area * (columnK(h, u + j, v + j) - columnK(h, u, v));
      mixing += area * (K(h, m[i], s[i]) - K(h, u + j + pressure, v + j));
      split += area * pressure * (u + j + pressure / 2 - m[i]) / h;
      totalAbs += Math.abs(U);
      n++;
      if (U * V < 0) {
        opposite++;
        opposedAbs += Math.abs(U);
      }
    }
    for (const i of p.wet) split += area * g * (p.eta[i] - z[i]) ** 2 / 2;
  };
  for (const seconds of (process.argv.includes('--long') ? [1, 4, 30, 120] : [1])) {
    while (w.ticks < 30 * seconds) w.step();
    const delta = energy() - start;
    const residual = delta - upper - mixing - split;
    assert.ok(Math.abs(residual) < Math.abs(upper) * 1e-9 && mixing < 0 && maxWindError < 1e-17);
    console.log(
      profile,
      seconds,
      JSON.stringify({
        n,
        opposite,
        fractionOpposite: opposite / n,
        shareAbsUpperOpposed: opposedAbs / totalAbs,
        initial: start,
        delta,
        upper,
        top,
        modal,
        mixing,
        split,
        topOverUpper: top / upper,
        modalOverUpper: modal / upper,
        splitOverUpper: split / upper,
        residual: delta - upper - mixing - split,
        maxWindError,
      }),
    );
  }
}
