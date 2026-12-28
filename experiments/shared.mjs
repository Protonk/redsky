// Put the same offshore conditions over four different shorelines. Compare
// the shared fields before applying local fog or tracing a ray through them.
import assert from 'node:assert/strict';
import { contactGrid, exposureAt, paintOptions } from '../site/instrument.js';
import { profiles } from '../site/profiles.js';
import { settingsFrom } from '../site/settings.js';
import { tick, World } from '../site/world.js';
import { interval } from '../site/weather.js';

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
  for (const world of worlds) {
    assert.equal(Boolean(world.pool), world.profile.id !== 'flor');
  }

  // Cross a coarse weather step as well as the wave and pool steps.
  for (const seconds of [0, interval + 1]) {
    for (const world of worlds) {
      for (let i = 0; i < seconds / tick; i++) {
        world.step();
      }
      const { profile, weather, sea, pool } = world;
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
