// Node 24. Record what the actual closed-pool steps do, with no change to their inputs.
import assert from 'node:assert/strict';
import { World } from '../site/world.js';
import { columnRate, ds, nx, poolStep as dt } from '../site/pool.js';
import { clock, surfaceVelocity, work } from '../site/vendor/motion.js';
import { amplitudes, meanSquare } from '../site/vendor/reading.js';
const K = (h, m, s) => (m * m + s * s) / (2 * h);
function columnK(h, m, s) {
  const { a, b } = amplitudes(m / h, s / h);
  return h * meanSquare(a, b) / 2;
}
function audit(profile) {
  const w = new World({ profile });
  w.prepare();
  const p = w.pool, step = p.step.bind(p), area = ds * ds, g = 9.81;
  const faces = [];
  for (const [stride, m, s, stress] of [[1, p.mx, p.sx, p.windX], [nx, p.mz, p.sz, p.windZ]]) {
    for (const i of p.wet) {
      if (p.depth[i + stride]) {
        const l = i + stride, h = (p.depth[i] + p.depth[l]) / 2;
        faces.push({ i, l, h, m, s, stress, tau: clock(columnRate, dt, h), oldM: 0, oldS: 0 });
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
    maxStepError = 0,
    maxVolumeStep = 0,
    maxSplitRatio = 0,
    splitBound = 0,
    lastEnergy = start,
    maxWindError = 0;
  p.step = (head) => {
    if (head !== null && head !== undefined) {
      throw Error('Expected closed basin');
    }
    z.set(p.eta);
    for (const f of faces) {
      f.oldM = f.m[f.i];
      f.oldS = f.s[f.i];
    }
    step(head);
    let stepInput = 0, stepLoss = 0, stepSplit = 0, stepBound = 0, volumeStep = 0;
    for (const { i, l, h, tau, m, s, stress, oldM: u, oldS: v } of faces) {
      const j = stress[i] * dt, pressure = -g * dt * h * (z[l] - z[i]) / ds;
      const U = work(j, (u + v) / h, 2, j / h);
      const V = j * surfaceVelocity((u + j / 2) / h, (v + j / 2) / h);
      maxWindError = Math.max(maxWindError, Math.abs(K(h, u + j, v + j) - K(h, u, v) - U));
      stepInput += area * U;
      top += area * V;
      modal += area * (columnK(h, u + j, v + j) - columnK(h, u, v));
      const M = u + j + pressure, S = v + j;
      stepLoss += area * (K(h, M, S) - K(h, m[i], s[i]));
      stepSplit += area * pressure * (u + j + pressure / 2 - m[i]) / h;
      // Basin.allowance in formal/Work.lean, prior to the cell correction.
      stepBound += area * (2 * pressure ** 2 + (9 * tau) ** 2 * (M ** 2 + S ** 2)) / (2 * h);
      totalAbs += Math.abs(U);
      n++;
      if (U * V < 0) {
        opposite++;
        opposedAbs += Math.abs(U);
      }
    }
    for (const i of p.wet) {
      const rise = p.eta[i] - z[i], remainder = area * g * rise ** 2 / 2;
      volumeStep += area * rise;
      stepSplit += remainder;
      stepBound += remainder;
    }
    const after = energy();
    const error = Math.abs(after - lastEnergy - stepInput + stepLoss - stepSplit);
    assert.ok(error <= 1e-11 * (lastEnergy + after + Math.abs(stepInput) + stepLoss + stepBound));
    assert.ok(Math.abs(volumeStep) < 1e-16 && stepLoss >= 0 && Math.abs(stepSplit) <= stepBound);
    maxStepError = Math.max(maxStepError, error);
    maxVolumeStep = Math.max(maxVolumeStep, Math.abs(volumeStep));
    if (stepBound) maxSplitRatio = Math.max(maxSplitRatio, Math.abs(stepSplit) / stepBound);
    upper += stepInput;
    mixing -= stepLoss;
    split += stepSplit;
    splitBound += stepBound;
    lastEnergy = after;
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
        maxStepError,
        maxVolumeStep,
        maxSplitRatio,
        splitBound,
        maxWindError,
      }),
    );
  }
}

for (const profile of ['firline', 'monkeys-birthday', 'the-ledge']) audit(profile);
