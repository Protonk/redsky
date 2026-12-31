// Compare stored diffuse film colours. All cells and channels have
// equal weight. Display texture and relief come later, in reunion-view.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';

const codes = ['AAA', 'BAA', 'ABA', 'BBA', 'AAB', 'BAB', 'ABB', 'BBB'];
const signs = codes.map((code) => Array.from(code, (letter) => letter === 'A' ? 1 : -1));
const parity = signs.map(([c, k, h]) => c * k * h);
const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { saved: { type: 'boolean' }, omit: { type: 'string' } },
});
const omitted = codes.indexOf(values.omit ?? 'AAA');
assert.ok(omitted >= 0, 'Use three letters A or B for canvas, kit and hand');
const opposite = omitted ^ 7;
const name = codes[omitted] + ' minus ' + codes[opposite];

// The archive kept signed averages of four edges in each direction.
// Opposite corners cancel every pair term. Recover their difference
// from the three edge means and the signed difference of packet means.
function contrast(row, n, i) {
  function integer(x) {
    const j = Math.round(x);
    assert.ok(Number.isSafeInteger(j) && Math.abs(x - j) < 1e-6);
    return j;
  }
  const d = integer(n * row.ordinary.projection);
  const [c, k, h] = ['film', 'kit', 'mind'].map((key) => integer(4 * n * row[key].projection));
  const s = 4 * d - c - k - h;
  const [x, y, z] = signs[i];
  const a = integer((x * c + y * k + z * h + parity[i] * s) / 4);
  return { observed: a / n, predicted: (a - parity[i] * s) / n, packet: s / (4 * n), dot: s };
}

function saved() {
  const data = JSON.parse(
    readFileSync(new URL('../../docs/stills/reunion/ledge-results.json', import.meta.url)),
  );
  const { history } = data;
  assert.equal(data.info.mark.version, 7);
  assert.deepEqual(data.window, [451, 167, 50, 30]);
  assert.deepEqual(history.map((f) => f.frame), [0, 1, 15, 60, 150, 450, 900, 1800, 4500, 9000]);
  function read(frame, key, sites) {
    const n = 3 * sites * history[0][key].ordinary.rms ** 2;
    assert.ok(Math.abs(n - Math.round(n)) < 1e-6);
    const r = contrast(frame[key], Math.round(n), omitted);
    if (frame.frame === 1) assert.equal(r.dot, key === 'local' ? -3686 : 1722);
    if (frame.frame === 900) {
      assert.equal(r.dot, key === 'local' ? 59643 : 58315);
      assert.equal(Math.round(n), key === 'local' ? 982614 : 4904003);
      if (key === 'local') assert.equal(contrast(frame.local, 982614, 0).observed, 16327 / 982614);
    }
    return r;
  }
  console.log('Instrument 7 · reconstructed from saved projections · ' + name);
  console.log(
    'seconds   predicted   observed   local packet   whole packet   local dot   whole dot   outside dot',
  );
  for (const frame of history) {
    const a = read(frame, 'local', 540), b = read(frame, 'all', 384 * 252);
    console.log(frame.frame / 15, a.predicted, a.observed, a.packet, b.packet, a.dot, b.dot, b.dot - a.dot);
  }
}
if (values.saved) {
  assert.equal(positionals.length, 0, 'Use --saved alone or with --omit');
  saved();
} else {
  assert.ok(positionals.length === 1 || positionals.length === 3, 'Supply RECORD [X Y] or --saved');
  reportFilms(...positionals);
}

