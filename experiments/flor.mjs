import assert from 'node:assert/strict';
import { coastline } from '../site/flor.js';
import { getProfile } from '../site/profiles.js';
import { settingsFrom } from '../site/settings.js';
import { World } from '../site/world.js';

const defaults = settingsFrom(getProfile('Flor'));
const a = new World(defaults);
assert.equal(a.profile.landscape, 'desert');
assert.equal(a.pool, undefined);
assert.equal(a.wash, undefined);
assert.ok(a.shore.coast(-332, 1790)[0] > 90);
assert.ok(a.shore.coast(115, 630)[0] < -8);
assert.ok(coastline(a.shore).every(Number.isFinite));
assert.ok(a.forest.geometry.every(Number.isFinite));

const positions = (w) => w.forest.members.map(({ u, v }) => [u, v]);
const b = new World(defaults);
a.prepare();
b.prepare();
assert.deepEqual(positions(a), positions(b));
const first = positions(a);
const haze = a.fog.volume().slice(), waves = a.sea.modes.slice();
b.rates.trees = 0;
a.rates.weather = a.rates.sea = 0;
for (let i = 0; i < 120; i++) {
  a.step();
  b.step();
}
assert.deepEqual(positions(b), first);
assert.notDeepEqual(b.fog.volume(), haze);
assert.notDeepEqual(b.sea.modes, waves);
assert.notDeepEqual(positions(a), first);
assert.deepEqual(a.fog.volume(), haze);
assert.deepEqual(a.sea.modes, waves);

// A too-large spring step can look like a missing flower in a perfectly
// valid GL frame. Check the moving joints directly across many gusts.
const seconds = process.argv.includes('--hour') ? 3600 : 60;
for (const w of [new World(defaults), new World({ ...defaults, weatherModel: 'coupled' })]) {
  w.prepare();
  let excursion = 0;
  for (let t = 0; t < seconds * 30; t++) {
    w.step();
    for (const m of w.forest.members) {
      excursion = Math.max(excursion, Math.hypot(m.u, m.v));
      assert.ok(Number.isFinite(m.du + m.dv));
    }
  }
  assert.ok(excursion > 1e-4 && excursion < .1);
  console.log({ coupled: w.weather.coupled, seconds, maxExcursionMm: 1000 * excursion });
}
console.log('Flor passed. Relief, stable stems and independent wind, mechanical and wave clocks.');
