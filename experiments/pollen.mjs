import assert from 'node:assert/strict';
import { Pollen } from '../site/pollen.js';
import { ds, nx, Pool, poolStep } from '../site/pool.js';
import { coast } from '../site/shore.js';
import { surfaceVelocity } from '../site/vendor/motion.js';

const sum = (a) => a.reduce((s, x) => s + x, 0);
const near = (x, y, tol = 1e-15) => assert.ok(Math.abs(x - y) < tol, x + ' vs ' + y);
const p = new Pool(coast(61)), i = 24 + nx * 22;
const h = (p.depth[i] + p.depth[i + 1]) / 2;
const area = 1e-6;
assert.ok(p.depth[i] && p.depth[i + 1]);

// Upper-half velocity is positive, but the top layer runs back.
// Use a completely stationary rest of the basin for this single pass.
const test = new Pollen(p);
p.mx[i] = .02 * h;
p.sx[i] = -.01 * h;
const speed = surfaceVelocity(.02, -.01);
assert.ok(speed < 0);
test.floating[i + 1] = area;
assert.equal(test.surfaceStep(), 1);
near(test.floating[i], -speed * area * poolStep / ds);
near(sum(test.floating) + test.stranded, area);
near(test.coverage[i], -Math.expm1(-test.floating[i] / ds ** 2), 1e-12);

// Exercise the boundary sink, hidden coordinate and a Courant number
// above unity. Keep the complete floating and stranded inventory.
p.mx[i] = p.sx[i] = 0;
p.qx[i] = h;
test.floating[test.boundary[0]] += area;
assert.ok(test.surfaceStep() > 1);
assert.ok(test.stranded > 0 && test.floating.every((x) => x >= 0));
near(test.u[i], 8);
near(sum(test.floating) + test.stranded, 2 * area);
p.qx[i] = 0;

// A moving support with a rigidly attached tip. Only *relative* travel
// of the pollen-bearing member can release grains.
const trial = new Pollen(p);
const forest = {
  members: [
    { u: 0, v: 0 },
    { u: 0, v: 0, f: 0, area: 0, parent: 0 },
    { u: 0, v: 0, f: .5, x: -.4, y: 1, z: 3, area: 1, parent: 1 },
  ],
};
const weather = { wind: () => [0, 0] };
trial.step(forest, weather);
forest.members[1].u = .25;
forest.members[2].u = .125;
for (let n = 0; n < 20; n++) trial.step(forest, weather);
assert.equal(trial.inspect().air, 0);
forest.members[2].u = 0;
for (let n = 0; n < 120; n++) trial.step(forest, weather);
const account = trial.inspect();
near(account.stock, .015 * Math.exp(-.125 / 20));
near(account.error, 0);
near(account.waterError, 0);
assert.ok(account.delivered > 0 && account.escaped === 0);
const blow = { wind: () => [500, 0] };
for (let n = 0; n < 15; n++) trial.step(forest, blow);
assert.ok(trial.inspect().escaped > 0);
near(trial.inspect().error, 0);
console.log('Signed transport, stranding, release, grounding, escape and area balance passed.');
