import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { depart } from '../site/compare/bench.js';
import { compare, studioDigest, verify } from '../site/compare/compare.js';
import './handover.mjs';
import { examples } from '../site/compare/examples.js';
import { passage } from '../site/compare/light.js';
import { compile, places } from '../site/compare/program.js';
import { paintStep } from '../site/simulation.js';
import { settingsFrom } from '../site/settings.js';
import { makeFilm } from '../site/studio.js';
import { interval, second, Workshop } from '../site/studies/workshop.js';

const run = (text, observe) => compare(text, readFile, observe);
const [ledge, firline, birthday, pulse, throughout, opening] = Object.values(examples);
const [present, proposed] = compile(ledge).group;
const settings = settingsFrom();
assert.equal(interval / second, paintStep);
assert.equal(present.rate, settings.rates.paint);
assert.equal(present.stroke, 'exposure');
assert.equal(proposed.stroke, 'committed');
for (let heads = 1; heads <= 2304; heads++) {
  assert.equal(proposed.rate * places(proposed.places, heads), heads + heads % 2);
}

// Check actual gallery film construction and Study IX's start-of-interval
// exposures independently of the comparison runner on a common recording.
const { bytes, w, h } = await passage('the-ledge', readFile);
const light = (i) => bytes.subarray(i * w * h * 4, (i + 1) * w * h * 4);
const films = [0, 1].map(() =>
  makeFilm(
    w,
    h,
    settings.mode,
    settings.budget,
    settings.hand,
    settings.studioTemperature,
    settings.reach,
    settings.prime,
  )
);
for (let i = 0; i < 5; i++) for (const s of films) s.apply(light(i), paintStep, i);
const work = new Workshop(films[1], 192);
const recorded = await run(ledge, (t, views) => {
  if (t) {
    films[0].apply(light(4 + t), paintStep);
    work.apply(light(3 + t));
    work.apply(light(3 + t));
  }
  for (const [i, f] of films.entries()) {
    for (const field of ['color', 'height', 'direction']) assert.deepEqual(views[i][field], f[field]);
    // An observer has no access to mutable painting state.
    views[i].color.fill(0);
  }
});
const { reports, pairs: [pair] } = recorded.evidence;
assert.ok(recorded.passed);
assert.deepEqual(reports.map((r) => r.totals.budget), [1536, 1536]);
assert.deepEqual(reports[1].time, { ...work.ledger(), credit: 0 });
assert.deepEqual(pair.answers.map((a) => a.met), [true, false]);
assert.equal(pair.first.rgb.frame, 1);
assert.deepEqual(recorded, await run(ledge));
const reversed = await run('(compare proposed present (on the-ledge))');
assert.deepEqual(reversed.evidence.reports, reports.toReversed());
assert.deepEqual(reversed.evidence.pairs[0].first.rgb.values, pair.first.rgb.values.toReversed());
assert.equal((await run(firline)).evidence.pairs.length, 2);
assert.ok((await run(birthday)).evidence.pairs[0].first.height);

// The short clock looks only at the start of each pair. Odd cuts
// include the whole look, exactly as in the long workshop sitting.
const clocks = examples['The Ledge Below · three clocks'];
const short = await run(clocks.replace('the-ledge)', 'the-ledge 4)'));
assert.ok(short.passed);
assert.deepEqual(short.evidence.reports.map((r) => r.looks), [2, 4, 8]);
const half = short.evidence.reports[0];
for (const i of [1, 3]) {
  assert.equal(half.intervals[i].available, 0);
  assert.equal(half.intervals[i].worked, 0);
}
const odd = await run(clocks.replace('the-ledge)', 'the-ledge 3)'));
assert.ok(!odd.passed);
assert.equal(odd.evidence.reports[0].looks, 2);
assert.deepEqual(half.film, odd.evidence.reports[0].film);

const clone = '(painter twin proposed) (compare proposed twin (on firline 3) (require (same rgb)))';
const matched = await run(clone);
assert.ok(matched.passed);
assert.deepEqual(matched.evidence.pairs[0].first, {});
assert.deepEqual(matched.evidence.reports[0].film, matched.evidence.reports[1].film);
const altered = await run(clone.replace('twin proposed)', 'twin proposed (ground 0) (room 25))'));
assert.equal(altered.passed, false);
assert.equal(altered.evidence.pairs[0].first.rgb.frame, 0);

