// Optional test dependency: Playwright with WebKit or Chromium.
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const { webkit, chromium } = require('playwright');
const save = (file, url) => fs.writeFileSync(file, Buffer.from(url.split(',')[1], 'base64'));

async function run() {
  const type = process.env.ENGINE === 'chromium' ? chromium : webkit;
  const browser = await type.launch(type === webkit ? {} : { args: ['--enable-unsafe-swiftshader'] });
  const errors = [];
  const published = !!process.env.PAGES;
  const versions = new Set();
  try {
    const page = await browser.newPage({
      viewport: { width: Number(process.env.W || 1280), height: Number(process.env.H || 800) },
    });
    page.on('pageerror', (e) => {
      errors.push(e.message);
      console.error(e);
    });
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text());
    });
    await page.route('**/*', (route) => {
      const url = new URL(route.request().url());
      if (url.origin !== 'https://redsky.test') return route.abort();
      if (published && url.pathname.endsWith('.js')) versions.add(url.searchParams.get('v'));
      const file = url.pathname.endsWith('/') ? url.pathname + 'index.html' : url.pathname;
      return route.fulfill({
        path: path.join(__dirname, published ? '../dist' : '../site', file),
      });
    });
    const file = process.argv[3] || 'redsky.png';
    await page.goto('https://redsky.test/?dev&paused&' + (process.argv[2] || ''));
    await page.waitForFunction(() => globalThis.redsky, null, { timeout: 15000 });
    const result = await page.evaluate(({ seconds, check, tape, index }) => {
      const r = globalThis.redsky;
      const png = () => document.querySelector('canvas').toDataURL();
      const checkReplay = () => {
        r.advance(2 / 15);
        r.controls({ rates: { sun: 40, weather: 2 }, forcing: { wind: 4 } });
        r.advance(3 / 15);
        const sky = r.inspect(.61, .28);
        const pool = r.inspect(.5, .86);
        if (!sky.clouds.every((step) => Number.isFinite(step.opticalDepth))) throw Error('Invalid ray');
        if (pool.water?.bedHit) {
          const { weight, reflection, transmittedOrScattered } = pool.water;
          const error = Math.max(
            ...pool.radiance.map((l, i) =>
              Math.abs(l - weight * reflection[i] - (1 - weight) * transmittedOrScattered[i])
            ),
          );
          if (error > 1e-4) throw Error('Fresnel balance');
        }
        const a = r.capture();
        r.replay(a.mark);
        const b = r.capture();
        return {
          pixels: a.png === b.png,
          accounts: JSON.stringify(a.account) === JSON.stringify(b.account),
          light: a.rgb.every((x, i) => Number.isFinite(x) && x === b.rgb[i]),
        };
      };
      const replay = check ? checkReplay() : null;
      const start = performance.now();
      r.advance(seconds);
      const elapsed = performance.now() - start;
      const image = png();
      const trial = tape ? r.compare(r.record(...tape), index) : null;
      return {
        elapsed,
        image,
        trial,
        replay,
        account: r.painter.film.account(),
        stats: r.stats(),
        error: r.gpu.gl.getError(),
      };
    }, {
      seconds: Number(process.env.SECONDS_RUN || 0),
      check: !!process.env.CHECK,
      tape: process.env.TAPE?.split(',').map(Number),
      index: process.env.INDEX ? Number(process.env.INDEX) : undefined,
    });
    const { image, trial, replay, account, elapsed, stats, error } = result;
    console.log({
      elapsed,
      frames: stats.frames,
      angle: stats.sun.angle,
      waterError: stats.water.error,
      replay,
      error,
    });
    assert.equal(error, 0);
    if (replay) assert.ok(replay.accounts && replay.light && replay.pixels);
    const balanced = (book) =>
      assert.ok(book.rows.every((row) => Math.abs(row.error) < 1e-5 && row.stock >= 0 && row.deposited >= 0));
    balanced(account);
    save(file, image);
    if (process.env.POSTER) {
      save(
        process.env.POSTER,
        await page.evaluate(() => document.querySelector('canvas').toDataURL('image/jpeg', .92)),
      );
    }
    if (trial) {
      const prefix = file.replace(/\.png$/, '');
      save(prefix + '-reference.png', trial.reference);
      for (const mode of ['A', 'B', 'C']) {
        const { png, account } = trial[mode];
        save(prefix + '-' + mode + '.png', png);
        balanced(account);
        fs.writeFileSync(prefix + '-' + mode + '.json', JSON.stringify(account, null, 2) + '\n');
        console.log(mode, account.strokes, account.picked, account.reused);
      }
      assert.notEqual(trial.A.png, trial.B.png);
      assert.notEqual(trial.C.png, trial.B.png);
    }
    if (process.env.CHECK) {
      await page.goto('https://redsky.test/');
      await page.waitForFunction(() => document.querySelector('canvas')?.width > 300);
      assert.ok(
        await page.evaluate(() =>
          !globalThis.redsky && !document.body.innerText.trim() &&
          document.querySelectorAll('canvas').length === 1
        ),
      );
      // A stale module can show the right title while rendering the wrong world.
      for (const [id, elevation] of [['monkeys-birthday', 35], ['firline', -3]]) {
        await page.goto('https://redsky.test/profiles/');
        await page.locator('nav a[href="../' + id + '/"]').click();
        await page.waitForFunction(() => document.querySelector('canvas')?.width > 300);
        assert.equal(page.url(), 'https://redsky.test/' + id + '/');
        for (const link of [page.url() + '?', 'https://redsky.test/?profile=' + id + '&']) {
          await page.goto(link + 'dev&paused');
          await page.waitForFunction(() => !!globalThis.redsky);
          const actual = await page.evaluate(() => [redsky.world.profile.id, redsky.world.sun.angle]);
          assert.equal(actual[0], id);
          assert.ok(Math.abs(actual[1] - elevation) < 1e-8);
        }
      }
    }
    if (published) assert.ok(versions.size === 1 && !versions.has(null), 'Mixed or unversioned modules');
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
