// Compare stored diffuse film colours. All cells and channels have
// equal weight. Display texture and relief come later, in reunion-view.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const [dir, x, y] = process.argv.slice(2);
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

function pictures(frame) {
  const codes = ['AAA', 'BAA', 'ABA', 'BBA', 'AAB', 'BAB', 'ABB', 'BBB', 'open', 'sealed'];
  return codes.map((code) => {
    const bytes = read(code + '-' + frame + '.film');
    assert.equal(bytes.length, w * h * 9);
    return bytes;
  });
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
  result.rest = { rms: compare([[f[8], f[9]]], cells).rms };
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
const history = frames.map((frame) => {
  const p = pictures(frame);
  return { frame, ...Object.fromEntries(Object.entries(windows).map(([k, sites]) => [k, report(p, sites)])) };
});
console.log(
  JSON.stringify(
    { info, maxErrorNL, pause, window: x === undefined ? null : [+x, +y, 50, 30], history },
    null,
    2,
  ),
);
