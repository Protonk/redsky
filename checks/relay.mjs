// One strip, two flashes. An identical diffuse RGB can hide a real transfer
// and a new wait. Read the costs in the very same hands used by the gallery.
import assert from 'node:assert/strict';
import { speed } from '../site/attention.js';
import { depart } from '../site/compare/bench.js';
import { compare } from '../site/compare/compare.js';
import { compile, compilePainter } from '../site/compare/program.js';
import { rose } from '../site/compare/rose.js';

const text = `(painter owing plain (balance debt) (span 37) (departure together))
(painter sent owing (relay target))
(painter awake sent (wait visible))
(compare owing sent awake (from plain) (on rose)
  (require (same budget)) (ask (same rgb)) (ask (same height)))`;
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-10, a + ' vs ' + b);
const { passed, evidence } = await compare(text);
assert.ok(passed);
for (const { first } of evidence.pairs) {
  assert.equal(first.height.frame, 2);
  assert.equal(first.rgb.frame, 17);
}
const contacts = (r, frame) => r.intervals[frame - 1].contacts;
const { reports } = evidence;
assert.deepEqual(reports.map((r) => contacts(r, 2)), [0, 4, 4]);
assert.deepEqual(reports.map((r) => contacts(r, 17)), [4, 0, 4]);
assert.ok(reports.every((r) => r.totals.debt === 0));
for (const report of reports.slice(1)) {
  assert.equal(report.tools.grants, 1);
  assert.deepEqual(report.tools.lastGrant, { sender: 0, receiver: 1, site: 3, frame: 2 });
}

const { group, from } = compile(text);
function strip(again) {
  const { w, h, bytes } = rose(again);
  const at = (i) => bytes.subarray(i * w * 4, (i + 1) * w * 4);
  const arms = depart(group, from, w, h, [0, 1, 2, 3, 4].map(at));
  return { arms, look: (frame) => arms.forEach((a) => a.advance(at(frame + 3), at(frame + 4))) };
}
{
  // Soundings can re-equip a hand after a long stroke. A subsequent
  // quiet exposure under the new rule can pay only its own duration.
  for (const balance of ['load', 'save']) {
    const { arms, look } = strip(17);
    look(1);
    const studio = arms[0].studio;
    const [sender] = studio.surface.heads;
    near(sender.credit / speed, 1 / 15 - .137);
    studio.equip(compilePainter(`(painter next plain (balance ${balance}))`));
    const { w, bytes } = rose();
    studio.apply(bytes.slice(0, 4 * w), .95 / 15);
    near(sender.credit / speed, 1.95 / 15 - .137);
    near(sender.spent, .137);
  }
}
{
  // Return four seconds later, after the wait has expired.
  const { arms, look } = strip(62);
  const f = arms[1].studio.surface;
  const [sender, helper] = f.heads;
  assert.equal(helper.end, 18);
  look(1);
  near(sender.spent, .137);
  near(sender.credit / speed, 1 / 15 - .137);
  near(helper.spent, .048);
  assert.equal(helper.end, 8);
  assert.ok(helper.ready);
  const mass = sender.mass.slice(), volume = helper.volume;
  look(2);
  near(sender.credit / speed, 2 / 15 - .137);
  assert.deepEqual(sender.mass, mass);
  assert.equal(sender.end, 31);
  // Five millimetres in air, four in contact, no second dip.
  near(helper.spent - .048, 9 / speed);
  assert.equal(helper.end, 6);
  assert.equal(helper.ready, false);
  const left = f.mobile.slice(3, 7).reduce((a, b) => a + b);
  near(left, volume - helper.volume);
  near(left * 50, 21.61897239089012);
  for (let frame = 3; frame <= 62; frame++) look(frame);
  assert.deepEqual(arms.map((a) => contacts(a.account(), 62)), [4, 4, 4]);
}
{
  // Without the overtaken flight the nearest helper cannot afford the
  // entire path. Refusal costs no time, drops no paint and reserves no site.
  const { evidence } = await compare(text.replace('together', 'alone'));
  assert.equal(evidence.reports[1].tools.grants, 0);
  assert.deepEqual(evidence.pairs[0].first, {});
  assert.deepEqual(evidence.reports[1].intervals, evidence.reports[0].intervals);
}
{
  // Shorten the flash to one site. A helper that stayed home can now
  // reach it. The lift costs 8 ms but no next-mix reading was consulted.
  const { group, from } = compile(`(instrument note (at contact)
      (remember aim (scope room)) (offer mean-colour (at next-mix)))
    (painter waiting plain (balance debt) (span 37))
    (painter sent waiting (tools note) (relay target))
    (compare waiting sent (from plain) (on rose))`);
  const { w, h, bytes } = rose();
  const at = (i) => bytes.slice(i * w * 4, (i + 1) * w * 4);
  const [, arm] = depart(group, from, w, h, [0, 1, 2, 3, 4].map(at));
  arm.advance(at(4), at(5));
  const helper = arm.studio.surface.heads[1], short = at(6);
  assert.equal(helper.end, 18);
  assert.equal(helper.spent, 0);
  assert.equal(arm.account().tools.samples, 25);
  short.set(at(0).subarray(12, 24), 12);
  arm.advance(at(5), short);
  assert.equal(helper.end, 6);
  near(helper.spent, .008 + 13 / speed);
  const { tools } = arm.account();
  assert.equal(tools.grants, 1);
  assert.equal(tools.samples, 26);
  assert.equal(tools.uses, 0);
}
{
  // Empty the nearest helper into its own well between looks. A sight
  // relay cannot import the sender's charge, or dip on the recipient's behalf.
  const { arms, look } = strip(17);
  look(1);
  const arm = arms[1], { surface: f, brush } = arm.studio, helper = f.heads[1];
  brush.resume(helper);
  brush.box.wipe(helper.well, 1);
  brush.end(helper);
  look(2);
  assert.equal(arm.account().tools.grants, 0);
  assert.equal(helper.end, 8);
  assert.equal(f.mobile[3], 0);
  assert.equal(arm.studio.mind.visited[3], 0);
}

// A load paid on one look is still there on the next. The same crest
// gives the same mixture under either budget. A changing one does not.
function wave(second) {
  const flat = [75, 150, 105], first = [15, 210, 9];
  const shadow = (rgb) => flat.map((x, i) => Math.round(x - .862 * (rgb[i] - x)));
  function row(one = flat, two = flat) {
    const bytes = new Uint8Array(32);
    const colours = [[165, 165, 150], one, two, flat, flat, flat, flat, flat];
    colours.forEach((rgb, i) => bytes.set([...rgb, 128], 4 * i));
    return bytes;
  }
  const { group, from } = compile(`(painter early plain (balance load))
    (compare plain early (from plain) (on wave))`);
  const arms = depart(group, from, 8, 1, Array.from({ length: 5 }, () => row()));
  let start = row();
  for (const end of [row(first), row(shadow(first), second), row(flat, shadow(second))]) {
    for (const a of arms) a.advance(start, end);
    start = end;
  }
  const ms = arms.map((arm) =>
    arm.account().intervals.map(({ worked }) => Math.round(worked * 1000 / evidence.second))
  );
  assert.deepEqual(ms, [[0, 75, 0], [63, 12, 0]]);
  const [a, b] = arms.map((arm) => arm.studio.surface);
  assert.deepEqual(a.height, b.height);
  return [a.mass, b.mass];
}
assert.deepEqual(...wave([15, 210, 9]));
assert.notDeepEqual(...wave([90, 155, 18]));
console.log('Rose contacts at return: 4/0/4 at one second, 4/4/4 after four.');
