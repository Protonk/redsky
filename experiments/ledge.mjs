import assert from 'node:assert/strict';
import { Weather } from '../site/weather.js';
import { dz, extinction, levels, liquid, MarineLayer, side } from '../site/marine.js';
import { tick, World } from '../site/world.js';
import { settingsFrom } from '../site/settings.js';
import { getProfile } from '../site/profiles.js';
import { nx, nz } from '../site/pool.js';

const profile = getProfile('The Ledge Below');
assert.equal(profile, getProfile('the-ledge'));
const opts = settingsFrom(profile);
assert.equal(opts.prime, settingsFrom(getProfile('firline')).prime);
assert.equal(settingsFrom(profile, new URLSearchParams('prime=0')).prime, 0);
assert.equal(opts.hand, 'following');
assert.equal(opts.reach, 'overlap');
assert.equal(opts.rates.sea, .35);
const a = new World(opts), b = new World(opts);
a.prepare();
b.prepare();
assert.deepEqual(a.view, profile.view);
assert.ok(a.pool.wet.length > 400 && a.pool.initial > .3);
assert.ok(a.pool.wet.includes(a.pool.inlet));
assert.ok(a.pool.wet.every((i) => i % nx > 0 && i % nx < nx - 1 && i >= nx && i < (nz - 1) * nx));
const remaining = new Set(a.pool.wet);
const stack = [a.pool.inlet];
while (stack.length) {
  const i = stack.pop();
  if (remaining.delete(i)) stack.push(i + 1, i - 1, i + nx, i - nx);
}
assert.equal(remaining.size, 0, 'The pool should be connected across the wet faces');
assert.deepEqual(a.fog.volume(), b.fog.volume());
assert.deepEqual(a.wash.volume(), b.wash.volume());
const initialFog = a.fog.volume().slice(), initialWash = a.wash.volume().slice();
assert.ok(initialWash.some((x, i) => i % 2 === 0 && x > .2));
const travel = Array.from(a.fog.lowTravel);
a.rates.weather = 0;
b.rates.sea = 0;
for (let j = 0; j < 2 / tick; j++) {
  a.step();
  b.step();
}
assert.deepEqual(Array.from(a.fog.lowTravel), travel);
assert.notDeepEqual(Array.from(b.fog.lowTravel), travel);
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
// Optional long calculation of the two atmospheres, independent of GL.
// Monitor horizontal structure, including the driest possible ray height.
if (process.argv.includes('--hour')) {
  const { seed, wind, humidity, temperature } = profile;
  for (const weatherModel of ['historical', 'coupled']) {
    const air = new Weather(seed, { weatherModel, wind, humidity, temperature });
    const fog = new MarineLayer(seed, air);
    const n = side * side;
    let min = Infinity, leastSpread = Infinity, mostSpread = 0;
    for (let s = 0; s < 3600; s++) {
      for (let i = 0; i < 30; i++) {
        air.advance(tick);
        fog.advance(tick, air);
      }
      const v = fog.volume();
      let sum = 0, sq = 0;
      for (let j = 0; j < n; j++) {
        const t = v[2 * j + 1];
        sum += t;
        sq += t * t;
        for (let k = 0; k < 3; k++) min = Math.min(min, v[2 * (j + n * k)]);
      }
      const spread = Math.sqrt(sq / n - (sum / n) ** 2);
      leastSpread = Math.min(leastSpread, spread);
      mostSpread = Math.max(mostSpread, spread);
    }
    assert.ok(leastSpread > 0 && min >= least - 1e-7);
    console.log({ weatherModel, leastSpread, mostSpread, min });
  }
}
console.log(
  'The Ledge Below passed. Closed pool, moving wash, independent clocks and a persistent marine layer.',
);
