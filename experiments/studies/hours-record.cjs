// Record outside the repository. Keep linear radiance and brush readings separate.
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { webkit } = require('playwright');
const { createServer } = require('node:http');
const { randomUUID } = require('node:crypto');
const { profiles } = require('../../site/profiles.js');

async function record(browser, id, root) {
  const dest = path.join(root, id);
  fs.mkdirSync(dest);
  const page = await browser.newPage({ viewport: { width: 640, height: 420 } });
  const errors = [];
  page.on('pageerror', (err) => errors.push(err.message));
  const token = '/' + randomUUID();
  const light = createHash('sha256'), hand = createHash('sha256');
  let count = 0;
  const lightBytes = 640 * 420 * 16;
  const server = createServer(async (req, res) => {
    const file = req.url.split('?')[0];
    if (
      req.method === 'POST' && file === token &&
      +req.headers['content-length'] === lightBytes + 384 * 252 * 4 && count < 965
    ) {
      const parts = [];
      for await (const chunk of req) parts.push(chunk);
      const data = Buffer.concat(parts);
      const rgb = data.subarray(0, lightBytes), impression = data.subarray(lightBytes);
      light.update(rgb);
      hand.update(impression);
      fs.appendFileSync(path.join(dest, 'light.f32'), rgb);
      fs.appendFileSync(path.join(dest, 'brush.u8'), impression);
      count++;
      res.writeHead(204).end();
      return;
    }
    const name = file === '/' + id + '/' ? file + 'index.html' : file;
    if (
      req.method === 'GET' && /^\/[a-z0-9_/-]+\.(js|css|html|png|svg)$/.test(name) &&
      fs.existsSync('dist' + name)
    ) {
      const type = {
        js: 'text/javascript',
        html: 'text/html',
        css: 'text/css',
        png: 'image/png',
        svg: 'image/svg+xml',
      };
      res.writeHead(200, { 'Content-Type': type[name.split('.').pop()] });
      fs.createReadStream('dist' + name).pipe(res);
    } else res.writeHead(404).end();
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  try {
    await page.goto(
      'http://127.0.0.1:' + server.address().port + '/' + id + '/?dev&paused&viewport&resolution=640',
    );
    await page.waitForFunction(() => !!globalThis.redsky?.painter);
    const mark = await page.evaluate(async (url) => {
      const a = globalThis.redsky, mark = a.bookmark();
      const { gpu, painter } = a;
      const paint = painter.paint.bind(painter);
      const pending = [];
      painter.paint = (source, dt, stage) => {
        paint(source, dt, stage);
        pending.push(new Blob([gpu.read(source), gpu.read(painter.impressions)]));
      };
      globalThis.expose = async (n) => {
        if (n) a.advance(n / 15);
        while (pending.length) {
          const result = await fetch(url, { method: 'POST', body: pending.shift() });
          if (!result.ok) throw Error('Could not save exposure');
        }
        if (gpu.gl.getError()) throw Error('Error reading WebGL frame');
      };
      const canvas = document.querySelector('canvas'), start = canvas.toDataURL();
      a.replay(mark);
      if (start !== canvas.toDataURL()) throw Error('Opening changed on replay');
      await globalThis.expose(0);
      return mark;
    }, token);
    assert.equal(count, 5);
    assert.equal(mark.settings.meterMode, 'instant');
    for (let i = 0; i <= 960; i += 10) {
      if (i) await page.evaluate(() => globalThis.expose(10));
      if (i % 150 === 0 || i === 960) console.log(id, i, count);
      if (![0, 150, 300, 600, 900, 960].includes(i)) continue;
      const pics = await page.evaluate(() => {
        const a = globalThis.redsky;
        const png = () => document.querySelector('canvas').toDataURL().split(',')[1];
        const ordinary = png();
        a.raw();
        const light = png();
        a.raw(false);
        return { ordinary, light };
      });
      for (const [name, base64] of Object.entries(pics)) {
        fs.writeFileSync(path.join(dest, name + '-' + i / 15 + '.png'), Buffer.from(base64, 'base64'));
      }
    }
    assert.deepEqual(errors, []);
    assert.equal(count, 965);
    const receipt = {
      mark,
      browser: browser.version(),
      count,
      light: light.digest('hex'),
      hand: hand.digest('hex'),
    };
    fs.writeFileSync(path.join(dest, 'record.json'), JSON.stringify(receipt, null, 2) + '\n');
  } finally {
    await page.close();
    server.close();
  }
}
async function run() {
  const root = process.argv[2];
  if (!root || process.env.LIVE) throw Error('Supply a local recording directory and build dist first');
  fs.mkdirSync(root, { recursive: true });
  const browser = await webkit.launch();
  try {
    for (const id of Object.keys(profiles)) await record(browser, id, root);
  } finally {
    await browser.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
