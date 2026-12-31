// Disentangle the five preparatory looks. Give the same hand the RGB
// readings from one morning and the bearings from another. No changes
// to the public rule, its clock, its bristle layout or the oil.
const { webkit } = require('playwright');
const path = require('node:path');
const assert = require('node:assert/strict');
async function trace() {
  const { RidgeVisit, variation } = await import('./ridge-lab.js');
  const { Painter } = await import('../painter.js');
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 420;
  const history = [];
  class Diary extends RidgeVisit {
    look(world, dt, stage) {
      super.look(world, dt, stage);
      history.push({ dt, stage, readings: this.rooms.map((r) => this.gpu.read(r.painter.impressions)) });
    }
  }
  const bench = new Diary(canvas, [
    variation('open'),
    variation('open'),
    variation('shade'),
    variation('ridge', 64, 224),
    variation('ridge', 64, 448),
  ]);
  const { gpu, rooms } = bench;
  const gl = gpu.gl;
  const display = (painter) => {
    painter.show();
    const pixels = new Uint8Array(canvas.width * canvas.height * 4);
    gl.readPixels(0, 0, canvas.width, canvas.height, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
    return pixels;
  };
  const control = display(rooms[0].painter);
  function rms(p) {
    let sum = 0;
    for (let i = 0; i < p.length; i++) if (i % 4 !== 3) sum += (control[i] - p[i]) ** 2;
    return Math.sqrt(sum / (.75 * p.length));
  }
  function run(index, rgb, angle) {
    const copy = new Painter(gpu, canvas.width, canvas.height);
    const counts = [];
    for (const { dt, stage, readings } of history) {
      const a = readings[0], b = readings[index], mixed = a.slice();
      let pigments = 0, directions = 0;
      for (let i = 0; i < a.length; i += 4) {
        if (a[i] !== b[i] || a[i + 1] !== b[i + 1] || a[i + 2] !== b[i + 2]) pigments++;
        if (a[i + 3] !== b[i + 3]) directions++;
        if (rgb) mixed.set(b.subarray(i, i + 3), i);
        if (angle) mixed[i + 3] = b[i + 3];
      }
      counts.push([pigments, directions]);
      copy.film.apply(mixed, dt, stage);
    }
    return { counts, oil: rms(display(copy)) };
  }
  try {
    return rooms.slice(1).map(({ choice, painter }, i) => {
      const { counts, oil } = run(i + 1, true, true);
      const original = rms(display(painter));
      if (oil !== original) throw Error('Replay changed oil');
      return {
        name: choice.name,
        distance: choice.section.distance,
        counts,
        oil,
        rgbOnly: run(i + 1, true, false).oil,
        bearingOnly: run(i + 1, false, true).oil,
      };
    });
  } finally {
    bench.dispose();
  }
}
async function start() {
  const b = await webkit.launch();
  try {
    const p = await b.newPage();
    await p.route(
      '**/*',
      (r) => r.fulfill({ path: path.join(__dirname, '../../site', new URL(r.request().url()).pathname) }),
    );
    await p.goto('https://redsky.test/studies/index.html');
    const [control, ...trials] = await p.evaluate(trace);
    assert.equal(control.oil, 0);
    assert.deepEqual(control.counts, Array(5).fill([0, 0]));
    console.log(JSON.stringify([control, ...trials], null, 2));
  } finally {
    await b.close();
  }
}
start().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
