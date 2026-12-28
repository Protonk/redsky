// Test the white on copies of real deposits from one shared stream of exposures.
// Run with Node and Playwright WebKit. Each line is an independent JSON report.
const { webkit } = require('playwright');
const { writeFileSync } = require('node:fs');
const path = require('node:path');
const { parseArgs } = require('node:util');

// Serve a minimal local page. Feed both ordinary B hands exactly the same samples,
// including the five preparatory exposures. Display only at inspection times.
async function sit({ id, weather, reach }) {
  const { getProfile } = await import('/profiles.js');
  const { settingsFrom } = await import('/settings.js');
  const { World, paintStep, tick } = await import('/world.js');
  const { Optics } = await import('/optics.js');
  const { GPU } = await import('/gpu.js');
  const { Painter } = await import('/painter.js');
  const opts = settingsFrom(
    getProfile(id),
    new URLSearchParams({ meter: 'instant', air: weather, sea: '1' }),
  );
  const world = new World(opts);
  if (world.weather.coupled !== (weather === 'coupled')) throw Error('Unexpected weather');
  const canvas = document.querySelector('canvas'), gpu = new GPU(canvas);
  const args = [gpu, canvas.width, canvas.height];
  const optics = new Optics(gpu, world, canvas.width, canvas.height, opts);
  const hands = ['historical', 'looking'].map((hand) =>
    new Painter(...args, { ...opts, hand, reach, exposure: opts.gain, temperature: opts.studioTemperature })
  );
  const meter = hands[0];
  function expose(dt, stage = -1) {
    const light = optics.render(world);
    const samples = meter.sample(light, meter.expose(light, dt));
    globalThis.impression = samples;
    for (const p of hands) p.film.apply(samples, dt, stage);
  }
  let stage = 0;
  world.prepare((dt) => expose(dt, stage++));
  globalThis.advanceTo = (seconds, images) => {
    while (world.ticks < Math.round(seconds / tick)) {
      for (let i = 0; i < Math.round(paintStep / tick); i++) world.step();
      expose(paintStep * world.rates.paint);
    }
    if (!images) return;
    meter.reference(optics.light);
    const stills = { reference: canvas.toDataURL() };
    for (const p of hands) {
      p.show();
      stills[p.hand] = canvas.toDataURL();
    }
    return stills;
  };
  globalThis.hands = hands;
}

