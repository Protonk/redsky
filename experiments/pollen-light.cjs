// Hold geometry, surroundings and the brush fixed. Remove only the
// floating grain coverage, using one compiled shader throughout.
const { webkit, chromium } = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');

function compare(seconds) {
  const { world, optics, gpu, painter } = redsky;
  while (world.ticks < 30 * seconds) world.step();
  const { pool } = world;
  const { coverage } = pool.pollen;
  const full = coverage.slice();
  function layIn(samples) {
    const film = painter.fresh('A');
    film.apply(samples, 0);
    return film.color;
  }
  function read() {
    const target = optics.waterPass(pool);
    const raw = gpu.read(target);
    const samples = painter.sample(target, gain);
    return { raw, samples, color: layIn(samples) };
  }
  function changes(a, b) {
    let count = 0, peak = 0, where = -1;
    for (let i = 0; i < a.length; i += 4) {
      const d = Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2]));
      if (!Number.isFinite(d)) throw Error('Nonfinite optical difference');
      if (d) count++;
      if (d > peak) {
        peak = d;
        where = i / 4;
      }
    }
    return { count, peak, where };
  }
  const light = optics.render(world);
  const gain = painter.measure(light), { w, h } = light;
  const ordinary = read();
  coverage.fill(0);
  const clear = read();
  // Explore possible amplification by a shared palette and discrete
  // decisions. Reflect the measured perturbation in the clear samples.
  const reversed = clear.samples.slice();
  let angles = 0;
  for (let i = 0; i < reversed.length; i++) {
    if (i % 4 === 3 && ordinary.samples[i] !== clear.samples[i]) angles++;
    reversed[i] = Math.min(255, Math.max(0, 2 * clear.samples[i] - ordinary.samples[i]));
  }
  // A separate opaque test card exercises the shader even on a morning
  // when no ordinary grain changes a quantized sample.
  coverage.fill(1);
  const card = changes(gpu.read(optics.waterPass(pool)), clear.raw);
  coverage.set(full);
  const repeated = changes(gpu.read(optics.waterPass(pool)), ordinary.raw);
  const raw = changes(ordinary.raw, clear.raw);
  const k = raw.where >= 0 ? raw.where : card.where;
  const ray = optics.trace((k % w + .5) / w, 1 - (Math.floor(k / w) + .5) / h).water;
  return {
    seconds,
    inventory: pool.pollen.inspect(),
    maxCoverage: Math.max(...full),
    pixels: w * h,
    raw,
    samples: changes(ordinary.samples, clear.samples),
    angles,
    sites: clear.samples.length / 4,
    color: changes(ordinary.color, clear.color),
    reversed: changes(layIn(reversed), clear.color),
    duplicate: changes(layIn(clear.samples), clear.color),
    card,
    repeated,
    fraction: ray?.grainCoverage,
    radiance: ray?.grainRadiance,
    gl: gpu.gl.getError(),
  };
}

async function run() {
  const engine = process.env.ENGINE === 'chromium' ? chromium : webkit;
  const b = await engine.launch(engine === webkit ? {} : { args: ['--enable-unsafe-swiftshader'] });
  try {
    for (const id of ['firline', 'monkeys-birthday']) {
      const p = await b.newPage({ viewport: { width: 960, height: 600 } });
      p.on('pageerror', (e) => console.error(e));
      if (!process.env.LIVE) {
        await p.route('**/*', (r) => {
          const name = new URL(r.request().url()).pathname;
          return r.fulfill({
            path: path.join(__dirname, '../dist', name, name.endsWith('/') ? 'index.html' : ''),
          });
        });
      }
      const root = process.env.LIVE ? 'https://protonk.github.io/redsky/' : 'https://redsky.test/';
      await p.goto(root + id + '/?dev&paused&viewport&pollen&hand=looking&sea=1');
      await p.waitForFunction(() => globalThis.redsky);
      for (const seconds of process.argv.includes('--long') ? [60, 210, 600] : [10]) {
        const result = await p.evaluate(compare, seconds);
        console.log(JSON.stringify({ id, ...result }));
        const { inventory, raw, fraction, radiance, card, repeated, gl } = result;
        assert.ok(
          inventory.initial > 0 && Math.abs(inventory.error) < 1e-10 &&
            Math.abs(inventory.waterError) < 1e-13,
        );
        assert.ok(card.count > 0 && repeated.count === 0 && gl === 0);
        assert.equal(result.duplicate.count, 0);
        assert.ok(
          fraction >= 0 && (!raw.count || fraction > 0) &&
            radiance.every((x) => x >= 0 && Number.isFinite(x)),
        );
      }
      await p.close();
    }
  } finally {
    await b.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exit(1);
});
