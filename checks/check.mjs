import assert from 'node:assert/strict';
import { noise } from '../site/math.js';
import { proportional, World } from '../site/world.js';
import { getProfile, profiles } from '../site/profiles.js';
import { settingsFrom, validateChange } from '../site/settings.js';
import { H, N, phase, Weather } from '../site/weather.js';
import { Forest } from '../site/forest.js';
import { firs } from '../site/firs.js';
import { ds, nx, Pool, poolStep } from '../site/pool.js';
import { coast } from '../site/shore.js';
import { Sea } from '../site/sea.js';
import { sun, transmission } from '../site/light.js';
import { Film, recipe, reflectance } from '../site/paint.js';
import * as m from '../site/vendor/motion.js';

const near = (a, b, eps = 1e-10) => assert.ok(Math.abs(a - b) < eps, `${a} ≠ ${b}`);
const seed = 61;
const n = noise(seed);
near(n(-1e-7, 3.8), n(1e-7, 3.8));
near(n(-1e-7, 3.8), n(256 - 1e-7, 3.8));
const air = new Weather(seed);
const twin = new Weather(seed);
assert.deepEqual(air.a, twin.a);
function divergence({ a: [u, w, v] }) {
  let s = 0;
  for (let j = 0; j < H; j++) {
    for (let z = 0; z < N; z++) {
      for (let x = 0; x < N; x++) {
        const i = x + N * z + j * N * N;
        const d = u[i] - u[x ? i - 1 : i + N - 1] + w[i] - w[z ? i - N : i + N * N - N] + v[i] -
          (j ? v[i - N * N] : 0);
        s += d * d;
      }
    }
  }
  return Math.sqrt(s / u.length);
}
for (const field of twin.a.slice(0, 3)) field.fill(0);
twin.a[0][23] += 5;
twin.p.fill(0);
const before = divergence(twin);
twin.project();

assert.ok(divergence(twin) < .15 * before);
assert.ok(phase(200, 0, 13, 0, 4) > 0);
assert.ok(phase(200, 0, 1, .1, 4) < 0);
near(phase(200, 0, 0, 0, 4), 0);
const initial = air.volume().slice();
air.advance(20);
assert.notDeepEqual(initial, air.volume());
assert.ok(air.volume().every((x) => x >= 0 && Number.isFinite(x)));
assert.notDeepEqual(air.wind(0, 0), air.wind(15, 0));

const forest = new Forest(seed, firs, coast(seed));
const gust = { wind: () => [8, -1] }, calm = { wind: () => [0, 0] };
forest.step(1 / 30, gust);
const branch = forest.members.find((n) => n.parent > 0 && n.area > .1);
const parent = forest.members[branch.parent];
assert.ok(branch.u > parent.u);
const last = branch.u;
forest.step(1 / 30, calm);
assert.notEqual(last, branch.u);
const peak = branch.u;
for (let j = 0; j < 360; j++) forest.step(1 / 30, calm);
assert.ok(Math.abs(branch.u) < Math.abs(peak) * .1);

const waves = new Sea(seed, [4, 1]);
const initialSea = waves.sample(3, 9);
for (let j = 0; j < waves.seeds.length; j++) {
  const k = Math.hypot(waves.modes[4 * j], waves.modes[4 * j + 1]);
  near(waves.seeds[j].omega ** 2, 9.81 * k, 2e-5);
}
waves.advance(.5, [4, 1]);
assert.notEqual(waves.sample(3, 9).height, initialSea.height);
assert.notDeepEqual(waves.modes, new Sea(seed, [4, 1], 1200).modes);

const shore = coast(seed);
const pool = new Pool(shore);
const metered = new Pool(shore);
const addition = metered.wet.length * ds * ds * .01;
near(metered.dose(addition), .01);
near(metered.inspect().dosed, addition);
near(metered.inspect().error, 0);
assert.throws(() => metered.dose(-metered.volume()));
assert.throws(() => metered.dose(NaN));
metered.dose(-addition);
near(metered.volume(), metered.initial);
near(metered.inspect().error, 0);
assert.ok(Math.max(...pool.depth) * 9.81 * (poolStep / ds) ** 2 < .5);
for (let j = 0; j < 180; j++) pool.step();
assert.equal(Math.max(...pool.eta), 0);
const face = pool.wet.find((i) => pool.depth[i] > .15 && pool.depth[i + 1] > .15);
pool.sx[face] = .01;
const depth = .5 * (pool.depth[face] + pool.depth[face + 1]);
const t = m.clock(.0026, poolStep, depth);
pool.step();
near(pool.eta[face + 1], .01 * poolStep / ds * (Math.exp(-t) - Math.exp(-9 * t)) * Math.SQRT2 / 4);
near(pool.eta[face], -pool.eta[face + 1]);
assert.notEqual(pool.read(face).surface[0], pool.read(face).upper[0]);
pool.stress(air);
for (let j = 0; j < 1800; j++) pool.step();
near(pool.inspect().error, 0);
assert.equal(pool.incoming, 0);
pool.step(.14);
assert.ok(pool.incoming > 0);
pool.eta[pool.inlet] += .016;
pool.eta[face] -= .016;
pool.step(-.1);
assert.ok(pool.outgoing > 0);
near(pool.inspect().error, 0);
assert.ok(pool.wet.every((i) => i > nx && pool.depth[i] + pool.eta[i] > 0));

