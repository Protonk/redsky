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
console.log('open RedSky.Hours\n' + cases.join('\n'));
