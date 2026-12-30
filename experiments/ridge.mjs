import assert from 'node:assert/strict';
import { World } from '../site/world.js';
import { getProfile } from '../site/profiles.js';
import { settingsFrom } from '../site/settings.js';
import { crest, halfWidth, obstacle, ridge, shadow } from '../site/studies/ridge.js';

const options = settingsFrom(getProfile('the-ledge'));
const section = ridge(64, 42);
assert.throws(() => ridge(12, 28));
assert.throws(() => obstacle(ridge(12, 100)));
assert.throws(() => new World({ ...options, solid: [0, 1] }));
const absent = new World(options);
const flat = new World({ ...options, solid: obstacle(ridge(0, 42)) });
const wall = new World({ ...options, solid: obstacle(section) });

for (const a of [section, ridge(16, 56), ridge(48, 168)]) {
  for (const z of [0, 5, 45]) {
    // Enumerate both flanks independently of the analytic shadow.
    const sun = absent.sun.vector;
    let last = -Infinity;
    for (let t = -halfWidth; t <= halfWidth; t += .125) {
      const rock = t - a.distance;
      last = Math.max(last, crest(a, rock) - (rock - z) * sun[1] / sun[2]);
      assert.ok(rock < 0);
    }
    // A low, shallow ridge casts no shadow at nonnegative elevations.
    assert.ok(Math.abs(Math.max(0, last) - Math.max(0, shadow(a, z, sun))) < 1e-9);
  }
}
for (const w of [absent, flat, wall]) w.prepare();
let max = 0;
for (let t = 0; t <= 15 * 6; t++) {
  const { local: l } = wall;
  const r = l.record();
  max = Math.max(max, r.divergence);
  assert.ok(Math.abs(r.residual) < 1e-11);
  for (let i = 0; i < l.u.length; i++) {
    if (l.links.east[i] === i) assert.equal(l.u[i], 0);
    if (l.links.north[i] === i) assert.equal(l.w[i], 0);
    if (l.links.up[i] === i) assert.equal(l.v[i], 0);
    if (l.surface.solid[i]) assert.equal(l.r[i] + l.c[i], 0);
  }
  if (t < 90) { for (const w of [absent, flat, wall]) w.exposure(); }
}
for (const key of ['r', 'c', 'u', 'v', 'w', 't']) assert.deepEqual(flat.local[key], absent.local[key]);
assert.deepEqual(wall.weather.volume(), absent.weather.volume());
assert.deepEqual(wall.fog.volume(), absent.fog.volume());
assert.notDeepEqual(wall.local.wind(0, 5, 1), absent.local.wind(0, 5, 1));
assert.notEqual(wall.local.volume()[225], absent.local.volume()[225]);
assert.ok(max < .001);
console.log('Closed faces, flat control, air inventory and solar section passed. Peak RMS divergence', max);
