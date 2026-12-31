// Build dist with node tools/pages.mjs. Record one sitting outside the site.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { webkit } = require('playwright');
const { seat } = require('../tools/minute.cjs');

// One-based looks. A covered display catches up to the current painting on release.
const full = [1, 2, 3, 4, 5, 6, 7, 8];
const still = full.map(() => 1);
const interrupted = [1, 2, 2, 2, 5, 6, 6, 8];
const schedules = {
  still: [still, still],
  full: [full, full],
  interrupted: [interrupted, interrupted],
  upper: [full, still],
  lower: [still, full],
};

// Work downstream of the easel. Nothing here is ever fed back into the painting.
function screen() {
  const source = document.querySelector('canvas');
  const { width, height } = source;
  const copy = document.createElement('canvas');
  copy.width = width;
  copy.height = height;
  const ctx = copy.getContext('2d');
  const read = (surface) => {
    ctx.drawImage(surface, 0, 0);
    return ctx.getImageData(0, 0, width, height);
  };
  const images = [];
  return {
    take() {
      images.push(read(source).data);
      if (redsky.gpu.gl.getError()) throw Error('WebGL error during recording');
    },
    async project([top, bottom]) {
      const a = images[top - 1], b = images[bottom - 1];
      const frame = ctx.createImageData(width, height);
      // Leave both ends bit exact. Only rows 300 through 323 share the two dates.
      for (let y = 0; y < height; y++) {
        const t = Math.max(0, Math.min(1, (y - 299) / 25));
        const w = t * t * (3 - 2 * t);
        for (let i = width * y * 4; i < width * (y + 1) * 4; i++) {
          frame.data[i] = a[i] + w * (b[i] - a[i]);
        }
      }
      ctx.putImageData(frame, 0, 0);
      const png = copy.toDataURL();
      const check = new Image();
      check.src = png;
      await check.decode();
      const actual = read(check).data;
      for (let i = 0; i < actual.length; i++) {
        if (actual[i] !== frame.data[i]) throw Error('PNG changed on decode');
        if (i < width * 300 * 4 && actual[i] !== a[i]) throw Error('Upper mismatch');
        if (i >= width * 324 * 4 && actual[i] !== b[i]) throw Error('Lower mismatch');
      }
      return png;
    },
  };
}

async function record(out) {
  fs.mkdirSync(out);
  const browser = await webkit.launch();
  try {
    const { page, finish } = await seat(browser, 'firline');
    const start = await page.evaluate(() => redsky.bookmark());
    const display = await page.evaluateHandle(screen);
    const times = [];
    for (const look of full) {
      const steps = look === 1 ? [1] : [45, 45, 45, 45, 45];
      for (const n of steps) await page.evaluate((n) => redsky.advance(n / 15), n);
      const { frames, clocks } = await display.evaluate((d) => {
        d.take();
        return redsky.stats();
      });
      assert.equal(frames, 1 + (look - 1) * 225);
      times.push({ look, frames, clocks });
      console.log('Look', look, 'at exposure', frames);
    }
    const dates = {};
    for (const [name, [top, bottom]] of Object.entries(schedules)) {
      dates[name] = full.map((_, i) => [top[i], bottom[i]]);
      for (const pair of dates[name]) {
        const file = path.join(out, pair.join('-') + '.png');
        if (fs.existsSync(file)) continue;
        const png = await display.evaluate((d, pair) => d.project(pair), pair);
        fs.writeFileSync(file, Buffer.from(png.split(',')[1], 'base64'));
      }
    }
    await finish();
    fs.writeFileSync(path.join(out, 'record.json'), JSON.stringify({ start, times, dates }, null, 2));
  } finally {
    await browser.close();
  }
}

if (!process.argv[2]) throw Error('Supply a new recording directory');
record(process.argv[2]).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
