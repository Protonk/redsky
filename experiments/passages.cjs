// Fixed passages picked from docs/stills/return before sampling motion,
// plus shore after seeing the stem at the bend, and gap and foot after visits.
// LIVE=1 DURATION=30 node experiments/passages.cjs
// The position of each 50 × 30 px window is its top left in a 640 × 420 view.
// A name is a landmark for the reader. The code includes everything in the box.
const assert = require('node:assert/strict');
const { seat } = require('./minute.cjs');
const { webkit, chromium } = require('playwright');
const windows = {
  'the-ledge': {
    fog: [285, 33],
    sea: [518, 137],
    wash: [502, 184],
    foot: [451, 167],
    pool: [325, 232],
    scrub: [412, 319],
    fold: [159, 277],
  },
  flor: {
    peak: [212, 23],
    sea: [480, 91],
    bend: [382, 158], // includes a foreground stem
    shore: [257, 104], // farther up the beach, clear of the stem
    bell: [335, 189],
    gap: [200, 150],
    stem: [280, 147],
    scree: [112, 341],
  },
  firline: {
    sky: [353, 103],
    sea: [388, 259],
    horizon: [510, 214],
    pool: [344, 338],
    crown: [158, 106],
    rock: [77, 307],
  },
  'monkeys-birthday': {
    sky: [205, 88],
    sea: [129, 287],
    horizon: [252, 248],
    pool: [94, 337],
    crown: [441, 81],
    sand: [421, 338],
  },
};

