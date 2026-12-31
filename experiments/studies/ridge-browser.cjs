// ENGINE=chromium for the software check. RECORD=/tmp/ridge to write
// lossless WebKit stills and full exposure and material readings.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { webkit, chromium } = require('playwright');
const { ENGINE, RECORD } = process.env;

async function setup({ record }) {
  const { RidgeVisit, variation, dates, labels } = await import('../studies/ridge-lab.js');
  const canvas = document.createElement('canvas');
  canvas.width = record ? 640 : 224;
  canvas.height = record ? 420 : 147;
  const visit = new RidgeVisit(canvas, Object.keys(labels).map((name) => variation(name)));
  const { gpu, rooms } = visit;
  const check = (ok, why) => {
    if (!ok) throw Error(why);
  };
  check(rooms[1].world === rooms[3].world && rooms[4].world !== rooms[3].world, 'Weather coupling');
  check(new Set(rooms.map((r) => r.painter.film)).size === rooms.length, 'Shared paint');
  const gl = gpu.gl;
  function delta(a, b) {
    let count = 0, sum = 0, square = 0, baseline = 0, after = 0;
    for (let i = 0; i < a.length; i++) {
      if (i % 4 === 3) continue;
      const d = b[i] - a[i];
      count++;
      sum += Math.abs(d);
      square += d * d;
      baseline += a[i];
      after += b[i];
    }
    check(Number.isFinite(square), 'Invalid reading');
    return {
      mean: sum / count,
      rms: Math.sqrt(square / count),
      before: baseline / count,
      after: after / count,
    };
  }
  function read(room, light) {
    visit.show(room, light);
    const data = new Uint8Array(canvas.width * canvas.height * 4);
    gl.readPixels(0, 0, canvas.width, canvas.height, gl.RGBA, gl.UNSIGNED_BYTE, data);
    return data;
  }
  globalThis.sample = () => {
    const notes = {}, images = {}, pairs = {};
    const observations = rooms.map((room) => {
      const { name } = room.choice;
      const film = room.painter.film;
      const before = film.frames;
      const linear = gpu.read(room.light);
      // Refresh the shared observer, including the extra readings. This
      // never advances the morning or touches a brush.
      visit.render(room);
      check(delta(linear, gpu.read(room.light)).rms === 0, 'Re-exposure drift');
      const point = room.optics.trace(.537, .57);
      const light = read(room, true);
      if (record) images[name + '-light'] = canvas.toDataURL();
      const oil = read(room, false);
      if (record) images[name + '-oil'] = canvas.toDataURL();
      const ledger = film.account();
      check(before === film.frames && before === 5 + visit.frame, 'Lost exposure');
      check(ledger.rows.every((r) => Math.abs(r.error) < .0001), 'Lost oil');
      check(point.water?.bedHit, 'Missed the pool');
      const field = room.world.local;
      notes[name] = {
        account: ledger,
        air: field.record(),
        point,
        exposure: room.painter.key,
        wind: field.wind(0, 5, 1),
        column: field.volume()[225] + 4 * field.volume()[224],
      };
      return { linear, light, oil, film: film.surface };
    });
    for (const [i, j] of [[0, 1], [1, 2], [1, 3], [2, 3], [3, 4], [1, 4]]) {
      const a = observations[i], b = observations[j], mass = [];
      for (let k = 0; k < 9; k++) {
        let value = 0;
        for (let l = k; l < a.film.mass.length; l += 9) {
          value += Math.abs(a.film.mass[l] + a.film.setMass[l] - b.film.mass[l] - b.film.setMass[l]);
        }
        mass.push(value * .05);
      }
      pairs[rooms[i].choice.name + '-' + rooms[j].choice.name] = {
        linear: delta(a.linear, b.linear),
        light: delta(a.light, b.light),
        oil: delta(a.oil, b.oil),
        microlitres: mass,
      };
    }
    check(pairs['open-ridge'].linear.rms > 0 && pairs['ridge-air'].linear.rms > 0, 'No response');
    check(gl.getError() === 0, 'WebGL error');
    return { notes, pairs, images };
  };
  globalThis.advanceTo = (frame) => {
    while (visit.frame < frame) visit.step();
  };
  globalThis.visit = visit;
  return dates;
}

async function main() {
  const browser = ENGINE === 'chromium'
    ? await chromium.launch({ args: ['--enable-unsafe-swiftshader'] })
    : await webkit.launch();
  if (RECORD) fs.mkdirSync(RECORD, { recursive: true });
  try {
    const page = await browser.newPage();
    await page.route(
      '**/*',
      (r) => r.fulfill({ path: path.join(__dirname, '../../site', new URL(r.request().url()).pathname) }),
    );
    await page.goto('https://redsky.test/studies/index.html');
    const dates = await page.evaluate(setup, { record: !!RECORD });
    let frame = 0;
    for (const time of RECORD ? dates : [0, 1 / 15]) {
      while (frame < time * 15) {
        frame = Math.min(frame + 24, time * 15);
        await page.evaluate((n) => globalThis.advanceTo(n), frame);
        if (frame % 120 === 0) console.log('exposure', frame, new Date());
      }
      const { images, ...data } = await page.evaluate(() => globalThis.sample());
      const { pairs, notes } = data;
      assert.equal(notes.open.column, notes.ridge.column);
      console.log(
        time,
        's',
        Object.entries(pairs).map(([k, v]) => [k, v.linear.rms, v.light.rms, v.oil.rms]),
      );
      if (RECORD) {
        fs.writeFileSync(path.join(RECORD, time + '.json'), JSON.stringify(data, null, 2));
        for (const [name, url] of Object.entries(images)) {
          const file = path.join(RECORD, name + '-' + time + '.webp');
          execFileSync('cwebp', ['-quiet', '-lossless', '-o', file, '--', '-'], {
            input: Buffer.from(url.split(',')[1], 'base64'),
          });
        }
      }
    }
  } finally {
    await browser.close();
  }
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
