import assert from 'node:assert/strict';
import {
  advance,
  createWorld,
  fork,
  generated,
  hand,
  inspect,
  light,
  observation,
  oil,
  prepare,
  replay,
  water,
} from '../site/lib/index.js';

const direction = light.sun(0, -3, 49, 0.29);
assert.ok(Number.isFinite(direction.angle));
assert.equal(direction.vector.length, 3);
const film = new oil.Oil(3, 2, 'B', undefined, 19, 5);
assert.ok(Math.abs(film.inspect(0).heightMicrons - 5) < 1e-6);
film.rest(1);
assert.ok(Math.abs(film.inspect(0).heightMicrons - 5) < 1e-6);
const untouched = structuredClone(film);
for (const angle of [-1, 256, .5, NaN, '128']) {
  assert.throws(() => film.contact(0, angle, .5, 1), RangeError);
}
assert.deepEqual(structuredClone(film), untouched);
assert.equal(observation.exposureAt(.001), observation.exposureAt(.001, 'partial'));
assert.equal(observation.exposureAt(.001, 'full'), .143 / .001);
assert.throws(() => observation.exposureAt(.001, 'parital'), RangeError);

const easel = new observation.Easel(2, 2);
easel.observe({ height: new Float32Array(4), color: new Uint8Array(16).fill(80) });
assert.equal(easel.face[3], 255);
assert.ok(hand.Following);
assert.equal(generated.motion.clock(1, 2, 2), 0.5);

// Assemble a real solver from artist supplied components, without a gallery profile.
const shore = {
  range: [0, 100],
  shift: [0.15, -0.2],
  height: () => -0.5,
  edge: () => 0,
};
const pool = new water.Pool(shore);
const rates = { weather: 1, trees: 0.5, pool: 1, sea: 1, sun: 1, paint: 1 };
const air = { wind: 4.5, humidity: 0.1, temperature: 12 };
class ArtistForest {
  constructor() {
    this.steps = 0;
  }
  step() {
    this.steps++;
  }
}
const options = {
  seed: 37,
  rates,
  elevation: -2,
  latitude: 47,
  bearing: 0.4,
  view: { eye: [0, 2, 4] },
  seaLevel: 0,
  datum: 0,
  exchange: false,
  fetch: 9000,
  air,
  liquid: 0.4,
  surface: water.shoreline(shore, 0, pool),
  forest: new ArtistForest(),
  pool,
};
const world = createWorld(options);
rates.weather = 99;
air.wind = 99;
assert.equal(world.rates.weather, 1);
assert.equal(world.weather.forcing.wind, 4.5);
let exposed = 0;
prepare(world, (dt) => {
  exposed += dt;
});
assert.ok(exposed > 0);
assert.equal(inspect(world).ticks, 0);
const snapshot = inspect(world);
snapshot.sun.vector[0] = 1000;
snapshot.clocks.weather = 1000;
assert.notEqual(inspect(world).sun.vector[0], 1000);
assert.notEqual(inspect(world).clocks.weather, 1000);
assert.ok(Number.isFinite(snapshot.sea.height));
assert.ok(snapshot.pool && Number.isFinite(snapshot.pool.volume));

const exposedPools = [];
advance(world, 4, { weather: 0.75 }, { beforePool: (head) => exposedPools.push(head), afterPool() {} });
assert.equal(world.rates.weather, 1);
assert.ok(world.ticks === 4);
const branch = fork(world);
replay(world, [2, { ticks: 3, rates: { weather: 0.25 } }]);
replay(branch, [2, { ticks: 3, rates: { weather: 0.25 } }]);
assert.deepEqual(inspect(world), inspect(branch));
assert.ok(exposedPools.length > 0);

const changed = fork(world);
const beforeDose = changed.pool.volume();
const rise = changed.pool.dose(0.001);
assert.ok(rise > 0);
assert.ok(changed.pool.volume() > beforeDose);
assert.equal(world.pool.volume(), beforeDose);
assert.throws(() => advance(world, -1), RangeError);
assert.throws(() => createWorld({ seed: 1 }), /Missing explicit world options/);
console.log('library API checks passed');
