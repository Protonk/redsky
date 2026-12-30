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
async function sweep() {
  const b = await webkit.launch();
  try {
    const p = await b.newPage();
    await p.route(
      '**/*',
      (r) => r.fulfill({ path: path.join(__dirname, '../site', new URL(r.request().url()).pathname) }),
    );
    await p.goto('https://redsky.test/studies/index.html');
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
