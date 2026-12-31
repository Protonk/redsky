// Run after pages.mjs. Observe the same travelling pattern before and
// after each operation. Window coordinates never enter either hand.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { webkit, chromium } = require('playwright');
const { STILLS, LIVE, ENGINE } = process.env;
const root = LIVE ? 'https://protonk.github.io/redsky/' : 'https://redsky.test/redsky/';

async function observe(id) {
  const reader = await import(new URL('../soundings/crossing.js', location.href).href);
  const { trial } = globalThis.study;
  const { fields, summary, visits } = await reader.observe(trial, reader.windows[id]);
  const strip = document.createElement('canvas');
  strip.width = 900;
  strip.height = 68 * Object.keys(fields).length - 4;
  const ctx = strip.getContext('2d');
  for (const [i, field] of Object.values(fields).entries()) reader.drawStrip(ctx, field, 8, i * 68);
  const picture = trial.pair.bundle.gpu.gl.canvas.toDataURL();
  return { summary, visits, strip: strip.toDataURL(), picture };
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
    for (const id of ['firline', 'monkeys-birthday']) {
      await page.goto(root + 'studies/thread.html?scene=' + id + '&dev');
      await page.waitForFunction(() => globalThis.study?.trial);
      const { summary, visits, strip, picture } = await page.evaluate(observe, id);
      assert.ok(visits.offers >= visits.attempts && visits.attempts >= visits.transfers);
      assert.ok(
        Object.values(summary).every((s) =>
          s.columns.length === 16 && s.columnRms.length === 16 &&
          [s.rms, ...s.travel, ...s.halves, ...s.columns, ...s.columnRms].every(Number.isFinite)
        ),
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
