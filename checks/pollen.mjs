import assert from 'node:assert/strict';
import { Pollen } from '../site/pollen.js';
import { columnRate, ds, nx, Pool, poolStep } from '../site/pool.js';
import { coast } from '../site/shore.js';
import { clock, fastMean, slowMean, surfaceMean } from '../site/vendor/motion.js';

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
const t = clock(columnRate, poolStep, h);
const speed = surfaceMean(slowMean(t), fastMean(t), .02, -.01);
p.step();
assert.ok(speed < 0);
test.floating[i + 1] = area;
assert.equal(test.surfaceStep(), 1);
near(test.floating[i], -speed * area * poolStep / ds);
near(sum(test.floating) + test.stranded, area);
near(test.coverage[i], -Math.expm1(-test.floating[i] / ds ** 2), 1e-12);

// Opposed cosines cancel three quarters of the way through this coast.
// At the end the current points right. The net travel was to the left.
const opposed = new Pool(coast(61)), grains = new Pollen(opposed);
const b = -Math.exp(6 * t);
opposed.mx[i] = h * 2 / Math.PI * (1 - b / 3);
opposed.sx[i] = h * 2 * Math.SQRT2 / Math.PI * (1 + b / 3) - opposed.mx[i];
assert.equal(opposed.read(i).surfaceMean, null);
opposed.step();
assert.ok(opposed.read(i).surface[0] > 0 && opposed.read(i).surfaceMean[0] < 0);
grains.floating[i + 1] = area;
grains.surfaceStep();
assert.ok(grains.floating[i] > 0 && opposed.driftX[i] < 0);
near(grains.u[i], slowMean(t) + b * fastMean(t));
near(sum(grains.floating) + grains.stranded, area);

// Exercise the boundary sink, hidden coordinate and a Courant number
// above unity. Keep the complete floating and stranded inventory.
p.mx[i] = p.sx[i] = 0;
p.eta.fill(0);
p.qx[i] = h;
p.step();
test.floating[test.boundary[0]] += area;
assert.ok(test.surfaceStep() > 1);
assert.ok(test.stranded > 0 && test.floating.every((x) => x >= 0));
near(test.u[i], 3 * fastMean(t) + 5 * slowMean(25 * t), 1e-14);
near(sum(test.floating) + test.stranded, 2 * area);
p.qx[i] = 0;
p.mx[i] = p.sx[i] = 0;
p.eta.fill(0);
p.step();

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
