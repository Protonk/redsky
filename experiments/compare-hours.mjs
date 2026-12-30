// Feed readings, never program text, to Lean core under the pinned toolchain.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { compare } from '../site/compare/compare.js';

const cases = [];
for (const [site, n] of [['pulse', 1], ['the-ledge', 384]]) {
  const { evidence } = await compare(
    `
    (painter twice present (stroke committed) (rate 2) (places 1/2))
    (painter thrice present (stroke committed) (rate 3) (places 1/3))
    (compare present twice thrice (on ${site} 1) (ask (same budget)))
  `,
    readFile,
  );
  const { interval, second, pairs, reports } = evidence;
  assert.equal(interval, 200_000);
  assert.equal(second, 3_000_000);
  assert.equal(reports[0].time.available, interval * n);
  for (const [i, r] of [2, 3].entries()) {
    const { places, looks, brushes, time: { available }, totals } = reports[i + 1];
    const [{ met, field, values }] = pairs[i].answers;
    assert.equal(looks, r);
    assert.equal(brushes, n);
    assert.equal(field, 'budget');
    assert.equal(typeof met, 'boolean');
    assert.ok([places, available].every(Number.isSafeInteger));
    assert.equal(totals.budget, available / second);
    assert.deepEqual(values, [n * interval / second, totals.budget]);
    cases.push(`
example :
    allowance ${n} ${r} = ${r} * ${places} ∧
    ${available} = allowance ${n} ${r} * ${interval} ∧
    ${met} = decide (allowance ${n} ${r} = ${n}) := by
  rw [show decide (allowance ${n} ${r} = ${n}) = decide (${r} ∣ ${n}) from
    decide_eq_decide.mpr (same_budget ${n} ${r} (by decide))]
  decide`);
  }
}
// Keep the binary fractions in the gallery's actual reading. Every
// binary64 value here is at least one tick, so multiplying by 2^52
// shifts the exponent without rounding any of its significand.
const { evidence } = await compare(
  '(compare present proposed (on the-ledge 2) (require (same budget)) (ask (within budget)))',
  readFile,
);
const [same, within] = evidence.pairs[0].answers;
assert.ok(same.met && !within.met);
const cut = evidence.reports[0].intervals[1];
assert.deepEqual(within.witness, { painter: 'present', ...cut });
assert.equal(cut.available, 384 * evidence.interval);
assert.equal(cut.brought, evidence.reports[0].intervals[0].carried);
const scale = 2 ** 52;
function units(x) {
  assert.ok(Number.isFinite(x) && x >= 1);
  return BigInt(x * scale);
}
const { available, worked, idle, brought, carried } = cut;
cases.push(`
example : ${units(carried)} < ${units(brought)} := by
  exact draws_credit (work := ${units(worked)}) (idle := ${units(idle)})
    (fresh := ${units(available)}) (tolerance := ${scale}) (by decide) (by decide)

example (xs : List Span) (h : total Span.places xs = ${available}) :
    total occupied xs * ${scale} < ${units(worked)} :=
  outside_capacity (by decide) xs h`);
console.log('open RedSky.Hours\n' + cases.join('\n'));
