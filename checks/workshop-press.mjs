import assert from 'node:assert/strict';
import { best, press, windowFor } from '../experiments/paper/press.mjs';
import { probe } from '../experiments/paper/afterimage.mjs';

const { open, close } = windowFor();
assert.equal(open.toFixed(6), '41.367231');
assert.equal(close.toFixed(6), '903.627363');
assert.equal(windowFor(.08), null);
assert.equal(windowFor(1).close, close);
const fixed = windowFor(.1);
assert.equal(fixed.open.toFixed(6), '51.952115');
assert.equal(fixed.close.toFixed(6), '111.952115');
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-10);
for (const pressure of [.08, .1, .5, .65, 1]) {
  const interval = windowFor(pressure);
  const dates = [
    0,
    60,
    120,
    900,
    ...(interval ? [interval.open, interval.close].flatMap((t) => [t - .001, t + .001]) : []),
  ];
  for (const date of dates) {
    const pair = press(date, pressure);
    const [old, young] = pair.map((x) => x.receipt.liftNL);
    assert.equal(old === 0 && young > 0, !!interval && interval.open <= date && date < interval.close);
    assert.deepEqual(
      pair.map(({ receipt, reading }) => ({ liftNL: receipt.liftNL, nextRGB: reading })),
      probe(date, pressure),
    );
    for (const { account, receipt } of pair) {
      assert.equal(receipt.seconds, .016);
      near(account.reduce((sum, row) => sum + row.cardNL, 0), receipt.liftNL);
      account.forEach(({ lostNL, cardNL, errorNL }, j) => {
        near(lostNL, cardNL);
        near(cardNL, receipt.massNL[j]);
        near(errorNL, 0);
      });
    }
  }
}

const card = .016;
assert.equal(best(0, card, 1), null);
assert.equal(best(0, card + open, 1), null);
assert.equal(fixed.includesOpen, true);
assert.equal(windowFor().includesOpen, false);
for (const [arrival, price] of [[0, 1], [10, 2], [fixed.open, 1]]) {
  const budget = card + price * (fixed.open - arrival);
  const witness = best(arrival, budget, price, .1);
  assert.equal(witness.seconds, fixed.open);
  assert.equal(witness.cost, budget);
  assert.equal(witness.boundary, true);
  assert.deepEqual(witness.liftNL, press(fixed.open, .1).map((x) => x.receipt.liftNL));
  assert.ok(witness.liftNL[0] > 0 && witness.liftNL[0] < 1e-12);
  assert.ok(witness.liftNL[1] > 1);
  assert.equal(best(arrival, budget - 1e-12, price, .1), null);
  const interior = best(arrival, budget + .001, price, .1);
  assert.equal(interior.boundary, false);
  assert.equal(interior.liftNL[0], 0);
  assert.ok(interior.liftNL[1] > 0);
}
assert.equal(best(fixed.close, card, 0, .1), null);
assert.equal(best(0, card, 0, 0), null);
assert.equal(best(0, card, 0, .08), null);
assert.equal(best(0, card, 0).cost, card);
assert.equal(best(open, card, 1), null);
assert.equal(best(open, card, 0).boundary, false);
assert.equal(best(10, card + 2 * (open - 10), 2), null);
assert.equal(best(0, card + windowFor(1).open, 1, 1).liftNL[0], 0);
assert.throws(() => best(0, card, -1), RangeError);
assert.throws(() => windowFor(1.01), RangeError);
assert.equal(best(60, card - .001, 0), null);
assert.equal(best(close, card, 0), null);
assert.equal(best(120, card, 0, .1), null);
assert.equal(best(60, card, 1, .1).seconds, 60);
assert.equal(best(0, card, 0, .1).cost, card);
assert.ok(best(0, card + 60, 1, .1).cost <= card + 60);
assert.ok(best(0, card + 42, 1).seconds < 42);
assert.equal(best(0, card + 42, 1, .1), null);
assert.equal(best(900, card, 1).seconds, 900);
console.log('Rose madder · dates in seconds', fixed, windowFor());