async function inspect(hand) {
  const { ground, layer } = await import('/palette.js');
  const { oil, stride } = await import('/paint.js');
  const { drawdowns } = await import('/studies/swatch.js');
  const { film } = globalThis.hands.find((p) => p.hand === hand);
  const f = film.surface ?? film;
  const round = (x) => +x.toFixed(4);
  const encode = (x) => 255 * x ** (1 / 2.1);
  const read = (a, i) => Array.from(a.subarray(i, i + 3), round);
  const m = new Float64Array(stride);
  function probe(base, k, before, after, j) {
    layer(m, 0, base, k, before, j);
    m[0] += .2 / 1.55;
    m[oil] += .2 * .55 / 1.55;
    layer(m, 0, base, k, after, j);
    for (let c = j; c < j + 3; c++) {
      before[c] = encode(before[c]);
      after[c] = encode(after[c]);
    }
  }
  const check = drawdowns().map(({ mixture }) => {
    const before = new Float64Array(3), after = new Float64Array(3);
    for (let j = 0; j < oil; j++) m[j] = mixture[j] / 1.55;
    m[oil] = .55 / 1.55;
    probe(ground, 0, before, after, 0);
    return { before: read(before, 0), after: read(after, 0) };
  });
  if (
    check.some(({ before, after }, i) =>
      before.some((x) => Math.abs(x - 60) > .01) ||
      after.some((x) => Math.abs(x - [73.6, 68.1][i]) > .1)
    )
  ) throw Error('White control changed');

  const wet = [];
  for (let i = 0; i < f.n; i++) if (f.mobile[i]) wet.push(i);
  // Separate question. Are the 8 × 8 starting territories visible? At adjacent
  // sites with nearly equal incoming light, measure gaps by grid phase.
  function seams(step) {
    const phase = Array.from({ length: 8 }, () => ({ n: 0, input: 0, film: 0 }));
    const gap = (a, j) => {
      let sum = 0;
      for (let c = j; c < j + 3; c++) sum += Math.abs(a[c] - a[c - 4 * step]);
      return sum;
    };
    for (let i = step; i < f.n; i++) {
      const position = step === 1 ? i % f.w : Math.floor(i / f.w);
      if (!position) continue;
      const d = gap(globalThis.impression, 4 * i);
      if (d > 3) continue;
      const group = phase[position % 8];
      group.n++;
      group.input += d;
      group.film += gap(f.color, 4 * i);
    }
    return phase.map(({ n, input, film }) => ({
      n,
      input: n ? round(input / n) : null,
      film: n ? round(film / n) : null,
    }));
  }
  // Change one condition at a time. "Pigments" standardizes pigment and
  // binder volumes separately, keeping only the site's pigment ratios.
  function prepare(method) {
    const before = new Float64Array(3 * f.n), after = new Float64Array(3 * f.n);
    for (const i of wet) {
      const k = i * stride, j = i * 3, v = f.mobile[i];
      const volume = method === 'actual' ? 1 : v;
      for (let c = 0; c < stride; c++) m[c] = f.mass[k + c] / volume;
      if (method === 'pigments') {
        const pigment = v - f.mass[k + oil];
        if (!(pigment > 0)) throw Error('Empty pigment sample');
        for (let c = 0; c < oil; c++) m[c] = f.mass[k + c] / pigment / 1.55;
        m[oil] = .55 / 1.55;
      }
      const own = method === 'actual' || method === 'level';
      probe(own ? f.base : ground, own ? j : 0, before, after, j);
      if (method === 'actual') {
        for (let c = j; c < j + 3; c++) if (before[c] !== encode(f.linear[c])) throw Error('Site mismatch');
      }
    }
    return { before, after };
  }
  const actual = prepare('actual'),
    level = prepare('level'),
    groundOnly = prepare('ground'),
    pigments = prepare('pigments');

  function summarize({ before, after }, match = before, scale = 10, requireActual = false) {
    const groups = new Map();
    function bin(image, i) {
      let key = 0;
      for (let c = 3 * i; c < 3 * i + 3; c++) key = key * 4096 + Math.round(image[c] * scale);
      return key;
    }
    for (const i of wet) {
      const key = requireActual ? bin(actual.before, i) + ',' + bin(match, i) : bin(match, i);
      const g = groups.get(key);
      if (g) g.push(i);
      else groups.set(key, [i]);
    }
    // Keep the visit's sum of three channel ranges. Those extrema can come
    // from six different sites. Find the true widest pair by the four signed
    // projections ±(R ± G ± B), checking both signs with min and max.
    const spread = [], baseline = [], distances = [];
    const partner = new Uint8Array(f.n);
    let pair, widest = -1, twins = 0;
    for (const g of groups.values()) {
      if (g.length < 2) continue;
      twins++;
      let range = 0, initial = 0, diameter = 0;
      for (let c = 0; c < 3; c++) {
        let a = Infinity, b = -Infinity, u = Infinity, v = -Infinity;
        for (const i of g) {
          const j = 3 * i + c;
          a = Math.min(a, after[j]);
          b = Math.max(b, after[j]);
          u = Math.min(u, before[j]);
          v = Math.max(v, before[j]);
        }
        range += b - a;
        initial += v - u;
      }
      for (const sy of [-1, 1]) {
        for (const sz of [-1, 1]) {
          let a = Infinity, b = -Infinity, x, y;
          for (const i of g) {
            const j = 3 * i, q = after[j] + sy * after[j + 1] + sz * after[j + 2];
            if (q < a) {
              a = q;
              x = i;
            }
            if (q > b) {
              b = q;
              y = i;
            }
          }
          diameter = Math.max(diameter, b - a);
          if (b - a >= 3) {
            for (const i of g) {
              const j = 3 * i, q = after[j] + sy * after[j + 1] + sz * after[j + 2];
              if (q - a >= 3 || b - q >= 3) partner[i] = 1;
            }
          }
          if (b - a > widest) {
            pair = [x, y === x ? g[1] : y];
            widest = b - a;
          }
        }
      }
      if (diameter > range + 1e-9 || range > 3 * diameter + 1e-9) throw Error('Bad group distance');
      for (let k = 0; k < g.length; k++) {
        spread.push(range);
        baseline.push(initial);
        distances.push(diameter);
      }
    }
    const summary = (a) => {
      if (!a.length) return null;
      a.sort((x, y) => x - y);
      return {
        median: round(a[Math.floor(a.length / 2)]),
        p90: round(a[Math.floor(.9 * a.length)]),
        max: round(a.at(-1)),
        fracAtLeast3: round(a.filter((x) => x >= 3).length / a.length),
      };
    };
    return {
      twins,
      inTwins: spread.length,
      withPartnerAtLeast3: partner.reduce((x, y) => x + y, 0),
      initial: summary(baseline),
      spread: summary(spread),
      diameter: summary(distances),
      pair: pair?.map((i) => ({
        x: i % f.w,
        y: Math.floor(i / f.w),
        wetMicrons: round(50 * f.mobile[i]),
        setMicrons: round(50 * f.dry[i]),
        massNL: Array.from(f.mass.subarray(i * stride, (i + 1) * stride), (v) => round(50 * v)),
        asPainted: read(actual.before, 3 * i),
        whiteInPlace: read(actual.after, 3 * i),
        before: read(before, 3 * i),
        after: read(after, 3 * i),
      })),
    };
  }
  return {
    grid: [f.w, f.h],
    wet: wet.length,
    seams: { x: seams(1), y: seams(f.w) },
    check,
    actual: summarize(actual),
    sameSites: summarize(level, actual.before),
    level: summarize(level),
    ground: summarize(groundOnly),
    pigments: summarize(pigments),
    both: summarize(pigments, pigments.before, 10, true),
    wholeCount: summarize(pigments, pigments.before, 1),
    bothWholeCount: summarize(pigments, pigments.before, 1, true),
  };
}

