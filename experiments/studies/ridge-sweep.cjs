// Compare single light readings. No canvas is allowed to remember an
// earlier height or an earlier distance. Only the weather clock advances.
const { webkit } = require('playwright');
const path = require('node:path');
const assert = require('node:assert/strict');

async function measure() {
  const { RidgeVisit, variation } = await import('./ridge-lab.js');
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 420;
  const test = new RidgeVisit(canvas, [variation('open')]);
  const [room] = test.rooms;
  const { world, painter } = room;
  const { gpu } = test, gl = gpu.gl;
  const values = [];
  function compare(a, b) {
    let sum = 0;
    for (let i = 0; i < a.length; i++) {
      if (i % 4 !== 3) sum += (a[i] - b[i]) ** 2;
    }
    return Math.sqrt(sum / (.75 * a.length));
  }
  function light(choice) {
    room.choice = choice;
    test.render(room);
    const L = gpu.read(room.light);
    const rgb = new Uint8Array(L.length);
    painter.reference(room.light);
    gl.readPixels(0, 0, canvas.width, canvas.height, gl.RGBA, gl.UNSIGNED_BYTE, rgb);
    const field = gpu.read(test.air.field, 20, 21, 1, 1);
    return { L, rgb, skyLoss: field[3] * choice.loss, depth: field[0] };
  }
  try {
    for (const t of [0, 6, 20, 60, 138]) {
      while (world.ticks < 30 * t) world.exposure();
      const open = light(variation('open')), full = light(variation('ridge'));
      const read = (which, base, choice) => {
        const { height, distance } = choice.section;
        const result = light(choice);
        const linear = compare(base.L, result.L), display = compare(base.rgb, result.rgb);
        if (!Number.isFinite(linear)) throw Error('Invalid radiance');
        values.push({
          t,
          which,
          height,
          distance,
          loss: choice.loss,
          reach: choice.reach,
          linear,
          display,
          skyLoss: result.skyLoss,
          depth: result.depth,
        });
      };
      for (const distance of [42, 56, 70, 84, 112, 168, 224, 336, 448]) {
        read('distance', open, variation('ridge', 64, distance));
      }
      for (const h of [0, 8, 16, 24, 32, 40, 48, 64, 80, 96]) read('height', open, variation('ridge', h));
      for (const reach of [0, 98, 240, 360]) read('cut', full, { ...variation('ridge'), reach });
      for (const loss of [0, .8, 1]) read('return', full, { ...variation('ridge'), loss });
    }
    if (gl.getError()) throw Error('WebGL error');
    return values;
  } finally {
    test.dispose();
  }
}
// At matching instants lend the fixed-weather world one field at a
// time from the obstructed world, then render without advancing either.
// Only the optical calculation sees the substitution. These readings
// include metering. They are not additive components of the difference.
async function wind() {
  const { RidgeVisit, variation, dates } = await import('./ridge-lab.js');
  const canvas = document.createElement('canvas');
  const w = canvas.width = 640, h = canvas.height = 420;
  const visit = new RidgeVisit(canvas, [variation('ridge'), variation('air')]);
  const [fixed, coupled] = visit.rooms, gl = visit.gpu.gl;
  function read(keys) {
    const world = Object.create(fixed.world);
    for (const key of keys) world[key] = coupled.world[key];
    visit.render({ ...fixed, world });
    fixed.painter.reference(fixed.light);
    const rgb = new Uint8Array(w * h * 4);
    gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, rgb);
    return rgb;
  }
  function rms(a, b, size) {
    let square = 0;
    for (let y = 0; y < h; y += size) {
      for (let x = 0; x < w; x += size) {
        for (let channel = 0; channel < 3; channel++) {
          let sum = 0;
          for (let z = y; z < y + size; z++) {
            for (let i = x; i < x + size; i++) {
              const k = (z * w + i) * 4 + channel;
              sum += b[k] - a[k];
            }
          }
          square += (sum / (size * size)) ** 2;
        }
      }
    }
    return Math.sqrt(square * size * size / (w * h * 3));
  }
  try {
    const values = [];
    for (const t of dates) {
      while (fixed.world.ticks < t * 30) for (const world of visit.worlds) world.exposure();
      const base = read([]), fields = ['forest', 'local', 'pool'];
      for (const keys of [...fields.map((key) => [key]), fields]) {
        const image = read(keys);
        values.push({ t, keys, pixel: rms(base, image, 1), patch: rms(base, image, 20) });
      }
      visit.render(coupled);
      coupled.painter.reference(coupled.light);
      const direct = new Uint8Array(base.length);
      gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, direct);
      if (rms(base, direct, 1) !== values.at(-1).pixel || rms(direct, read(fields), 1) !== 0) {
        throw Error('The three substitutions missed a path from the wind');
      }
    }
    if (gl.getError()) throw Error('WebGL error');
    return values;
  } finally {
    visit.dispose();
  }
}
async function sweep() {
  const b = await webkit.launch();
  try {
    const p = await b.newPage();
    await p.route(
      '**/*',
      (r) => r.fulfill({ path: path.join(__dirname, '../../site', new URL(r.request().url()).pathname) }),
    );
    await p.goto('https://redsky.test/studies/index.html');
    if (process.argv.includes('--wind')) {
      console.log(JSON.stringify(await p.evaluate(wind), null, 2));
      return;
    }
    const rows = await p.evaluate(measure);
    for (const r of rows) {
      if (!r.height || r.which === 'cut' && r.reach === 360 || r.which === 'return' && r.loss === .8) {
        assert.equal(r.linear, 0);
      }
    }
    console.log(JSON.stringify(rows, null, 2));
  } finally {
    await b.close();
  }
}
sweep().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
