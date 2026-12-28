// Put the same offshore conditions over four different shorelines. Compare
// the shared fields before applying local fog or tracing a ray through them.
import assert from 'node:assert/strict';
import { contactGrid, exposureAt, paintOptions } from '../site/instrument.js';
import { profiles } from '../site/profiles.js';
import { settingsFrom } from '../site/settings.js';
import { tick, World } from '../site/world.js';
import { interval, Weather } from '../site/weather.js';
import { columns } from '../site/gl/canopy.js';

// A vertical blade has no footprint seen from above. Its one-sided
// area still screens light. Move it across a height and a cell boundary.
{
  const vertex = (x, y) => [x, y, 0, 0, 0, 1];
  const geometry = new Float32Array([...vertex(-1, 0), ...vertex(1, 0), ...vertex(0, 1.5)]);
  const measure = columns({ geometry, groundVertices: 0 }, [0, 0, 2.5, 0], [0, 1], 5);
  const expected = new Float32Array(5 * 5 * 4);
  const centre = 4 * 12;
  expected[centre] = 1.5;
  assert.deepEqual(measure([0, 0, 0, 0]), expected);
  expected[centre] = 0;
  expected[centre + 1] = .75;
  expected[centre + 5] = .75;
  assert.deepEqual(measure([.5, 1, 0, 0]), expected);
}

// Straddle the former 22 °C switch on the very next update. The tiny
// perturbation changes saturation but must not replace the supply profile.
for (const weatherModel of ['historical', 'coupled']) {
  const air = () => new Weather(221, { temperature: 22, weatherModel });
  const a = air(), b = air();
  b.forcing.temperature += .001;
  a.step();
  b.step();
  let largest = 0;
  for (const j of [4, 5]) {
    for (let i = 0; i < a.a[j].length; i++) {
      largest = Math.max(largest, Math.abs(a.a[j][i] - b.a[j][i]));
    }
  }
  assert.ok(largest > 0 && largest < .005, weatherModel + ' water jump ' + largest);
}

const views = Object.values(profiles);
assert.equal(views.length, 4);
assert.deepEqual(contactGrid(1440, 900), contactGrid(960, 600));
assert.deepEqual(contactGrid(360, 640), contactGrid(810, 1440));
assert.ok(Math.abs(16 * exposureAt(.016, 'partial') / exposureAt(.001, 'partial') - 2) < 1e-12);
for (const query of ['', 'studio']) {
  const tools = paintOptions(settingsFrom(views[0], new URLSearchParams(query)));
  const worlds = views.map((view) => {
    const settings = settingsFrom(view, new URLSearchParams(query));
    assert.deepEqual(paintOptions(settings), tools, view.id);
    assert.equal(settings.mode, 'B');
    assert.equal(settings.hand, 'following');
    assert.equal(settings.reach, 'overlap');
    const world = new World({
      ...settings,
      seed: 61,
      forcing: { wind: 5.8, humidity: 0, temperature: 14 },
      fetch: 14000,
    });
    world.prepare();
    return world;
  });
  const [first] = worlds;
  const initial = first.weather.volume().slice();
  const waves = first.sea.modes.slice();
  for (const [i, world] of worlds.entries()) {
    assert.equal(Boolean(world.pool), views[i].id !== 'flor');
  }

  // Cross a coarse weather step as well as the wave and pool steps.
  for (const seconds of [0, interval + 1]) {
    for (const [i, world] of worlds.entries()) {
      const profile = views[i];
      for (let i = 0; i < seconds / tick; i++) {
        world.step();
      }
      const { weather, sea, pool } = world;
      assert.deepEqual(world.clocks, first.clocks, profile.id);
      assert.equal(weather.coupled, first.weather.coupled, profile.id);
      assert.deepEqual(weather.a, first.weather.a, profile.id);
      assert.deepEqual(weather.volume(), first.weather.volume(), profile.id);
      assert.deepEqual(weather.wind(.6, 3, 1), first.weather.wind(.6, 3, 1), profile.id);
      assert.deepEqual(sea.modes, first.sea.modes, profile.id);
      if (pool) {
        // The basins differ. Each closed basin owes its own initial volume.
        const { initial, incoming, outgoing, error } = pool.inspect();
        assert.ok(initial > 0 && incoming === 0 && outgoing === 0, profile.id);
        assert.ok(Math.abs(error) < 1e-10, profile.id);
      }
    }
  }
  assert.notDeepEqual(first.weather.volume(), initial);
  assert.notDeepEqual(first.sea.modes, waves);
  console.log(
    query || 'public',
    'matched air, wind and waves across four seats. Three closed pools balanced.',
  );
}
