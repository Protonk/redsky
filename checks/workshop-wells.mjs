import assert from 'node:assert/strict';
import { add, q } from '../site/studies/mixing/rational.js';
import { blue, fraction, run, start } from '../site/studies/mixing/wells.js';
const initial = start();
for (
  const [first, second, reading, fresh, total] of [
    [13, 15, '1/2', '1/8', '5/16'],
    [15, 13, '0', '0', '3/16'],
  ]
) {
  const prefix = run(initial, [{ move: first }, { read: 17 }, { move: second }]);
  assert.equal(String(prefix.reading.fraction), reading);
  assert.equal(String(fraction(prefix.wells[17])), '1/4');
  for (const deliver of [true, false]) {
    const full = run(prefix, [{ deliver }, { draw: 17, amount: '3/4' }, { order: 17 }]);
    assert.equal(String(full.brush.original), '3/16');
    assert.equal(String(full.brush.fresh), deliver ? fresh : '1/16');
    assert.equal(String(blue(full.brush)), deliver ? total : '1/4');
    assert.deepEqual(run(full, [{ card: true }]).card, full.brush);
  }
  const exam = run(initial, [{ move: first }, { exchange: [17, 19] }, { move: second }, { read: 17 }, {
    draw: 17,
    amount: '3/4',
  }]);
  assert.equal(String(exam.brush.original), first === 13 ? '0' : '3/8');
}

for (
  const [moves, destinations] of [
    [[14, 14], [4, 18, 18, 8]],
    [[13, 15], [4, 17, 19, 8]],
    [[15, 13], [4, 19, 17, 8]],
    [[13, [17, 19], 15], [4, 19, 19, 10]],
    [[15, [17, 19], 13], [4, 17, 17, 6]],
  ]
) {
  const actions = moves.map((move) => Array.isArray(move) ? { exchange: move } : { move });
  const result = run(initial, actions);
  assert.deepEqual(run(initial, actions, 'paths'), result);
  const counters = result.paths.filter((p) => p.origin === 4);
  assert.deepEqual(counters.map((p) => String(p.original)), Array(4).fill('1/4'));
  const byWord = Object.fromEntries(counters.map((p) => [p.word, p.place]));
  assert.deepEqual(['00', '10', '01', '11'].map((word) => byWord[word]), destinations);
}

const uneven = start({ volumes: ['1/2', '3/2', '1'], origin: 0 });
const mixed = run(uneven, [{ move: 1 }]);
assert.equal(String(fraction(mixed.wells[1])), '1/4');
assert.equal(String(fraction(mixed.wells[0])), '1/3');
const wiped = run(mixed, [{ wipe: 1, amount: '1/3' }]);
assert.equal(String(wiped.rag.original), '1/12');
assert.equal(String(wiped.wells[1].volume), '2/3');
assert.equal(String(mixed.wells[1].volume), '1');

const unobserved = run(initial, [{ move: 13 }, { move: 15 }, { draw: 17, amount: '3/4' }, { order: 17 }]);
assert.equal(unobserved.reading, null);
assert.equal(unobserved.delivered, null);
assert.equal(String(blue(unobserved.brush)), '1/4');
assert.throws(() => run(initial, [{ deliver: false }]), TypeError);
assert.throws(() => run(initial, [{ draw: 4, amount: '5/4' }]), RangeError);
assert.throws(() => run(initial, [{ read: 24 }]), RangeError);
assert.throws(() => run(initial, [{ wipe: 'brush', amount: '-1/4' }]), RangeError);

for (const first of [13, 15]) {
  for (const well of [4, 17, 19]) {
    for (const deliver of [false, true]) {
      const actions = [
        { move: first },
        { read: well },
        { move: 28 - first },
        { deliver },
        { draw: 17, amount: '3/4' },
        { order: 17 },
        { card: true },
        { wipe: 'card', amount: '1/3' },
      ];
      assert.deepEqual(run(initial, actions, 'paths'), run(initial, actions));
    }
  }
}

const sequence = [
  { move: 1 },
  { exchange: [1, 2] },
  { read: 0 },
  { deliver: true },
  { wipe: 2, amount: '1/3' },
  { move: -1 },
  { draw: 1, amount: '1/3' },
  { order: 1 },
  { wipe: 'brush', amount: '1/7' },
  { card: true },
];
for (let i = 0; i <= sequence.length; i++) {
  const prefix = run(uneven, sequence.slice(0, i));
  const result = run(prefix, sequence.slice(i), 'paths');
  assert.deepEqual(result, run(uneven, sequence));
  for (const source of uneven.paths) {
    const parts = result.paths.filter((p) => p.origin === source.origin);
    for (const key of ['volume', 'original', 'fresh']) {
      assert.deepEqual(parts.reduce((sum, p) => add(sum, p[key]), q(0)), source[key]);
    }
  }
}
