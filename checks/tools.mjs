// A passive tool must leave even the hidden brush and oil state alone.
// A grant to influence the next mixture must leave time and matter accounted for.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { compare, studioDigest, verify } from '../site/compare/compare.js';
import { depart } from '../site/compare/bench.js';
import { compile, compilePainter } from '../site/compare/program.js';
import { passage, strips } from '../site/compare/light.js';
import { fork } from '../site/fork.js';
import { present } from '../site/instrument.js';
import { liftSeconds } from '../site/box.js';
import { Studio } from '../site/studio.js';

// Two different missed colours can buy exactly the same service. A keep
// consumes the gallery reading even though the box and charge stay put.
function purchase(shift) {
  const studio = new Studio(1, 1, 'B', undefined, 19, 'overlap', 'following', 5);
  studio.equip(present);
  const { surface, brush, tools } = studio, [head] = surface.heads;
  const well = brush.box.wells[31], aim = Array.from(well.rgb, Math.round);
  aim[0] += 22;
  brush.resume(head);
  brush.box.draw(well, 1);
  brush.end(head);
  brush.tools = tools;
  if (shift) {
    tools.aim.set([aim[0] + shift, aim[1], aim[2]]);
    tools.contact(0, false, 0, 0, 1);
  }
  const before = head.mass.slice(), tray = surface.tray.slice();
  const price = brush.plan(head, ...aim), request = tools.colour.slice();
  assert.equal(tools.uses, 0);
  brush.begin(head, 2);
  brush.end(head);
  assert.equal(tools.uses, shift ? 1 : 0);
  assert.ok(tools.slots[0].memory.every((x) => x === 0));
  if (shift) {
    assert.equal(price, liftSeconds);
    assert.deepEqual(head.mass, before);
    assert.deepEqual(surface.tray, tray);
  }
  return { price, request, mass: head.mass };
}
const unaided = purchase(0), near = purchase(-48), far = purchase(-88);
assert.notDeepEqual(near.request, far.request);
assert.deepEqual(near.mass, far.mass);
assert.ok(unaided.price > near.price);
assert.notDeepEqual(unaided.mass, near.mass);

// A delivery below the resolution still moves real mass. The hand gets
// zero weight from that channel, even on a simultaneous positive pickup.
{
  const studio = new Studio(1, 1, 'B', undefined, 19, 'overlap', 'following', 5);
  const { surface: f, brush: { box } } = studio;
  studio.equip(compilePainter(`(instrument deposit (at contact)
    (remember aim (weighted-by delivered)))
    (instrument back (at contact) (when pickup) (remember face (weighted-by pickup)))
    (painter test plain (tools deposit back))`));
  const t = studio.tools, [out, back] = t.slots;
  box.draw(box.wells[31], 1);
  const residue = 2 ** -56;
  assert.equal(f.contact(0, 180, 0, residue, 1, t), false);
  assert.ok(f.mobile[0] > 0);
  assert.equal(f.contact(0, 180, 0, 1e-10, 1, t), false);
  assert.equal(out.weight, 0);
  assert.equal(f.contact(0, 180, 0, .1, 1, t), true);
  assert.equal(out.weight, 5);
  assert.equal(f.contact(0, 180, 1, residue, 1, t), true);
  assert.equal(back.samples, 1);
  assert.ok(Math.abs(back.weight - 50 * f.picked) < 1e-12);
  assert.ok(back.weight > 0);
  assert.equal(out.weight, 5);
  assert.equal(out.samples, 1);
}

const hands = `(instrument record (at contact) (when miss)
  (remember aim (weighted-by distance)) (offer none) (forget never))
(instrument all (at contact) (when miss)
  (remember aim (weighted-by distance)) (offer mean-colour (at next-mix)))
(painter watching plain (tools record))
(painter entire plain (tools all))`;
for (const site of Object.keys(strips)) {
  const ghost = await compare(
    `(instrument trace (at contact) (when miss)
    (remember aim (weighted-by delivered)) (offer mean-colour (at next-mix)))
    (instrument lift (at contact) (when miss)
    (remember aim (weighted-by pickup)) (offer mean-colour (at next-mix)))
    (painter observer plain (tools trace lift))
    (compare plain observer (from plain) (on ${site})
      (require (same rgb)) (require (same direction)) (require (same height))
      (require (same samples)) (require (same uses)))`,
    readFile,
  );
  assert.ok(ghost.passed);
  const run = await compare(
    `${hands}
    (compare plain watching present entire (from plain) (on ${site}) (require (same budget)))`,
    readFile,
  );
  assert.ok(run.passed);
  const { reports, pairs } = run.evidence;
  const [plain, passive, live, all] = reports;
  assert.deepEqual(live.rule, present);
  assert.deepEqual(pairs[0].first, {});
  assert.deepEqual(plain.time, passive.time);
  assert.deepEqual(plain.rows, passive.rows);
  assert.equal(passive.totals.uses, 0);
  for (const report of [passive, live, all]) {
    for (const cut of report.intervals) assert.equal(cut.samples, cut.contacts - cut.transfers);
    assert.equal(report.totals.misses, report.tools.samples);
    assert.ok(report.tools.instruments[0].weight >= report.totals.misses);
    assert.equal(report.intervals.reduce((sum, c) => sum + c.uses, 0), report.totals.uses);
  }
  assert.ok(live.totals.uses > 0 && live.totals.uses <= live.totals.samples);
  assert.notEqual(live.film.rgba, plain.film.rgba);
  assert.notEqual(live.film.rgba, all.film.rgba);
  assert.ok(pairs[1].first.rgb.frame > 0);
  const changed = structuredClone(run);
  changed.evidence.reports[2].rule.tools[0].share = 1;
  assert.throws(() => verify(changed, run), /present · tools/);
  console.log(
    site,
    reports.map((r) => r.totals.transfers),
    live.tools.samples,
    'misses,',
    live.tools.uses,
    'uses',
  );
}

