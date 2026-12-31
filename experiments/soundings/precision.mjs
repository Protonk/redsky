// node experiments/soundings/precision.mjs [--offset=44261] [--long] [--seed=0x51e7] [--browser [--history]] [--rows]
// Requires Python ≥3.9 (standard library). See docs/precision.md.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { cases, collision, crossing, measure, shrink } from './face-trials.mjs';

const path = (relative) => fileURLToPath(new URL(relative, import.meta.url));

async function browserTrials(options) {
  const { webkit, chromium } = createRequire(import.meta.url)('playwright');
  const engine = process.env.ENGINE === 'chromium' ? chromium : webkit;
  const browser = await engine.launch(engine === webkit ? {} : { args: ['--enable-unsafe-swiftshader'] });
  try {
    const page = await browser.newPage({ viewport: { width: 640, height: 420 } });
    page.setDefaultTimeout(180000);
    const origin = 'https://redsky.test';
    // The import map on the built painting chooses the deployed modules.
    // The sampler alone lives outside dist.
    await page.route('**/*', (route) => {
      const { origin: host, pathname } = new URL(route.request().url());
      if (host !== origin) return route.abort();
      if (
        ['/experiments/soundings/face-trials.mjs', '/experiments/soundings/prehistory.mjs'].includes(pathname)
      ) {
        return route.fulfill({
          path: path(pathname.slice('/experiments/soundings/'.length)),
          contentType: 'text/javascript',
        });
      }
      if (!pathname.startsWith('/site/')) return route.abort();
      return route.fulfill({
        path: path('../../dist/' + pathname.slice(6) + (pathname.endsWith('/') ? 'index.html' : '')),
      });
    });
    await page.goto(origin + '/site/firline/?dev&paused&viewport&resolution=640');
    await page.waitForFunction(() => !!globalThis.redsky?.soundings);
    const result = await page.evaluate(async (options) => {
      const { cases, crossing } = await import(
        new URL('/experiments/soundings/face-trials.mjs', location.href).href
      );
      return { samples: [...cases(options)], pair: crossing(options.offset) };
    }, options);
    if (values.history) {
      const { exchange } = await import('./prehistory.mjs');
      const inputs = await page.evaluate(async () => {
        const { record } = await import(new URL('/experiments/soundings/prehistory.mjs', location.href).href);
        return record();
      });
      result.history = exchange(assert, inputs, result.pair, crossing(options.offset));
    }
    return result;
  } finally {
    await browser.close();
  }
}

function reference(rows) {
  // Only the margin check uses the two observations.
  const input = JSON.stringify(rows.map(({ actual, ...row }) => ({
    ...row,
    observed: [actual.base.rise, actual.changed.rise],
  })));
  const result = spawnSync('python3', [path('face_reference.py'), '--bounds'], {
    input,
    encoding: 'utf8',
    maxBuffer: 16 * 1024 * 1024,
  });
  if (result.error) throw result.error;
  assert.equal(result.status, 0, result.stderr);
  const values = JSON.parse(result.stdout);
  assert.equal(values.length, rows.length);
  return values;
}

function signal(row, exact, field) {
  const delta = Number(exact.delta[field]);
  const js = row.actual.changed[field] - row.actual.base[field];
  const once = Number(exact.changed[field]) - Number(exact.base[field]);
  assert.ok(Math.sign(delta) === Math.sign(row.r - row.s));
  for (const observed of [js, once]) {
    assert.ok(
      Number.isFinite(observed) && (observed === 0 || Math.sign(observed) === Math.sign(delta)),
      'Reversed ' + field + ' signal',
    );
  }
  return { delta, js, once };
}

function compare(row, exact) {
  const { m, s, r, stress, head, ratio, neighbours, rightBefore } = row;
  // Empirical alarm for gross arithmetic drift. Scale before cancellation.
  // This is independent of the *exact* equality tests for ties.
  const scale = Math.abs(m) + Math.abs(s) + Math.abs(r) + 2 * Math.abs(stress) + Math.abs(head);
  const height = Math.abs(rightBefore) + ratio * (scale + neighbours.reduce((v, x) => v + Math.abs(x), 0));
  const max = {};
  for (const [field, size] of [['discharge', scale], ['rise', height]]) {
    const errors = ['base', 'changed'].map((k) => Math.abs(row.actual[k][field] - Number(exact[k][field])));
    max[field] = Math.max(...errors);
    assert.ok(max[field] <= 32 * Number.EPSILON * size, 'Check ' + field + ' scale, signs and units');
  }
  assert.equal(typeof exact.margin, 'boolean');
  return {
    margin: exact.margin,
    max,
    rise: signal(row, exact, 'rise'),
    discharge: signal(row, exact, 'discharge'),
  };
}

