import assert from 'node:assert/strict';
import { deal } from '../site/studies/mixing/deals.js';
import { add, q, sub } from '../site/studies/mixing/rational.js';

function checkPackets({ rows }) {
  const size = rows[0].id.length;
  assert.equal(rows.length, 2 ** size);
  assert.equal(new Set(rows.map((row) => row.id)).size, rows.length);
  // Mask out every possible nonempty subset. Every remaining pattern must
  // occur 2^(number masked - 1) times on each side.
  for (let mask = 1; mask < 2 ** size; mask++) {
    const counts = new Map();
    for (const { id, even } of rows) {
      const pattern = [...id].map((letter, i) => mask & (1 << i) ? '*' : letter).join('');
      const key = pattern + even;
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    const hidden = mask.toString(2).replaceAll('0', '').length;
    assert.equal(counts.size, 2 ** (size - hidden + 1));
    for (const count of counts.values()) assert.equal(count, 2 ** (hidden - 1));
  }
}

const eight = deal();
assert.deepEqual(
  eight.rows.map((row) => row.all),
  ['5/16', '0', '1/4', '0', '3/16', '0', '1/4', '0'].map((value) => q(value)),
);
assert.equal(String(eight.all.prediction), '3/16');
assert.equal(String(eight.all.actual), '5/16');
assert.equal(String(eight.all.sum), '1/8');
assert.equal(String(eight.all.gap), '1/32');
assert.equal(String(eight.original.gap), '0');
assert.equal(String(eight.fresh.gap), '1/32');
assert.equal(String(deal({ reads: [19] }).all.sum), '-1/8');

const sixteen = deal({ reads: [17, 19] });
assert.equal(String(sixteen.all.sum), '1/4');
assert.equal(String(sixteen.all.gap), '1/32');
assert.equal(String(sixteen.original.gap), '0');
assert.equal(String(sixteen.fresh.gap), '1/32');
for (const reads of [[4], [4, 4]]) {
  const control = deal({ reads });
  assert(control.rows.every((row) => String(row.reading) === '1/2'));
  assert.equal(String(control.all.sum), '0');
}
for (const sheet of [eight, sixteen, deal({ moves: [14, 14] }), deal({ moves: [-5, 0], reads: [4, 19] })]) {
  checkPackets(sheet);
  for (const row of sheet.rows) assert.deepEqual(add(row.original, row.fresh), row.all);
}
for (const reads of [[17], [17, 19]]) {
  for (const { id, even } of deal({ reads }).rows) {
    const sheet = deal({ reads, withheld: id });
    for (const field of ['original', 'fresh', 'all']) {
      const { actual, prediction, sum } = sheet[field];
      assert.deepEqual(even ? sub(actual, prediction) : sub(prediction, actual), sum);
    }
  }
}
assert.equal(String(deal({ moves: [14, 14] }).all.actual), '0');
assert.throws(() => deal({ withheld: 'AAAA' }), RangeError);
assert.throws(() => deal({ reads: [] }), RangeError);
