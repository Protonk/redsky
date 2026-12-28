// node experiments/instruments.cjs [--strict] with Playwright WebKit.
// Hold the physical inputs fixed at two different points in the calculation.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { webkit, chromium } = require('playwright');

async function inspect(save) {
  const { createPainting } = await import('/main.js');
  const { profiles } = await import('/profiles.js');
  const { settingsFrom } = await import('/settings.js');
  const { World, paintStep } = await import('/world.js');
  const { Optics } = await import('/optics.js');
  const views = Object.values(profiles);
  const stills = {};
  const canvas = document.createElement('canvas');
  const width = 512;
  const height = 320;
  function sit(view, query = '', w = width, h = height) {
    return createPainting(canvas, settingsFrom(view, new URLSearchParams(query)), {
      width: w,
      height: h,
      paused: true,
    });
  }

  // One history, including the five preparatory exposures. Take the samples
  // before metering or choosing any brush grid.
  const start = sit(profiles.firline);
  const { gpu, optics } = start;
  const world = new World(settingsFrom(profiles.firline));
  const tape = [];
  function record(dt, stage) {
    const light = gpu.read(optics.render(world));
    if (!light.every(Number.isFinite)) {
      throw Error('Invalid light');
    }
    tape.push({ dt, light, stage });
  }
  world.prepare((dt) => record(dt, tape.length));
  for (let i = 0; i < 3; i++) {
    world.step();
    world.step();
    record(paintStep, -1);
  }
  // Check the replay against a normally stepped instance, including
  // preparation. Its last light also supplies the fixed sky environment.
  start.advance(3 * paintStep);
  const expected = { png: canvas.toDataURL(), account: JSON.stringify(start.painter.film.account()) };
  const env = optics.env;
  // Reuse exactly this set of textures, uniform values and target. The
  // compiled upper cloud program is the only thing which varies.
  const target = gpu.target(env.sky.w, env.sky.h);
  function sky(program) {
    gpu.draw(program, target, env);
    return gpu.read(target);
  }
  const original = sky(optics.cloud);
  if (!original.every(Number.isFinite)) {
    throw Error('Invalid baseline sky');
  }
  const cloud = [];
  for (const p of views) {
    const settings = settingsFrom(p);
    const other = new Optics(gpu, new World(settings), width, height, settings);
    const test = sky(other.cloud);
    if (!test.every(Number.isFinite)) {
      throw Error('Invalid sky');
    }
    let colour = 0, transmission = 0;
    for (let i = 0; i < test.length; i += 4) {
      if (test[i] !== original[i] || test[i + 1] !== original[i + 1] || test[i + 2] !== original[i + 2]) {
        colour++;
      }
      if (test[i + 3] !== original[i + 3]) {
        transmission++;
      }
    }
    cloud.push({ id: p.id, pixels: test.length / 4, colour, transmission });
  }
  if (gpu.gl.getError()) {
    throw Error('Cloud pass');
  }
  if (save) {
    gpu.upload(optics.light, tape.at(-1).light);
    start.painter.reference(optics.light);
    stills.reference = canvas.toDataURL();
  }
  start.dispose();

  // Use the public constructor, then clear its private history. Reuse the
  // pre-meter radiance, dimensions, stages and intervals in every trial.
  function trial(p, query) {
    const r = sit(p, query);
    const hand = r.painter;
    hand.reset(hand.film.mode);
    const frames = [];
    for (const { dt, light, stage } of tape) {
      r.gpu.upload(r.optics.light, light);
      hand.paint(r.optics.light, dt, stage);
      const ledger = hand.film.account();
      if (!ledger.rows.every((row) => Math.abs(row.error) < 1e-5)) {
        throw Error('Unbalanced paint in ' + p.id);
      }
      frames.push({
        sample: r.gpu.read(hand.impressions),
        film: hand.film.color.slice(),
        account: JSON.stringify(ledger),
        png: canvas.toDataURL(),
      });
    }
    const { strokes } = hand.film.account();
    if (!strokes || r.gpu.gl.getError()) {
      throw Error('Empty painting or WebGL error in ' + p.id);
    }
    r.dispose();
    return { id: p.id, hand: hand.hand, grid: hand.grid.join('×'), strokes, frames };
  }
  const same = (x, y) =>
    typeof x === 'string' ? x === y : x.length === y.length && x.every((v, k) => v === y[k]);
  const results = [];
  // The numbers here are controls only. Start by matching how the light
  // reaches each brush, then the ground, then the hand and its territory.
  const sampling = 'gain=1&pitch=2.5';
  const ground = sampling + '&prime=5';
  const trials = {
    public: '',
    studio: 'studio',
    sampling,
    ground,
    common: ground + '&hand=following&reach=overlap',
  };
  for (const [name, query] of Object.entries(trials)) {
    const group = views.map((p) => trial(p, query));
    if (name === 'public') {
      const end = group.find((row) => row.id === 'firline').frames.at(-1);
      if (end.png !== expected.png || end.account !== expected.account) {
        throw Error('Replay disagrees with a normally stepped painting');
      }
    }
    if (save && name === 'public') {
      for (const row of group) {
        stills[row.id] = row.frames.at(-1).png;
      }
    }
    if (save && name === 'common') {
      stills.common = group[0].frames.at(-1).png;
    }
    for (const { frames, ...info } of group) {
      // Label an eight-frame history by the first seat whose entire
      // history matches. Compare arrays directly within one WebGL context.
      const classes = {};
      for (const key of ['sample', 'film', 'account', 'png']) {
        classes[key] = group.findIndex((other) =>
          frames.every((frame, j) => same(other.frames[j][key], frame[key]))
        ) + 1;
      }
      results.push({ name, ...info, ...classes });
    }
  }
  // Optional second plate. Now each seat keeps its own light. Compare
  // its current painting with a single illustrative law of adaptation.
  // This intervention is local to the new painter, including preparation.
  const readings = [];
  if (save) {
    for (const view of views) {
      const current = sit(view, '', 640, 420);
      current.advance(.4);
      stills[view.id + '-public'] = canvas.toDataURL('image/jpeg', .93);
      const gain = current.painter.gain;
      current.dispose();

      const app = sit(view, trials.common, 640, 420);
      const hand = app.painter;
      const scene = new World(settingsFrom(view));
      const measure = hand.measure.bind(hand);
      let level, exposure;
      hand.reset('B');
      hand.measure = (light) => {
        // With gain 1, the instant meter returns .143 / geometric mean.
        level = .143 / measure(light);
        exposure = .2 * (level / .001) ** .25 / level;
        return exposure;
      };
      const expose = (dt, stage) => hand.paint(app.optics.render(scene), dt, stage);
      let stage = 0;
      scene.prepare((dt) => expose(dt, stage++));
      for (let i = 0; i < 6; i++) {
        scene.step();
        scene.step();
        expose(paintStep, -1);
      }
      if (!hand.film.account().rows.every((row) => Math.abs(row.error) < 1e-5) || app.gpu.gl.getError()) {
        throw Error('Invalid meter trial for ' + view.id);
      }
      stills[view.id + '-partial'] = canvas.toDataURL('image/jpeg', .93);
      readings.push({ id: view.id, level, gain, equivalentGain: exposure * level / .143 });
      app.dispose();
    }
  }
  return { width, height, frames: tape.length, cloud, results, stills, readings };
}

