// Firline, one field of light, two B canvases. Run after node experiments/pages.mjs.
// Nothing about the chosen strip or what counts as a jump reaches either hand.
const { webkit } = require('playwright');
const path = require('node:path');
const assert = require('node:assert/strict');

async function compare() {
  const { Studio } = await import('/studio.js');
  const app = globalThis.redsky, painter = app.painter;
  const { w, h, temperature, reach } = painter;
  if (w !== 332 || h !== 207 || painter.hand !== 'following') throw Error('Check framing and instrument');
  const previous = new Studio(w, h, 'B', undefined, temperature, reach, 'looking');
  // Lower left origin. Include a one-site margin for the isolation count.
  const width = 104, height = 15, stride = width + 2, n = stride * (height + 2);
  const tapes = { light: [], looking: [], following: [] };
  function take(tape, rgba) {
    const frame = new Uint8Array(n * 4);
    for (let y = 0; y < height + 2; y++) {
      const p = 4 * ((64 + y) * w + 161);
      frame.set(rgba.subarray(p, p + 4 * stride), 4 * y * stride);
    }
    tape.push(frame);
  }
  let frame = 0;
  painter.paint = function (light, dt, stage) {
    const input = this.sample(light, this.expose(light, dt));
    previous.apply(input, dt, stage);
    this.film.apply(input, dt, stage);
    if (stage >= 0) {
      if (previous.color.some((c, i) => c !== this.film.color[i])) throw Error('Different preparations');
      return;
    }
    // Include t=5 and one change on either side of the 900 counted transitions.
    if (++frame < 74) return;
    take(tapes.light, input);
    take(tapes.looking, previous.color);
    take(tapes.following, this.film.color);
  };
  app.replay();
  app.advance(976 / 15);
  // Match about a fifth of a second on the wave clock in both runs.
  // At 15 exposures/s this is 9 exposures at .35 and 3 at 1.
  const sea = app.world.rates.sea;
  const lag = Math.max(1, Math.round(3 / sea));
  if (lag >= 300) throw Error('Wait for a shorter wave lag than one 20 s window');

  function measure(tape) {
    const jumps = tape.slice(1).map((a, t) => {
      const b = tape[t], flags = new Uint8Array(n);
      for (let i = 0, p = 0; i < n; i++, p += 4) {
        const d = Math.abs(a[p] - b[p]) + Math.abs(a[p + 1] - b[p + 1]) + Math.abs(a[p + 2] - b[p + 2]);
        flags[i] = Number(d >= 12);
      }
      return flags;
    });
    const offsets = [-stride - 1, -stride, -stride + 1, -1, 1, stride - 1, stride, stride + 1];
    let large = 0, isolated = 0;
    for (let t = 1; t < jumps.length - 1; t++) {
      for (let y = 1; y <= height; y++) {
        for (let i = y * stride + 1; i <= y * stride + width; i++) {
          if (!jumps[t][i]) continue;
          large++;
          if (!offsets.some((d) => jumps[t - 1][i + d] || jumps[t][i + d] || jumps[t + 1][i + d])) isolated++;
        }
      }
    }
    // Test for a preferred direction in three 20 s windows. Combine four
    // adjacent samples in x. Remove each bin's temporal mean and the common
    // change across all depths at that x before comparing neighbouring rows.
    function travel(start) {
      const nx = width / 4;
      const mean = new Float64Array(nx * height);
      const bins = tape.slice(start, start + 300).map((a) => {
        const b = new Float64Array(mean.length);
        for (let y = 0; y < height; y++) {
          for (let x = 0; x < width; x++) {
            const p = 4 * ((y + 1) * stride + x + 1);
            b[y * nx + (x >> 2)] += (.27 * a[p] + .62 * a[p + 1] + .11 * a[p + 2]) / 4;
          }
        }
        for (let i = 0; i < b.length; i++) mean[i] += b[i] / 300;
        return b;
      });
      for (const b of bins) {
        for (let x = 0; x < nx; x++) {
          let sum = 0;
          for (let i = x; i < b.length; i += nx) sum += b[i] - mean[i];
          for (let i = x; i < b.length; i += nx) b[i] -= mean[i] + sum / height;
        }
      }
      function correlation(offset) {
        let ab = 0, aa = 0, bb = 0;
        for (let t = 0; t < bins.length - lag; t++) {
          for (let i = nx; i < mean.length - nx; i++) {
            const a = bins[t][i], b = bins[t + lag][i + offset];
            aa += a * a;
            bb += b * b;
            ab += a * b;
          }
        }
        return aa && bb ? ab / Math.sqrt(aa * bb) : 0;
      }
      return +(correlation(-nx) - correlation(nx)).toFixed(3);
    }
    return { large, isolated, travel: [1, 301, 601].map(travel) };
  }
  return {
    seed: app.world.seed,
    sea,
    lag,
    frames: frame,
    gl: app.gpu.gl.getError(),
    light: measure(tapes.light),
    looking: measure(tapes.looking),
    following: measure(tapes.following),
  };
}

async function run() {
  const b = await webkit.launch();
  try {
    for (const seed of [61, 93]) {
      const p = await b.newPage({ viewport: { width: 960, height: 600 } });
      await p.route('**/*', (r) => {
        const name = new URL(r.request().url()).pathname;
        return r.fulfill({
          path: path.join(__dirname, '../dist', name, name.endsWith('/') ? 'index.html' : ''),
        });
      });
      const params = new URLSearchParams({ seed });
      if (process.env.SEA) params.set('sea', process.env.SEA);
      await p.goto(
        'https://redsky.test/firline/?dev&paused&viewport&studio&pitch=2.9&prime=0&response=full&' + params,
      );
      await p.waitForFunction(() => globalThis.redsky);
      const result = await p.evaluate(compare);
      assert.equal(result.frames, 976);
      assert.equal(result.seed, seed);
      assert.equal(result.gl, 0);
      console.log(JSON.stringify(result));
      await p.close();
    }
  } finally {
    await b.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
