// Ask three silent instruments at the same paid services. Only after
// checking that history against plain do we let their requests intervene.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { depart } from '../../site/compare/bench.js';
import { compare } from '../../site/compare/compare.js';
import { examples } from '../../site/compare/examples.js';
import { passage, strips } from '../../site/compare/light.js';
import { compile } from '../../site/compare/program.js';

const example = examples['The Ledge Below · three weights'];
const names = ['distance', 'delivered', 'pickup'];
async function listen(id) {
  const source = names.map((w) =>
    `(instrument by-${w} (at contact) (remember aim (weighted-by ${w})) (offer none) (forget on-load))`
  ).join('\n');
  const { group, from } = compile(`${source}
    (painter silent plain (tools by-distance by-delivered by-pickup))
    (compare plain silent (from plain) (on ${id}))`);
  const { bytes, count, w, h } = await passage(id, readFile);
  const n = w * h * 4, at = (i) => bytes.subarray(i * n, (i + 1) * n);
  const [plain, silent] = depart(group, from, w, h, [0, 1, 2, 3, 4].map(at));
  const { brush } = silent.studio, begin = brush.begin;
  const available = [0, 0, 0];
  let all = 0, different = 0;
  brush.begin = function (head, volume) {
    const p = 4 * head.number;
    const memories = this.tools.slots.map(({ memory }, k) => {
      const weight = memory[p + 3];
      if (!weight) return null;
      available[k]++;
      return [0, 1, 2].map((j) => memory[p + j] / weight);
    });
    if (memories.every(Boolean)) {
      all++;
      // The common next aim cancels. Half a count of change in a
      // quarter-share request needs a spread of two counts in the means.
      const spread = [0, 1, 2].map((j) => {
        const c = memories.map((m) => m[j]);
        return Math.max(...c) - Math.min(...c);
      });
      if (Math.max(...spread) >= 2) different++;
    }
    return begin.call(this, head, volume);
  };
  for (let i = 5; i < count; i++) {
    for (const arm of [plain, silent]) arm.advance(at(i - 1), at(i));
    for (const field of ['color', 'height', 'direction']) {
      assert.deepEqual(plain.studio[field], silent.studio[field]);
    }
  }
  const a = plain.account(), b = silent.account();
  assert.deepEqual(a.time, b.time);
  assert.deepEqual(a.rows, b.rows);
  assert.equal(b.tools.uses, 0);
  assert.equal(b.tools.instruments[0].samples, a.totals.contacts);
  console.log(id, 'available', available, 'all', all, 'half a count', different);
  return a;
}

for (const id of Object.keys(strips)) {
  const baseline = await listen(id);
  const live = example.replace('(on the-ledge)', '(on ' + id + ')');
  const gallery = `(compare plain present (from plain) (on ${id}) (require (same budget)))`;
  for (const text of [live, gallery]) {
    const { passed, evidence: { reports, pairs } } = await compare(text, readFile);
    assert.ok(passed);
    assert.deepEqual(reports[0].rows, baseline.rows);
    assert.deepEqual(reports[0].time, baseline.time);
    for (const [i, { alternative, first, final }] of pairs.entries()) {
      const r = reports[i + 1];
      assert.ok(r.totals.uses > 0 && first.rgb);
      const { frame, x, y } = first.rgb;
      console.log(alternative, 'uses', r.totals.uses, 'first RGB', [frame, x, y], 'final', final.rgb);
    }
  }
}