async function run() {
  const browser = process.env.ENGINE === 'chromium'
    ? await chromium.launch({ args: ['--enable-unsafe-swiftshader'] })
    : await webkit.launch();
  try {
    const page = await browser.newPage();
    await page.route('**/*', (req) => {
      const url = new URL(req.request().url());
      if (url.origin !== 'https://redsky.test') {
        return req.abort();
      }
      if (url.pathname === '/') {
        return req.fulfill({ contentType: 'text/html', body: '<!doctype html>' });
      }
      return req.fulfill({ path: path.join(__dirname, '../site', url.pathname) });
    });
    await page.goto('https://redsky.test/');
    const dir = process.env.STILLS;
    const result = await page.evaluate(inspect, Boolean(dir));
    console.log(result.width, '×', result.height, 'over', result.frames, 'exposures');
    console.log('Changed upper sky pixels compared with the first program');
    console.table(result.cloud);
    console.log('Matching numbers in a column within one trial mean identical histories');
    console.table(result.results);
    const strict = process.argv.includes('--strict');
    assert.equal(result.cloud.length, 4);
    assert.equal(result.frames, 8);
    assert.equal(result.results.length, 20);
    const differences = [];
    for (const row of result.results) {
      for (const k of ['sample', 'film', 'account', 'png']) {
        assert.ok(row[k] > 0, row.id + ' has a non-reproducible value for ' + k);
        if (row[k] !== 1 && (row.name === 'common' || (strict && row.name === 'public'))) {
          differences.push([row.name, row.id, k]);
        }
      }
    }
    for (const row of result.cloud) {
      if ((row.id === 'firline' || strict) && (row.colour || row.transmission)) {
        differences.push(['cloud', row.id]);
      }
    }
    assert.deepEqual(differences, [], 'Different results for equal inputs');
    if (dir) {
      fs.mkdirSync(dir, { recursive: true });
      console.table(result.readings);
      for (const [name, url] of Object.entries(result.stills)) {
        const suffix = url.startsWith('data:image/jpeg') ? '.jpg' : '.png';
        fs.writeFileSync(path.join(dir, name + suffix), Buffer.from(url.split(',')[1], 'base64'));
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
