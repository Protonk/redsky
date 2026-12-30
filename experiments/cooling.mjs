// Either take new readings, or use an explicitly supplied local copy of
// the historical reader. A receipt cannot select a program to import.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import * as current from '../site/compare/compare.js';
import { examples } from '../site/compare/examples.js';

const [flag, directory] = process.argv.slice(2);
if (process.argv.length !== 2 && (flag !== '--original' || !directory || process.argv.length !== 4)) {
  throw Error('Usage: node experiments/cooling.mjs [--original path-to-00b5480]');
}
const reader = directory
  ? await import(pathToFileURL(resolve(directory, 'site/compare/compare.js')).href)
  : current;
const receipt = async (name) => {
  const file = new URL('../docs/sittings/' + name + '.json', import.meta.url);
  return reader.readReceipt(await readFile(file, 'utf8'));
};
const warm = directory
  ? (await receipt('cool-at-opening')).text
  : examples['Monkey’s birthday · cool at opening'];
const cold = warm.replace('(from proposed)', '(from cool)');
const oil = ({ totals }) => (totals['free-oil'] / 1000).toFixed(2);
console.log('Free oil on the support in µL · prepare → paint in °C');
console.log('Passage              19→19  19→12  12→19  12→12');
for (const source of ['monkeys-birthday', 'firline', 'the-ledge']) {
  const run = (text) => reader.compare(text.replace('monkeys-birthday', source), readFile);
  const a = await run(warm), b = await run(cold);
  const rows = [...a.evidence.reports, ...b.evidence.reports];
  assert.equal(a.evidence.input.source, source);
  assert.deepEqual(rows.map((r) => r.rule.room), [19, 12, 19, 12]);
  assert.deepEqual([a, b].map((r) => r.evidence.from.room), [19, 12]);
  assert.deepEqual(a.evidence.input, b.evidence.input);
  console.log(source.padEnd(20), rows.map(oil).join('  '));
}
if (directory) {
  for (const name of ['cool-throughout', 'cool-at-opening']) {
    const saved = await receipt(name);
    const replay = await reader.compare(saved.text, readFile);
    try {
      current.verify(saved, replay);
      console.log(name, '· verified by exact replay');
    } catch (error) {
      console.error(name, '·', error.message);
      process.exitCode = 2;
    }
  }
}
