import assert from 'node:assert/strict';
import { convergents, counts, exchange, move, survivor, waves } from '../experiments/paper/stripes.mjs';
import { run, start } from '../site/studies/mixing/wells.js';

function close(actual, expected) {
  assert.ok(Math.abs(actual - expected) < 1e-11, actual + ' vs ' + expected);
}

function compare(origin, n, actions) {
  const initial = start({ origin, volumes: Array(n).fill(1) });
  let spectrum = waves(initial.wells.map((w) => Number(w.original.n)));
  for (const action of actions) {
    spectrum = 'move' in action
      ? spectrum.map((z, k) => move(z, k, action.move / n))
      : exchange(spectrum, ...action.exchange);
  }
  const ledger = run(initial, actions, 'paths');
  counts(spectrum).forEach((amount, j) => {
    const { n, d } = ledger.wells[j].original;
    close(amount, Number(n) / Number(d));
  });
  return spectrum;
}

// Every point source, hence by linearity every filling. Include odd rings,
// wraparound, a stationary move, and an exchange away from the first sheet.
for (const n of [3, 5, 8, 24]) {
  for (let origin = 0; origin < n; origin++) {
    compare(origin, n, []);
    compare(origin, n, [{ move: -8 }, { exchange: [0, 2] }, { move: 0 }, { move: 13 }]);
    for (let step = 0; step < n; step++) compare(origin, n, [{ move: step }]);
  }
}

for (const [a, b, sign] of [[14, 14, 0], [13, 15, -1], [15, 13, 1]]) {
  const first = { move: a }, last = { move: b };
  const plain = compare(4, 24, [first, last]);
  const swapped = compare(4, 24, [first, { exchange: [17, 19] }, last]);
  for (const spectrum of [plain, swapped]) {
    close(spectrum[12][0], sign ? 0 : 1);
    close(Math.hypot(...spectrum[6]), sign ? .5 : 0);
  }
  close(plain[6][0], sign ? .5 : 0);
  close(swapped[6][1], sign / 2);
  close(counts(swapped)[17], sign === 1 ? .5 : 0);
}

// One reading alone cannot predict the exchange. Both origins start at i
// on stripe six. Only one is moved.
const left = compare(17, 24, []), right = compare(1, 24, []);
for (const table of [left, right]) close(table[6][1], 1);
close(exchange(left, 17, 19)[6][1], -1);
close(exchange(right, 17, 19)[6][1], 1);
assert.throws(() => exchange(left, -1, 17), RangeError);

const alpha = Math.SQRT2 - 1;
assert.deepEqual(convergents(alpha, 4), [[1, 2], [2, 5], [5, 12], [12, 29]]);
assert.deepEqual(convergents(.5, 4), [[1, 2]]);
assert.throws(() => convergents(0, 4), RangeError);
assert.throws(() => survivor(alpha, [0]), RangeError);
assert.throws(() => survivor(alpha, []), RangeError);
assert.equal(survivor(.5, [1]).belowHalf, 1);
assert.equal(survivor(.5, [1, 2]).belowHalf, Infinity);
assert.equal(survivor(alpha, [6, 11]).k, 11);
for (const [limit, winner, date] of [[11, 5, 28], [12, 12, 162], [29, 29, 945]]) {
  const choices = Array.from({ length: limit }, (_, i) => i + 1);
  const { k, length, belowHalf } = survivor(alpha, choices);
  assert.equal(k, winner);
  assert.equal(belowHalf, date);
  for (const candidate of choices) {
    const step = Math.hypot(...move([1, 0], candidate, alpha));
    assert.ok(step <= length + 1e-12);
    assert.ok(step ** date < .5);
  }
  assert.ok(length ** (date - 1) > .5);
}
close(Math.hypot(...move([1, 0], 6, alpha)), .04622345048928);
let reading = [1, 0];
for (let pass = 1; pass <= 20; pass++) reading = move(reading, 12, alpha);
close(Math.hypot(...reading), .917917813153835);
console.log('Stripes passed. Recovered wells, exchange, finite choices and half-amplitude dates.');
