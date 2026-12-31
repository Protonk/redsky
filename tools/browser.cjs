// Optional test dependency: Playwright with WebKit or Chromium.
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const { webkit, chromium } = require('playwright');
const save = (file, url) => fs.writeFileSync(file, Buffer.from(url.split(',')[1], 'base64'));

// Exercise an independent, manually stepped instance alongside the page's painting.
async function checkInstances() {
  const { createPainting } = await import('../main.js');
  const { settingsFrom } = await import('../settings.js');
  const { getProfile } = await import('../profiles.js');
  const live = globalThis.redsky;
  const snapshot = (r) => {
    const { png, account, mark } = r.capture();
    return JSON.stringify([png, account, mark, r.controls()]);
  };
  const check = (ok, what) => {
    if (!ok) throw Error(what);
  };
  const before = snapshot(live);
  const painter = live.painter;
  const sample = live.gpu.read(painter.impressions);
  live.raw(false);
  const painted = live.capture().png;
  live.gpu.upload(painter.impressions, new Uint8Array(sample.length));
  painter.show();
  check(live.capture().png === painted, 'Display depends on the next optical sample');
  live.gpu.upload(painter.impressions, sample);
  live.raw(new URLSearchParams(location.search).has('raw'));
  const canvas = document.createElement('canvas');
  const settings = settingsFrom(getProfile('monkeys-birthday'), new URLSearchParams('painter=C&pitch=4'));
  const make = () => createPainting(canvas, settings, { width: 318, height: 159, paused: true });
  const second = make();
  let rejected = false;
  try {
    make();
  } catch {
    rejected = true;
  }
  check(rejected, 'Duplicate owner');
  const stable = snapshot(second);
  second.resize(320, 160);
  check(stable === snapshot(second), 'A CSS-only change used paint');
  rejected = false;
  try {
    second.controls({ gain: 2, forcing: { wind: NaN } });
  } catch {
    rejected = true;
  }
  check(rejected && stable === snapshot(second), 'Partial control change');
  second.advance();
  const step = snapshot(second);
  check(before === snapshot(live), 'First painting changed');
  live.advance();
  check(step === snapshot(second), 'Second painting changed');
  second.controls({ gain: 2.3, opacity: 1.25, forcing: { wind: 4.4 } });
  second.resize(350, 200);
  second.advance();
  second.controls({ rates: { paint: 0 } });
  second.resize(220, 360);
  second.controls({ gain: 1.2 });
  second.advance();
  check(second.controls().opacity === 1.25 && second.controls().forcing.wind === 4.4, 'Lost controls');
  const resized = snapshot(second);
  second.replay(JSON.parse(JSON.stringify(second.bookmark())));
  check(resized === snapshot(second), 'Resize replay');
  const prior = JSON.parse(resized)[2];
  for (
    const k of [
      'reach',
      'hand',
      'meterMode',
      'weatherModel',
      'studioTemperature',
      'raking',
      'pollen',
      'prime',
    ]
  ) {
    delete prior.settings[k];
  }
  assertRejected(second, prior, 'Missing material settings');
  function assertRejected(app, mark, message) {
    let invalid = false;
    try {
      app.replay(mark);
    } catch {
      invalid = true;
    }
    check(invalid, message);
  }
  Object.assign(prior.settings, second.bookmark().settings);
  prior.settings.unknown = 1;
  rejected = false;
  try {
    second.replay(prior);
  } catch {
    rejected = true;
  }
  check(rejected && resized === snapshot(second), 'Unknown setting ignored');
  second.compare(second.record(2));
  check(resized === snapshot(second), 'Comparison changed the held painting');
  check(second.gpu.gl.getError() === 0, 'WebGL error on second canvas');
  second.dispose();
  const replacement = make();
  replacement.advance();
  check(step === snapshot(replacement), 'Reused canvas differs from first run');
  replacement.dispose();
  const current = snapshot(live);
  const legacy = JSON.parse(before)[2];
  delete legacy.version;
  delete legacy.settings.resolution;
  assertRejected(live, legacy, 'Unversioned bookmark');
  for (let version = 1; version < live.bookmark().version; version++) {
    assertRejected(live, { ...live.bookmark(), version }, 'Legacy bookmark');
  }
  check(current === snapshot(live), 'Rejected bookmark changed state');
  live.replay(JSON.parse(before)[2]);
  check(before === snapshot(live), 'Replaying an earlier frame changed the painting');
  live.dispose();
}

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
    const serve = (route) => {
      const url = new URL(route.request().url());
      if (url.origin !== 'https://redsky.test') return route.abort();
      if (published && url.pathname.endsWith('.js')) {
        versions.add(url.searchParams.get('v') ?? url.pathname.match(/\/v\/([0-9a-f]{16})\//)?.[1]);
      }
      const file = url.pathname.endsWith('/') ? url.pathname + 'index.html' : url.pathname;
      return route.fulfill({
        path: path.join(__dirname, published ? '../dist' : '../site', file),
      });
    };
    await page.route('**/*', serve);
    const file = process.argv[3] || 'redsky.png';
    const { getProfile } = await import('../site/profiles.js');
    const args = new URLSearchParams(process.argv[2] || '');
    const { id } = getProfile(args.get('profile'));
    await page.goto('https://redsky.test/' + id + '/?dev&paused&viewport&' + args);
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
          const { weight, reflection, transmittedOrScattered, grainCoverage = 0, grainRadiance } = pool.water;
          const error = Math.max(
            ...pool.radiance.map((l, i) => {
              const fluid = weight * reflection[i] + (1 - weight) * transmittedOrScattered[i];
              const surface = fluid * (1 - grainCoverage) + (grainRadiance?.[i] ?? 0) * grainCoverage;
              return Math.abs(l - (pool.fog?.added[i] ?? 0) - surface * (pool.fog?.through ?? 1));
            }),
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
      waterError: stats.water?.error ?? null,
      replay,
      error,
    });
    assert.equal(error, 0);
    if (replay) assert.ok(replay.accounts && replay.light && replay.pixels);
    const balanced = (book) => {
      assert.ok(book.longestActiveTime <= book.time + 1e-7);
      assert.ok(book.rows.every((row) => Math.abs(row.error) < 1e-5 && row.stock >= 0 && row.deposited >= 0));
    };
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
      // A short recording need not exhaust even the limited box. Identity
      // of pictures says less than the provenance of the material.
      assert.ok(trial.C.account.rows.every((row) => row.added === 0));
      assert.ok(trial.B.account.rows.some((row) => row.added > 0));
      console.log('Same image as B', { A: trial.A.png === trial.B.png, C: trial.C.png === trial.B.png });
    }
    if (process.env.CHECK) {
      await page.evaluate(checkInstances);
      const quiet = await browser.newPage({
        javaScriptEnabled: false,
        viewport: { width: 393, height: 852 },
      });
      await quiet.route('**/*', serve);
      await quiet.goto('https://redsky.test/paintings/');
      await quiet.locator('nav a[href="./monkeys-birthday/"]').click();
      await quiet.locator('.front figcaption a').click();
      await quiet.locator('img').waitFor();
      assert.ok(
        await quiet.locator('img').evaluate((img) =>
          img.naturalWidth > 0 && img.src.endsWith('monkeys-birthday.jpg')
        ),
      );
      assert.ok(await quiet.locator('canvas').isHidden());
      await quiet.close();
      await page.goto('https://redsky.test/firline/?dev&paused&painter=C&stock=1,2&speed&gain');
      await page.waitForFunction(() => !!globalThis.redsky);
      assert.deepEqual(
        await page.evaluate(
          () => [redsky.painter.film.mode, redsky.painter.gain, redsky.bookmark().settings.speed],
        ),
        ['C', 1, 1],
      );
      await page.goto('https://redsky.test/firline/');
      await page.waitForFunction(() => document.querySelector('canvas')?.hasAttribute('width'));
      assert.ok(
        await page.evaluate(() =>
          !globalThis.redsky && document.querySelector('a.return')?.pathname === '/paintings/firline/' &&
          document.querySelectorAll('canvas').length === 1
        ),
      );
      // A stale module can show the right title while rendering the wrong world.
      for (
        const [id, elevation] of [['monkeys-birthday', 35], ['firline', -3], ['the-ledge', 23]]
      ) {
        await page.goto('https://redsky.test/paintings/');
        await page.locator('nav a[href="./' + id + '/"]').click();
        await page.waitForURL('https://redsky.test/paintings/' + id + '/');
        await page.locator('.front [data-painting="' + id + '"] canvas').waitFor();
        await page.locator('.front figcaption a').click();
        await page.waitForFunction(() => document.querySelector('canvas')?.hasAttribute('width'));
        assert.equal(page.url(), 'https://redsky.test/' + id + '/');
        for (const link of [page.url() + '?', page.url() + '?profile=wrong&']) {
          await page.goto(link + 'dev&paused');
          await page.waitForFunction(() => !!globalThis.redsky);
          const actual = await page.evaluate(() => [redsky.stats().profile, redsky.world.sun.angle]);
          assert.equal(actual[0], id);
          assert.ok(Math.abs(actual[1] - elevation) < 1e-8);
        }
      }
    }
    if (published) {
      assert.ok(
        versions.size === 1 && /^[0-9a-f]{16}$/.test([...versions][0]),
        'Mixed or unversioned modules',
      );
    }
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
