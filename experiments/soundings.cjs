// Exercise the deployed console, including private optical and paint state.
const assert = require('node:assert/strict');
const path = require('node:path');
const { webkit, chromium } = require('playwright');
const root = process.env.LIVE ? 'https://protonk.github.io/redsky/' : 'https://redsky.test/redsky/';
const engine = process.env.ENGINE === 'chromium' ? chromium : webkit;

async function check(browser, id) {
  // Software WebGL on the hosted runner can take more than 30 s to
  // compile and render the five preparatory exposures.
  const scale = process.env.CI ? .5 : 1;
  const p = await browser.newPage({ viewport: { width: 640 * scale, height: 420 * scale } });
  p.setDefaultTimeout(180000);
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('console', (message) => {
    if (message.type() === 'error') console.error(message.text());
  });
  if (!process.env.LIVE) {
    await p.route('**/*', (r) => {
      const url = new URL(r.request().url());
      if (!url.href.startsWith(root)) return r.abort();
      const name = url.pathname.slice('/redsky/'.length);
      return r.fulfill({
        path: path.join(__dirname, '../dist', name, url.pathname.endsWith('/') ? 'index.html' : ''),
      });
    });
  }
  await p.goto(root + id + '/?dev&paused&resolution=640');
  await p.waitForFunction(() => globalThis.redsky !== undefined || !!document.querySelector('body>img'));
  assert.ok(await p.evaluate(() => !!globalThis.redsky?.soundings), id + ' failed to load Soundings');
  const results = await p.evaluate(async (id) => {
    const home = globalThis.redsky, s = home.soundings;
    const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
    const initial = home.capture();
    const branch = s.open();
    const start = initial.png === s.png();
    const { x, y } = s.follow.richest('flake white');
    const white = s.follow.pigment(x, y, 'flake white');
    const lifted = s.follow.pickup('flake white');
    const film = s.watch.deposit(x, y);
    const ray = s.watch.ray(.52, .81);
    const firs = id === 'firline';
    const face = firs ? s.watch.face(10, 17, 'z') : null;
    const seconds = firs ? .4 : 1 / 15;
    const run = await s.advance(seconds);
    const change = firs ? s.reply.wind(10, 17, 'z').last.liveDelta : null;
    const paint = s.png();
    s.raw();
    const light = s.png();
    s.close();
    const after = home.capture();
    const parked = after.png === initial.png && same(after.mark, initial.mark) &&
      same(after.account, initial.account);
    home.advance(seconds);
    const continued = home.capture();
    home.raw();
    const sameLight = home.capture().png === light;
    return {
      start,
      parked,
      sameLight,
      samePaint: continued.png === paint,
      distinct: light !== paint,
      stale: !branch.active && !s.current,
      frames: run.frame,
      sample: ray.latest().radiance,
      exact: same(ray.latest(), {
        frame: run.frame,
        tick: run.tick,
        step: run.step,
        poolSeconds: run.poolSeconds,
        ...home.inspect(.52, .81),
      }) &&
        same(film.latest(), {
          frame: run.frame,
          tick: run.tick,
          step: run.step,
          poolSeconds: run.poolSeconds,
          ...home.deposit(x, y),
        }),
      exchanges: white.count,
      picked: lifted.account(),
      error: white.account().errorNL,
      steps: face?.count,
      change,
    };
  }, id);
  console.log(id, results);
  for (const k of ['start', 'parked', 'sameLight', 'samePaint', 'distinct', 'stale', 'exact']) {
    assert.ok(results[k], id + ' ' + k);
  }
  assert.ok(results.sample.every(Number.isFinite) && Math.abs(results.error) < 1e-9);
  if (id === 'firline') {
    assert.equal(results.steps, 24);
    assert.ok(results.picked.initialNL > 0 && Math.abs(results.picked.errorNL) < 1e-9);
    assert.ok(Math.abs(results.change - 1.563587418332399e-8) < 1e-16);
    const reopened = await p.evaluate(async () => {
      const home = globalThis.redsky, s = home.soundings;
      const original = home.capture(), controls = home.controls();
      try {
        await s.advance(-1);
      } catch (error) {
        if (!(error instanceof RangeError)) throw error;
      }
      if (s.current) throw Error('Failed advance parked the painting');
      const ray = s.watch.ray(.52, .81);
      const branch = s.current;
      s.controls({ opacity: 1, gain: 1.08 });
      await s.advance(1 / 15);
      const changed = s.png();
      s.close();
      if (
        home.capture().png !== original.png || JSON.stringify(home.controls()) !== JSON.stringify(controls)
      ) {
        throw Error('Edits leaked into original');
      }
      home.controls({ opacity: 1, gain: 1.08 });
      home.advance(1 / 15);
      const exact = home.capture().png === changed;
      home.pause(false);
      s.controls({ rates: { sun: 0 } });
      return exact && !branch.active && !branch.close() && !!s.current && ray.count === 1;
    });
    assert.ok(reopened, 'Reopen from a nonzero instant in light and try an optical change');
    await p.keyboard.press('Escape');
    await p.waitForFunction(() =>
      !globalThis.redsky.soundings.current && !globalThis.redsky.stats().paused &&
      document.querySelectorAll('canvas').length === 1
    );
  }
  assert.deepEqual(errors, []);
  await p.close();
}

(async () => {
  const browser = await engine.launch(engine === chromium ? { args: ['--enable-unsafe-swiftshader'] } : {});
  try {
    for (
      const id of process.argv.length > 2
        ? process.argv.slice(2)
        : ['firline', 'monkeys-birthday', 'the-ledge', 'flor']
    ) await check(browser, id);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