// Run in the page. Keep only the selected sites at 5 Hz. Every intervening
// exposure still happens. Neither the world nor the painter gets a new input.
async function reader({ boxes, hold }) {
  const { fork } = await import(new URL('../soundings/state.js', location.href).href);
  if (hold) redsky.controls({ rates: { [hold]: 0 } });
  const { painter, gpu } = redsky;
  const { w, h } = painter;
  if (w !== 384 || h !== 252 || gpu.gl.canvas.width !== 640 || gpu.gl.canvas.height !== 420) {
    throw Error('Unrecognised sample grid');
  }
  // A second brush starts with the entire same prepared film and memories.
  // Hold its RGBA impression fixed (including direction), keep making contact.
  const held = fork(painter.film), fixed = gpu.read(painter.impressions);
  if (held.color === painter.film.color || redsky.bookmark().settings.rates.paint !== 1) {
    throw Error('Expected separate films and ordinary paint clock');
  }
  const regions = Object.entries(boxes).map(([name, [x, y]]) => {
    const indices = [];
    // Nominal site centre inside a half-open rectangle. GPU rows run upwards.
    for (let j = 0; j < h; j++) {
      const py = 420 * (1 - (j + .5) / h);
      if (py < y || py >= y + 30) continue;
      for (let i = 0; i < w; i++) {
        const px = 640 * (i + .5) / w;
        if (px >= x && px < x + 50) indices.push(4 * (j * w + i));
      }
    }
    if (indices.length !== 540) throw Error('Wrong passage size');
    return { name, indices, samples: [], oil: [], control: [] };
  });
  function cut(data, sites) {
    const rgb = new Uint8Array(3 * sites.length);
    let n = 0;
    for (const i of sites) {
      rgb[n++] = data[i];
      rgb[n++] = data[i + 1];
      rgb[n++] = data[i + 2];
    }
    return rgb;
  }
  function sample() {
    // The exact exposed RGB bytes entering the hand. The alpha byte is
    // the brush angle at input and has a different meaning at output.
    const light = gpu.read(painter.impressions);
    for (const { indices, samples, oil, control } of regions) {
      samples.push(cut(light, indices));
      oil.push(cut(painter.film.color, indices));
      control.push(cut(held.color, indices));
    }
  }
  sample();
  const round = (x) => +x.toFixed(4);
  // RMS change at the same sites. Subtract each channel's mean change in
  // this passage to separate interior movement from a common shift in colour.
  function change(rows, gap) {
    const n = rows[0].length;
    let total = 0, common = 0;
    const up = new Uint8Array(n), down = new Uint8Array(n);
    for (let i = gap; i < rows.length; i++) {
      const sum = [0, 0, 0];
      for (let k = 0; k < n; k++) {
        const delta = rows[i][k] - rows[i - gap][k];
        sum[k % 3] += delta;
        total += delta * delta;
        if (delta >= 3) up[k] = 1;
        if (delta <= -3) down[k] = 1;
      }
      for (const s of sum) common += s * s / (n / 3);
    }
    const count = n * (rows.length - gap);
    // Same site AND channel changed by at least three counts both ways.
    const both = up.reduce((a, v, i) => a + v * down[i], 0);
    return {
      rms: round(Math.sqrt(total / count)),
      interior: round(Math.sqrt(Math.max(0, total - common) / count)),
      bothWays: round(both / n),
    };
  }
  // Cosine of one-second RGB changes. Compare film leading, simultaneous
  // and trailing light on the very same set of centre times. No lag fitting.
  function alignment(samples, oil, lag) {
    let xy = 0, xx = 0, yy = 0;
    for (let i = 10; i < samples.length - 5; i++) {
      const j = i + lag;
      for (let k = 0; k < samples[i].length; k++) {
        const x = samples[i][k] - samples[i - 5][k];
        const y = oil[j][k] - oil[j - 5][k];
        xx += x * x;
        yy += y * y;
        xy += x * y;
      }
    }
    return xx && yy ? round(xy / Math.sqrt(xx * yy)) : null;
  }
  function report(start, end) {
    return Object.fromEntries(regions.map((region) => {
      const sample = region.samples.slice(start * 5, end * 5 + 1);
      const oil = region.oil.slice(start * 5, end * 5 + 1);
      const control = region.control.slice(start * 5, end * 5 + 1);
      const gaps = [1, 5, 20].map((
        g,
      ) => [g / 5, { sample: change(sample, g), oil: change(oil, g), fixed: change(control, g) }]);
      return [region.name, {
        seconds: Object.fromEntries(gaps),
        oilLagMinusOneZeroPlusOne: [-5, 0, 5].map((lag) => alignment(sample, oil, lag)),
      }];
    }));
  }
  return {
    next() {
      for (let i = 0; i < 5; i++) {
        redsky.advance(.2);
        for (let j = 0; j < 3; j++) held.apply(fixed, 1 / 15);
        sample();
      }
    },
    finish(seconds) {
      const { frames, profile, hand, clocks } = redsky.stats();
      const { rates } = redsky.controls();
      for (const [key, rate] of Object.entries(rates)) {
        if (Math.abs(clocks[key] - seconds * rate) > 1e-8 || (hold === key && rate !== 0)) {
          throw Error('Check clock ' + key);
        }
      }
      const { version, settings: { seed, meterMode, weatherModel } } = redsky.bookmark();
      if (frames !== seconds * 15 || held.frames !== painter.film.frames || gpu.gl.getError()) {
        throw Error('Bad run');
      }
      return {
        version,
        profile,
        seed,
        rates,
        clocks,
        meterMode,
        weatherModel,
        hand,
        frames,
        seconds,
        boxes,
        firstHalf: report(0, seconds / 2),
        secondHalf: report(seconds / 2, seconds),
      };
    },
  };
}

async function run() {
  const seconds = Number(process.env.DURATION || 30);
  assert.ok(Number.isSafeInteger(seconds) && seconds >= 16 && seconds % 2 === 0, 'Even duration ≥16 s');
  const seats = process.env.SEAT ? process.env.SEAT.split(',') : Object.keys(windows);
  const engine = process.env.ENGINE === 'chromium' ? chromium : webkit;
  const browser = await engine.launch(engine === webkit ? {} : { args: ['--enable-unsafe-swiftshader'] });
  const hold = process.env.HOLD || null;
  assert.ok([null, 'sea', 'trees', 'weather'].includes(hold));
  try {
    for (const id of seats) {
      assert.ok(Object.hasOwn(windows, id));
      const { page, finish } = await seat(browser, id);
      const visit = await page.evaluateHandle(reader, {
        boxes: windows[id],
        hold,
      });
      for (let i = 0; i < seconds; i++) await visit.evaluate((v) => v.next());
      const result = await visit.evaluate((v, t) => v.finish(t), seconds);
      assert.equal(result.profile, id);
      console.log(JSON.stringify(result));
      await finish();
    }
  } finally {
    await browser.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
