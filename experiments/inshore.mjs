// Exercise the moving shore separately from its optical observer.
import assert from 'node:assert/strict';
import { World } from '../site/world.js';
import { profiles } from '../site/profiles.js';
import { fork } from '../site/fork.js';
import { coastGrid } from '../site/inshore.js';
import { extinction } from '../site/marine.js';
const { n, h, dy } = coastGrid;
const plane = n * n;
for (const profile of Object.keys(profiles)) {
  const w = new World({ profile });
  w.prepare();
  const original = w.local.record();
  const air = w.local.volume().slice();
  const wind = w.local.wind(0, 3, .5);
  assert.notDeepEqual(wind, w.weather.wind(0, 3, .5));
  const held = fork(w);
  held.rates.weather = 0;
  const before = w.pool?.inspect().volume;
  // The fifth mode in Study II is an intervention. Even with a moving
  // shore, wind stress and pressure only excite the two gallery modes.
  const twoModes = () => {
    for (const q of [w.pool.qx, w.pool.qz]) assert.ok(q.every((v) => v === 0), profile);
  };
  if (w.pool) twoModes();
  for (let i = 0; i < 18; i++) {
    held.exposure();
    w.exposure();
    if (w.pool) twoModes();
  }
  assert.deepEqual(held.local.record(), original);
  assert.deepEqual(held.local.volume(), air);
  assert.deepEqual(held.local.wind(0, 3, .5), wind);
  assert.notDeepEqual(w.local.wind(0, 3, .5), wind);
  assert.equal(w.local.air, w.weather);
  assert.equal(held.local.air, held.weather);
  assert.equal(held.local.fog, held.fog);
  assert.ok(held.local.c.buffer !== w.local.c.buffer);
  assert.equal(w.local.surface.wet.some((x) => x > 0), !!w.pool);
  if (w.pool) {
    assert.ok(Math.abs(w.pool.inspect().volume - before) < 1e-10);
    const test = fork(w);
    test.pool.stress(test.local);
    const x = test.pool.windX.slice();
    test.pool.stress(test.weather);
    assert.notDeepEqual(x, test.pool.windX);
  }
  if (profile === 'the-ledge') assert.notDeepEqual(w.local.volume(), air);
  let max = 0;
  const steps = process.argv.includes('--long') ? 1200 : 20;
  for (let i = 0; i < steps; i++) {
    w.weather.advance(.5);
    w.fog?.advance(.5, w.weather);
    w.local.advance(.5);
    const report = w.local.record();
    assert.ok(report.vertical > 0 && report.divergence < .001);
    assert.ok(Math.abs(report.residual) < 1e-10);
    max = Math.max(max, Math.abs(report.residual));
  }
  const { local } = w;
  const volume = local.volume();
  for (let i = 0; i < plane; i++) {
    let total = 0;
    for (let j = h - 1; j >= 0; j--) {
      const k = j * plane + i;
      const mix = local.fraction / coastGrid.interval;
      const coefficient = 1.22 * extinction * ((1 - mix) * local.last[k] + mix * local.c[k]);
      assert.ok(Math.abs(volume[2 * k] - coefficient) < 1e-7);
      assert.ok(Math.abs(volume[2 * k + 1] - total - dy * .5 * coefficient) < 1e-5);
      total += coefficient * dy;
    }
  }
  console.log(profile, steps * .5, 'seconds. Maximum water residual g/kg', max);
}