// A single place can't be halved. Identical colour can hide different oil.
const tiny = await run(pulse);
assert.deepEqual(tiny.evidence.pairs[0].answers.map((a) => a.met), [false, true, false]);
const strict = await run(pulse.replace('ask', 'require'));
assert.ok(tiny.passed && !strict.passed);
assert.deepEqual(tiny.evidence, strict.evidence);
assert.ok((await run(await readFile(new URL('../docs/compare.lisp', import.meta.url), 'utf8'))).passed);

// The two questions differ only in whether the room was cold during preparation.
const recipe = await run(throughout), shared = await run(opening);
assert.equal(throughout, opening.replace('  (from proposed)\n', ''));
assert.deepEqual(shared.evidence.from, proposed);
assert.equal(recipe.evidence.handover, undefined);
assert.deepEqual(shared.evidence.reports[0], recipe.evidence.reports[0]);
assert.equal(recipe.evidence.pairs[0].first.rgb.frame, 0);
assert.ok(shared.evidence.pairs[0].first.rgb.frame > 0);
assert.equal(recipe.evidence.pairs[0].answers[1].met, false);
assert.equal(shared.evidence.pairs[0].answers[1].met, true);
assert.ok((await run(opening.replace('(ask (more', '(require (more'))).passed);
assert.deepEqual(shared.evidence.handover.studios.map((s) => s.length), [64, 64]);
const different = structuredClone(shared);
different.evidence.handover.studios[0] = 'changed';
assert.throws(
  () => verify(different, shared),
  /Readings and verdicts agree.*Material accounts agree.*Final film digests agree.*handover studio digests differ · proposed.*closing studio digests agree/,
);
const mixed = structuredClone(different);
mixed.evidence.reports[1].rows[0].cup += 1e-9;
mixed.evidence.reports[1].film.direction = 'changed';
assert.throws(
  () => verify(mixed, shared),
  /Readings and verdicts agree.*Material accounts differ.*film digests differ · cool direction.*handover studio digests differ/,
);
mixed.evidence.handover.frame = 1;
assert.throws(() => verify(mixed, shared), /Readings and verdicts differ/);
const verdict = structuredClone(different);
verdict.passed = !verdict.passed;
assert.throws(() => verify(verdict, shared), /Readings and verdicts differ/);
different.evidence.input.sha256 = 'changed';
assert.throws(() => verify(different, shared), /input/);
different.evidence.from.room = 17;
assert.throws(() => verify(different, shared), /room 17 → 19/);
const control = await run('(compare present proposed (from present) (on pulse))');
assert.equal(control.evidence.handover.studios[0], control.evidence.handover.studios[1]);
const memory = new Float32Array([1, -Infinity]);
assert.notEqual(await studioDigest([memory, memory]), await studioDigest([memory, memory.slice()]));

