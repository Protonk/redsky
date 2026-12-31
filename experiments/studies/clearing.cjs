// Run from the repository root, with Playwright WebKit. --record writes a separate trial.
const { webkit } = require('playwright'),
  path = require('node:path'),
  fs = require('node:fs'),
  assert = require('node:assert/strict');
const record = process.argv.includes('--record'),
  out = path.resolve(process.env.STILLS || 'dist/clearing-trial');
const long = record || process.argv.includes('--long');
const times = long ? [30, 60, 120, 450] : [1, 2];
(async () => {
  const b = await webkit.launch();
  try {
    const recordedAt = new Date().toISOString();
    for (const condition of long ? ['both', 'tree', 'sky'] : ['both']) {
      const p = await b.newPage(), root = path.resolve('site');
      p.on('pageerror', console.error);
      await p.route('**/*', (r) => {
        const file = path.resolve(root, new URL(r.request().url()).pathname.slice(1));
        if (!file.startsWith(root + path.sep)) return r.abort();
        if (file.endsWith('/blank.html')) {
          return r.fulfill({ body: '<canvas></canvas>', contentType: 'text/html' });
        }
        return r.fulfill({ path: file });
      });
      await p.goto('https://redsky.test/blank.html');
      const keys = await p.evaluate(async (condition) => {
        const { clearing, windowRect } = await import('/studies/clearing-lab.js');
        const choices = ['visit', 'transfer'].flatMap((rule) =>
          (condition === 'both' ? ['slow', 'ordinary', 'fast'] : ['ordinary']).map((rate) => [rule, rate])
        );
        const canvas = document.querySelector('canvas'), lab = clearing(canvas, condition, choices);
        const view = document.createElement('canvas'), [x, y, w, h] = windowRect;
        view.width = w;
        view.height = h;
        globalThis.snap = (t) => {
          lab.advance(t * 15 - lab.app.stats().frames);
          function capture(index) {
            lab.show(index);
            view.getContext('2d').drawImage(canvas, x, y, w, h, 0, 0, w, h);
            return view.toDataURL().split(',')[1];
          }
          return [
            capture(-1),
            lab.controls.map((s, i) => ({
              data: { ...s.report(), version: lab.app.bookmark().version },
              image: capture(i),
            })),
          ];
        };
        return choices.map((c) => c.join('-'));
      }, condition);
      for (const t of times) {
        const [ref, shots] = await p.evaluate((t) => globalThis.snap(t), t);
        if (record && t >= 60) {
          fs.mkdirSync(out, { recursive: true });
          fs.writeFileSync(path.join(out, condition + '-' + t + '-light.png'), Buffer.from(ref, 'base64'));
        }
        const result = {};
        for (const [i, { image, data }] of shots.entries()) {
          const key = keys[i];
          assert.ok(Number.isInteger(data.version));
          if (record) data.recordedAt = recordedAt;
          assert.equal(data.values.length, 441);
          assert.equal(data.frame, t * 15);
          assert.ok(image.length > 5000);
          result[key] = [data.contacts, data.moved];
          if (record && t >= 60) {
            const file = path.join(out, condition + '-' + t + '-' + key);
            fs.writeFileSync(file + '.png', Buffer.from(image, 'base64'));
            fs.writeFileSync(file + '.json', JSON.stringify(data) + '\n');
          }
        }
        console.log(condition, t, JSON.stringify(result));
        if (t === 120 && condition === 'both') {
          assert.ok(result['visit-slow'][1] > result['visit-fast'][1]);
          assert.ok(result['transfer-fast'][1] > result['visit-fast'][1]);
        }
      }
      await p.close();
    }
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
