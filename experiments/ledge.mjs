import assert from 'node:assert/strict';
import { dz, extinction, levels, liquid, side } from '../site/marine.js';
import { tick, World } from '../site/world.js';
import { settingsFrom } from '../site/settings.js';
import { getProfile } from '../site/profiles.js';
import { nx, nz } from '../site/pool.js';

const profile = getProfile('The Ledge');
const opts = settingsFrom(profile);
assert.equal(opts.hand, 'following');
assert.equal(opts.reach, 'overlap');
assert.equal(opts.rates.sea, .35);
const a = new World(opts), b = new World(opts);
a.prepare();
b.prepare();
assert.equal(a.profile.id, 'the-ledge');
assert.ok(a.pool.wet.length > 400 && a.pool.initial > .3);
assert.ok(a.pool.wet.includes(a.pool.inlet));
assert.ok(a.pool.wet.every((i) => i % nx > 0 && i % nx < nx - 1 && i >= nx && i < (nz - 1) * nx));
assert.deepEqual(a.fog.volume(), b.fog.volume());
assert.deepEqual(a.wash.volume(), b.wash.volume());
const initialFog = a.fog.volume().slice(), initialWash = a.wash.volume().slice();
assert.ok(initialWash.some((x, i) => i % 2 === 0 && x > .2));
a.rates.weather = 0;
b.rates.sea = 0;
for (let j = 0; j < 2 / tick; j++) {
  a.step();
  b.step();
}
assert.deepEqual(a.fog.volume(), initialFog);
assert.notDeepEqual(b.fog.volume(), initialFog);
assert.notDeepEqual(a.wash.volume(), initialWash);
assert.deepEqual(b.wash.volume(), initialWash);
assert.ok(a.wash.volume().every((x) => x >= 0 && x <= 1));
for (const w of [a, b]) {
  assert.ok(Math.abs(w.pool.inspect().error) < 1e-10);
  assert.ok(w.forest.members.every((m) => Number.isFinite(m.u + m.v)));
}
// Horizontal ray at the eye, including the maximum ±27.5 m lift.
// Even the driest permitted column extinguishes the remote boundary.
const least = extinction * liquid(dz / 2, 0);
assert.ok(Math.exp(-least * 1800) < .0002);
for (let h = 0; h <= profile.view.eye + 27.5; h += .25) assert.ok(extinction * liquid(h, 0) >= least);
for (const humidity of [-.6, .4]) {
  b.weather.forcing.humidity = humidity;
  b.fog.advance(25, b.weather);
  const v = b.fog.volume();
  assert.ok(b.fog.a.every((x) => x >= 0 && x <= 1));
  for (let k = 0; k < side * side; k++) {
    let last = Infinity;
    for (let j = 0; j < levels; j++) {
      const i = 2 * (k + j * side * side);
      assert.ok(v[i] > 0 && v[i + 1] > 0 && v[i + 1] < last);
      if (j < 3) assert.ok(v[i] >= least - 1e-7);
      last = v[i + 1];
    }
  }
}
console.log('The Ledge passed. Closed pool, moving wash, independent clocks and a persistent marine layer.');
