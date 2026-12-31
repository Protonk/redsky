import assert from 'node:assert/strict';
import { back, exchanges, forward, mark, pair, purchase } from '../experiments/paper/stencil.mjs';
import { blue, run, start } from '../site/studies/mixing/wells.js';
import { add, q, sub } from '../site/studies/mixing/rational.js';

const orders = [[13, 15], [15, 13]];
const question = mark(17);
const filling = mark(4);
const quarters = question.map((_, i) => [2, 4, 13, 17].includes(i) ? q(1, 4) : q(0));
for (const [first, last] of orders) {
  assert.deepEqual(
    back(question, [{ move: last }]),
    question.map((_, i) => i === 17 || i === 17 - last ? q(1, 2) : q(0)),
  );
  assert.deepEqual(back(question, [{ move: first }, { move: last }]), quarters);
}

// A signed question and uneven filling. Compare each column with a separate
// sitting in the path ledger, then compare the two ways to do the whole sum.
const amounts = [0, '1/4', '2/3', 0, 1, '1/7'];
const signed = [-1, '3/7', 5, 0, 1, -2];
const actions = [{ move: -8 }, { exchange: [1, 4] }, { move: 0 }, { move: 3 }, { exchange: [2, 5] }];
const stencil = back(signed, actions);
assert.deepEqual(pair(stencil, amounts), pair(signed, forward(amounts, actions)));
for (let origin = 0; origin < amounts.length; origin++) {
  const state = start({ origin, volumes: Array(amounts.length).fill(1) });
  const shares = run(state, actions, 'paths').wells.map(blue);
  assert.deepEqual(forward(mark(origin, amounts.length), actions), shares);
  assert.deepEqual(stencil[origin], pair(signed, shares));
}
const stripe = question.map((_, i) => i % 2 ? -1 : 1);
const move = [{ move: 13 }];
assert.deepEqual(back(forward(stripe, move), move), Array(24).fill(q(0)));
assert.throws(() => back(question, [{ read: 17 }]), TypeError);
assert.throws(() => back(question, [{ exchange: [4, 24] }]), RangeError);
assert.throws(() => pair(question, [0]), RangeError);

const best = exchanges(filling, orders, question);
assert.deepEqual(best, [
  { exchange: [2, 4], answers: [q(1, 2), q(0)] },
  { exchange: [17, 19], answers: [q(0), q(1, 2)] },
]);
for (const { exchange, answers } of best) {
  assert.deepEqual(
    orders.map(([first, last]) =>
      run(start(), [{ move: first }, { exchange }, { move: last }]).wells[17].original
    ),
    answers,
  );
}
assert.deepEqual(exchanges(filling, orders, stripe), []);

const sum = question.map((x, i) => add(x, mark(19)[i]));
const difference = question.map((x, i) => sub(x, mark(19)[i]));
const finalLooks = question.map((_, i) => ({ after: 2, question: mark(i), cost: 0 }));
const blind = purchase(orders, 'slip', [...finalLooks, { after: 1, question: sum, cost: 0 }]);
assert.equal(blind.common, null);
assert.equal(blind.cheapest, null);
assert.deepEqual(blind.orders.map((o) => String(o.fresh)), ['1/8', '0']);
assert.deepEqual(blind.brushes.map((b) => String(blue(b))), ['5/16', '3/16']);
const allowed = [{ after: 1, question: difference, cost: 2 }, { after: 1, question, cost: 1 }];
assert.deepEqual(purchase(orders, 'slip', allowed.slice(0, 1)).cheapest.answers, [q(1, 2), q(-1, 2)]);
assert.deepEqual(purchase(orders, 'slip', allowed).cheapest, {
  ...allowed[1],
  cost: q(1),
  answers: [q(1, 2), q(0)],
});
const dip = purchase(orders, 'dip', allowed);
assert.deepEqual(dip.common.fresh, q(1, 16));
assert.equal(dip.cheapest, null);

// Exchange only after a positive halfway reading. Starting at nineteen
// gives zero. Adding blue at four triggers a swap that admits the other blue.
function conditional(paint) {
  const first = { move: 13 }, last = { move: 15 };
  const halfway = forward(paint, [first]);
  const actions = halfway[17].n ? [first, { exchange: [17, 19] }, last] : [first, last];
  return { answer: forward(paint, actions)[17], marks: back(question, actions) };
}
const other = mark(19);
const both = filling.map((x, i) => add(x, other[i]));
assert.deepEqual(conditional(filling).answer, q(0));
assert.deepEqual(conditional(other).answer, q(0));
assert.deepEqual(conditional(both).answer, q(1, 4));
assert.deepEqual(pair(conditional(other).marks, both), q(1, 4));
assert.deepEqual(pair(conditional(filling).marks, other), q(1, 4));
