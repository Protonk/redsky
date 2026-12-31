// After the first observation in docs/sittings/morning.md. Sky and water
// coordinates are only used to measure the finished view in this experiment.
const { webkit } = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const paint = process.argv.includes('--paint');

function inspect({ seconds, paint }) {
  const { world, optics, gpu, inspect: ray } = redsky;
  const { w, h } = optics.light;
  if (paint) redsky.advance(seconds - world.ticks / 30);
  else {
    while (world.ticks < 30 * seconds) world.step();
    optics.render(world);
  }
  function screen(raw) {
    redsky.raw(raw);
    const gl = gpu.gl, pixels = new Uint8Array(w * h * 4);
    gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
    const k = (x, y) => 4 * (x + w * (h - 1 - y));
    function edge(a, b) {
      for (let x = 140; x <= 334; x++) {
        let sum = 0;
        for (let u = x - 4; u <= x + 4; u++) {
          for (let y = a; y <= b; y++) {
            const i = k(u, y);
            sum += pixels[i + 2] - pixels[i];
          }
        }
        if (sum / (9 * (b - a + 1)) < 18) return x;
      }
      return null;
    }
    let total = 0, n = 0;
    for (let x = 65; x <= 315; x++) {
      for (let y = 408; y <= 455; y++) {
        for (let c = 0; c < 3; c++) {
          total += Math.abs(pixels[k(x, y) + c] - pixels[k(x, y + 3) + c]);
          n++;
        }
      }
    }
    return { sky: edge(245, 255), pool: edge(495, 502), sea: total / n };
  }
  const appearance = paint ? { painted: screen(false), reference: screen(true) } : {};
  if (paint) redsky.raw(false);
  const read = () => ray(225.5 / w, 499.5 / h);
  const r = read(), [u, v] = r.skyRay.screenUV;
  const direct = ray(u, v);
  const opacity = optics.opacity;
  let clear;
  try {
    optics.opacity = 0;
    optics.render(world);
    clear = read().water.reflection;
  } finally {
    optics.opacity = opacity;
    optics.render(world);
  }
  return {
    seconds,
    ...appearance,
    reflected: [u * w, v * h],
    path: r.skyRay.path,
    mirrorHit: r.water.mirrorHit,
    directPath: direct.skyRay.path,
    sameTexel: direct.skyUV.every((q, i) => q === r.skyUV[i]),
    depth: r.skyRay.opticalDepth,
    directDepth: direct.skyRay.opticalDepth,
    reflection: r.water.reflection,
    weight: r.water.weight,
    clear,
    gl: gpu.gl.getError(),
  };
}

async function run() {
  const b = await webkit.launch();
  try {
    const page = await b.newPage({ viewport: { width: 960, height: 600 } });
    if (!process.env.LIVE) {
      await page.route('**/*', (r) => {
        const name = new URL(r.request().url()).pathname;
        return r.fulfill({
          path: path.join(__dirname, '../dist', name, name.endsWith('/') ? 'index.html' : ''),
        });
      });
    }
    const root = process.env.LIVE ? 'https://protonk.github.io/redsky/' : 'https://redsky.test/';
    await page.goto(root + 'monkeys-birthday/?dev&paused&viewport&studio&seed=93&sea=1&hand=looking');
    await page.waitForFunction(() => globalThis.redsky);
    for (const seconds of [0, 60, 120]) {
      const r = await page.evaluate(inspect, { seconds, paint });
      console.log(JSON.stringify(r));
      assert.equal(r.gl, 0);
      assert.equal(r.path, 'reflected');
      assert.equal(r.directPath, 'direct');
      assert.equal(r.mirrorHit, false);
      assert.ok(Number.isFinite(r.depth) && r.depth >= 0);
      if (r.sameTexel) assert.equal(r.depth, r.directDepth);
    }
  } finally {
    await b.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
