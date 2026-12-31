import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ask, beach, bluePassage } from '../site/studies/mixing/words.js';

const record = readFileSync(new URL('../docs/return.md', import.meta.url), 'utf8');
const caption = { word: 'cut', question: 'crown' };
const result = ask(beach, caption);
assert.equal(result.status, 'alternatives');
assert.deepEqual(result.paths.map((path) => path.value), [0, 42.4]);
for (const [question, patch] of [['crown', 'Upper crown'], ['beach', 'Open beach']]) {
  const row = record.split('\n').find((line) => line.startsWith('| ' + patch + ' |'));
  const loss = parseFloat(row.split('|')[3]);
  const observation = ask(beach, { word: 'it', reading: 'return', question, claim: loss });
  assert.equal(observation.status, 'answered');
  assert.equal(observation.paths[0].value, loss);
  assert.equal(observation.paths[0].edges.length, 2);
  assert.ok(observation.paths[0].edges.every((edge) => edge.conditions && edge.source));
}
assert.equal(ask(beach, { ...caption, reading: 'crop', claim: 42.4 }).status, 'contradiction');
for (const question of ['deposit', 'viewer']) {
  assert.equal(ask(beach, { ...caption, reading: 'return', question, claim: 0 }).status, 'open');
}
assert.throws(() => ask(beach, { ...caption, reading: 'unknown' }), RangeError);

const held = ask(bluePassage, { word: 'heldBlue', question: 'fromFour' });
assert.equal(held.status, 'answered');
assert.deepEqual(held.paths.map((path) => path.value), ['3/16']);
assert.match(held.paths[0].english, /well 4/);
assert.ok(held.paths[0].edges.every((edge) => edge.conditions && edge.source));

const twoBlues = ask(bluePassage, { word: 'blue', question: 'fromFour' });
assert.deepEqual(twoBlues.paths.map((path) => path.reading), ['heldBlue', 'orderedBlue']);
assert.deepEqual(twoBlues.paths.map((path) => path.value), ['3/16', '0']);
assert.equal(ask(bluePassage, { word: 'orderedBlue', question: 'freshOrderFromFour' }).paths[0].value, '0');
const supply = ask(bluePassage, { word: 'that', question: 'sameSupply' });
assert.equal(supply.paths[0].value, false);
assert.equal(ask(bluePassage, { word: 'that', question: 'sameColour' }).paths[0].value, true);
assert.equal(
  ask(bluePassage, { word: 'that', question: 'sameSupply', first: 15, delivered: true }).status,
  'open',
);

const more = ask(bluePassage, { word: 'more', question: 'purchase', first: 13, delivered: true });
assert.equal(more.paths[0].value, '1/8');
assert.equal(
  ask(bluePassage, {
    word: 'rest',
    reading: 'restCapacity',
    question: 'restOfIt',
    first: 13,
    delivered: true,
  }).paths[0].value,
  '1/8',
);
assert.match(
  ask(bluePassage, { word: 'rest', reading: 'restCapacity', question: 'restOfIt' }).paths[0].english,
  /1\/8 blue and 1\/8 clear/,
);
assert.equal(
  ask(bluePassage, { word: 'rest', reading: 'restOriginal', question: 'restOfOriginal' }).paths[0].value,
  '13/16',
);

const changedMove = ask(bluePassage, { word: 'more', question: 'purchase', first: 15, delivered: true });
assert.equal(changedMove.paths[0].value, '0');
assert.equal(changedMove.paths[0].status, 'answered');
assert.equal(
  ask(bluePassage, { word: 'more', question: 'more', first: 15, delivered: true }).paths[0].value,
  false,
);
assert.equal(
  ask(bluePassage, { word: 'that', question: 'sameColour', first: 15, delivered: true }).status,
  'open',
);
assert.equal(
  ask(bluePassage, { word: 'more', question: 'purchase', first: 15, delivered: true, claim: '1/16' }).status,
  'contradiction',
);

const unknownDelivery = ask(bluePassage, { word: 'more', question: 'purchase', first: 15, delivered: null });
assert.equal(unknownDelivery.status, 'alternatives');
assert.deepEqual(unknownDelivery.paths.map((path) => path.value), ['0', '1/16']);
assert.match(unknownDelivery.paths[0].edges[2].relation, /reading was 0/);
assert.match(unknownDelivery.paths[0].edges[2].conditions, /Order source: slip; fresh-blue amount: 0/);
assert.match(unknownDelivery.paths[1].edges[2].conditions, /Order source: well; fresh-blue amount: 1\/16/);
const counterfactual = ask(bluePassage, {
  word: 'more',
  question: 'lostSlipPurchase',
  first: 15,
  delivered: true,
});
assert.equal(counterfactual.paths[0].value, '1/16');
assert.match(counterfactual.paths[0].english, /If the slip were lost/);
const missingDelivery = ask(bluePassage, { word: 'that', question: 'delivery', delivered: null });
assert.equal(missingDelivery.status, 'open');
assert.equal(missingDelivery.paths[0].value, null);
assert.equal(
  ask(bluePassage, { word: 'that', question: 'delivery', delivered: false }).paths[0].value,
  false,
);
assert.equal(ask(bluePassage, { word: 'that', question: 'purchase' }).status, 'open');
assert.throws(() => ask(bluePassage, { word: 'more', question: 'missing' }), RangeError);
