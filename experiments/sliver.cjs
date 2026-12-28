// Follow the sliver of light at the earlier Flor reading (224,175).
// Hold the vegetation clock only after preparation. Both copies spend
// every intervening exposure. No diagnostic returns to either painter.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { seat, frames } = require('./minute.cjs');
const { webkit } = require('playwright');

async function setup(held) {
  const { gpu, painter, optics } = redsky;
  const mark = redsky.bookmark();
  if (
    mark.width !== 640 || mark.height !== 420 ||
    painter.w !== 384 || painter.h !== 252 || mark.frames
  ) throw Error('Unexpected instrument');
  if (held) redsky.controls({ rates: { trees: 0 } });
  if (redsky.controls().rates.trees !== (held ? 0 : 1)) throw Error('Unexpected vegetation clock');
  async function digest(bytes) {
    const hash = await crypto.subtle.digest('SHA-256', bytes);
    return Array.from(new Uint8Array(hash));
  }
  const initial = await Promise.all([
    gpu.read(optics.light),
    gpu.read(painter.impressions),
    painter.film.color,
    painter.film.height,
  ].map(digest));
  // Match the 10 by 6 Soundings grid exactly, including the floor after inversion.
  const u = 3.5 / 10, v = 2.5 / 6;
  const x = Math.floor(u * 640), y = Math.floor((1 - v) * 420);
  const i = Math.floor(u * painter.w), j = Math.floor((1 - v) * painter.h);
  const left = 195, width = 64, k = x - left;
  globalThis.readSliver = () => {
    const light = gpu.read(optics.light, left, y, width, 1);
    const land = gpu.read(optics.env.land, left, y, width, 1);
    const brush = gpu.read(painter.impressions, i, j, 1, 1);
    const pixels = new Uint8Array(4 * width);
    const gl = gpu.gl;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.readPixels(left, y, width, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
    if (gl.getError() || gl.isContextLost()) throw Error('Bad readback');
    const offset = 4 * (j * painter.w + i);
    const site = redsky.deposit(i, j);
    const rgb = (data, a) => Array.from(data.slice(a, a + 3));
    return {
      frame: redsky.stats().frames,
      light: rgb(light, 4 * k),
      brush: rgb(brush, 0),
      film: rgb(painter.film.color, offset),
      height: site.heightMicrons,
      last: site.lastMove,
      wet: site.mobileNL,
      paint: rgb(pixels, 4 * k),
      depth: Array.from({ length: width }, (_, p) => land[4 * p + 3]),
    };
  };
  return { mark, initial, coordinates: { x, y, i, j, left }, row: readSliver() };
}

async function branch(browser, held) {
  const { page, finish } = await seat(browser, 'flor');
  const state = await page.evaluate(setup, held);
  const rows = [state.row];
  for (let n = 0; n < 60; n++) {
    const more = await page.evaluate(() =>
      Array.from({ length: 15 }, () => {
        redsky.advance(1 / 15);
        return readSliver();
      })
    );
    rows.push(...more);
    assert.equal(rows.at(-1).frame, 15 * (n + 1));
  }
  await finish();
  return { state, rows };
}

// These depth windows follow the rosette and spent stalk geometry. They
// are diagnostics after rendering. They don't assign a name to a colour.
const near = (z) => z > .44 && z < .48;
const spike = (z) => z > 1.075 && z < 1.09;
const differs = (a, b) => a.some((x, i) => x !== b[i]);
function describe({ state, rows }) {
  const { x, left } = state.coordinates;
  const point = x - left;
  const covered = (r) => near(r.depth[point]);
  const result = {
    coveredFrames: 0,
    entries: [],
    transfers: [],
    atEntry: { brush: 0, film: 0, paint: 0 },
    distancePixels: [Infinity, -Infinity],
    background: 0,
    readings: [],
  };
  for (let f = 1; f < rows.length; f++) {
    const a = rows[f], b = rows[f - 1];
    if (covered(a)) {
      result.coveredFrames++;
      if (!covered(b)) {
        result.entries.push(f);
        for (const k of Object.keys(result.atEntry)) {
          if (differs(a[k], b[k])) result.atEntry[k]++;
        }
      }
    }
    if (a.last !== b.last) result.transfers.push(f);
    // Number of sampled pixels strictly between the two depth bands.
    // The whole interval need not be clear. Test x=214…220 separately.
    const l = a.depth.findLastIndex(spike), r = a.depth.findIndex(near);
    assert.ok(l >= 0 && r >= 0, 'Missing a depth band');
    result.distancePixels[0] = Math.min(result.distancePixels[0], r - l - 1);
    result.distancePixels[1] = Math.max(result.distancePixels[1], r - l - 1);
    if (a.depth.slice(214 - left, 221 - left).every((z) => z > 250)) result.background++;
    if (frames.includes(f)) {
      const { light, brush, film, paint, height } = a;
      result.readings.push({
        f,
        depth: a.depth[point],
        edges: [left + l, left + r],
        light,
        brush,
        film,
        paint,
        height,
      });
    }
  }
  return result;
}

async function run() {
  const browser = await webkit.launch();
  try {
    const [live, held] = await Promise.all([false, true].map((b) => branch(browser, b)));
    assert.deepEqual(live.state, held.state);
    if (process.env.MASTER) {
      const { mark, readings } = JSON.parse(fs.readFileSync(process.env.MASTER, 'utf8'));
      assert.deepEqual(JSON.parse(JSON.stringify(live.state.mark)), mark);
      assert.deepEqual(readings.map((r) => r.frame), frames);
      for (const { frame, table } of readings) {
        const observed = table.find(({ i, j }) => i === 3 && j === 2);
        const { light: rgb, height, wet, last } = live.rows[frame];
        assert.deepEqual({ i: 3, j: 2, rgb, height, wet, last }, observed);
      }
    }
    const { x, left } = live.state.coordinates;
    const changed = live.rows.filter((r, i) => differs(r.light, held.rows[i].light));
    const select = (b) => process.env.DETAIL ? b.rows : describe(b);
    console.log(JSON.stringify({
      lightDifferences: changed.length,
      differencesOutsideNearBand: changed.filter((r) => !near(r.depth[x - left])).length,
      live: select(live),
      held: select(held),
    }));
  } finally {
    await browser.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