// A matched budget can hide a burst paid for at an earlier cut.
const flash = examples['The Ledge Below · second exposure'];
const two = await run(flash);
const [gallery, workshop] = two.evidence.reports;
const [same, within] = two.evidence.pairs[0].answers;
assert.ok(two.passed && same.met && !within.met);
const cut = gallery.intervals[1];
assert.deepEqual(within.witness, { painter: 'present', ...cut });
assert.equal(cut.brought, gallery.intervals[0].carried);
assert.ok(cut.worked > cut.available && cut.worked <= cut.available + cut.brought);
assert.ok(cut.transfers > workshop.intervals[1].transfers);
assert.ok(gallery.totals.transfers < workshop.totals.transfers);
assert.ok(workshop.intervals.every((c) => !c.brought && !c.carried && c.worked + c.idle === c.available));
assert.deepEqual(two.evidence.reports.map((r) => r.intervals), reports.map((r) => r.intervals.slice(0, 2)));
const bounded = flash.replace('ask', 'require');
assert.equal((await run(bounded)).passed, false);
assert.ok((await run(bounded.replace('the-ledge 2', 'the-ledge 1'))).passed);
assert.equal((await run(bounded.replace('present proposed', 'proposed present'))).passed, false);
const warming = await run(examples['Monkey’s birthday · warm at opening']);
const [heated, kept] = warming.evidence.reports;
assert.deepEqual([shared, warming].map((r) => r.evidence.from.room), [19, 12]);
assert.deepEqual([...shared.evidence.reports, heated, kept].map((r) => r.rule.room), [19, 12, 19, 12]);
assert.deepEqual(shared.evidence.input, warming.evidence.input);
assert.deepEqual(kept, recipe.evidence.reports[1]);
assert.ok(heated.totals.resisted > heated.totals.transfers);
assert.ok(heated.totals.resisted > 2 * shared.evidence.reports[0].totals.resisted);
for (const r of [...reports, heated, kept]) {
  for (const key of ['transfers', 'contacts', 'resisted']) {
    assert.equal(r.intervals.reduce((total, c) => total + c[key], 0), r.totals[key]);
  }
  assert.ok(r.intervals.every((c) => c.resisted <= c.contacts - c.transfers));
}
const missing = structuredClone(two);
missing.evidence.reports[0].intervals.pop();
assert.throws(() => verify(missing, two), /Readings and verdicts differ/);
for (
  const bad of [
    '(compare present (on pulse))',
    '(compare present present (on pulse))',
    '(compare present proposed (on pulse 3))',
    '(compare present proposed (on wrong))',
    '(compare present proposed (on pulse) (on pulse))',
    '(compare present proposed (on pulse) (from unknown))',
    '(compare present proposed (on pulse) (from present proposed))',
    '(compare present proposed (on pulse) (from present) (from proposed))',
    '(painter wood present (ground 0)) (compare present wood (from present) (on pulse))',
    '(painter sq proposed (reach square)) (compare present proposed (from sq) (on pulse))',
    '(compare present proposed (on pulse) (ask (more rgb)))',
    '(compare present proposed (on pulse) (ask (within contacts)))',
    '(compare present proposed (on pulse) (require (same rgb) ignored))',
    '(painter proposed present) ' + pulse,
    '(painter x unknown) ' + pulse,
    '(painter x present (rate 2)) ' + pulse,
    '(painter x present (places 1/2)) ' + pulse,
    '(painter y proposed (rate 2) (rate 1)) ' + pulse,
    '(painter y proposed (__proto__ 1)) ' + pulse,
    '(painter y proposed (rate 1.2)) ' + pulse,
    '(painter y proposed (rate 1/2 1)) ' + pulse,
    '(painter y plain (rate 1/2)) ' + pulse,
    '(painter y proposed (places 1/0)) ' + pulse,
    '(painter y proposed (site the-ledge)) ' + pulse,
    '(eval js) ' + pulse,
    pulse + ' )',
    pulse + '(',
  ]
) await assert.rejects(run(bad));

// A wet canvas alone cannot tell us what the admitted brush will do next.
{
  const text = '(painter slow proposed (rate 1) (places 1/8)) (compare plain slow (on rose 2))';
  const { group, source } = compile(text);
  const input = await passage(source);
  const n = 4 * input.w * input.h;
  const at = (i) => input.bytes.subarray(n * i, n * (i + 1));
  const [, arm] = depart(group, null, input.w, input.h, [0, 1, 2, 3, 4].map(at));
  arm.advance(at(4), at(5));
  arm.advance(at(5), at(6));
  const result = await run(text);
  const report = result.evidence.reports[1];
  assert.equal(report.closing, await studioDigest(arm.closing));
  const wet = await studioDigest(arm.studio);
  arm.closing.events[0].target = 0;
  assert.equal(await studioDigest(arm.studio), wet);
  const change = structuredClone(result);
  change.evidence.reports[1].closing = await studioDigest(arm.closing);
  assert.throws(() => verify(change, result), /closing studio/);
}

const cmd = fileURLToPath(new URL('../tools/compare.mjs', import.meta.url));
function cli(code, args, input) {
  const result = spawnSync(process.execPath, [cmd, ...args], { encoding: 'utf8', input });
  assert.equal(result.status, code, result.stdout + result.stderr);
  if (code === 2) assert.equal(result.stdout, '');
  return result.stdout;
}
const saved = cli(0, ['--json', pulse]);
assert.deepEqual(JSON.parse(saved), tiny);
const verifyArgs = ['--verify', '-'];
const legacy = structuredClone(tiny);
for (const format of [1, 2]) {
  legacy.evidence.format = format;
  cli(2, verifyArgs, JSON.stringify(legacy, null, 2));
}
const other = structuredClone(tiny);
other.evidence.reports[0].closing = 'x';
assert.throws(() => verify(other, tiny), /closing studio/);
cli(2, verifyArgs, 'null');
cli(0, verifyArgs, saved);
cli(1, [...verifyArgs, strict.text], saved);
cli(2, [...verifyArgs, pulse.replace('same budget', 'more budget')], saved);
cli(2, verifyArgs, saved.replace('"passed": true', '"passed": false'));
cli(2, verifyArgs, saved.replace('"contacts": 1', '"contacts": 99'));
cli(2, ['(compare unknown present (on pulse))']);
console.log('Gallery, workshop, three recordings, isolation, clock limits, policy and replay passed.');
