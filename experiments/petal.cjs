// Observe the same colour in the optical samples and the deposited oil.
// This is an external measurement. The brush never gets a region or mask.
const assert = require('node:assert/strict');
const path = require('node:path'), fs = require('node:fs');
const { webkit, chromium } = require('playwright');
const engine = process.env.ENGINE === 'chromium' ? chromium : webkit;
const duration = Number(process.env.DURATION || 60);
assert.ok(Number.isSafeInteger(duration) && duration >= 10);
const root = process.env.LIVE ? 'https://protonk.github.io/redsky/' : 'https://redsky.test/';
const save = process.env.STILLS;
const every = duration > 180 ? 60 : 10;

function measure() {
  const { gpu, painter } = redsky;
  function horizontal(colour) {
    let weight = 0;
    const profile = new Float64Array(painter.w);
    for (let i = 0; i < colour.length; i += 4) {
      const w = Math.max(0, Math.min(colour[i], colour[i + 2]) - colour[i + 1] - 12);
      profile[(i / 4) % painter.w] += w;
      weight += w;
    }
    return [weight, Array.from(profile)];
  }
  return [horizontal(gpu.read(painter.impressions)), horizontal(painter.film.color)];
}

// Align the whole horizontal distribution against the same instant in
// the held run. Maximising the dot product is insensitive to a uniform
// change in intensity. At most eight brush sites of travel in either direction.
function displacement(row, held, width) {
  const a = row[1], b = held[1], n = a.length;
  const scores = [];
  for (let dx = -8; dx <= 8; dx++) {
    let cross = 0;
    for (let i = 0; i < n; i++) cross += b[i] * (a[i + dx] || 0);
    scores.push(cross);
  }
  const k = scores.indexOf(Math.max(...scores));
  const l = scores[k - 1], r = scores[k + 1];
  const fractional = k === 0 || k === 16 ? 0 : .5 * (r - l) / (2 * scores[k] - r - l);
  return (k - 8 + fractional) * width / n;
}

function compare(rows, held, width) {
  assert.deepEqual(rows[0], held[0]);
  // If the colour itself has disappeared the matched offset measures
  // very little. Report only the initial interval with enough colour.
  const end = rows.findIndex((row, i) =>
    row.some(([w], j) => Math.min(w, held[i][j][0]) < .2 * rows[0][j][0] || !w || !held[i][j][0])
  );
  if (end >= 0) rows = rows.slice(0, end);
  assert.ok(rows.length > 25, 'Too little colour to measure');
  const difference = rows.map((row, i) => row.map((q, j) => displacement(q, held[i][j], width)));
  const span = (v) => Math.max(...v) - Math.min(...v);
  const change = (j) => span(difference.map((x) => x[j]));
  const strength = (j) => rows.reduce((s, row) => s + row[j][0] / rows.length, 0);
  const lag = [];
  for (let back = 0; back <= 25; back++) {
    const pairs = difference.slice(back).map((r, i) => [difference[i][0], r[1]]);
    const mean = (j) => pairs.reduce((s, x) => s + x[j] / pairs.length, 0);
    const x = mean(0), y = mean(1);
    let xx = 0, yy = 0, xy = 0;
    for (const [s, t] of pairs) {
      xx += (s - x) ** 2;
      yy += (t - y) ** 2;
      xy += (s - x) * (t - y);
    }
    lag.push(xy / Math.sqrt(xx * yy));
  }
  console.log({
    seconds: (rows.length - 1) / 5,
    pairedRangePx: { samples: change(0), paint: change(1) },
    relativeColour: strength(1) / strength(0),
    simultaneous: lag[0],
    highest: Math.max(...lag),
    peakOffsetSeconds: lag.indexOf(Math.max(...lag)) / 5,
  });
  assert.ok(change(0) > .2 && lag.every(Number.isFinite));
}

// A near leaf sits less than a metre from the seat, while the same
// primary and return integrals in the bay span hundreds of metres.
function rays() {
  const { gpu, optics, world, inspect } = redsky;
  const near = inspect(.55, .72), sea = inspect(.79, .24);
  const { water: w, fog: f } = sea;
  if (!w?.foam || w.bedHit || near.water) throw Error('Unexpected surface');
  for (const [i, value] of sea.radiance.entries()) {
    const spec = w.reflection[i] * w.weight;
    const down = spec + (1 - w.weight) * w.transmittedOrScattered[i] + w.glint[i];
    const covered = down * (1 - w.foam.fraction) + w.foam.radiance[i] * w.foam.fraction;
    if (Math.abs(f.added[i] + f.through * covered - value) > 1e-4) throw Error('Unbalanced light');
  }
  optics.render(world, 0);
  const black = gpu.read(optics.light).every((v, i) => i % 4 === 3 || v === 0);
  optics.render(world);
  return { near: near.fog.metres, far: f.metres, beam: near.beamTransmission, black };
}

