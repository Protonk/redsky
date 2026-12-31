// Record exactly what Studio.apply receives. No clock, depth or material
// information is stored in an impression. Run node tools/pages.mjs first.
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { webkit } = require('playwright');
const { seat } = require('./minute.cjs');

async function setup(hold) {
  const { world, painter, optics, gpu } = redsky;
  const { fork } = await import(new URL('../soundings/state.js', location.href).href);
  const mark = redsky.bookmark();
  if (painter.meterMode !== 'instant' || world.rates.paint !== 1) throw Error('Check meter and paint clock');
  const prep = new world.constructor(mark.settings);
  const warm = [];
  function sample(w, dt) {
    const light = optics.render(w);
    const exposure = painter.expose(light, dt);
    return painter.sample(light, exposure);
  }
  prep.prepare((dt) => warm.push(sample(prep, dt)));
  const fresh = painter.fresh(painter.film.mode);
  warm.forEach((bytes, i) => fresh.apply(bytes, 1 / 15, i));
  for (const k of ['color', 'height', 'direction']) {
    if (!fresh[k].every((v, i) => v === painter.film[k][i])) throw Error('Mismatch during preparation');
  }
  const held = fork(world);
  if (!(held.rates[hold] > 0)) throw Error('Missing clock ' + hold);
  held.rates[hold] = 0;
  let first;
  const bytes = 4 * painter.w * painter.h;
  return {
    info: { mark, hold, grid: [painter.w, painter.h], bytes, prep: warm.length },
    block(part, start, n, picture) {
      const w = part === 'held' || part === 'released' ? held : world;
      if (part === 'released') {
        for (const key in world.clocks) {
          if (key !== hold && held.clocks[key] !== world.clocks[key]) throw Error('Clocks disagree');
        }
        held.rates[hold] = world.rates[hold];
      }
      const block = new Uint8Array(bytes * n);
      for (let j = 0; j < n; j++) {
        const v = part === 'prep'
          ? warm[start + j]
          : first && part === 'future' && start + j === 0
          ? first
          : sample(w, w.exposure());
        if (part === 'first') first = v.slice();
        block.set(v, j * bytes);
      }
      let png;
      if (picture) {
        painter.reference(optics.light);
        png = gpu.gl.canvas.toDataURL();
      }
      if (gpu.gl.isContextLost() || gpu.gl.getError()) throw Error('Bad WebGL readback');
      return { data: block.toBase64(), png };
    },
  };
}

async function main() {
  const [out, id = 'firline', hold = 'trees', option] = process.argv.slice(2);
  assert.ok(!option || option === '--deal');
  const past = Number(process.env.PAST || 60), future = Number(process.env.FUTURE || 600);
  if (!out || !['trees', 'sea', 'weather'].includes(hold)) {
    throw Error('Specify new OUT [profile] [trees|sea|weather]');
  }
  for (const n of [past, future]) assert.ok(Number.isSafeInteger(n) && n > 0);
  fs.mkdirSync(out);
  const browser = await webkit.launch();
  try {
    const { page, finish } = await seat(browser, id);
    const machine = await page.evaluateHandle(setup, hold);
    const info = await machine.evaluate((m) => m.info);
    if (option) {
      info.runtime = {
        node: process.version,
        webkit: browser.version(),
        playwright: require('playwright/package.json').version,
        platform: process.platform,
        arch: process.arch,
      };
      info.revision = require('node:child_process').execFileSync('git', ['rev-parse', 'HEAD:site'], {
        encoding: 'utf8',
      }).trim();
    }
    assert.deepEqual(info.grid, [384, 252]);
    assert.equal(info.prep, 5);
    const receipts = {};
    for (
      const [part, count] of Object.entries({
        prep: info.prep,
        held: past * 15,
        ordinary: past * 15,
        ...(option ? { released: 1, first: 1 } : {}),
        future: future * 15,
      })
    ) {
      const hash = createHash('sha256');
      const file = fs.openSync(path.join(out, part + '.bin'), 'wx');
      try {
        for (let start = 0; start < count;) {
          const n = Math.min(10, count - start);
          const { data, png } = await machine.evaluate((m, args) => m.block(...args), [
            part,
            start,
            n,
            start + n === count,
          ]);
          const block = Buffer.from(data, 'base64');
          assert.equal(block.length, info.bytes * n);
          hash.update(block);
          assert.equal(fs.writeSync(file, block), block.length);
          start += n;
          if (png) {
            fs.writeFileSync(path.join(out, part + '-light.png'), Buffer.from(png.split(',')[1], 'base64'));
          }
          if (start % 450 === 0 || start === count) console.log(id, part, start, 'of', count);
        }
      } finally {
        fs.closeSync(file);
      }
      receipts[part] = { count, sha256: hash.digest('hex') };
      fs.writeFileSync(path.join(out, 'record.json'), JSON.stringify({ ...info, receipts }, null, 2) + '\n');
    }
    await finish();
  } finally {
    await browser.close();
  }
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
