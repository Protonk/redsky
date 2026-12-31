// Use the ordinary WebKit display pass on the saved surface, with no fresh stroke.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { webkit } = require('playwright');
const { seat } = require('./minute.cjs');

// Optional cross-engine check at the join. Send only the recorded arrays
// into a fresh hand in WebKit, including all five workshop impressions.
async function verify(page, dir, info) {
  const { bytes, receipts, mark } = info;
  await page.evaluate(() => redsky.painter.reset('B'));
  for (const name of ['prep', 'ordinary']) {
    const fd = fs.openSync(path.join(dir, name + '.bin'), 'r');
    try {
      for (let start = 0; start < receipts[name].count;) {
        const count = Math.min(10, receipts[name].count - start);
        const data = Buffer.alloc(count * bytes);
        assert.equal(fs.readSync(fd, data), data.length);
        await page.evaluate(({ b64, bytes, start, warm }) => {
          const block = Uint8Array.fromBase64(b64);
          for (let k = 0; k < block.length; k += bytes) {
            redsky.painter.film.apply(block.subarray(k, k + bytes), 1 / 15, warm ? start + k / bytes : -1);
          }
        }, { b64: data.toString('base64'), bytes, start, warm: name === 'prep' });
        start += count;
      }
    } finally {
      fs.closeSync(fd);
    }
  }
  const b64 = await page.evaluate(() => {
    redsky.painter.show();
    return redsky.gpu.gl.canvas.toDataURL().split(',')[1];
  });
  const image = Buffer.from(b64, 'base64');
  fs.writeFileSync(path.join(dir, 'webkit-join.png'), image);
  const before = path.join(__dirname, '../docs/stills/minute', mark.settings.profile, '7.png');
  if (receipts.ordinary.count === 900 && fs.existsSync(before)) {
    console.log('Identical to the archived minute', image.equals(fs.readFileSync(before)));
  }
}

async function render(browser, dir) {
  const file = (name) => path.join(dir, name);
  const info = JSON.parse(fs.readFileSync(file('record.json'), 'utf8'));
  const { mark } = info;
  const { page, finish } = await seat(browser, mark.settings.profile);
  const current = await page.evaluate(() => redsky.bookmark());
  assert.deepEqual(JSON.parse(JSON.stringify(current)), mark);
  if (process.env.VERIFY) await verify(page, dir, info);
  const films = fs.readdirSync(dir).filter((n) =>
    n.endsWith('.film') && (process.env.ALL || /^(AAA|BBB|sealed|open)-/.test(n))
  );
  assert.ok(films.length, 'No saved surfaces');
  for (const name of films) {
    const b64 = fs.readFileSync(file(name), 'base64');
    const url = await page.evaluate((b64) => {
      const { gpu, painter } = redsky;
      const blob = Uint8Array.fromBase64(b64);
      let start = 0;
      for (const key of ['color', 'direction', 'height']) {
        const v = painter.film[key];
        const dst = new Uint8Array(v.buffer, v.byteOffset, v.byteLength);
        dst.set(blob.subarray(start, start + v.byteLength));
        start += v.byteLength;
      }
      if (start !== blob.length) throw Error('Wrong surface size');
      painter.show();
      if (gpu.gl.getError() || gpu.gl.isContextLost()) throw Error('Failed to display oil');
      return gpu.gl.canvas.toDataURL();
    }, b64);
    const png = Buffer.from(url.split(',')[1], 'base64');
    fs.writeFileSync(file(name.slice(0, -5) + '.png'), png);
  }
  await finish();
  console.log(mark.settings.profile, films.length, 'surfaces');
}
(async () => {
  if (process.argv.length < 3) throw Error('Specify one or more recordings with saved films');
  const browser = await webkit.launch();
  try {
    for (const dir of process.argv.slice(2)) await render(browser, dir);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
