// How much of the light in a little part of the grove came from the sand?
// Hold time fixed. Only the survey used to calculate the bounce changes.
// There is no switch for this experiment in the published light or paint.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { webkit, chromium } = require('playwright');

async function measure() {
  const { getProfile } = await import('/profiles.js');
  const { settingsFrom } = await import('/settings.js');
  const { World } = await import('/world.js');
  const { Optics } = await import('/optics.js');
  const { GPU } = await import('/gpu.js');
  const { beach } = await import('/absorber.js');
  const settings = settingsFrom(getProfile('monkeys-birthday'));
  const world = new World(settings);
  world.prepare();
  const gpu = new GPU(document.createElement('canvas'));
  const optics = new Optics(gpu, world, 640, 420, settings);
  const alt = beach(world.seed).survey();
  if (!alt.relief.every((v, i) => v === world.terrain.relief[i])) throw Error('Moved bed');
  if (alt.matter.every((v, i) => v === world.terrain.matter[i])) throw Error('Unchanged sand');
  const absorber = gpu.texture(513, 513, alt.matter, 'RGBA8');
  const black = gpu.texture(1, 1);
  const boxes = {
    grove: [512, 76, 92, 70],
    crown: [438, 52, 63, 37],
    foot: [528, 217, 86, 48],
    sand: [324, 363, 169, 32],
    water: [38, 280, 180, 34],
  };

  function exposure(control) {
    const draw = gpu.draw;
    gpu.draw = function (program, target, env, geometry) {
      if (control === 'sand' && program === optics.ground) env = { ...env, matter: absorber };
      if (control === 'all' && program === optics.land) env = { ...env, groundLight: black };
      draw.call(this, program, target, env, geometry);
    };
    try {
      return gpu.read(optics.render(world));
    } finally {
      gpu.draw = draw;
    }
  }
  function light(pixels, [x, y, w, h]) {
    let sum = 0;
    for (let j = y; j < y + h; j++) {
      for (let i = x; i < x + w; i++) {
        const k = 4 * ((419 - j) * 640 + i);
        sum += .27 * pixels[k] + .62 * pixels[k + 1] + .11 * pixels[k + 2];
      }
    }
    return sum / (w * h);
  }
  const rows = [];
  for (const seconds of [.4, 180]) {
    while (world.ticks < 30 * seconds) world.step();
    const full = exposure(), noSand = exposure('sand'), none = exposure('all');
    const repeat = exposure();
    if (!full.every((v, i) => v === repeat[i])) throw Error('Changed during measurement');
    for (const [region, box] of Object.entries(boxes)) {
      const total = light(full, box);
      const loss = (image) => +(100 * (1 - light(image, box) / total)).toFixed(2);
      rows.push({ seconds, region, total, sandPercent: loss(noSand), allGroundPercent: loss(none) });
    }
  }
  if (gpu.gl.getError()) throw Error('WebGL');
  gpu.dispose();
  return rows;
}

async function run() {
  const root = path.join(__dirname, '../site');
  const source = fs.readFileSync(path.join(root, 'island.js'), 'utf8');
  // Substitute only the shell reflectance in an independent copy of the model.
  const sand = '[.87, .835, .755]';
  assert.equal(source.split(sand).length, 2, 'Revisit the shell material');
  const body = source.replace(sand, '[0, 0, 0]');
  const browser = process.env.ENGINE === 'chromium'
    ? await chromium.launch({ args: ['--enable-unsafe-swiftshader'] })
    : await webkit.launch();
  try {
    const page = await browser.newPage();
    await page.route('**/*', (route) => {
      const url = new URL(route.request().url());
      if (url.origin !== 'https://redsky.test') return route.abort();
      if (url.pathname === '/') return route.fulfill({ contentType: 'text/html', body: '<!doctype html>' });
      if (url.pathname === '/absorber.js') return route.fulfill({ contentType: 'text/javascript', body });
      return route.fulfill({ path: path.join(root, url.pathname) });
    });
    await page.goto('https://redsky.test/');
    console.table(await page.evaluate(measure));
  } finally {
    await browser.close();
  }
}
run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