async function run() {
  const { values } = parseArgs({
    options: {
      coupled: { type: 'boolean' },
      overlap: { type: 'boolean' },
      stills: { type: 'string' },
      times: { type: 'string', default: '0,60,120' },
    },
  });
  const times = values.times.split(',').map(Number);
  if (!times.every((t, i) => Number.isSafeInteger(t) && t >= 0 && (!i || t > times[i - 1]))) {
    throw Error('Use increasing whole seconds');
  }
  const weather = values.coupled ? 'coupled' : 'historical';
  const reach = values.overlap ? 'overlap' : 'square';
  const root = path.resolve(__dirname, '../site'), origin = 'https://redsky.test';
  const browser = await webkit.launch();
  try {
    for (const id of ['firline', 'monkeys-birthday']) {
      const page = await browser.newPage();
      await page.route('**/*', (route) => {
        const url = new URL(route.request().url());
        if (url.origin !== origin) return route.abort();
        if (url.pathname === '/') {
          return route.fulfill({
            contentType: 'text/html',
            body: '<canvas width="960" height="600"></canvas>',
          });
        }
        const file = path.resolve(root, '.' + url.pathname);
        if (!file.startsWith(root + path.sep)) return route.abort();
        return route.fulfill({ path: file });
      });
      await page.goto(origin);
      await page.evaluate(sit, { id, weather, reach });
      for (const t of times) {
        const stills = await page.evaluate(([t, images]) => globalThis.advanceTo(t, images), [
          t,
          !!values.stills,
        ]);
        if (stills) {
          for (const [name, png] of Object.entries(stills)) {
            const file = path.join(values.stills, [id, weather, name, t].join('-') + '.png');
            writeFileSync(file, Buffer.from(png.split(',')[1], 'base64'));
          }
        }
        for (const hand of ['historical', 'looking']) {
          const result = await page.evaluate(inspect, hand);
          console.log(
            JSON.stringify({
              id,
              weather,
              t,
              hand,
              reach: hand === 'historical' ? 'square' : reach,
              ...result,
            }),
          );
        }
      }
      await page.close();
    }
  } finally {
    await browser.close();
  }
}

run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
