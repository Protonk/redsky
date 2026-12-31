const { webkit, chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { LIVE, ENGINE, STILLS } = process.env;

async function run() {
  const root = LIVE ? 'https://protonk.github.io/redsky/' : 'https://redsky.test/';
  const engine = ENGINE === 'chromium' ? chromium : webkit;
  const browser = await engine.launch(engine === webkit ? {} : { args: ['--enable-unsafe-swiftshader'] });
  const { profiles } = await import('../site/profiles.js');
  const large = !!STILLS;
  try {
    for (const id of Object.keys(profiles)) {
      const p = await browser.newPage({
        viewport: large ? { width: 1280, height: 540 } : { width: 464, height: 174 },
      });
      const errors = [];
      p.on('pageerror', (e) => {
        errors.push(e.message);
        console.error(e);
      });
      if (!LIVE) {
        await p.route('**/*', (r) => {
          const url = new URL(r.request().url());
          if (url.origin !== 'https://redsky.test') return r.abort();
          return r.fulfill({
            path: path.join(
              __dirname,
              '../site',
              url.pathname,
              url.pathname.endsWith('/') ? 'index.html' : '',
            ),
          });
        });
      }
      await p.goto(root + id + '/?pair&dev&paused');
      await p.waitForFunction(() => globalThis.redsky || document.querySelector('.view[data-still]'), null, {
        timeout: 120000,
      });
      assert.ok(await p.evaluate(() => !!globalThis.redsky?.painters), 'Failed to open ' + id);
      const size = await p.locator('.view canvas').boundingBox();
      assert.deepEqual(size, { x: 0, y: 0, ...p.viewportSize() });
      const result = await p.evaluate(() => {
        const app = globalThis.redsky;
        const { world, gpu } = app;
        const hash = (t) => gpu.read(t).reduce((s, x) => s + x, 0);
        const { light, targets } = app.optics;
        const first = hash(light), second = hash(targets.light);
        const h = hash(app.optics.env.upward);
        const same = hash(app.optics.other(app.camera)) === second && hash(light) === first &&
          hash(app.optics.env.upward) === h;
        const ticks = world.ticks;
        const before = app.painters.map((p) => p.film.frames);
        app.advance();
        const after = app.painters.map((p) => p.film.frames);
        return {
          same,
          first,
          second,
          ticks: world.ticks - ticks,
          advanced: after.every((x, i) => x === before[i] + 1),
          distinct: app.painters[0].film !== app.painters[1].film,
          gl: gpu.gl.getError(),
        };
      });
      assert.ok(result.same && result.advanced && result.distinct && result.ticks === 2 && result.gl === 0);
      assert.ok(Number.isFinite(result.first + result.second) && result.first !== result.second);
      if (large) {
        const png = await p.evaluate(() => document.querySelector('canvas').toDataURL());
        fs.writeFileSync(path.join(STILLS, id + '-pair.png'), Buffer.from(png.split(',')[1], 'base64'));
      }
      console.log(id, result.first, result.second);
      await p.setViewportSize({ width: 212, height: 438 });
      await p.waitForFunction(() => document.querySelector('canvas')?.height === 438, null, {
        timeout: 90000,
      });
      assert.equal(
        await p.evaluate(() => {
          redsky.advance();
          return redsky.gpu.gl.getError();
        }),
        0,
      );
      assert.deepEqual(errors, []);
      await p.close();
    }
  } finally {
    await browser.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
