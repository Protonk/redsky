import { isDeepStrictEqual } from 'node:util';
import assert from 'node:assert/strict';
import { depart } from '../site/compare/bench.js';
import { passage } from '../site/compare/light.js';
import { compile } from '../site/compare/program.js';
import { fork } from '../site/fork.js';
import { Studio } from '../site/studio.js';
import { Workshop } from '../site/studies/workshop.js';
import { readFile } from 'node:fs/promises';

const { group, from, source } = compile(`
  (painter cool proposed (room 12))
  (compare proposed cool (from proposed) (on monkeys-birthday))
`);
const { w, h, bytes, count } = await passage(source, readFile);
const size = w * h * 4;
const at = (i) => bytes.slice(i * size, (i + 1) * size);
const opening = [0, 1, 2, 3, 4].map(at);
const control = new Studio(w, h, 'B', undefined, 19, 'overlap', 'following', 5);
opening.forEach((light, stage) => control.apply(light.slice(), 1 / 15, stage));
const shop = new Workshop(control, 192);
const [warm, cold] = depart(group, from, w, h, opening);
assert.ok(isDeepStrictEqual(warm.studio, control));

const expected = structuredClone(control.surface.rate);
const thermal = 2 ** (8 / 12);
for (let i = 0; i < expected.length; i++) {
  if (control.surface.mobile[i]) expected[i] *= control.surface.thermal / thermal;
  assert.ok(Math.abs(cold.studio.surface.rate[i] - expected[i]) < 1e-14);
}
// Compare through the brush's own reference to the same surface as well.
const cooled = fork(control);
Object.assign(cooled.surface, { temperature: 12, thermal, rate: cold.studio.surface.rate });
// Cooling starts a fresh interval with precisely the oil still free.
cooled.surface.initialFree.set(control.surface.free);
cooled.surface.elapsed.fill(0);
assert.ok(isDeepStrictEqual(cold.studio, cooled));

// A shared mind passes the opening comparison but lets the second painter alter the first.
const [bad, other] = depart(group, from, w, h, opening);
other.studio.mind = bad.studio.mind;
assert.ok(isDeepStrictEqual(bad.studio, control));
for (let i = 5; i < count; i++) {
  shop.apply(at(i - 1));
  shop.apply(at(i - 1));
  for (const arm of [warm, cold, bad, other]) arm.advance(at(i - 1), at(i));
}
assert.ok(isDeepStrictEqual(warm.studio, control));
assert.notDeepEqual(bad.studio.mind, control.mind);
console.log('Checked handover recovery and replay');
