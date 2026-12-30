// --plate makes the catalogue image from source. --all also compares
// Bundle against the actual public entry point on all three seats.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium, webkit } = require('playwright');
const { ENGINE, LIVE, STILLS } = process.env;
const engine = ENGINE === 'chromium' ? chromium : webkit;
const plate = process.argv.includes('--plate'), all = process.argv.includes('--all');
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

// Rotate the light, never the canvas grain, hand territories or existing oil.
// Use fresh preparations and the same exposure. Read the accepted axes and
// the angle actually left at each of those locations as separate observations.
async function quarterTurn(subject) {
  const { GPU } = await import('../gpu.js');
  const { Pair } = await import('./pair.js');
  const { paintStep } = await import('../simulation.js');
  const { pair } = globalThis.study.trial;
  const { w, h, gpu } = pair.bundle;
  const { w: width, h: height } = pair.light;
  // The dye is uploaded as a texture. Only the landscape already has a
  // framebuffer. Attach the texture itself so the rotation preserves texels.
  const { gl } = gpu;
  const sourceTarget = { ...pair.light, fbo: gpu.create('Framebuffer') };
  gpu.bind(sourceTarget);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, pair.light.t, 0);
  const source = gpu.read(sourceTarget);
  if (gl.getError()) throw Error('Could not read the source light');
  if (subject === 'flat') {
    for (let i = 0; i < source.length; i += 4) source.set([.001, .001, .001, 1], i);
  }
  const rotated = new Float32Array(source.length);
  const at = (i, w, h) => (i % w) * h + h - 1 - Math.floor(i / w);
  for (let i = 0; i < width * height; i++) {
    rotated.set(source.subarray(4 * i, 4 * i + 4), 4 * at(i, width, height));
  }
  const device = new GPU(document.createElement('canvas'));
  function prepare(data, width, height) {
    const trial = new Pair(device, width, height);
    trial.read(device.texture(width, height, data), pair.exposure);
    for (let k = 0; k < 5; k++) trial.apply(paintStep, k);
    const { point, bundle, samples, bearings } = trial;
    if (subject === 'flat') {
      const angle = samples[0][3];
      if (
        bearings.accepted.some(Boolean) || Math.abs(angle - 128) > 6 ||
        !samples[1].every((v, i) => v === samples[0][i] && (i % 4 !== 3 || v === angle)) ||
        !bundle.film.surface.mass.every((v, i) => v === point.film.surface.mass[i])
      ) throw Error('The flat field changed a request or a deposit');
    }
    if (device.gl.getError()) throw Error('Turned light failed');
    device.clear();
    return {
      accepted: bearings.accepted,
      angles: [samples[0], samples[1], point.film.direction, bundle.film.direction],
    };
  }
  try {
    const a = prepare(source, width, height), b = prepare(rotated, height, width);
    const errors = [[], [], [], []];
    let changed = 0;
    for (let i = 0; i < w * h; i++) {
      const j = at(i, w, h);
      if (a.accepted[i] !== b.accepted[j]) changed++;
      if (!a.accepted[i] || !b.accepted[j]) continue;
      for (let k = 0; k < 4; k++) {
        const x = a.angles[k][k < 2 ? 4 * i + 3 : i];
        const y = b.angles[k][k < 2 ? 4 * j + 3 : j];
        errors[k].push(Math.abs(90 - Math.abs(x - y) * 180 / 255));
      }
    }
    const both = errors[0].length;
    if (subject === 'flat') return { fallback: a.angles[1][3], both, changed };
    for (const list of errors) list.sort((a, b) => a - b);
    const pick = (p) => errors.map((v) => v[Math.floor(p * both)]);
    return { both, changed, median: pick(.5), p95: pick(.95) };
  } finally {
    device.dispose();
  }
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
  console.log('Uniform', await page.evaluate(quarterTurn, 'flat'));
  const turn = await page.evaluate(quarterTurn, 'dye');
  console.log('Quarter turn of the dye', turn);
  assert.ok(turn.both > 100 && turn.p95[1] < 1);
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
  if (all) {
    const { profiles } = await import('../site/profiles.js');
    for (const id of Object.keys(profiles)) {
      await select('scene', id);
      await click('step');
      await record(id);
      const turn = await page.evaluate(quarterTurn, id);
      console.log('Quarter turn of ' + id, turn);
      assert.ok(turn.both > 100 && turn.p95[1] < 1, id + ' accepted axes missed the turn');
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
      if (id === 'firline') {
        const oil = await picture();
        await view('light');
        const sky = await picture();
        await click('continue');
        await page.waitForFunction(() => Number(document.querySelector('#image').dataset.extra) >= 4);
        await click('continue');
        assert.equal(await at('#image').getAttribute('data-frame'), '1');
        assert.ok(sky === await picture(), 'Held landscape moved');
        await view('bundle');
        assert.ok(oil !== await picture(), 'Oil stopped in held landscape');
        await click('step');
        await view('light');
        assert.ok(sky !== await picture(), 'Landscape failed to resume');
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
