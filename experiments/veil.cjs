// The same horizontal patches before and after painting. Subtract the
// mean of each row so changes in the meter alone cannot pass for motion.
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const { webkit, chromium } = require('playwright');
const seconds = Number(process.env.DURATION || 12);
const stills = process.env.STILLS;
const engine = process.env.ENGINE === 'chromium' ? chromium : webkit;

async function observe() {
  const { gpu, optics, painter, world, inspect } = redsky;
  const { w, h } = optics.light;
  const field = gpu.read(optics.light);
  const series = [[], []];
  // Linear radiance relative to each row and diffuse film in byte values.
  for (const [k, src, width, height] of [[0, field, w, h], [1, painter.film.color, painter.w, painter.h]]) {
    for (const y of [.045, .112, .184]) {
      const row = [];
      for (let j = 1; j <= 9; j++) {
        let sum = 0, count = 0;
        for (let q = Math.ceil((1 - y - .016) * height); q < (1 - y + .016) * height; q++) {
          for (let i = Math.ceil((.1 * j - .027) * width); i < (.1 * j + .027) * width; i++) {
            const idx = 4 * (q * width + i);
            sum += .27 * src[idx] + .62 * src[idx + 1] + .11 * src[idx + 2];
            count++;
          }
        }
        row.push(sum / count);
      }
      const mean = row.reduce((a, b) => a + b) / row.length;
      series[k].push(...row.map((x) => (x - mean) * (k === 0 ? 100 / mean : 1)));
    }
  }
  const horizon = 1 - world.profile.view.horizon;
  const depths = [.03, .5, .97].map((x) => inspect(x, horizon).fog);
  const near = inspect(.55, .60);
  const pool = near.water;
  if (!pool?.bedHit) throw Error('Missing pool');
  const error = Math.max(...near.radiance.map((v, i) => {
    const surface = pool.weight * pool.reflection[i] + (1 - pool.weight) * pool.transmittedOrScattered[i];
    return Math.abs(v - near.fog.added[i] - near.fog.through * surface);
  }));
  return { series, depths, error, water: world.pool.inspect().error, gl: gpu.gl.getError() };
}
async function run() {
  const b = await engine.launch(engine === webkit ? {} : { args: ['--enable-unsafe-swiftshader'] });
  try {
    if (stills) fs.mkdirSync(stills, { recursive: true });
    const p = await b.newPage({ viewport: { width: 640, height: 480 } });
    p.on('pageerror', console.error);
    if (!process.env.LIVE) {
      await p.route('**/*', (r) => {
        const file = new URL(r.request().url()).pathname;
        return r.fulfill({
          path: path.join(__dirname, '../site', file, file.endsWith('/') ? 'index.html' : ''),
        });
      });
    }
    const root = process.env.LIVE ? 'https://protonk.github.io/redsky/' : 'https://redsky.test/';
    await p.goto(root + 'the-ledge/?dev&paused&' + (process.env.PARAM || ''));
    await p.waitForFunction(() => !!globalThis.redsky);
    const series = [], rays = [];
    for (let s = 0; s <= seconds; s++) {
      if (s) {
        await p.evaluate(() => {
          redsky.advance(1);
        });
      }
      const a = await p.evaluate(observe);
      assert.equal(a.gl, 0);
      assert.ok(Math.abs(a.water) < 1e-10 && a.error < 1e-4);
      series.push(a.series);
      for (const ray of a.depths) {
        assert.equal(ray.metres, 1800);
        assert.ok(ray.through < .0002 && ray.through >= 0 && ray.added.every((v) => v > 0));
        rays.push(ray.through);
      }
      if (stills && (s % 10 === 0 || s === seconds)) {
        for (const raw of [false, true]) {
          await p.evaluate((flag) => redsky.raw(flag), raw);
          await p.screenshot({ path: path.join(stills, (raw ? 'light-' : 'paint-') + s + '.png') });
        }
        await p.evaluate(() => redsky.raw(false));
      }
    }
    console.log(seconds, 's. Largest horizon transmission', Math.max(...rays));
    for (let k = 0; k < 2; k++) {
      const span = series[0][k].map((_, j) => {
        const v = series.map((pair) => pair[k][j]);
        return Math.max(...v) - Math.min(...v);
      }).sort((a, b) => a - b);
      console.log(k === 0 ? 'Relative light (%)' : 'Paint (0–255)', {
        min: span[0],
        median: span[13],
        max: span.at(-1),
      });
      assert.ok(span.every(Number.isFinite));
      if (seconds >= 12 && !process.env.PARAM) assert.ok(span[13] > .1);
    }
    if (stills) fs.writeFileSync(path.join(stills, 'readings.json'), JSON.stringify(series));
  } finally {
    await b.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
