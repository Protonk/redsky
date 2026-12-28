// Same optical programs over one neutral shore. Four recorded light
// histories, each replayed on all four public instruments, within one engine.
const assert = require('node:assert/strict');
const path = require('node:path');
const { webkit, chromium } = require('playwright');

async function inspect() {
  const { createPainting } = await import('/main.js');
  const { profiles } = await import('/profiles.js');
  const { settingsFrom } = await import('/settings.js');
  const { instrument } = await import('/instrument.js');
  const { paintStep } = await import('/simulation.js');
  const { Painter } = await import('/painter.js');
  const { Optics } = await import('/optics.js');
  const { GPU } = await import('/gpu.js');
  const width = 257, height = 161;
  function check(ok, where) {
    if (!ok) throw Error(where);
  }
  function same(a, b) {
    if (a.constructor !== b.constructor || a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
    return true;
  }
  function compiled(gpu, program) {
    const gl = gpu.gl;
    const result = {};
    for (const shader of gl.getAttachedShaders(program.p)) {
      const type = gl.getShaderParameter(shader, gl.SHADER_TYPE);
      result[type === gl.FRAGMENT_SHADER ? 'fs' : 'vs'] = gl.getShaderSource(shader);
    }
    check(result.fs && result.vs, 'Missing shader');
    return result;
  }
  function capture(profile) {
    const canvas = document.createElement('canvas');
    const frames = [];
    const original = Painter.prototype.paint;
    let app;
    try {
      // Tap the actual calls, including preparation, before metering.
      Painter.prototype.paint = function (light, dt, stage) {
        const rgb = this.gpu.read(light);
        check(rgb.every(Number.isFinite), profile.id + ' invalid light');
        original.call(this, light, dt, stage);
        frames.push({ rgb, dt, stage });
      };
      app = createPainting(canvas, settingsFrom(profile), { width, height, paused: true });
      app.advance(3 * paintStep);
    } finally {
      Painter.prototype.paint = original;
    }
    check(frames.map((f) => f.stage).join() === '0,1,2,3,4,-1,-1,-1', 'Preparation');
    const mark = app.bookmark();
    check(mark.version === instrument.version, 'Unversioned capture');
    const programs = {};
    for (const name of ['clear', 'cloud', 'cast', 'land', 'view', 'fogSky']) {
      programs[name] = compiled(app.gpu, app.optics[name]);
    }
    for (const name of ['meter', 'brush', 'display', 'preview']) {
      programs[name] = compiled(app.gpu, app.painter[name]);
    }
    const image = () => canvas.toDataURL();
    return {
      app,
      id: profile.id,
      frames,
      programs,
      image,
      expected: image(),
      account: JSON.stringify(app.painter.film.account()),
    };
  }
  const group = Object.values(profiles).map(capture);
  function identical(programs) {
    for (const [name, program] of Object.entries(group[0].programs)) {
      check(
        programs[name].fs === program.fs && programs[name].vs === program.vs,
        'Different ' + name + ' program',
      );
    }
  }
  for (const { programs } of group) identical(programs);
  // Inject a private coefficient after construction, including its flag.
  const fault = structuredClone(group[0].programs);
  fault.cloud.fs = fault.cloud.fs.replace('#version 300 es', '#version 300 es\n#define EXTRA_CLOUD 1.1')
    .replace(
      '*opacity;',
      '*opacity*EXTRA_CLOUD;',
    );
  let rejected = false;
  try {
    identical(fault);
  } catch (e) {
    rejected = e.message === 'Different cloud program';
  }
  check(rejected, 'Missed private cloud program');

  function compareFilm(a, b, label) {
    // Include every numerical field, including buried material, the
    // independent clocks of each deposit and the history of attention.
    for (const name of ['surface', 'mind', 'easel', 'brush']) {
      for (const [k, array] of Object.entries(a[name])) {
        if (ArrayBuffer.isView(array)) check(same(array, b[name][k]), label + ' ' + name + '.' + k);
      }
    }
    const heads = (f) => JSON.stringify(f.surface.heads, (k, v) => k === 'sites' ? undefined : v);
    check(heads(a) === heads(b), label + ' charges and travel');
    check(JSON.stringify(a.brush.box.wells) === JSON.stringify(b.brush.box.wells), label + ' wells');
  }
  const results = [];
  for (const source of group) {
    for (const { app } of group) app.painter.reset('B');
    for (const [index, frame] of source.frames.entries()) {
      const { rgb, dt, stage } = frame;
      let first;
      for (const { app, id, image } of group) {
        const { painter, gpu, optics } = app;
        gpu.upload(optics.light, rgb);
        painter.paint(optics.light, dt, stage);
        const label = source.id + ' to ' + id + ' frame ' + index;
        const account = painter.film.account();
        check(account.rows.every((row) => Math.abs(row.error) < 1e-5), label + ' inventory');
        const samples = gpu.read(painter.impressions);
        const png = image();
        const book = JSON.stringify(account);
        if (!first) first = { samples, png, book, painter };
        else {
          check(first.painter.key === painter.key && same(first.samples, samples), label + ' meter or brush');
          compareFilm(first.painter.film, painter.film, label);
          check(first.png === png && first.book === book, label + ' pixels or accounts');
        }
        check(!gpu.gl.getError(), label + ' GL');
      }
      if (index === source.frames.length - 1) {
        check(
          first.png === source.expected && first.book === source.account,
          source.id + ' live versus recorded',
        );
      }
    }
    const { film } = source.app.painter;
    check(film.account().strokes > 0 && film.prehistory > 600, 'No action or preparation rests');
    results.push({
      source: source.id,
      exposures: source.frames.length,
      receivers: group.length,
      strokes: film.account().strokes,
    });
  }
  // Deliberately alter a meter and require the samples to move.
  const { gpu, painter, optics } = group[0].app;
  const before = gpu.read(painter.impressions);
  painter.gain *= 1.1;
  check(!same(before, painter.sample(optics.light)), 'Missed a private gain');
  painter.gain = 1;
  for (const { app, id, image } of group) {
    app.resize(height, width);
    app.advance(paintStep);
    const png = image();
    const field = app.gpu.read(app.optics.light);
    const account = JSON.stringify(app.painter.film.account());
    app.replay(JSON.parse(JSON.stringify(app.bookmark())));
    check(
      same(field, app.gpu.read(app.optics.light)) && image() === png &&
        JSON.stringify(app.painter.film.account()) === account,
      id + ' resize replay',
    );
    check(!app.gpu.gl.getError(), id + ' replay GL');
    app.dispose();
  }
  // Put one neutral material on the mesh, shore and submerged bed.
  // All programs are recompiled in one context over the SAME input buffers.
  const device = new GPU(document.createElement('canvas'));
  const fixed = group[0].app.world;
  const ground = fixed.terrain;
  ground.matter.fill(0);
  for (let k = 0; k < ground.matter.length; k += 4) ground.matter.fill(93, k, k + 3);
  for (let k = 0; k < ground.finishes.length; k += 4) ground.finishes.set([.365, .365, .365, 0], k);
  fixed.elevation = 32;
  fixed.bearing = 1.6;
  const test = new Optics(device, fixed, width, height);
  const { env } = test;
  const fields = ['solarPath', 'clearLight', 'upper', 'sky', 'shadowMap', 'overhead', 'land', 'mirror'];
  function read() {
    const result = { light: device.read(test.render(fixed)) };
    for (const k of fields) result[k] = device.read(env[k]);
    for (const v of Object.values(result)) check(v.every(Number.isFinite), 'Non-finite pass');
    check(!device.gl.getError(), 'Optical pass GL');
    return result;
  }
  const first = read();
  const equal = (a, b, label) => {
    for (const key of Object.keys(a)) check(same(a[key], b[key]), label + ' ' + key);
  };
  for (const { id, programs } of group) {
    for (const name of ['clear', 'cloud', 'cast', 'land', 'view', 'fogSky']) {
      test[name] = device.program(programs[name].fs, programs[name].vs);
    }
    equal(first, read(), id);
  }
  const cloud = test.cloud;
  test.cloud = device.program(fault.cloud.fs, fault.cloud.vs);
  check(!same(first.upper, read().upper), 'Hidden coefficient did not affect the measured cloud');
  test.cloud = cloud;
  // The zero-filled field must give the same image as clear air.
  env.hasFog = true;
  equal(first, read(), 'Zero liquid');
  device.upload(env.fogField, new Float32Array([.007, 1.2]));
  const mist = read();
  check(!same(first.sky, mist.sky) && !same(first.light, mist.light), 'Unresponsive fog');
  env.hasFog = false;
  test.opacity = 0;
  const clear = read();
  check(!same(first.upper, clear.upper), 'Upper cloud control');
  check(clear.solarPath[3] > .99, 'Clear beam');
  const dark = device.read(test.render(fixed, 0));
  check(dark.every((v, k) => k % 4 === 3 || v === 0), 'Dark source');
  // Hold all light except the 1x1 off-screen solar column. Put a
  // measured reflecting facet at the foot of a ray towards that Sun.
  const draw = device.draw.bind(device);
  let transmission = 1;
  device.draw = (program, target, uniforms, geometry) => {
    draw(program, target, uniforms, geometry);
    if (target === env.solarPath) device.upload(target, new Float32Array([0, 0, 0, transmission]));
  };
  const dry = read();
  const pool = test.probe(.52, .83).water;
  check(pool?.bedHit && pool.focus > 0, 'Refracted bed');
  const slope = .84;
  const sun = [0, slope, 1].map((v) => v / Math.hypot(slope, 1));
  Object.defineProperty(fixed, 'sun', { value: { vector: sun }, configurable: true });
  check(slope > (1 - env.center[1]) * env.size[1], 'Sun should be offscreen');
  const y = 9.5 / height;
  const dirY = (y - env.center[1]) * env.size[1];
  const z = (env.seaLevel - env.eye) / dirY;
  const amp = (sun[2] - 1 / Math.hypot(dirY, 1)) / (dirY / Math.hypot(dirY, 1) - sun[1]);
  const waves = fixed.sea.modes;
  for (let k = 0; k < waves.length; k += 4) {
    waves[k + 2] = 0;
    waves[k + 3] = -3.61 * waves[k + 1] * z / 2;
  }
  waves.set([0, 1, amp, -Math.PI / 2 - z]);
  env.hasPool = false;
  const glint = () => {
    test.render(fixed);
    // Remove the foreground after the land pass for this one metered ray.
    const g = device.gl;
    device.bind(env.land);
    g.clearColor(0, 0, 0, 0);
    g.clear(g.COLOR_BUFFER_BIT);
    return test.trace(.5, 1 - y).water.glint;
  };
  const lit = glint();
  transmission = 0;
  const unlit = glint();
  check(lit[0] > .01 && unlit.every((x) => x === 0), 'Offscreen solar glint ' + lit);
  delete fixed.sun;
  env.hasPool = true;
  const masked = read();
  check(!same(dry.land, masked.land), 'Offscreen beam has no effect on land');
  check(!device.gl.getError(), 'Ray controls');
  device.dispose();
  return { results, version: instrument.version, passes: fields.length + 1, glint: lit[0] };
}
// Stop precisely at the host boundary to observe what each real entry
// requests. The separate entrance walkthrough renders the actual canvases.
async function requests(browser) {
  const { profiles } = await import('../site/profiles.js');
  const { settingsFrom } = await import('../site/settings.js');
  const page = await browser.newPage({ viewport: { width: 1250, height: 830 } });
  const root = 'https://redsky.test/';
  await page.route('**/*', (request) => {
    const url = new URL(request.request().url());
    if (url.origin !== 'https://redsky.test') {
      return request.abort();
    }
    if (url.pathname === '/main.js') {
      return request.fulfill({
        contentType: 'text/javascript',
        body: `
        globalThis.requested=[];
        export function createPainting(canvas,settings,options){
          globalThis.requested.push({settings,raw:!!options.raw,paused:!!options.paused});
          return { frame(){},resize(){},dispose(){},gpu:{gl:{canvas}} };
        }
      `,
      });
    }
    return request.fulfill({
      path: path.join(__dirname, '../site', url.pathname, url.pathname.endsWith('/') ? 'index.html' : ''),
    });
  });
  async function check(address, ids) {
    await page.goto(root + address);
    await page.waitForFunction((n) => globalThis.requested?.length >= n, ids.length);
    const seen = await page.evaluate(() => globalThis.requested);
    const ordered = (list) => list.sort((a, b) => a.settings.profile.localeCompare(b.settings.profile));
    const wanted = ids.map((id) => ({ settings: settingsFrom(profiles[id]), raw: false, paused: false }));
    assert.deepEqual(ordered(seen), ordered(wanted), address || 'Figure 1');
  }
  const ids = Object.keys(profiles);
  await check('', ['firline']);
  await check('paintings/', ids);
  for (const id of ids) {
    await check('paintings/' + id + '/', [id]);
    await check(id + '/', [id]);
  }
  await page.close();
  console.log('Figure 1, collection, notes and full views all requested the public settings.');
}

async function run() {
  const browser = process.env.ENGINE === 'chromium'
    ? await chromium.launch({ args: ['--enable-unsafe-swiftshader'] })
    : await webkit.launch();
  try {
    await requests(browser);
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
    const result = await page.evaluate(inspect);
    assert.equal(result.results.length, 4);
    console.table(result.results);
    console.log(
      'Instrument',
      result.version,
      'matched',
      result.passes,
      'optical passes. Offscreen glint',
      result.glint,
    );
  } finally {
    await browser.close();
  }
}
run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
