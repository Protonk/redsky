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
  // The old reflection left a horizontal line a few pixels below the
  // geometric horizon. Track the largest jump in the mean of whole rows.
  let edge = 0, last;
  for (let y = Math.floor(.74 * h); y < .78 * h; y++) {
    let sum = 0;
    for (let x = 0; x < w; x++) {
      const i = 4 * (y * w + x);
      sum += .27 * field[i] + .62 * field[i + 1] + .11 * field[i + 2];
    }
    if (last) edge = Math.max(edge, Math.abs(sum / last - 1));
    last = sum;
  }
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
  const near = inspect(.55, .60), far = inspect(.93, .355);
  if (!near.water?.bedHit || !far.water?.foam) throw Error('Missing surface');
  function checkRay(ray) {
    const { water, fog } = ray;
    if (!water.fog || !(water.fog.through >= 0 && water.fog.through <= 1)) throw Error('Missing return path');
    return Math.max(...ray.radiance.map((v, i) => {
      let surface = water.weight * water.reflection[i] + (1 - water.weight) * water.transmittedOrScattered[i];
      if (water.foam) {
        const { fraction, radiance } = water.foam;
        surface = (1 - fraction) * (surface + water.glint[i]) + fraction * radiance[i];
      }
      return Math.abs(v - fog.added[i] - fog.through * surface);
    }));
  }
  const error = Math.max(checkRay(near), checkRay(far));
  return { series, depths, error, edge, water: world.pool.inspect().error, gl: gpu.gl.getError() };
}
function ranges(series, start = 0) {
  const rows = series.slice(start);
  return [0, 1].map((k) => {
    const span = rows[0][k].map((_, j) => {
      const v = rows.map((pair) => pair[k][j]);
      return Math.max(...v) - Math.min(...v);
    }).sort((a, b) => a - b);
    assert.ok(span.every(Number.isFinite));
    return { min: span[0], median: span[13], max: span.at(-1) };
  });
}

// Subtract the held layer before measuring co-variation. Centre each
// patch in time, so a permanently lighter brush mark cannot earn credit.
function paired(series, held, start) {
  assert.deepEqual(series[0], held[0]);
  const difference = series.map((row, i) => row.map((values, k) => values.map((x, j) => x - held[i][k][j])));
  const v = difference.slice(start);
  const centered = v[0].map((values, k) =>
    values.map((_, j) => {
      const mean = v.reduce((a, b) => a + b[k][j], 0) / v.length;
      return v.map((row) => row[k][j] - mean);
    })
  );
  function correlation(lag) {
    let xx = 0, yy = 0, xy = 0;
    for (let j = 0; j < centered[0].length; j++) {
      for (let i = Math.max(0, -lag); i < v.length - Math.max(0, lag); i++) {
        const x = centered[0][j][i], y = centered[1][j][i + lag];
        xx += x * x;
        yy += y * y;
        xy += x * y;
      }
    }
    return xy / Math.sqrt(xx * yy);
  }
  console.log('Relative light (percentage points), diffuse paint (0–255), starting at', start, 's');
  console.log('Moving', ranges(series, start));
  console.log('Held', ranges(held, start));
  console.log('Paired difference', ranges(difference, start));
  console.log(
    'Correlation when paint leads by 8 s, simultaneous, lags by 2, 5, 8, 15 s',
    [-8, 0, 2, 5, 8, 15].map(correlation),
  );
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
    async function sit(hold) {
      await p.goto(root + 'the-ledge/?dev&paused&' + (process.env.PARAM || ''));
      await p.waitForFunction(() => !!globalThis.redsky);
      if (hold) {
        await p.evaluate(() => {
          redsky.world.fog.advance = () => {};
        });
      }
      const series = [], rays = [], edges = [];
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
        edges.push(a.edge);
        for (const ray of a.depths) {
          assert.equal(ray.metres, 1800);
          assert.ok(ray.through < .0002 && ray.through >= 0 && ray.added.every((v) => v > 0));
          rays.push(ray.through);
        }
        if (stills && !hold && (s % 10 === 0 || s === seconds)) {
          for (const raw of [false, true]) {
            await p.evaluate((flag) => redsky.raw(flag), raw);
            await p.screenshot({ path: path.join(stills, (raw ? 'light-' : 'paint-') + s + '.png') });
          }
          await p.evaluate(() => redsky.raw(false));
        }
      }
      console.log(
        seconds,
        's. Largest horizon transmission',
        Math.max(...rays),
        'and adjacent mean row jump',
        Math.max(...edges),
      );
      if (stills) {
        fs.writeFileSync(path.join(stills, hold ? 'held.json' : 'readings.json'), JSON.stringify(series));
      }
      return series;
    }
    const series = await sit(false);
    const result = ranges(series);
    console.log('Relative light (percentage points), diffuse paint (0–255)', result);
    if (seconds >= 12 && !process.env.PARAM) assert.ok(result.every((v) => v.median > .1));
    if (process.env.PAIR) {
      assert.ok(seconds >= 45, 'Use DURATION=60 or longer for the paired sitting');
      const held = await sit(true);
      paired(series, held, 20);
    }
  } finally {
    await b.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
