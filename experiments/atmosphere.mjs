// Compare the solver and stand directly, without reconstructing any images.
import assert from 'node:assert/strict';
import { interval, Weather } from '../site/weather.js';
import { inventory } from '../site/circulation.js';
import { Gusts } from '../site/gusts.js';
import { Forest } from '../site/forest.js';
import { grove } from '../site/island.js';
import { profiles } from '../site/profiles.js';

const duration = process.argv.includes('--long') ? 3600 : 120;
const dt = 1 / 30, ticks = interval / dt;
const sum = (a) => a.reduce((s, x) => s + x, 0);
function pair(a, b) {
  const n = a.length, x = sum(a) / n, y = sum(b) / n;
  let aa = 0, bb = 0, ab = 0, d = 0;
  for (let i = 0; i < n; i++) {
    aa += (a[i] - x) ** 2;
    bb += (b[i] - y) ** 2;
    ab += (a[i] - x) * (b[i] - y);
    d += (a[i] - b[i]) ** 2;
  }
  return { r: ab / Math.sqrt(aa * bb), rmsDifference: Math.sqrt(d / n) };
}

// x velocity at 10 Hz. Count the fewest positive frequency
// bins containing 90% of the centered, Hann-windowed signal energy.
function bins(series) {
  const n = series.length, mean = sum(series) / n;
  const a = series.map((x, i) => (x - mean) * (.5 - .5 * Math.cos(2 * Math.PI * i / (n - 1))));
  const power = [];
  for (let k = 1; k < n / 2; k++) {
    let re = 0, im = 0;
    for (let i = 0; i < n; i++) {
      const angle = 2 * Math.PI * k * i / n;
      re += a[i] * Math.cos(angle);
      im += a[i] * Math.sin(angle);
    }
    power.push(re * re + im * im);
  }
  power.sort((x, y) => y - x);
  let left = .9 * sum(power);
  return 1 + power.findIndex((energy) => (left -= energy) <= 0);
}

function canopy(profile, air) {
  const { seed } = profile, start = air.gusts.start;
  const stand = () => new Forest(seed, profile.landscape === 'island' ? grove : undefined);
  const actual = stand(), frozen = stand();
  // Fixed resolved velocity, gradients, variance and direction. Same
  // renewal streams, with eddy lifetimes still computed from the input.
  const held = new Gusts(seed, start, start);
  const old = new Weather(seed, { ...profile, weatherModel: 'historical' });
  const coarser = new Gusts(seed, start, air.gusts.end);
  assert.deepEqual(held.wind(-4, 7), air.wind(-4, 7));
  const original = [], full = [], control = [], samePackets = [];
  const members = actual.members.map(() => [0, 0, 0, 0, 0, 0]);
  // For the second control, preserve even the packet phases and renewal
  // times. Change only the mean, shear and fluctuation strength at readout.
  const readout = Object.assign(Object.create(Gusts.prototype), air.gusts, start);
  let samples = 0;
  return {
    sample(block) {
      for (let k = 0; k < ticks; k++) {
        const t = k / ticks;
        air.reconstruct(t);
        held.at(t);
        old.reconstruct(t);
        actual.step(dt, air);
        frozen.step(dt, held);
        if (block < 5 || k % 3) continue;
        samples++;
        original.push(old.wind(-4, 7)[0]);
        full.push(air.wind(-4, 7)[0]);
        control.push(held.wind(-4, 7)[0]);
        readout.gain = air.gusts.gain * start.sigma / air.gusts.sigma;
        samePackets.push(readout.wind(-4, 7)[0]);
        for (let i = 1; i < members.length; i++) {
          const x = actual.members[i].u, y = frozen.members[i].u, m = members[i];
          m[0] += x;
          m[1] += y;
          m[2] += x * x;
          m[3] += y * y;
          m[4] += x * y;
          m[5] += (x - y) ** 2;
        }
      }
      // One advance versus 120, with many more wind queries in the latter.
      coarser.at(1);
      air.reconstruct(1);
      assert.deepEqual(coarser.wind(-4, 7), air.wind(-4, 7));
      held.append(start);
      old.advance(interval);
    },
    next() {
      coarser.append(air.gusts.end);
    },
    report() {
      let xx = 0, yy = 0, xy = 0, d = 0;
      for (const [x, y, a, b, c, sq] of members) {
        xx += a - x * x / samples;
        yy += b - y * y / samples;
        xy += c - x * y / samples;
        d += sq;
      }
      const result = {
        seconds: samples / 10,
        bins90: { historical: bins(original), coupled: bins(full) },
        windHeld: pair(full, control),
        windMatchedPackets: pair(full, samePackets),
        canopyHeld: {
          r: xy / Math.sqrt(xx * yy),
          rmsDifference: Math.sqrt(d / samples / (members.length - 1)),
        },
      };
      assert.ok(result.windMatchedPackets.rmsDifference > 1e-4);
      assert.ok(result.canopyHeld.rmsDifference > 1e-5);
      return result;
    },
  };
}

function inspect(air) {
  for (const a of air.a) assert.ok(a.every(Number.isFinite));
  for (const a of air.a.slice(4)) assert.ok(a.every((x) => x >= 0));
  const { initial, surface, layers, boundary, rain } = air.circulation.water;
  const error = inventory(air.a) - (initial + surface + layers + boundary - rain);
  assert.ok(Math.abs(error) < 1e-5, `Water residual ${error} g/kg`);
  return error;
}

for (const profile of Object.values(profiles)) {
  const { seed, wind, temperature, humidity } = profile;
  const forcing = { wind, temperature, humidity, weatherModel: 'coupled' };
  const start = performance.now();
  const air = new Weather(seed, forcing);
  const initMs = Math.round(performance.now() - start);
  const passive = new Weather(seed, forcing);
  assert.deepEqual(passive.a, air.a);
  assert.deepEqual(passive.b, air.b);
  // Remove only the thermal and condensate accelerations from the next
  // steps onward. The same exterior air continues entering both boxes.
  passive.circulation.gravity = 0;
  const trees = canopy(profile, air);
  const cloud = [], gusts = [];
  let error = 0;
  for (let block = 0; block < duration / interval; block++) {
    if (block * interval < 420) trees.sample(block);
    air.advance(interval);
    if (block * interval < 420) trees.next();
    passive.advance(interval);
    const seconds = (block + 1) * interval;
    if (seconds === 120 || seconds === 420) gusts.push(trees.report());
    if (seconds % 60 === 0) error = Math.max(error, Math.abs(inspect(air)), Math.abs(inspect(passive)));
    if ([60, 120, 420, 900, 1800, 3600].includes(seconds)) {
      const condensate = air.volume();
      const optical = air.circulation.texture(air.clock / interval);
      assert.ok(condensate.every((v, i) => optical[4 * i] === v));
      assert.ok(optical.every(Number.isFinite));
      cloud.push({
        seconds,
        mean: sum(condensate) / condensate.length,
        withoutBuoyancy: pair(condensate, passive.volume()),
      });
    }
  }
  assert.ok(cloud[1].withoutBuoyancy.rmsDifference > 1e-5);
  assert.ok(air.circulation.water.evaporated > 0 && air.circulation.water.condensed > 0);
  console.log(
    profile.id,
    JSON.stringify({ initMs, gusts, cloud, error, water: air.circulation.water }),
  );
}
