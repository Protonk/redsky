// --plate makes the catalogue image from source. --four also compares
// Bundle against the actual public entry point on all four seats.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium, webkit } = require('playwright');
const { ENGINE, LIVE, STILLS } = process.env;
const engine = ENGINE === 'chromium' ? chromium : webkit;
const plate = process.argv.includes('--plate'), four = process.argv.includes('--four');
const root = LIVE ? 'https://protonk.github.io/redsky/' : 'https://redsky.test/redsky/';

// Three 11 × 3 windows along the dark diagonal in the drained view.
// These are screen coordinates measured from the top, never brush inputs.
function lip(canvas) {
  const gl = canvas.getContext('webgl2');
  const grey = (x, y) => {
    const pixels = new Uint8Array(11 * 3 * 4);
    gl.readPixels(x - 5, canvas.height - y - 2, 11, 3, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
    let sum = 0;
    for (let p = 0; p < pixels.length; p += 4) {
      sum += .27 * pixels[p] + .62 * pixels[p + 1] + .11 * pixels[p + 2];
    }
    return sum / 33;
  };
  return grey(417, 340) - .5 * (grey(441, 316) + grey(393, 364));
}

async function visit(browser) {
  const page = await browser.newPage({ viewport: { width: 1100, height: 900 } });
  page.setDefaultTimeout(120000);
  const errors = [];
  page.on('pageerror', (e) => {
    console.error(e);
    errors.push(e.message);
  });
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push([r.status(), r.url()]);
  });
  if (!LIVE) {
    await page.route('**/*', (r) => {
      const url = new URL(r.request().url());
      if (!url.href.startsWith(root)) return r.abort();
      const file = path.join(
        __dirname,
        plate ? '../site' : '../dist',
        url.pathname.slice('/redsky/'.length),
        url.pathname.endsWith('/') ? 'index.html' : '',
      );
      return r.fulfill({ path: file });
    });
  }
  const at = (selector) => page.locator(selector);
  const ready = () => at('#bench:enabled').waitFor();
  const select = async (id, value) => {
    await at('#' + id).selectOption(value);
    await ready();
  };
  const click = (id) => at('#' + id).click();
  const view = (v) => at('label:has([name=view][value="' + v + '"]) span').click();
  const picture = () => at('#image').evaluate((canvas) => canvas.toDataURL());
  const capture = async (name, screen = false) => {
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), page.viewportSize().width);
    if (!STILLS) return;
    fs.mkdirSync(STILLS, { recursive: true });
    if (screen) await page.screenshot({ path: path.join(STILLS, name + '.png'), fullPage: true });
    else {
      const data = await at('#image').evaluate((canvas) => canvas.toDataURL('image/jpeg', .93));
      fs.writeFileSync(path.join(STILLS, name + '.jpg'), Buffer.from(data.split(',')[1], 'base64'));
    }
  };
  const record = async (name) => {
    const report = await page.evaluate(() => {
      const { trial, compare, contrast } = globalThis.study, { pair } = trial;
      const samples = pair.samples;
      if (!samples[0].every((n, i) => i % 4 === 3 || n === samples[1][i])) throw Error('Colour changed');
      const accounts = [pair.point, pair.bundle].map((p) => {
        const a = p.film.account();
        const error = Math.max(...a.rows.map((row) => Math.abs(row.error)));
        return { contacts: a.contacts, strokes: a.strokes, error };
      });
      const votes = pair.bearings.accepted;
      const fraction = votes.reduce((s, x) => s + x, 0) / votes.length;
      const result = { accounts, fraction };
      if (trial.flow) {
        result.angles = compare(trial);
        result.contrast = ['light', 'point', 'bundle'].map((k) => contrast(trial, k));
        pair.show(document.querySelector('input[name=view]:checked').value);
      }
      if (pair.point.gpu.gl.getError()) throw Error('WebGL error');
      return result;
    });
    console.log(name, JSON.stringify(report));
    for (const a of report.accounts) assert.ok(a.contacts > 0 && a.error < 1e-5);
    assert.notEqual(report.accounts[0].strokes, report.accounts[1].strokes);
    assert.ok(report.fraction > 0 && report.fraction <= 1);
    return report;
  };
  const open = async (suffix) => {
    await page.goto(root + 'studies/thread.html' + suffix);
    await ready();
  };
  await open('?dev');
  const first = await picture();
  await capture('held-bundle');
  await view('point');
  assert.ok(first !== await picture());
  await capture('held-point');
  await view('light');
  const lamp = await picture();
  await capture('thread-light');
  await view('bundle');
  await at('#measure summary').click();
  await at('#angles tr').first().waitFor();
  assert.ok(first === await picture(), 'The reading moved the paint');
  const held = await record('Held');
  assert.equal(held.angles.accepted, held.angles.total);
  assert.ok(held.angles.p95[1] < 5);
  assert.ok(held.angles.median[3] < held.angles.median[2]);
  await capture('desktop', true);
  await click('play');
  await at('#play:has-text("Watch it bend")').waitFor();
  const trail = await picture();
  assert.ok(first !== trail);
  if (plate) {
    fs.writeFileSync(
      path.join(__dirname, '../site/studies/plates/thread.png'),
      Buffer.from(trail.split(',')[1], 'base64'),
    );
  }
  const moving = await record('From upright');
  assert.deepEqual(moving.angles.median.slice(0, 2), held.angles.median.slice(0, 2));
  assert.ok(moving.contrast[2][1] > held.contrast[2][1] + 5);
  await capture('trail-bundle');
  await view('point');
  await capture('trail-point');
  await view('light');
  assert.ok(lamp === await picture(), 'Different light at the end of the coast');
  if (process.argv.includes('--work')) {
    let frame = 0;
    for (const seconds of [.4, 1, 2.4, 6, 12, 30, 60]) {
      await page.evaluate(async (n) => {
        const { paintStep } = await import('../simulation.js');
        for (let i = 0; i < n; i++) globalThis.study.trial.pair.apply(paintStep);
      }, 15 * seconds - frame);
      frame = 15 * seconds;
      await record('Working for ' + seconds + ' s');
      if (STILLS) {
        await view('bundle');
        await capture('work-' + frame);
        await view('light');
      }
    }
  }
  await click('continue');
  await page.waitForFunction(() => Number(document.querySelector('#image').dataset.extra) >= 4);
  await click('continue');
  assert.ok(lamp === await picture(), 'Water moved under the held light');
  await view('bundle');
  assert.ok(trail !== await picture(), 'Stationary light stopped the hands');
  await click('reset');
  assert.ok(first === await picture(), 'Held bend failed to replay');
  await page.setViewportSize({ width: 375, height: 812 });
  await capture('phone', true);
  if (!plate) {
    await select('scene', 'seam');
    await record('Lip at 33 cm');
    for (const height of ['33', '27', '37']) {
      if (height !== '33') await select('level', height);
      const readings = [];
      for (const kind of ['light', 'point', 'bundle']) {
        await view(kind);
        readings.push(await at('#image').evaluate(lip));
        await capture('lip-' + height + '-' + kind);
      }
      console.log('Drained', height, readings);
      if (height === '33') assert.ok(readings.every((v) => v > 45), 'Pale interruption lost');
      if (height === '27') assert.ok(readings.every((v) => v < 0), 'Spurious interruption');
    }
    await select('level', '73');
    await select('state', '3');
    await select('stone', 'bare');
    const beds = await picture();
    await select('stone', 'coarse');
    assert.ok(beds !== await picture());
    await capture('phone-seam', true);
    await click('step');
    assert.equal(await at('#image').getAttribute('data-frame'), '1');
  }
  if (four) {
    for (const id of ['firline', 'monkeys-birthday', 'the-ledge', 'flor']) {
      await select('scene', id);
      await click('step');
      await record(id);
      const match = await page.evaluate(async (id) => {
        const { createPainting } = await import('../main.js');
        const { settingsFrom } = await import('../settings.js');
        const { getProfile } = await import('../profiles.js');
        const canvas = document.querySelector('#image');
        const other = document.createElement('canvas');
        other.width = canvas.width;
        other.height = canvas.height;
        const control = createPainting(other, settingsFrom(getProfile(id)), { paused: true });
        try {
          control.advance();
          const { pair } = globalThis.study.trial;
          const same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
          const { painter, gpu } = control;
          const { film } = pair.bundle;
          const samples = gpu.read(painter.impressions);
          pair.show('bundle');
          return {
            bearing: painter.bearing,
            light: same(gpu.read(control.optics.light), pair.bundle.gpu.read(pair.light)),
            samples: same(samples, pair.samples[1]) && !same(samples, pair.samples[0]),
            oil: same(painter.film.surface.mass, film.surface.mass),
            angle: same(painter.film.direction, film.direction),
            pixels: other.toDataURL() === canvas.toDataURL(),
          };
        } finally {
          control.dispose();
        }
      }, id);
      assert.deepEqual(match, {
        bearing: 'bundle',
        light: true,
        samples: true,
        oil: true,
        angle: true,
        pixels: true,
      }, id);
      for (const kind of ['light', 'point', 'bundle']) {
        await view(kind);
        await capture(id + '-' + kind);
      }
    }
  }
  for (const i of [1, 2]) {
    await open('?pair=' + i);
    assert.equal(await at('#views input:checked + span').textContent(), 'A');
    assert.equal(await at('#views input:checked').inputValue(), i === 1 ? 'point' : 'bundle');
    assert.ok(!await at('#measure').isVisible());
  }
  assert.deepEqual(errors, []);
  await page.close();
}

(async () => {
  const browser = await engine.launch(engine === chromium ? { args: ['--enable-unsafe-swiftshader'] } : {});
  try {
    await visit(browser);
    console.log('A thread of blue passed in ' + engine.name());
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