// Independent forward evaluation of the two cosine amplitudes at positive time.
for (const [M, S, h] of [[1.7, -.22, .31], [0, 1, .23], [-.17, 1, .09]]) {
  const t = .0026 * poolStep / h ** 2;
  const a = Math.PI * (2 + Math.SQRT2) * (M + (Math.SQRT2 - 1) * S) / 8;
  const b = 3 * (a - M * Math.PI / 2);
  const A = a * Math.exp(-t), B = b * Math.exp(-9 * t);
  const c = m.middle(m.slow(t), m.fast(t)), d = m.crossWeight(m.slow(t), m.fast(t));
  const mean = m.meanStep(c, d, M, S), shear = m.shearStep(c, d, M, S);
  near(mean, 2 * (A - B / 3) / Math.PI);
  near(m.surfaceVelocity(mean, shear), A + B);
}
const start = sun(0);
assert.deepEqual(transmission(0, start.vector[1]), [0, 0, 0]);
assert.ok(transmission(12, start.vector[1])[0] > 0);
assert.ok(sun(1080).angle < 0 && sun(1140).angle > 0);
assert.ok(transmission(0, .14)[0] > transmission(0, .14)[2]);

const book = (f) => {
  const { rows } = f.account();
  for (const row of rows) {
    near(row.error, 0, 1e-8);
    assert.ok(Math.min(row.deposited, row.stock, row.cup) > -1e-9);
  }
};
const [A, B, C] = ['A', 'B', 'C'].map((mode) => new Film(27, 14, mode));
const samples = (n) => Uint8Array.from({ length: A.n * 4 }, (_, i) => (i * 39 + n * 71) % 256);
for (let i = 0; i < 50; i++) {
  for (const f of [A, B, C]) {
    f.apply(samples(i), 1 / 15);
    book(f);
  }
}
const clean = new Film(27, 14, 'A');
clean.apply(samples(49), 1 / 15);
assert.deepEqual(clean.mass, A.mass);
assert.notDeepEqual(A.color, B.color);
assert.notDeepEqual(B.color, C.color);
assert.ok(C.reused > 0);
const exhausted = new Film(2, 2, 'C', Array(8).fill(0));
exhausted.apply(new Uint8Array(16), 0);
assert.equal(exhausted.mass.reduce((a, b) => a + b), 0);
assert.ok(reflectance(recipe(104, 130, 153)).every((x) => x > 0 && x <= 1));

const world = new World({ seed, rates: { sun: 20, trees: .5 } });
for (let i = 0; i < 60; i++) world.step();
near(world.clocks.sun, 40);
near(world.clocks.trees, 1);
near(world.clocks.weather, 2);
near(world.pool.inspect().error, 0);
console.log('Weather, branches, waves, bounded water, light, pigments and clocks passed.');

const island = new World({ profile: "monkey's birthday" });
assert.equal(getProfile("monkey's birthday").id, 'monkeys-birthday');
assert.equal(getProfile().id, 'firline');
assert.ok(!('profile' in island || 'profile' in world));
near(island.sun.angle, 35);
// Cross a high piece of coral and its hollow at the same chart column.
// White sand on both sides of the waterline must precede optical transport.
const { matter, relief } = island.terrain;
function patch(i, j) {
  const k = 4 * (513 * j + i);
  return { height: relief[k], rgb: matter.slice(k, k + 3) };
}
const rim = patch(158, 240), hollow = patch(158, 390), beach = patch(280, 180);
assert.ok(rim.height > 0 && beach.height > 0 && hollow.height < island.seaLevel - 1);
for (const surface of [hollow, beach]) {
  assert.ok(surface.rgb.every((band, j) => band > 4 * rim.rgb[j]));
  assert.ok(Math.min(...surface.rgb) > .8 * Math.max(...surface.rgb));
}
// A vertical card disappears in plan. Require attached facets spanning
// an area in the overhead map as well as in the portrait of the grove.
const vertices = island.forest.geometry;
let plan = 0, front = 0;
for (let i = 0; i < vertices.length; i += 18) {
  if (vertices[i + 3] <= 0 || !vertices[i + 4]) continue;
  const u = (j) => vertices[i + 6 + j] - vertices[i + j];
  const v = (j) => vertices[i + 12 + j] - vertices[i + j];
  plan += Math.abs(u(0) * v(2) - u(2) * v(0));
  front += Math.abs(u(0) * v(1) - u(1) * v(0));
}
assert.ok(front > 0 && plan > .1 * front);
assert.ok(island.pool.wet.length > 100 && island.pool.inlet > 0);
assert.ok(Math.max(...island.pool.depth) * 9.81 * (poolStep / ds) ** 2 < .5);
for (let j = 0; j < 180; j++) island.step();
near(island.pool.inspect().error, 0);
assert.ok(island.forest.members.slice(1).every((m) => Number.isFinite(m.u)));
assert.ok(island.forest.members.slice(1).some((m) => Math.abs(m.u) > .005));
assert.ok(island.weather.volume().some((x) => x > 0));
console.log('Island profile, translated basin and canopy passed.');

