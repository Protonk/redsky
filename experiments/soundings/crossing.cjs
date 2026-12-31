// Run after pages.mjs. Observe the same travelling pattern before and
// after each operation. Window coordinates never enter either hand.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { webkit, chromium } = require('playwright');
const { STILLS, LIVE, ENGINE } = process.env;
const root = LIVE ? 'https://protonk.github.io/redsky/' : 'https://redsky.test/redsky/';

// Rows count down from the top. Average four sites across. The two
// display readings cover the same 10 x 2.5 pixel rectangle per bin.
async function observe([left, top]) {
  const { trial } = globalThis.study;
  const { pair } = trial;
  const { point, bundle } = pair;
  const { w, h, gpu } = bundle;
  const { gl } = gpu;
  const n = 16, scale = 2.5;
  if (w !== 384 || h !== 252 || gl.canvas.width !== w * scale || gl.canvas.height !== h * scale) {
    throw Error('Unexpected framing');
  }
  const grey = (a, p) => .27 * a[p] + .62 * a[p + 1] + .11 * a[p + 2];
  function cells(a) {
    const values = new Float64Array(n * n);
    for (let y = 0; y < n; y++) {
      let p = 4 * ((h - top - 1 - y) * w + left);
      for (let x = 0; x < 4 * n; x++, p += 4) values[n * y + (x >> 2)] += grey(a, p) / 4;
    }
    return values;
  }
  const width = 4 * n * scale, height = n * scale;
  const pixels = new Uint8Array(4 * width * height);
  function display(view) {
    pair.show(view);
    gl.readPixels(left * scale, (h - top - n) * scale, width, height, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
    const values = new Float64Array(n * n);
    for (let y = 0; y < n; y++) {
      const lo = y * scale, hi = lo + scale;
      for (let j = Math.floor(lo); j < hi; j++) {
        const weight = (Math.min(j + 1, hi) - Math.max(j, lo)) / 25;
        let p = 4 * (height - j - 1) * width;
        for (let x = 0; x < width; x++, p += 4) {
          values[n * y + Math.floor(x / 10)] += weight * grey(pixels, p);
        }
      }
    }
    return values;
  }
  const tapes = {
    light: [],
    request: [],
    integrated: [],
    aim: [],
    intent: [],
    point: [],
    bundle: [],
    displayed: [],
  };
  const visits = { offers: 0, attempts: 0, transfers: 0 };
  const { mind, surface } = bundle.film;
  for (let frame = 0; frame < 450; frame++) {
    trial.next();
    tapes.light.push(display('light'));
    tapes.request.push(cells(pair.samples[1]));
    tapes.integrated.push(cells(mind.light));
    tapes.aim.push(cells(mind.aim));
    // intent keeps the target at the last attempted contact, even when
    // the brush was unable to transfer any paint.
    tapes.intent.push(cells(mind.intent));
    for (let y = 0; y < n; y++) {
      let i = (h - top - 1 - y) * w + left;
      for (let x = 0; x < 4 * n; x++, i++) {
        if (mind.score[i]) visits.offers++;
        if (mind.lastTried[i] === surface.time) visits.attempts++;
        if (mind.lastMoved[i] === surface.time) visits.transfers++;
      }
    }
    tapes.point.push(cells(point.film.color));
    tapes.bundle.push(cells(bundle.film.color));
    tapes.displayed.push(display('bundle'));
    if (frame % 15 === 14) await new Promise(requestAnimationFrame);
  }
  if (gl.getError()) throw Error('WebGL error');

  // Remove each bin's time mean and the variation shared by all depths
  // in one column. All stages use the same scale, including the final oil.
  function residual(tape) {
    const mean = new Float64Array(n * n);
    for (const row of tape) for (let i = 0; i < row.length; i++) mean[i] += row[i] / tape.length;
    return tape.map((row) => {
      const v = row.map((x, i) => x - mean[i]);
      for (let x = 0; x < n; x++) {
        let shared = 0;
        for (let k = x; k < v.length; k += n) shared += v[k] / n;
        for (let k = x; k < v.length; k += n) v[k] -= shared;
      }
      return v;
    });
  }
  // Reversing either time or the order of the rows exchanges the two
  // correlations exactly. A motionless picture has zero travel.
  function travel(tape, lag) {
    function correlation(down) {
      let ab = 0, aa = 0, bb = 0;
      for (let t = 0; t < tape.length - lag; t++) {
        for (let i = 0; i < n * (n - 1); i++) {
          const a = tape[t][down ? i : i + n], b = tape[t + lag][down ? i + n : i];
          ab += a * b;
          aa += a * a;
          bb += b * b;
        }
      }
      return aa && bb ? ab / Math.sqrt(aa * bb) : 0;
    }
    return correlation(true) - correlation(false);
  }
  const towards = Array.from(
    { length: 100 },
    (_, t) =>
      Float64Array.from({ length: n * n }, (_, i) => Math.sin((Math.floor(i / n) - t / 9) * Math.PI / 2)),
  );
  if (travel(towards, 9) < 1.99 || travel(Array(100).fill(towards[0]), 9) !== 0) throw Error('Row order');
  const strip = document.createElement('canvas');
  strip.width = 900;
  strip.height = 68 * Object.keys(tapes).length - 4;
  const ctx = strip.getContext('2d');
  const summary = {};
  for (const [name, rows] of Object.entries(tapes)) {
    const field = residual(rows);
    const y = Object.keys(summary).length * 68;
    let energy = 0;
    for (const [t, values] of field.entries()) {
      for (const v of values) energy += v * v;
      for (let j = 0; j < n; j++) {
        const value = Math.round(128 + 5 * values[j * n + 8]);
        ctx.fillStyle = 'rgb(' + [value, value, value].join() + ')';
        ctx.fillRect(t * 2, y + j * 4, 2, 4);
      }
    }
    const signed = travel(field, 9);
    if (Math.abs(signed + travel(field.toReversed(), 9)) > 1e-9) throw Error('Reversal');
    summary[name] = {
      rms: Math.sqrt(energy / (n * n * field.length)),
      travel: [1, 3, 6, 9, 15].map((lag) => travel(field, lag)),
      halves: [0, 225].map((i) => travel(residual(rows.slice(i, i + 225)), 9)),
    };
  }
  return { summary, visits, strip: strip.toDataURL(), picture: gl.canvas.toDataURL() };
}

async function run() {
  const browser = ENGINE === 'chromium'
    ? await chromium.launch({ args: ['--enable-unsafe-swiftshader'] })
    : await webkit.launch();
  try {
    const page = await browser.newPage();
    if (!LIVE) {
      await page.route('**/*', (r) => {
        const url = r.request().url();
        if (!url.startsWith(root)) return r.abort();
        return r.fulfill({ path: path.join(__dirname, '../../dist', url.slice(root.length).split('?')[0]) });
      });
    }
    page.on('pageerror', (err) => console.error(err));
    for (const [id, corner] of [['firline', [188, 158]], ['monkeys-birthday', [44, 172]]]) {
      await page.goto(root + 'studies/thread.html?scene=' + id + '&dev');
      await page.waitForFunction(() => globalThis.study?.trial);
      const { summary, visits, strip, picture } = await page.evaluate(observe, corner);
      assert.ok(visits.offers >= visits.attempts && visits.attempts >= visits.transfers);
      assert.ok(
        Object.values(summary).every((s) => [s.rms, ...s.travel, ...s.halves].every(Number.isFinite)),
      );
      console.log(id, JSON.stringify(summary), JSON.stringify(visits));
      if (STILLS) {
        fs.mkdirSync(STILLS, { recursive: true });
        for (const [name, url] of Object.entries({ strip, picture })) {
          fs.writeFileSync(
            path.join(STILLS, id + '-' + name + '.png'),
            Buffer.from(url.split(',')[1], 'base64'),
          );
        }
      }
    }
  } finally {
    await browser.close();
  }
}

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