function reportFilms(dir, x, y) {
  const read = (name) => readFileSync(join(dir, name));
  const info = JSON.parse(read('record.json'));
  const { grid: [w, h], mark: { width, height } } = info;

  function grid(x, y, dx, dy) {
    const cells = [];
    for (let j = 0; j < h; j++) {
      const v = (1 - (j + .5) / h) * height;
      if (v < y || v >= y + dy) continue;
      for (let i = 0; i < w; i++) {
        const u = (i + .5) / w * width;
        if (u >= x && u < x + dx) cells.push(4 * (i + j * w));
      }
    }
    assert.ok(cells.length, 'Empty window');
    return cells;
  }
  const windows = { all: grid(0, 0, width, height) };
  if (x !== undefined || y !== undefined) {
    windows.local = grid(Number(x), Number(y), 50, 30);
    assert.equal(windows.local.length, 540);
  }

  function picture(code, frame) {
    const bytes = read(code + '-' + frame + '.film');
    assert.equal(bytes.length, w * h * 9);
    return bytes;
  }

  function pictures(frame) {
    return [...codes, 'open', 'sealed'].map((code) => picture(code, frame));
  }

  const first = pictures(0);
  for (let i = 0; i < first.length; i++) {
    assert.ok(first[i].equals(first[i % 2 && i < 8 ? 7 : 0]), 'Wrong initial film');
  }

  // Orient every comparison A minus B. Compare both the size of the
  // separation and the component along the original difference. A large
  // separation can be in entirely different colours and places by now.
  function compare(pairs, cells) {
    let old = 0, now = 0, dot = 0;
    for (const [a, b] of pairs) {
      for (const i of cells) {
        for (let k = i; k < i + 3; k++) {
          const u = first[0][k] - first[7][k], v = a[k] - b[k];
          old += u * u;
          now += v * v;
          dot += u * v;
        }
      }
    }
    return { rms: Math.sqrt(now / (3 * cells.length * pairs.length)), projection: old ? dot / old : null };
  }

  function report(f, cells) {
    const result = { ordinary: compare([[f[0], f[7]]], cells) };
    // Four matched pairs for each change of origin. Interactions can
    // affect several comparisons. Their squared distances need not add.
    for (const [i, key] of ['film', 'kit', 'mind'].entries()) {
      const mask = 1 << i;
      const pairs = [];
      for (let j = 0; j < 8; j++) if (!(j & mask)) pairs.push([f[j], f[j | mask]]);
      result[key] = compare(pairs, cells);
    }
    if (f.length === 10) result.rest = { rms: compare([[f[8], f[9]]], cells).rms };
    return result;
  }

  let maxErrorNL = 0, frames, pause;
  for (const part of ['none', 'film', 'kit', 'mind', 'rest']) {
    const r = JSON.parse(read(part + '.json'));
    assert.equal(r.part, part);
    assert.deepEqual(r.info, info);
    const saved = r.ledger.map((row) => row.frame);
    frames ??= saved;
    assert.deepEqual(saved, frames);
    assert.equal(frames.at(-1), info.receipts.future.count);
    if (part === 'rest') pause = r.pause;
    for (const row of r.ledger) maxErrorNL = Math.max(maxErrorNL, ...Object.values(row.balances));
  }
  assert.ok(maxErrorNL < .001);
  // Predict from seven signed RGB vectors before reading the eighth at
  // that date. Never clamp the prediction to the range of a pigment.
  if (values.omit) {
    const trials = frames.map((frame) => {
      const p = new Array(8);
      const prediction = new Float64Array(w * h * 4);
      for (const [j, code] of codes.entries()) {
        if (j === omitted) continue;
        p[j] = picture(code, frame);
        const sign = -parity[omitted] * parity[j];
        for (let k = 0; k < prediction.length; k++) prediction[k] += sign * p[j][k];
      }
      p[omitted] = picture(codes[omitted], frame);
      function check(sites) {
        const expected = compare([[prediction, p[opposite]]], sites);
        const actual = compare([[p[omitted], p[opposite]]], sites);
        const error = compare([[p[omitted], prediction]], sites);
        const n = Math.round(compare([[first[0], first[7]]], sites).rms ** 2 * 3 * sites.length);
        if (n) {
          const recovered = contrast(report(p, sites), n, omitted);
          assert.equal(recovered.predicted, expected.projection);
          assert.equal(recovered.observed, actual.projection);
        }
        return { predicted: expected.projection, observed: actual.projection, errorRms: error.rms };
      }
      return {
        frame,
        ...Object.fromEntries(Object.entries(windows).map(([key, sites]) => [key, check(sites)])),
      };
    });
    console.log(JSON.stringify({ instrument: info.mark.version, contrast: name, trials }, null, 2));
    return;
  }

  const history = frames.map((frame) => {
    const p = pictures(frame);
    return {
      frame,
      ...Object.fromEntries(Object.entries(windows).map(([k, sites]) => [k, report(p, sites)])),
    };
  });
  console.log(
    JSON.stringify(
      { info, maxErrorNL, pause, window: x === undefined ? null : [+x, +y, 50, 30], history },
      null,
      2,
    ),
  );
}
