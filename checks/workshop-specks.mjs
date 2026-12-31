import assert from 'node:assert/strict';
import { add, mul, q } from '../site/studies/mixing/rational.js';
import { run, start } from '../site/studies/mixing/wells.js';
import { layers, pair, specks } from '../experiments/paper/specks.mjs';

for (const [steps, chance] of [[[14, 14], '3/8'], [[13, 15], '1/4'], [[15, 13], '1/4']]) {
  for (const strip of [[], [17, 18, 19]]) {
    const expected = q(strip.length ? '3/8' : chance);
    for (const shared of ['00', '01', '10', '11']) {
      const book = specks(steps, { strip, shared });
      assert.deepEqual(book.independent, expected);
      assert.deepEqual(book.variance.reduce(add), book.gap);
      for (const row of book.sittings.values()) assert.deepEqual(row.reduce(add), q(1));
      if (shared === '00') assert.deepEqual(book.same, expected);
      if (shared === '11') {
        assert.deepEqual(book.same, q(1));
        assert.deepEqual(book.gap, book.maximum);
      }
      if (shared === '10' || shared === '01') assert.deepEqual(book.same, q('1/2'));
    }
  }
}
assert.deepEqual(layers([13, 15], 17), { bottom: q('1/2'), top: q(0), full: q('1/4') });
assert.deepEqual(layers([15, 13], 17), { bottom: q(0), top: q('1/2'), full: q('1/4') });
for (
  const [word, dates, returns, together] of [['010', [0, 2, 3], [2], true], ['011', [0, 2], [2], false], [
    '100',
    [0, 1, 2, 3],
    [],
    true,
  ]]
) {
  const history = pair([14, 14, 2], '100', word);
  assert.deepEqual(history.dates, dates);
  assert.deepEqual(history.returns, returns);
  assert.equal(history.time, dates.length - 1);
  assert.equal(history.together, together);
}

// Check both margins and count ordered pairs directly on tiny rings.
for (const size of [1, 2, 3, 5]) {
  const options = { size, origin: size - 1 };
  const initial = start({ volumes: Array(size).fill(1), origin: options.origin });
  for (const steps of [[], [0], [-1, 1], [1, 2, -3]]) {
    const { wells, paths } = run(initial, steps.map((move) => ({ move })));
    const words = paths.filter((p) => p.original.n);
    const mean = wells.map((w) => w.original);
    for (
      const shared of [
        '0'.repeat(steps.length),
        '1'.repeat(steps.length),
        '10'.repeat(steps.length).slice(0, steps.length),
      ]
    ) {
      const book = specks(steps, { ...options, shared });
      assert.deepEqual(book.mean, mean);
      let hits = 0, total = 0;
      for (const a of words) {
        for (const b of words) {
          const history = pair(steps, a.word, b.word, options);
          assert.equal(history.a.at(-1), a.place);
          assert.equal(history.b.at(-1), b.place);
          if ([...shared].some((bit, i) => bit === '1' && a.word[i] !== b.word[i])) continue;
          total++;
          if (history.together) hits++;
        }
      }
      assert.deepEqual(book.same, q(hits, total));
      assert.deepEqual(book.variance.reduce(add), book.gap);
    }
    if (steps.length) {
      for (const [j, well] of wells.entries()) {
        const { top, bottom, full } = layers(steps, j, options);
        assert.deepEqual(full, well.original);
        const incoming = words.filter((p) => p.place === j && p.word.endsWith('1'));
        assert.deepEqual(mul(top, q(1, 2)), incoming.reduce((s, p) => add(s, p.original), q(0)));
        assert.deepEqual(add(top, bottom), mul(q(2), full));
      }
    }
  }
}
assert.throws(() => specks([1], { shared: '01' }), RangeError);
assert.throws(() => specks([1], { strip: [4, 4] }), RangeError);
assert.throws(() => pair([1], 'x', '1'), RangeError);
assert.throws(() => layers([], 4), RangeError);
console.log('Two specks: sittings, strips, dates and layers agree.');
