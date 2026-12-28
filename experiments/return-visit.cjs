// node experiments/pages.mjs, then node experiments/return-visit.cjs OUT [profile ...]
// STEPS counts exposures on return. PNG suffixes are frame numbers at 15 Hz.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { webkit } = require('playwright');
const { seat } = require('./minute.cjs');

async function setup(profile) {
  const { painter: p, world, optics, gpu } = redsky, { gl } = gpu;
  const { fork } = await import(new URL('../soundings/state.js', location.href).href);
  const { attendLater } = await import(new URL('../absence.js', location.href).href);
  const films = [p.film], { w, h } = p;
  if (w !== 384 || h !== 252 || p.film.mode !== 'B' || p.film.frames !== 5 || world.rates.paint !== 1) {
    throw Error('Unexpected preparation');
  }
  // Half-open screen rectangles from the upper left. The backing arrays
  // start at the bottom. Use nominal site centres for brush and film.
  function sites(x, y, width, height) {
    const a = [];
    for (let i = 0; i < w * h; i++) {
      const u = (i % w + .5) * 640 / w, v = (h - Math.floor(i / w) - .5) * 420 / h;
      if (u >= x && u < x + width && v >= y && v < y + height) a.push(i);
    }
    return a;
  }
  const windows = profile === 'flor' && [175, 225, 275].map((x) => sites(x, 35, 25, 10));
  function island(bytes) {
    const [left, centre, right] = windows.map((indices) => {
      const n = indices.length;
      let r = 0, g = 0, b = 0;
      for (const i of indices) {
        r += bytes[4 * i];
        g += bytes[4 * i + 1];
        b += bytes[4 * i + 2];
      }
      return .27 * (r / n) + .62 * (g / n) + .11 * (b / n);
    });
    const outer = (left + right) / 2;
    return { outer, centre, contrast: outer - centre };
  }
  const pool = profile === 'firline' && sites(146, 351, 261, 40), moved = [];
  function coast(k) {
    p.film = films[k];
    p.show();
    const pixels = new Uint8Array(37 * 10 * 4);
    gl.readPixels(214, 420 - 299, 37, 10, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
    let blue = 0;
    for (let j = 0; j < pixels.length; j += 4) blue += pixels[j + 2] - pixels[j];
    const touched = pool.reduce((n, i) => n + moved[k][i], 0);
    return { blueMinusRed: blue / 370, touched, sites: pool.length };
  }
  let sample, frame = 0;
  const rows = [];
  function read() {
    if (windows) {
      rows.push({
        frame,
        brush: island(sample),
        open: island(films[0].color),
        sealed: island(films[1].color),
      });
    }
    if (pool && frame % 15 === 0) {
      rows.push({ frame, open: coast(0), sealed: coast(1) });
      p.film = films[0];
    }
  }
  return {
    advance(n) {
      for (let j = 0; j < n; j++) {
        const dt = world.exposure(), light = optics.render(world);
        sample = p.sample(light, p.expose(light, dt));
        for (const s of films) s.apply(sample, dt);
        if (films.length === 2) {
          frame++;
          read();
        }
      }
    },
    leave() {
      films.push(fork(films[0]));
      const receipts = films.map((s, k) => {
        const receipt = attendLater(s, 28800, k === 1);
        if (pool) {
          moved[k] = new Uint8Array(w * h);
          // Distinct sites with at least one delivery or pickup on return.
          s.surface.observe = (i, _give, _take, _pressure, transferred) => {
            if (transferred) moved[k][i] = 1;
          };
        }
        return receipt;
      });
      read();
      return receipts;
    },
    images() {
      const pictures = films.map((s) => {
        p.film = s;
        p.show();
        return gl.canvas.toDataURL();
      });
      p.film = films[0];
      // Same tone-mapped unpainted reference as the raw view.
      p.reference(optics.light);
      if (gl.getError() || gl.isContextLost()) throw Error('Bad WebGL readback');
      return [...pictures, gl.canvas.toDataURL()];
    },
    rows,
  };
}

async function visit(browser, out, profile, steps) {
  const dir = path.join(out, profile);
  fs.mkdirSync(dir);
  const { page, finish } = await seat(browser, profile);
  const run = await page.evaluateHandle(setup, profile);
  async function advance(n) {
    while (n > 0) {
      const block = Math.min(90, n);
      await run.evaluate((r, count) => r.advance(count), block);
      n -= block;
    }
  }
  function save(name, png) {
    fs.writeFileSync(path.join(dir, name + '.png'), Buffer.from(png.split(',')[1], 'base64'));
  }
  await advance(900);
  const [departure, light] = await run.evaluate((r) => r.images());
  save('past900', departure);
  const [open, sealed] = await run.evaluate((r) => r.leave());
  let previous = 0;
  for (const frame of [0, 15, 60, 240, 900, 1800, 2700]) {
    if (frame > steps) break;
    await advance(frame - previous);
    previous = frame;
    const [a, b, reference] = await run.evaluate((r) => r.images());
    if (!frame) assert.ok(a === departure && b === departure && reference === light, 'Join changed');
    save('open' + frame, a);
    save('sealed' + frame, b);
    save('light' + frame, reference);
    console.log(profile, frame / 15, 'seconds after return');
  }
  await advance(steps - previous);
  const rows = await run.evaluate((r) => r.rows);
  const report = { profile, steps, open, sealed, rows };
  fs.writeFileSync(path.join(dir, 'readings.json'), JSON.stringify(report) + '\n');
  await finish();
}

async function main() {
  const [out, ...profiles] = process.argv.slice(2);
  const steps = Number(process.env.STEPS ?? 2700);
  if (!out) throw Error('Supply OUT [profile ...]');
  if (!profiles.length) profiles.push('firline', 'flor');
  assert.ok(profiles.every((id) => ['firline', 'flor', 'the-ledge', 'monkeys-birthday'].includes(id)));
  assert.ok(Number.isInteger(steps) && steps >= 0 && steps <= 2700, 'STEPS must be 0 to 2700');
  fs.mkdirSync(out, { recursive: true });
  const browser = await webkit.launch();
  try {
    for (const profile of profiles) await visit(browser, out, profile, steps);
  } finally {
    await browser.close();
  }
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
