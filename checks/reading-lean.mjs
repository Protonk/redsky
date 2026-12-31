// Read the public painter at accepted services. Only the sampled numbers
// cross into Lean. Keep powers of two so both the average and the offered
// quarter can be represented exactly, and skip any diagonal travel.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { openStudio } from '../site/compare/bench.js';
import { passage, strips } from '../site/compare/light.js';
import { present } from '../site/instrument.js';
import { paintStep } from '../site/simulation.js';

const [tool] = present.tools;
assert.deepEqual([present.tools.length, tool.source, tool.when, tool.weight, tool.scope, tool.forget], [
  1,
  'aim',
  'miss',
  'distance',
  'brush',
  'on-load',
]);
const denominator = 1 / tool.share;
assert.equal(denominator, 4);
const out = ['open RedSky.Reading'];
for (const source of Object.keys(strips)) {
  const { w, h, bytes, count } = await passage(source, readFile);
  const size = w * h * 4, at = (i) => bytes.subarray(i * size, (i + 1) * size);
  const s = openStudio(present, w, h, [0, 1, 2, 3, 4].map(at));
  s.equip(present);
  const t = s.tools;
  const pending = s.surface.heads.map(() => []);
  const sizes = new Set([0, 1, 2]);
  let plan;
  // Observe actual transfers and paths, without consulting the accumulator.
  const press = s.brush.press;
  s.brush.press = function (i, angle, pressure, target, distance) {
    const moved = press.call(this, i, angle, pressure, target, distance);
    if (!moved) pending[t.current].push({ rgb: s.mind.aim.slice(i * 4, i * 4 + 3), distance });
    return moved;
  };
  const consider = t.plan, load = t.load;
  t.plan = function (head, ...aim) {
    const offered = consider.call(this, head, ...aim);
    plan = { head, aim, rgb: [...offered] };
    return offered;
  };
  t.load = function (head) {
    assert.equal(plan.head, head);
    const notes = pending[head.number];
    pending[head.number] = [];
    const n = notes.length;
    if (sizes.has(n) && notes.every((x) => x.distance === 1)) {
      const divisor = n ? denominator * n : 1;
      for (let c = 0; c < 3; c++) {
        const values = notes.toReversed().map(({ rgb, distance }) => '(' + rgb[c] + ', ' + distance + ')');
        const top = plan.rgb[c] * divisor;
        assert.ok(Number.isSafeInteger(top) && top >= 0);
        const sum = notes.reduce((a, x) => a + x.rgb[c], 0);
        assert.equal(top, n ? (denominator - 1) * n * plan.aim[c] + sum : plan.aim[c]);
        out.push(
          `example : offer (remember [${values.join(', ')}]) ${
            plan.aim[c]
          } ${denominator} = (${top}, ${divisor}) := by decide`,
        );
      }
      sizes.delete(n);
    }
    plan = null;
    load.call(this, head);
  };
  for (let i = 5; i < count && sizes.size; i++) s.apply(at(i), paintStep);
  assert.equal(sizes.size, 0, source);
}
console.log(out.join('\n'));
