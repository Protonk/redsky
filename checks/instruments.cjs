// Same optical programs over one neutral shore. Three recorded light
// histories, each replayed on all three public instruments, within one engine.
const assert = require('node:assert/strict');
const path = require('node:path');
const { webkit, chromium } = require('playwright');
const framing = require('./framing.cjs');

async function inspect(cases) {
  const { createPainting } = await import('/main.js');
  const { profiles } = await import('/profiles.js');
  const { settingsFrom } = await import('/settings.js');
  const { instrument } = await import('/instrument.js');
  const { paintStep } = await import('/simulation.js');
  const { Painter } = await import('/painter.js');
  const { Optics } = await import('/optics.js');
  const { GPU } = await import('/gpu.js');
  const opticsPrograms = ['clear', 'cloud', 'cast', 'ground', 'land', 'view', 'fogSky', 'lift', 'meanSky'];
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
  // Check both the domain and the integrated area of the moving geometry.
  // A comparison between three identical shader programs misses a shared
  // projection that silently leaves whole crowns out of the calculation.
  function coverage({ world, gpu, optics }) {
    const { geometry, groundVertices } = world.forest;
    const { joints, env } = optics;
    const { outerFrame: [x, z, r, datum], sun } = env;
    const cellWidth = 2 * env.groundFrame[2] / env.plantArea.w;
    const p = new Float64Array(9);
    let total = 0, radius = 0;
    for (let k = 6 * groundVertices; k < geometry.length; k += 18) {
      for (let j = 0; j < 9; j += 3) {
        const i = k + 2 * j;
        const m = 4 * geometry[i + 4], weight = geometry[i + 5];
        for (let a = 0; a < 2; a++) {
          p[j + a] = geometry[i + a] + joints[m + a] * weight + joints[m + 2 + a] * (1 - weight);
        }
        p[j + 2] = geometry[i + 2];
        const distance = (p[j + 1] - datum) / Math.max(.05, sun[1]);
        radius = Math.max(
          radius,
          Math.abs(p[j] - x - distance * sun[0]),
          Math.abs(p[j + 2] - z - distance * sun[2]),
        );
      }
      const a = p[3] - p[0], b = p[4] - p[1], c = p[5] - p[2];
      const d = p[6] - p[0], e = p[7] - p[1], f = p[8] - p[2];
      total += .5 * Math.hypot(b * f - c * e, c * d - a * f, a * e - b * d);
    }
    check(radius < .996 * r, 'Clipped plants on outer shadow map ' + radius + '/' + r);
    const area = gpu.read(env.plantArea).reduce((sum, v) => sum + v, 0) * cellWidth ** 2;
    check(
      total > 0 && Math.abs(area / total - 1) < .001,
      'Area in moving columns ' + area + ' versus ' + total,
    );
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
    coverage(app);
    const programs = {};
    for (const name of opticsPrograms) {
      programs[name] = compiled(app.gpu, app.optics[name]);
    }
    check(app.painter.bearing === 'bundle', 'Public hand must use Bundle');
    for (const name of ['meter', 'brush', 'centres', 'display', 'preview']) {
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
    const before = app.capture(), book = before.account;
    check(app.stats().frames === 3 && app.stats().exposure > 0, id + ' clock and meter');
    check(book.setSites > 0 && book.continued > 0, id + ' dry ground and retained loads');
    check(
      app.deposit(5, 7).heightMicrons > 0 && app.painter.film.height.every(Number.isFinite),
      id + ' film',
    );
    const comparison = app.compare(app.record(2));
    check(comparison.C.account.rows.every((r) => r.added === 0), id + ' limited stock');
    check(
      before.png === image() && JSON.stringify(book) === JSON.stringify(app.painter.film.account()),
      id + ' comparison disturbed the original film',
    );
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
  // Move the cut through the same column, reconstruct both exterior
  // faces from the two internal streams and check the shader against RK4.
  const { streams } = await import('/gl/streams.js');
  const { header } = await import('/gl/screen.js');
  const cuts = device.program(
    header + streams + `
  uniform sampler2D trial;
  void main(){
    vec3 v=texelFetch(trial,ivec2(int(gl_FragCoord.x),0),0).xyz;
    vec3 sky=vec3(1,0,0), floorIn=vec3(0,1,0), solar=vec3(0,0,1);
    vec3 d,u,beam;
    crossing(v.y,v.z,v.x,sky,floorIn,solar,d,u,beam);
    vec4 top=slab(v.z,v.x),base=slab(v.y-v.z,v.x);
    vec3 lower=base.x*d+base.y*floorIn+base.z*beam;
    vec3 upper=top.x*u+top.y*sky+top.w*solar;
    int row=int(gl_FragCoord.y);
    frag=vec4(row==0?d:row==1?u:row==2?lower:upper,1.);
  }`,
  );
  const trial = device.texture(
    cases.length,
    1,
    new Float32Array(cases.flatMap((c) => [...c.args, 0])),
    'RGBA32F',
  );
  const boundary = device.target(cases.length, 4, 'RGBA32F');
  device.draw(cuts, boundary, { trial });
  const measured = device.read(boundary);
  let error = 0;
  for (const [i, { expected }] of cases.entries()) {
    for (const [j, rgb] of expected.entries()) {
      for (let b = 0; b < 3; b++) {
        error = Math.max(error, Math.abs(rgb[b] - measured[4 * (i + j * cases.length) + b]));
      }
    }
  }
  check(error < .00005, 'Displaced boundary ' + error);
  const fixed = group[0].app.world;
  const ground = fixed.terrain;
  ground.matter.fill(0);
  for (let k = 0; k < ground.matter.length; k += 4) ground.matter.fill(93, k, k + 3);
  for (let k = 0; k < ground.finishes.length; k += 4) ground.finishes.set([.365, .365, .365, 0], k);
  fixed.elevation = 32;
  fixed.bearing = 1.6;
  const test = new Optics(device, fixed, width, height);
  const { env } = test;
  const fields = [
    'solarPath',
    'dome',
    'domeMean',
    'upward',
    'clearLight',
    'upper',
    'sky',
    'shadowMap',
    'outerShadow',
    'overhead',
    'plantArea',
    'groundLight',
    'land',
    'mirror',
  ];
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
    for (const name of opticsPrograms) {
      test[name] = device.program(programs[name].fs, programs[name].vs);
    }
    equal(first, read(), id);
  }
  const cloud = test.cloud;
  test.cloud = device.program(fault.cloud.fs, fault.cloud.vs);
  check(!same(first.upper, read().upper), 'Hidden coefficient did not affect the measured cloud');
  test.cloud = cloud;
  // The zero-filled field must give the same image as clear air.
  fixed.fog = { volume: () => new Float32Array([0, 0]) };
  equal(first, read(), 'Zero liquid');
  fixed.fog.volume = () => new Float32Array([.007, 1.2]);
  const mist = read();
  check(!same(first.sky, mist.sky) && !same(first.light, mist.light), 'Unresponsive fog');
  delete fixed.fog;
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
  check(!same(dry.groundLight, masked.groundLight), 'The ground missed the beam');
  check(
    dry.plantArea.some((x) => x > 0) && dry.plantArea.every((x) => x >= 0),
    'No area from edge-on sprays',
  );
  check(dry.outerShadow.some((x, k) => k % 4 === 0 && x > 0), 'Empty outer projection');
  // Run the linked land and ground fragment shaders with controlled
  // varyings. A white floor under a unit sky must complete the hemisphere.
  const target = device.target(1, 1, 'RGBA32F');
  const flat = `#version 300 es
  precision highp float;
  out vec3 p,normal;
  out vec4 material;
  uniform vec3 position,orientation;
  uniform vec4 sampleMaterial;
  void main(){
    vec2 v=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
    gl_Position=vec4(v*2.-1.,0.,1.);
    p=position;
    normal=orientation;
    material=sampleMaterial;
  }`;
  const receiver = device.program(compiled(device, test.land).fs, flat);
  const floor = device.program(compiled(device, test.ground).fs, flat);
  const solid = (v) => device.texture(1, 1, new Float32Array([v, v, v, v]), 'RGBA32F');
  const zero = solid(0), unit = solid(1);
  const uniform = {
    ...env,
    mesh: false,
    domeMean: unit,
    plantArea: zero,
    overhead: solid(-600),
    wash: zero,
    irradiance: 0,
    seaLevel: -2,
    groundFrame: [0, 0, 64, 0],
    bands: [0, 1],
    position: [0, 0, 0],
    orientation: [0, 1, 0],
  };
  function illuminate(albedo, changes = {}) {
    device.draw(floor, target, { ...uniform, sampleMaterial: [albedo, albedo, albedo, 0], ...changes });
    return device.read(target);
  }
  function receive(groundLight, orientation, thin = 0, changes = {}) {
    device.draw(receiver, target, {
      ...uniform,
      groundLight,
      position: [0, 1, 0],
      orientation,
      sampleMaterial: [.5, .5, .5, thin],
      ...changes,
    });
    return device.read(target)[0];
  }
  function near(actual, expected, label) {
    check(Math.abs(actual - expected) < .001, label + ' ' + actual + ' versus ' + expected);
  }
  const white = illuminate(1);
  near(white[0], 1, 'White floor');
  near(illuminate(0)[0], 0, 'Black floor');
  near(illuminate(.4)[0], .4, 'Diffuse floor');
  near(illuminate(1, { domeMean: zero })[0], 0, 'Dark floor');
  near(illuminate(1, { plantArea: solid(4) })[0], 0, 'Dense overhead screen');
  const whiteFloor = device.texture(1, 1, white, 'RGBA32F');
  for (const normal of [[1, 0, 0], [0, 1, 0], [0, -1, 0], [.8, .6, 0]]) {
    near(receive(zero, normal), .25 * (1 + normal[1]), 'Sky only');
    near(receive(whiteFloor, normal), .5, 'Furnace');
    near(receive(whiteFloor, normal, .36), .68, 'Thin furnace');
  }
  // Keep the floor lit while blocking the segment under the receiver.
  const down = [0, -1, 0];
  const low = device.texture(1, 1, new Float32Array([4, 0, 0, 0]), 'RGBA32F');
  const blocked = receive(whiteFloor, down, 0, { plantArea: low });
  check(blocked > 0 && blocked < .1, 'Unscreened return ' + blocked);
  near(receive(whiteFloor, down, 0, { position: [0, 0, 0] }), 0, 'Self illumination');
  // A four-metre strip of shadow. A high receiver sees beyond its
  // edges, a low one mostly sees the shadow, a distant one misses it.
  const strip = new Float32Array(128 * 4);
  for (let x = 0; x < 128; x++) if (x < 62 || x >= 66) strip.set(white, 4 * x);
  const shade = device.texture(128, 1, strip, 'RGBA32F');
  const local = receive(shade, down);
  const high = receive(shade, down, 0, { position: [0, 2, 0] });
  const distant = receive(shade, down, 0, { position: [32, 1, 0] });
  check(local < .2 && high > local && high < distant, 'Nonlocal return ' + [local, high, distant]);
  near(distant, .5, 'Clear of the shadow');
  // Same light material, two water depths, diffuse exit at the surface.
  const shallow = illuminate(1, { seaLevel: .1 }), deep = illuminate(1, { seaLevel: 1 });
  check(deep[0] < shallow[0] && deep[0] < deep[1] && deep[1] < deep[2], 'Water path');
  near(deep[3], 1, 'Water exit height');
  check(!device.gl.getError(), 'Ray controls');
  device.dispose();
  return { error, results, version: instrument.version, passes: fields.length + 1, glint: lit[0] };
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
          canvas.width=options.width;
          canvas.height=options.height;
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
  // Keep the fake main.js and its recorded settings in this document.
  await page.addInitScript(() => {
    globalThis.Worker = undefined;
  });
  async function check(address, ids) {
    await page.goto(root + address);
    await page.waitForFunction((n) => globalThis.requested?.length >= n, ids.length);
    const seen = await page.evaluate(() => globalThis.requested);
    const ordered = (list) => list.sort((a, b) => a.settings.profile.localeCompare(b.settings.profile));
    const wanted = ids.map((id) => ({ settings: settingsFrom(profiles[id]), raw: false, paused: false }));
    assert.deepEqual(ordered(seen), ordered(wanted), address || 'Figure 1');
    return framing(page);
  }
  const ids = Object.keys(profiles);
  await check('', ['firline']);
  await check('paintings/', ids);
  for (const id of ids) {
    await check('paintings/' + id + '/', [id]);
    await check(id + '/', [id]);
  }
  await page.setViewportSize({ width: 402, height: 714 });
  await check('', ['firline']);
  await check('paintings/the-ledge/', ['the-ledge']);
  const upright = await check('the-ledge/', ['the-ledge']);
  await page.setViewportSize({ width: 714, height: 402 });
  assert.deepEqual(await framing(page), upright);
  await check('', ['firline']);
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
    const { cases } = await import('./cut.mjs');
    const result = await page.evaluate(inspect, cases());
    console.log('Worst stream error at 150 cuts', result.error);
    const { profiles } = await import('../site/profiles.js');
    assert.deepEqual(result.results.map((row) => row.source), Object.keys(profiles));
    for (const row of result.results) assert.equal(row.receivers, result.results.length);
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
