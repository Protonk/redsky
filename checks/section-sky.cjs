// Sample the opening of the public view. The study can replay the small
// directional boundary condition without requiring a second WebGL canvas.
const { webkit, chromium } = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');

async function sky() {
  const { gpu, optics: o, world } = redsky;
  const { header } = await import('../gl/screen.js');
  const { shared } = await import('../gl/light.js');
  const { transport, coastal } = await import('../gl/marine.js');
  const target = gpu.target(128, 1, 'RGBA32F');
  gpu.draw(
    gpu.program(
      header + 'uniform sampler3D detail; uniform sampler2D sky;' + shared + transport + coastal +
        'void main(){frag=vec4(sunlight(vec3(-.65+1.6*uv.x,.2,5.225)),1.);}',
    ),
    target,
    o.env,
  );
  const beam = gpu.read(target).filter((_, i) => i % 4 !== 3);
  const { w, h } = o.env.sky;
  const values = gpu.read(o.env.sky);
  const n = 64, sum = new Float64Array(3 * n), area = new Float64Array(n);
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) {
      const x = 3.2 * ((i + .5) / w - .5), y = 1.54 * (j + .5) / h;
      // Incoming horizontal component is opposite the sky direction.
      const k = Math.floor(n * (.5 + Math.atan2(-x, y) / Math.PI));
      // Perspective solid angle times projected cosine.
      const weight = y / (1 + x * x + y * y) ** 2;
      area[k] += weight;
      for (let b = 0; b < 3; b++) sum[3 * k + b] += weight * values[4 * (i + w * j) + b];
    }
  }
  if (gpu.gl.getError() || world.ticks !== 0 || redsky.stats().profile !== 'the-ledge') {
    throw Error('Invalid opening');
  }
  return {
    seed: world.seed,
    sky: [w, h],
    beamMax: Math.max(...beam),
    samples: Array.from(sum, (s, i) => s / area[Math.floor(i / 3)]),
  };
}

async function run() {
  const type = process.env.ENGINE === 'chromium' ? chromium : webkit;
  const browser = await type.launch(type === webkit ? {} : { args: ['--enable-unsafe-swiftshader'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1120, height: 700 } });
    // The full opening uses software WebGL on the Linux runner.
    page.setDefaultTimeout(180000);
    page.on('pageerror', (e) => console.error(e.message));
    page.on('console', (m) => {
      if (m.type() === 'error') console.error(m.text());
    });
    await page.route('**/*', (r) => {
      const name = new URL(r.request().url()).pathname;
      return r.fulfill({
        path: path.join(__dirname, '../site', name, name.endsWith('/') ? 'index.html' : ''),
      });
    });
    await page.goto('https://redsky.test/the-ledge/?dev&paused&viewport&resolution=1120');
    await page.waitForFunction(() =>
      globalThis.redsky !== undefined || !!document.querySelector('.view[data-still]')
    );
    assert.equal(
      await page.locator('.view[data-still]').count(),
      0,
      'The Ledge Below fell back to its poster',
    );
    const measured = await page.evaluate(sky);
    assert.ok(measured.samples.every((x) => x > 0 && Number.isFinite(x)));
    // The controlled exposures in VI and VII retain their recorded
    // diffuse sky. The moving column can now admit a direct beam.
    const diffuse = JSON.parse(
      fs.readFileSync(path.join(__dirname, '../site/studies/records/section-sky.json')),
    );
    assert.ok(diffuse.beamMax < 1e-6 && diffuse.samples.length === measured.samples.length);
    assert.equal(diffuse.seed, measured.seed);
    const file = path.join(__dirname, 'inshore-sky.json');
    if (process.argv.includes('--write')) fs.writeFileSync(file, JSON.stringify(measured) + '\n');
    const record = JSON.parse(fs.readFileSync(file, 'utf8'));
    const change = Math.max(...record.samples.map((x, i) => Math.abs(x / measured.samples[i] - 1)));
    console.log(
      type.name(),
      measured.seed,
      measured.beamMax,
      Math.min(...measured.samples),
      Math.max(...measured.samples),
      change,
    );
    assert.equal(record.seed, measured.seed);
    assert.deepEqual(record.sky, measured.sky);
    assert.ok(
      record.beamMax > 0 && Math.abs(measured.beamMax / record.beamMax - 1) < .03,
      'Solar beam at the cut',
    );
    assert.ok(change < .03);
  } finally {
    await browser.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