// Drying, attention, pickup and returns to the box can all change a
// picture without the world moving. The selected sites are for accounting only.
function collectWipes() {
  // Divert the same paid wipe into the next unused cup. It is still
  // on the ledger but outside the set of wells the brush can draw from.
  const box = redsky.painter.film.brush.box;
  const id = box.wells.length, k = id * 9;
  if (k + 9 > box.f.tray.length) throw Error('No spare cup');
  const extra = { id, k, rgb: new Float64Array(3), v: 0, returned: 0 };
  const original = box.wipe.bind(box);
  box.wipe = (_, fraction) => original(extra, fraction);
  globalThis.spare = extra;
}

// Repeat the last preparatory impression. The optical buffer stays fixed.
function stillLife(seconds) {
  const { painter, gpu } = redsky;
  const samples = gpu.read(painter.impressions), film = painter.film;
  const f = film.surface;
  for (let i = 0; i < 15 * seconds; i++) film.apply(samples, 1 / 15);
  const rgb = [0, 0, 0], target = [0, 0, 0], volume = Array(9).fill(0);
  let n = 0;
  for (let i = 0; i < f.n; i++) {
    const k = 4 * i;
    if (Math.min(samples[k], samples[k + 2]) - samples[k + 1] < 100) continue;
    n++;
    for (let j = 0; j < 3; j++) {
      rgb[j] += f.color[k + j];
      target[j] += samples[k + j];
    }
    for (let j = 0; j < 9; j++) volume[j] += 50 * (f.mass[i * 9 + j] + f.setMass[i * 9 + j]);
  }
  const avg = (xs) => xs.map((x) => Math.round(x / n * 10) / 10);
  const { rows, elapsed } = film.account();
  if (!n || rows.some((r) => Math.abs(r.error) > 1e-5)) throw Error('Check samples or ledger');
  const well = film.brush.box.nearest(...avg(target));
  painter.show();
  return {
    time: Math.round(elapsed),
    n,
    target: avg(target),
    film: avg(rgb),
    vermilionNL: avg(volume)[2],
    madderNL: avg(volume)[4],
    nearest: well.id,
    swatch: Array.from(well.rgb, Math.round),
    spareML: (globalThis.spare?.v || 0) * 50 / 1e6,
  };
}

async function run() {
  const b = await engine.launch(engine === webkit ? {} : { args: ['--enable-unsafe-swiftshader'] });
  try {
    if (save) fs.mkdirSync(save, { recursive: true });
    const viewport = { width: Number(process.env.W || 640), height: Number(process.env.H || 420) };
    const p = await b.newPage({ viewport });
    p.on('pageerror', console.error);
    if (!process.env.LIVE) {
      await p.route('**/*', (r) => {
        const f = new URL(r.request().url()).pathname;
        return r.fulfill({ path: path.join(__dirname, '../site', f, f.endsWith('/') ? 'index.html' : '') });
      });
    }
    const open = async () => {
      await p.goto(root + 'flor/?dev&paused&' + (process.env.PARAM || ''));
      await p.waitForFunction(() => !!globalThis.redsky);
    };
    if (process.env.HOLD_LIGHT) {
      await open();
      if (process.env.SEPARATE) await p.evaluate(collectWipes);
      const results = [];
      for (let i = 0; i <= duration; i += every) {
        const row = await p.evaluate(stillLife, i ? every : 0);
        results.push(row);
        console.log(JSON.stringify(row));
        if (save) await p.screenshot({ path: path.join(save, 'fixed-' + i + '.png') });
      }
      if (save) fs.writeFileSync(path.join(save, 'fixed.json'), JSON.stringify(results));
      return;
    }
    const visit = async (fixed) => {
      await open();
      if (fixed) await p.evaluate(() => redsky.controls({ rates: { trees: 0 } }));
      const optics = await p.evaluate(rays);
      assert.ok(optics.black && optics.near < 1 && optics.far > 100 && optics.beam !== null);
      if (!fixed) console.log(optics);
      const rows = [];
      for (let i = 0; i <= 5 * duration; i++) {
        if (i) {
          await p.evaluate(() => {
            redsky.advance(.2);
          });
        }
        const data = await p.evaluate(measure);
        assert.ok(data.flat(2).every(Number.isFinite));
        rows.push(data);
        if (save && !fixed && i % (5 * every) === 0) {
          await p.screenshot({ path: path.join(save, 'paint-' + i / 5 + '.png') });
          await p.evaluate(() => redsky.raw());
          await p.screenshot({ path: path.join(save, 'light-' + i / 5 + '.png') });
          await p.evaluate(() => redsky.raw(false));
        }
      }
      const { account, error } = await p.evaluate(() => ({
        account: redsky.painter.film.account(),
        error: redsky.gpu.gl.getError(),
      }));
      assert.equal(error, 0);
      assert.ok(account.rows.every((r) => Math.abs(r.error) < 1e-5));
      if (save) {
        fs.writeFileSync(
          path.join(save, fixed ? 'held.json' : 'moving.json'),
          JSON.stringify({ rows, account }),
        );
      }
      return rows;
    };
    compare(await visit(false), await visit(true), viewport.width);
  } finally {
    await b.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