const fromURL = (args) => settingsFrom(profiles.firline, new URLSearchParams(args));
for (const profile of Object.values(profiles)) {
  for (const query of ['', 'studio', 'studio&sea=', 'sea=invalid']) {
    const { rates } = settingsFrom(profile, new URLSearchParams(query));
    assert.deepEqual(rates, { ...proportional, sea: .35 });
  }
}
assert.deepEqual(fromURL('sea=1').rates, proportional);
assert.equal(fromURL('sea=0').rates.sea, 0);
assert.equal(fromURL('studio&sea=.6').rates.sea, .6);
assert.equal(fromURL('sea=.35').speed, 1);

// The opening is shared. Only the open sea should part after preparation.
const slower = new World(fromURL('')), normal = new World(fromURL('sea=1'));
slower.prepare();
normal.prepare();
assert.deepEqual(slower.sea.modes, normal.sea.modes);
const epoch = slower.sea.time;
for (let i = 0; i < 60; i++) {
  slower.step();
  normal.step();
}
near(slower.sea.time - epoch, .7);
near(normal.sea.time - epoch, 2);
assert.notDeepEqual(slower.sea.modes, normal.sea.modes);
for (const key of Object.keys(proportional)) near(slower.clocks[key], key === 'sea' ? .7 : 2);
assert.deepEqual(slower.pool.eta, normal.pool.eta);
assert.deepEqual(slower.pool.ripples, normal.pool.ripples);
assert.deepEqual(slower.forest.members, normal.forest.members);
assert.deepEqual(slower.weather.volume(), normal.weather.volume());
assert.deepEqual(fromURL(''), fromURL('studio&air=historical&meter=instant'));
assert.deepEqual(fromURL('studio'), fromURL('air=coupled&meter=slow&hand=following&reach=overlap'));
assert.deepEqual(
  fromURL('studio&hand=looking'),
  fromURL('air=coupled&meter=slow&hand=looking&reach=overlap'),
);
assert.equal(fromURL('studio').pollen, false);
assert.equal(fromURL('studio&pollen&weather=0').rates.weather, 0);
assert.equal(fromURL('studio&pollen&weather=0').weatherModel, 'coupled');
assert.equal(fromURL('pollen').pollen, true);
assert.deepEqual(fromURL('elev&gain=&speed=+&wind&seed&paint'), fromURL(''));
assert.equal(fromURL('speed=0').speed, 0);
assert.equal(fromURL('sun=800').rates.sun, 600);
assert.equal(fromURL('stock=1,2&painter=C').budget, undefined);
assert.equal(fromURL('stock=1,2,3,4,5,6,7,').budget, undefined);
assert.deepEqual(fromURL('stock=1,2,3,4,5,6,7,0').budget, [1, 2, 3, 4, 5, 6, 7, 0]);
assert.throws(() => getProfile('monkeys-birthda'), RangeError);
for (
  const change of [
    { rates: { constructor: 1 } },
    { rates: { pool: 100000 } },
    { opacity: -1 },
    { forcing: { wind: '4' } },
    { exchange: 1 },
    { gain: NaN },
    { opactiy: 1 },
  ]
) assert.throws(() => validateChange(change));
validateChange({ forcing: { wind: 0, humidity: -.1 }, rates: { paint: 0 }, exchange: false });

// A new title must not change the island's geometry or its physics.
profiles.study = { ...profiles['monkeys-birthday'], id: 'study', name: 'study' };
const study = new World(settingsFrom(profiles.study));
delete profiles.study;
const original = new World(settingsFrom(profiles['monkeys-birthday']));
assert.deepEqual(study.pool.shift, original.pool.shift);
assert.equal(study.forest.members.length, original.forest.members.length);
let exposures = 0;
study.prepare(() => exposures++);
study.prepare(() => exposures++);
original.prepare();
assert.equal(exposures, 5);
assert.equal(study.ticks, 0);
assert.ok(Object.values(study.clocks).every((time) => time === 0));
for (let i = 0; i < 6; i++) {
  study.step();
  original.step();
}
assert.deepEqual(study.sea.modes, original.sea.modes);
assert.deepEqual(study.pool.eta, original.pool.eta);
assert.deepEqual(study.forest.members, original.forest.members);
console.log('Profile selection, prehistory, URL defaults and control validation passed.');