const { group, from } = compile(`${hands} (compare plain watching (from plain) (on the-ledge))`);
const { w, h, bytes } = await passage('the-ledge', readFile);
const size = w * h * 4, at = (i) => bytes.subarray(i * size, (i + 1) * size);
const [plain, watching] = depart(group, from, w, h, [0, 1, 2, 3, 4].map(at));
for (let i = 5; i < 14; i++) {
  for (const a of [plain, watching]) a.advance(at(i - 1), at(i));
}
const withoutTools = (studio) => {
  const s = fork(studio);
  delete s.tools;
  delete s.rule;
  for (const h of s.surface.heads) delete h.number;
  return studioDigest(s);
};
assert.equal(await withoutTools(plain.studio), await withoutTools(watching.studio));
const held = watching.account().tools.instruments[0].held;
assert.ok(held.length);
const register = held[0], p = 4 * register.brush;
const memory = watching.studio.tools.slots[0].memory;
assert.deepEqual([...register.sum, register.weight], [...memory.subarray(p, p + 4)]);
const original = memory[p];
register.sum[0]++;
assert.equal(memory[p], original);
const copy = fork(watching.studio);
assert.equal(copy.tools.aim, copy.mind.aim);
assert.equal(copy.tools.face, copy.easel.face);
assert.equal(copy.tools.light, copy.mind.light);
const saved = await studioDigest(watching.studio);
copy.tools.slots[0].memory[0]++;
assert.notEqual(await studioDigest(copy), saved);
assert.equal(await studioDigest(watching.studio), saved);

// A rejected service must leave both observations available. The second
// offer sees the first one's result. Its memory is shared across the room.
copy.equip(compilePainter(`(instrument echo (at contact) (when delivery)
(remember face (weighted-by delivered) (scope room))
(offer mean-colour (at next-mix) (share 1/2)) (forget on-look))
(painter two present (tools unfinished echo))`));
const t = copy.tools, [a, b] = copy.surface.heads;
t.aim.set([0, 30, 60, 0, 80, 110, 140, 0]);
t.face.set([120, 120, 120]);
t.contact(0, false, 0, 0, 1);
t.contact(1, false, 0, 0, 3);
t.contact(0, true, .5, 0, 1);
assert.deepEqual(t.account().instruments.map((d) => d.weight), [4, 25]);
for (let i = 0; i < 2; i++) {
  assert.deepEqual([...t.plan(a, 0, 10, 20)], [67.5, 75, 82.5]);
  assert.deepEqual([...t.plan(b, 0, 10, 20)], [60, 65, 70]);
}
assert.equal(t.uses, 0);
t.load(a);
assert.equal(t.uses, 2);
assert.deepEqual([...t.plan(a, 0, 10, 20)], [60, 65, 70]);
t.look(copy, 1 / 15);
assert.deepEqual([...t.plan(a, 0, 10, 20)], [0, 10, 20]);

for (
  const bad of [
    '(painter x proposed (tools unfinished))',
    '(painter x present (stroke committed))',
    '(painter x plain (tools unfinished unfinished))',
    '(painter x plain (tools ghost))',
    '(painter x plain (span 0))',
    '(painter x plain (wait 1))',
    '(instrument x (at contact) (remember mass))',
    '(instrument x (at contact) (remember aim (scope tree)))',
    '(instrument x (at contact) (remember light) (offer rgb (at screen)))',
    '(instrument x (at contact) (remember light) (offer none (share 1)))',
    '(instrument x (at contact) (remember aim) (offer mean-colour (at next-mix) (share 2)))',
    '(instrument x (at contact) (remember aim (weighted-by flow))) (painter river plain (tools x))',
    '(instrument x (at contact) (remember aim (weighted-by sweep))) (painter river plain (tools x))',
  ]
) {
  assert.throws(() =>
    compile(bad + ' (compare plain ' + (bad.includes('river') ? 'river' : 'present') + ' (on pulse))')
  );
}
assert.deepEqual(compilePainter('(painter unarmed present (tools none))').tools, []);
console.log('Passive state, independent memories, ordered offers, tool limits and replay passed.');
