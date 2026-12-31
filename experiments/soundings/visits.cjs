// Keep the anonymous frames, optional Soundings readings and key separate.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { webkit } = require('playwright');
const { seat, frames } = require('../../tools/minute.cjs');
const out = process.argv[2];
if (!out) throw Error('Supply a new directory outside the site');
if (process.argv.length > 3 && (process.argv[3] !== '--readings' || process.argv.length > 4)) {
  throw Error('Expected OUT [--readings]');
}
const shelfOnly = process.argv[3] === '--readings';
if (!shelfOnly) fs.mkdirSync(out);
function shelf(input, out) {
  const { readings } = JSON.parse(fs.readFileSync(input, 'utf8'));
  fs.mkdirSync(out);
  const fmt = (x) => Number(x.toPrecision(7));
  for (const { i, j } of readings[0].table) {
    const lines = [
      'Pixel ' + (64 * i + 32) + ', ' + (70 * j + 35) +
      ' from upper left. Light is incident linear RGB. Height in micrometres. Mobile amounts in nL (flake white, ivory black, vermilion, yellow ochre, rose madder, cobalt blue, Prussian blue, viridian, linseed oil). Last move uses a workshop clock including preparation. A deposit is a single site near the ray. The visible mark also samples neighbours.',
      'picture | light | height | mobile | last move',
    ];
    for (const { number, table } of readings) {
      const part = table.find((r) => r.i === i && r.j === j);
      const { rgb, height, wet, last } = part;
      lines.push(
        [
          number,
          rgb.map(fmt).join(' '),
          fmt(height),
          wet.map(fmt).join(' '),
          last === null ? 'unknown' : fmt(last),
        ].join(' | '),
      );
    }
    fs.writeFileSync(path.join(out, i + '-' + j + '.txt'), lines.join('\n') + '\n');
  }
}

async function prepare(browser, id) {
  const directory = path.join(out, id);
  fs.mkdirSync(directory);
  const { page: p, finish } = await seat(browser, id);
  const key = await p.evaluate(() => {
    const app = globalThis.redsky;
    const mark = app.bookmark();
    const s = app.soundings.open();
    return { mark, grid: s.stats().grid };
  });
  let from = 0;
  const readings = [];
  for (const frame of frames) {
    // Every intermediate stroke is paid for. Watch just the pictured exposure.
    while (frame - from > 1) {
      const n = Math.min(45, frame - from - 1);
      await p.evaluate((n) => globalThis.redsky.soundings.advanceSync(n / 15), n);
      from += n;
    }
    const packet = await p.evaluate(() => {
      const s = globalThis.redsky.soundings.current;
      const [w, h] = s.stats().grid;
      const sites = [];
      for (let j = 0; j < 6; j++) {
        for (let i = 0; i < 10; i++) {
          const u = (i + .5) / 10, v = (j + .5) / 6;
          sites.push({
            i,
            j,
            ray: s.watch.ray(u, v),
            deposit: s.watch.deposit(Math.floor(u * w), Math.floor((1 - v) * h)),
          });
        }
      }

      const stats = s.advanceSync();
      const table = sites.map(({ i, j, ray, deposit }) => {
        const a = ray.latest(), b = deposit.latest();
        ray.stop();
        deposit.stop();
        return { i, j, rgb: a.radiance, height: b.heightMicrons, wet: b.mobileNL, last: b.lastMove };
      });
      return { png: s.png(), stats, table };
    });
    assert.equal(packet.stats.frame, frame);
    assert.equal(packet.table.length, 60);
    const number = readings.length + 1;
    fs.writeFileSync(path.join(directory, number + '.png'), Buffer.from(packet.png.split(',')[1], 'base64'));
    readings.push({ number, frame, table: packet.table });
    from = frame;
    console.log(id, frame);
  }
  fs.writeFileSync(path.join(out, id + '.json'), JSON.stringify({ ...key, readings }));
  await finish();
}

(async () => {
  const { profiles } = await import('../../site/profiles.js');
  const ids = Object.keys(profiles);
  if (shelfOnly) {
    for (const id of ids) {
      shelf(path.join(out, id + '.json'), path.join(out, id + '-readings'));
    }
    return;
  }
  const browser = await webkit.launch();
  try {
    await Promise.all(ids.map((id) => prepare(browser, id)));
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
