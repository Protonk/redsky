// Exercise the deployed console, including private optical and paint state.
const assert = require('node:assert/strict');
const path = require('node:path');
const { readFileSync, globSync } = require('node:fs');
const { webkit, chromium } = require('playwright');
const root = process.env.LIVE ? 'https://protonk.github.io/redsky/' : 'https://redsky.test/redsky/';
const engine = process.env.ENGINE === 'chromium' ? chromium : webkit;

function checkBuild() {
  for (const file of globSync('**/*.js', { cwd: 'site' })) {
    assert.ok(
      readFileSync('site/' + file).equals(readFileSync('dist/' + file)),
      'Stale ' + file + '. Run node tools/pages.mjs',
    );
  }
}

async function check(browser, id, variant = false) {
  // Software WebGL on the hosted runner can take more than 30 s to
  // compile and render the five preparatory exposures.
  const scale = process.env.CI ? .5 : 1;
  const p = await browser.newPage({ viewport: { width: 640 * scale, height: 420 * scale } });
  p.setDefaultTimeout(180000);
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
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
  if (id === 'crossing') {
    await p.goto(root + 'soundings/crossing.html');
    await p.waitForSelector('#choices button');
    assert.equal(await p.locator('#choices button').count(), 16);
    assert.equal(await p.isVisible('#readings'), false);
    await p.getByRole('button', { name: 'Column 9', exact: true }).click();
    await p.waitForSelector('#readings', { timeout: 600000 });
    const read = () =>
      p.evaluate(() =>
        Array.from(
          document.querySelectorAll('#rows tr'),
          (row) => [2, 3].map((i) => Number(row.cells[i].firstChild.textContent)),
        )
      );
    const forward = await read();
    assert.equal(forward.length, 8);
    await p.click('#reverse');
    const back = await read();
    for (const [i, row] of forward.entries()) {
      assert.ok(row.every((v, j) => Number.isFinite(v) && v === -back[i][j]));
    }
    await p.click('#reverse');
    assert.deepEqual(await read(), forward);
    await p.getByRole('button', { name: 'Column 1', exact: true }).click();
    assert.equal(await p.textContent('#column'), 'No. 1');
    assert.deepEqual((await read()).map((row) => row[1]), forward.map((row) => row[1]));
    assert.deepEqual(errors, []);
    await p.close();
    console.log('Sixteen columns, eight stages, reversal and unchanged rectangle passed');
    return;
  }
  const params = variant ? '&studio&hand=looking&painter=C&pollen&exchange' : '';
  await p.goto(root + id + '/?dev&paused&viewport&resolution=640' + params);
  await p.waitForFunction(() =>
    globalThis.redsky !== undefined || !!document.querySelector('.view[data-still]')
  );
  assert.ok(await p.evaluate(() => !!globalThis.redsky?.soundings), id + ' failed to load Soundings');
  const results = await p.evaluate(async ({ id, variant }) => {
    const home = globalThis.redsky, s = home.soundings;
    const same = (a, b) => {
      if (Object.is(a, b)) return true;
      if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return false;
      const keys = Object.keys(a);
      return keys.length === Object.keys(b).length &&
        keys.every((k) => Object.hasOwn(b, k) && same(a[k], b[k]));
    };
    if (variant) {
      home.controls({ opacity: 1.25, gain: 1.12 });
      home.advance();
    }
    const title = document.title, initial = home.capture();
    const branch = s.open();
    const start = initial.png === s.png() && same(s.controls(), home.controls()) && document.title !== title;
    const { x, y } = s.follow.richest('flake white');
    const white = s.follow.pigment(x, y, 'flake white');
    const lifted = s.follow.pickup('flake white');
    const film = s.watch.deposit(x, y);
    const ray = s.watch.ray(.52, .81);
    const firs = id === 'firline' && !variant;
    const face = firs ? s.watch.face(10, 17, 'z') : null;
    const seconds = firs ? .4 : 1 / 15;
    const run = await s.advance(seconds);
    const change = firs ? s.reply.wind(10, 17, 'z').last.liveDelta : null;
    const ledger = s.account();
    const paint = s.png();
    s.raw();
    const light = s.png();
    if (firs) {
      for (const observer of [face, ray, film, white, lifted]) observer.stop();
      const miss = s.watch.face(10, 17, 'z');
      s.omit.wind(10, 17, 'z', 2);
      const observed = await s.advance();
      if (observed.omitted?.step !== 26 || miss.history()[1].removedWindKick !== observed.omitted.windKick) {
        throw Error('Wrong omission');
      }
    }
    s.close();
    if (
      [s.stats(), s.png(), s.controls(), s.account(), s.current].some((x) => x !== null) ||
      document.title !== title
    ) {
      throw Error('Passive query reopened a sounding or stale title');
    }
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
      samePaint: continued.png === paint && same(continued.account, ledger),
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
      excess: Math.max(lifted.account().maxExcessNL, white.account().maxExcessNL),
      steps: face?.count,
      change,
    };
  }, { id, variant });
  console.log(id, variant ? 'studio' : 'public settings', results);
  for (const k of ['start', 'parked', 'sameLight', 'samePaint', 'distinct', 'stale', 'exact']) {
    assert.ok(results[k], id + ' ' + k);
  }
  assert.ok(results.sample.every(Number.isFinite) && Math.abs(results.error) < 1e-9);
  assert.ok(results.excess < 1e-9);
  if (id === 'firline' && !variant) {
    assert.equal(results.steps, 24);
    assert.ok(results.picked.initialNL > 0 && Math.abs(results.picked.errorNL) < 1e-9);
    assert.ok(Math.abs(results.change - 8.50006652202e-7) < 1e-13);
    const reopened = await p.evaluate(async () => {
      const home = globalThis.redsky, s = home.soundings;
      const original = home.capture(), controls = home.controls();
      try {
        await s.advance(-1);
      } catch (error) {
        if (!(error instanceof RangeError)) throw error;
      }
      if (s.current) throw Error('Failed advance parked the painting');
      const text = `(instrument tide (at contact)
        (remember aim (weighted-by flow)) (offer mean-colour (at next-mix)))
      (instrument both (at contact) (remember aim (weighted-by sweep)))
      (painter mine plain (tools tide both))`;
      try {
        s.equip(text);
      } catch (error) {
        if (!error.message.includes('face')) throw error;
      }
      if (s.current) throw Error('Failed equip parked the painting');
      s.equip(text, { face: [10, 17, 'z'] });
      const water = s.watch.face(10, 17, 'z');
      const before = s.account().contacts;
      await s.advance();
      const { contacts, tools } = s.account();
      const expected = (contacts - before) * Math.abs(water.latest().travel);
      if (!(expected > 0 && Math.abs(tools.instruments[0].weight - expected) < 1e-10)) {
        throw Error('Wrong flow clock');
      }
      const total = water.history().reduce((sum, r) => sum + r.forward + r.backward, 0);
      if (!(Math.abs(tools.instruments[1].weight - (contacts - before) * total) < 1e-10)) {
        throw Error('Wrong sweep clock');
      }
      s.close();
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
    await p.evaluate(() => dispatchEvent(new Event('resize')));
    await p.waitForTimeout(220);
    assert.ok(await p.evaluate(() => !!globalThis.redsky.soundings.current));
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
  if (!process.env.LIVE) checkBuild();
  const browser = await engine.launch(engine === chromium ? { args: ['--enable-unsafe-swiftshader'] } : {});
  try {
    for (
      const id of process.argv.length > 2
        ? process.argv.slice(2)
        : Object.keys((await import('../site/profiles.js')).profiles)
    ) {
      await check(browser, id);
    }
    if (process.argv.length <= 2) await check(browser, 'firline', true);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
