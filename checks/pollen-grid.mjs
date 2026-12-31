// An exploratory check after the paired runs. Translate the airborne
// mesh half a cell while keeping trees, wet faces and weather in place.
import assert from 'node:assert/strict';
import { World } from '../site/world.js';
import { Pollen } from '../site/pollen.js';

function discrepancy(a, b) {
  let d = 0;
  for (let i = 0; i < a.length; i++) d += Math.abs(a[i] - b[i]);
  return d;
}

function observe({ pool, local: weather, forest }, dx, dz) {
  // In mesh coordinates the trees and wet cells move by the opposite
  // translation. Copy displacements on each tick from the same stand.
  const local = { members: forest.members.map((m) => ({ ...m, x: m.x - dx, z: m.z - dz })) };
  const air = { wind: (x, z, y) => weather.wind(x + dx, z + dz, y) };
  const shift = [pool.shift[0] - dx, pool.shift[1] - dz];
  const p = new Pollen({ ...pool, shift });
  return {
    offset: [dx, dz],
    sourceDifference: 0,
    step() {
      for (let i = 0; i < local.members.length; i++) {
        local.members[i].u = forest.members[i].u;
        local.members[i].v = forest.members[i].v;
      }
      return p.step(local, air);
    },
    inventory: () => {
      const { delivered, stranded, error, waterError } = p.inspect();
      assert.ok(Math.abs(error) < 1e-10 && Math.abs(waterError) <= 1e-11 * delivered);
      const bins = [...p.floating, stranded];
      return { delivered, bins, peak: Math.max(...p.coverage) };
    },
  };
}

for (const profile of ['firline', 'monkeys-birthday', 'the-ledge']) {
  const world = new World({ profile, pollen: false });
  world.prepare();
  const offsets = [[0, 0], [1, 0], [0, 1], [1, 1]];
  const cases = offsets.map(([x, z]) => observe(world, x, z)), [base, ...copies] = cases;
  const step = world.pool.step.bind(world.pool);
  world.pool.step = (head) => {
    step(head);
    const landing = base.step();
    for (const trial of copies) {
      const fall = trial.step();
      if (landing) trial.sourceDifference += discrepancy(landing, fall);
    }
  };
  for (const seconds of process.argv.includes('--long') ? [60, 210, 600] : [10]) {
    while (world.ticks < seconds * 30) world.step();
    const ref = base.inventory();
    for (const trial of cases) {
      const { delivered, bins, peak } = trial.inventory();
      // Transport.contract is for absolute areas. Separately ask where
      // the material went, conditional on reaching the water.
      const { sourceDifference, offset } = trial, difference = discrepancy(bins, ref.bins);
      assert.ok(difference <= sourceDifference * (1 + 1e-10));
      const tv = delivered && ref.delivered
        ? discrepancy(bins.map((v) => v / delivered), ref.bins.map((v) => v / ref.delivered)) / 2
        : null;
      console.log(
        JSON.stringify({ profile, seconds, offset, delivered, peak, tv, difference, sourceDifference }),
      );
    }
  }
}