function summary(rows) {
  const first = {}, witnesses = {}, errors = { discharge: 0, rise: 0 };
  const ties = () => ({ both: 0, jsOnly: 0, onceOnly: 0, neither: 0 });
  const counts = { discharge: ties(), rise: ties() };
  for (const { row, comparison } of rows) {
    const at = collision(row) ?? 'none';
    first[at] = (first[at] ?? 0) + 1;
    for (const field of ['discharge', 'rise']) {
      const { js, once } = comparison[field];
      const key = js === 0 ? (once === 0 ? 'both' : 'jsOnly') : (once === 0 ? 'onceOnly' : 'neither');
      counts[field][key]++;
      errors[field] = Math.max(errors[field], comparison.max[field]);
      if (field === 'rise' && (key === 'jsOnly' || key === 'onceOnly')) {
        const { profile, index, step, x, z, axis } = row;
        witnesses[key] ??= { profile, index, step, x, z, axis, at, ...comparison.rise };
      }
    }
  }
  return {
    n: rows.length,
    first,
    counts,
    separated: rows.filter((p) => p.comparison.margin).length,
    errors,
    witnesses,
  };
}

// Freeze every input from this engine, even the other three discharges.
// Count exact changes when just the one-face arithmetic is run in Node.
function replay(rows) {
  let discharge = 0, rise = 0, tieChanged = 0;
  const pair = [];
  for (const { row } of rows) {
    const replay = measure(row);
    const differs = (k) => ['base', 'changed'].some((side) => row.actual[side][k] !== replay[side][k]);
    const tie = (m) => m.base.rise === m.changed.rise;
    if (row.index === undefined) {
      pair.push(replay.changed.rise - replay.base.rise);
      continue;
    }
    if (differs('discharge')) discharge++;
    if (differs('rise')) rise++;
    if (tie(replay) !== tie(row.actual)) tieChanged++;
  }
  return { discharge, rise, tieChanged, pair };
}

const { values } = parseArgs({
  options: {
    offset: { type: 'string', default: '44261' },
    seed: { type: 'string', default: '0x51e7' },
    long: { type: 'boolean' },
    browser: { type: 'boolean' },
    history: { type: 'boolean' },
    rows: { type: 'boolean' },
  },
});
const offset = Number(values.offset);
assert.ok(Number.isSafeInteger(offset) && Number.isSafeInteger(offset + 1) && offset > 0);
const options = { offset, seed: Number(values.seed), count: values.long ? 512 : 48 };
if (values.history && (!values.browser || values.rows)) {
  throw Error('Use --history with --browser and the summary output');
}
const { samples, pair, history } = values.browser
  ? await browserTrials(options)
  : { samples: [...cases(options)], pair: crossing(options.offset) };
assert.equal(samples.length, 3 * options.count);
assert.equal(pair.length, 2);
const all = samples.concat(pair);
const exact = reference(all);
const rows = all.map((row, i) => {
  try {
    return { row, comparison: compare(row, exact[i]) };
  } catch (error) {
    console.error(JSON.stringify({ row, exact: exact[i] }));
    throw error;
  }
});
// Negative control: a pressure sign inversion must trip the comparison.
const n = samples.findIndex((p) => Math.abs(p.head) > 1e-12);
assert.ok(n >= 0);
const p = samples[n];
const wrong = measure({ ...p, head: -p.head });
assert.throws(() => compare({ ...p, actual: wrong }, exact[n]), /scale, signs and units/);
if (!values.browser) {
  const { verifyPreparation } = await import('./prehistory.mjs');
  verifyPreparation(assert, pair);
  const s = samples.find((p) => p.offset && Math.abs(p.offset) > 1 && collision(p));
  if (s) {
    const reduced = shrink(s);
    assert.equal(collision(reduced), collision(s));
    assert.ok(reduced.s !== reduced.r && Math.abs(reduced.s - reduced.r) <= Math.abs(s.s - s.r));
  }
}
if (values.rows) {
  for (const item of rows) console.log(JSON.stringify(item));
} else {
  console.log(JSON.stringify(
    {
      engine: values.browser ? (process.env.ENGINE === 'chromium' ? 'chromium' : 'webkit') : 'node',
      ...options,
      ...summary(rows.slice(0, -2)),
      nodeReplay: replay(rows),
      history,
      crossing: rows.slice(-2).map(({ row, comparison }) => ({
        offset: row.offset,
        at: collision(row),
        ...comparison.rise,
      })),
    },
    null,
    2,
  ));
}
