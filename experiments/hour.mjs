// A solver run with no rendering. Fixed steps, including the entire pool history.
import assert from 'node:assert/strict';
import { World } from '../site/world.js';
const w = new World({ seed: 61, exchange: true });
let error = 0, deflection = 0, peak = 0;
for (let step = 0; step < 108000; step++) {
  w.step();
  if (step % 30 === 29) {
    const report = w.pool.inspect();
    error = Math.max(error, Math.abs(report.error));
    peak = Math.max(peak, report.range[1]);
    for (const m of w.forest.members) deflection = Math.max(deflection, Math.abs(m.u));
    assert.ok(w.pool.wet.every((k) => w.pool.eta[k] + w.pool.depth[k] > 0));
  }
}
assert.ok(error < 1e-10 && Number.isFinite(deflection));
assert.ok(w.weather.a.every((a) => a.every(Number.isFinite)));
assert.ok(w.pool.incoming > 0);
console.log({ error, deflection, peak, angle: w.sun.angle, ...w.pool.inspect(), maxError: error });
