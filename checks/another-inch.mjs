import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { ask } from '../site/studies/mixing/words.js';
import { another, leaves, trialNote } from '../site/studies/mixing/another.js';

assert.equal(leaves.I.version, 'another/I · 2026-12-31');
assert.equal(leaves.II.version, 'another/II · 2026-12-31');
assert.match(leaves.I.passage, /Dido was right to the drop\. We were a turn late\./);
assert.match(leaves.II.passage, /The last quarter matched the first three\./);
assert.match(leaves.I.caption, /by then/);
assert.match(leaves.I.caption, /Another inch of paper/);
assert.match(leaves.II.caption, /slid it down an inch/);

const sameI = ask(another, { leaf: 'I', word: 'same', question: 'proportion' });
assert.equal(sameI.status, 'alternatives');
assert.deepEqual(sameI.paths.map((path) => path.value), ['1/2', '1/4']);

const sameII = ask(another, { leaf: 'II', word: 'same', question: 'proportion' });
assert.equal(sameII.status, 'alternatives');
assert.deepEqual(sameII.paths.map((path) => path.value), ['1/2', '0', '1/4', '1/4']);

const please = ask(another, { leaf: 'I', word: 'please', reading: 'request', question: 'amount' });
assert.equal(please.status, 'open');
assert.equal(ask(another, { leaf: 'I', word: 'got', question: 'amount' }).paths[0].value, '1/8');
assert.deepEqual(
  ask(another, { leaf: 'II', word: 'got', question: 'amount' }).paths.map((path) => path.value),
  ['1/16', '1/16'],
);

const light = ask(another, { word: 'byThen', reading: 'light', question: 'arrived' });
assert.equal(light.paths[0].value, true);
assert.equal(ask(another, { word: 'byThen', reading: 'light', question: 'oil' }).status, 'open');

const crop = ask(another, { word: 'inch', reading: 'crop', question: 'stone' });
assert.equal(crop.paths[0].value, true);
assert.equal(ask(another, { word: 'inch', reading: 'crop', question: 'buyPaint' }).paths[0].value, 0);
const meter = ask(another, { word: 'inch', reading: 'meter', question: 'buyPaint' });
const record = JSON.parse(readFileSync(new URL('../docs/workshop/inch.json', import.meta.url)));
const { two, three, frame } = record.frames[0];
assert.equal(frame, 2700);
assert.equal(Math.round(record.plate.clocks.paint), 180);
assert.deepEqual([record.meter.rows.two, record.meter.rows.three], [8, 12]);
const nL = (amount) => (50 * amount).toFixed(2);
assert.equal(meter.paths[0].value, Number(nL(three.volume - two.volume)));
const bill = meter.paths[0].english;
for (const run of [two, three]) assert.ok(bill.includes(nL(run.volume) + ' nL'));
for (const name of ['cobalt blue', 'Prussian blue']) {
  const index = record.components.indexOf(name);
  assert.ok(index >= 0);
  assert.ok(bill.includes(nL(three.draw[index] - two.draw[index]) + ' nL'));
}
assert.equal(meter.paths[0].edges[0].source, 'docs/workshop/inch.md');
const stone = ask(another, { word: 'inch', reading: 'meter', question: 'stone' });
assert.match(stone.paths[0].english, /full picture/);
assert.match(light.paths[0].english, /42.4%/);
assert.deepEqual(
  ask(another, { leaf: 'I', word: 'same', question: 'proportion', first: null }).paths.map((p) => p.value),
  sameII.paths.map((p) => p.value),
);

const reversed = ask(another, {
  leaf: 'I',
  word: 'got',
  question: 'amount',
  first: 15,
  delivered: true,
  claim: '1/8',
});
assert.equal(reversed.status, 'contradiction');
assert.equal(reversed.paths[0].value, '0');
assert.match(trialNote({ leaf: 'I', first: 15, delivered: true }), /stock quarter is 0 blue/);
assert.match(leaves.I.passage, /Dido was right to the drop/);

assert.throws(() => ask(another, { leaf: 'III', word: 'same', question: 'proportion' }), RangeError);
