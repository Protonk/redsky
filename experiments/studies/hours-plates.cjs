// Resolve the stored colour, direction and height through the public display
// shader. Compress losslessly. Also repeat the unmodified public instrument.
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { mkdirSync, readFileSync, writeFileSync } = require('node:fs');
const { join } = require('node:path');
const { execFileSync } = require('node:child_process');
const { webkit } = require('playwright');
const { seat } = require('../../tools/minute.cjs');
const { profiles } = require('../../site/profiles.js');
const { choices, width, height } = require('../../site/studies/hours-clock.js');

const [source, work, output] = process.argv.slice(2);
const times = [0, 10, 20, 40, 60, 64];
const digest = (data) => createHash('sha256').update(data).digest('hex');
const read = (file) => JSON.parse(readFileSync(file));
function compress(data, file) {
  execFileSync('cwebp', ['-quiet', '-lossless', '-m', '3', '-o', file, '--', '-'], { input: data });
}

async function plates(browser, id) {
  const src = join(source, id), dest = join(output, id), out = join(work, id);
  mkdirSync(dest, { recursive: true });
  const { page, finish } = await seat(browser, id);
  const receipt = read(join(src, 'record.json'));
  assert.deepEqual(
    await page.evaluate(() => JSON.parse(JSON.stringify(globalThis.redsky.bookmark()))),
    receipt.mark,
  );
  let start = 0;
  for (const t of times) {
    while (start < t) {
      const n = Math.min(2, t - start);
      await page.evaluate((n) => globalThis.redsky.advance(n), n);
      start += n;
    }
    for (const name of ['ordinary', 'light']) {
      const image = await page.evaluate((raw) => {
        globalThis.redsky.raw(raw);
        return document.querySelector('canvas').toDataURL().split(',')[1];
      }, name === 'light');
      const file = name + '-' + t;
      const png = readFileSync(join(src, file + '.png'));
      assert.equal(digest(Buffer.from(image, 'base64')), digest(png), file + ' changed');
      compress(png, join(dest, file + '.webp'));
    }
    await page.evaluate(() => globalThis.redsky.raw(false));
  }
  console.log(id, 'Light and public paint still agree at six dates');
  const reports = {};
  let opening;
  for (const pair of choices) {
    const name = pair.join('-');
    const tape = readFileSync(join(out, name + '.display'));
    const note = read(join(out, name + '.json'));
    const step = width * height * 9;
    assert.equal(tape.length, step * times.length);
    opening ??= note.start;
    assert.equal(note.start, opening);
    for (const [i, t] of times.entries()) {
      const data = tape.subarray(i * step, (i + 1) * step);
      assert.equal(digest(data), t ? note[t].hash : opening);
      if (!t && Object.keys(reports).length) continue;
      const png = await page.evaluate((bytes) => {
        const { painter, gpu } = globalThis.redsky;
        const data = Uint8Array.from(atob(bytes), (c) => c.charCodeAt(0));
        const n = painter.w * painter.h;
        const film = painter.film;
        painter.film = {
          color: data.subarray(0, 4 * n),
          direction: data.subarray(4 * n, 5 * n),
          height: new Float32Array(data.buffer, 5 * n, n),
        };
        painter.show();
        painter.film = film;
        if (gpu.gl.getError()) throw Error('GPU failure');
        return document.querySelector('canvas').toDataURL().split(',')[1];
      }, data.toString('base64'));
      const image = Buffer.from(png, 'base64');
      if (!t) {
        assert.equal(digest(image), digest(readFileSync(join(src, 'ordinary-0.png'))), 'Different opening');
      } else compress(image, join(dest, name + '-' + t + '.webp'));
    }
    reports[name] = note;
  }
  writeFileSync(join(dest, 'accounts.json'), JSON.stringify({ receipt, reports }) + '\n');
  await finish();
  console.log(id, 'Verified the opening and exported the ten workshops');
}
async function run() {
  if (!output || process.env.LIVE) throw Error('Supply tape, work and output directories, with a local dist');
  const b = await webkit.launch();
  try {
    for (const id of Object.keys(profiles)) await plates(b, id);
  } finally {
    await b.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
