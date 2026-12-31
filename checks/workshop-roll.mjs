// node checks/workshop-roll.mjs [TAPE.json [INCH.json]]
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { follow, roll } from '../experiments/paper/roll.mjs';

const archive = (name) =>
  JSON.parse(readFileSync(new URL(`../docs/workshop/${name}.json`, import.meta.url), 'utf8'));
const expected = archive('roll');
const inch = archive('inch');
const digest = (v) => createHash('sha256').update(JSON.stringify(v)).digest('hex');
assert.equal(expected.revision, inch.revision);
assert.equal(expected.inchSHA256, digest(inch));

function close(a, b, tolerance = 1e-10) {
  assert.ok(Math.abs(a - b) < tolerance, `${a} vs ${b}`);
}
assert.deepEqual(expected.changes, [2720]);
assert.deepEqual(expected.readings.map((r) => r.frame), [2700, 2715, 2719, 2720, 2760]);
const filmNL = [
  [.000123859969, .028802441963],
  [.024291370506, .031394254957],
  [.031687832166, .031921277811],
  [.033121069529, .032071942780],
  [.085600162799, .034733514965],
];
close(expected.wipedNL + expected.stayedNL, expected.incomingNL);
for (const [i, r] of expected.readings.entries()) {
  for (const [j, mark] of ['wiped', 'stayed'].entries()) {
    const { mobileNL, setNL, filmNL: film, brushNL, wellNL, cardNL, giveNL, takeNL, errorNL, firstFilm } =
      r[mark];
    close(film, filmNL[i][j]);
    close(mobileNL + setNL, film);
    close(giveNL - takeNL - cardNL, film);
    close(film + brushNL + wellNL + cardNL, expected[mark + 'NL']);
    close(r.shares[mark] * expected[mark + 'NL'], film);
    close(errorNL, 0);
    assert.equal(firstFilm, 2700);
    assert.equal(cardNL, 0);
  }
}
close(expected.serviceNL.two.drawnNL, 12.7572315263);
close(expected.serviceNL.three.drawnNL, 12.3301727028);
for (const { drawnNL, loadNL } of Object.values(expected.serviceNL)) {
  close(loadNL - drawnNL, expected.stayedNL);
}

const black = expected.ivoryBlackNL;
close(black.incoming, black.stayed + black.wiped);
close(black.load, black.stayed + black.draws.reduce((sum, d) => sum + d.amount, 0));
close(black.deposit, 50 * inch.first.dip.three.contact.deposit[1]);
assert.deepEqual(expected.threeLessTwoNL.map((r) => r.frame), [2700, 2715, 2760]);
for (const { draw, wipe, give, take, held, film } of expected.threeLessTwoNL) {
  close(give - take, film);
  close(draw - wipe - film, held, 1e-8);
}
assert.deepEqual(expected.threeLessTwoNL.map((r) => r.draw.toFixed(2)), ['-301.73', '486.34', '-181.33']);

// A contact gives and takes at once. Pickup is from the old film even
// when the brush also leaves paint there. Two brushes share the place.
const test = [
  [2700, 'wipe', 8, 94, .965, 0],
  [2700, 'contact', 8, 3, 1, 0],
  [2700, 'draw', 2, 94, .5, 0],
  [2700, 'contact', 2, 3, .5, .25],
];
const first = (tape) => follow(tape, 1, 1).readings[0];
const exchange = first(test);
assert.deepEqual(exchange.shares, { wiped: .25, stayed: .75 });
assert.equal(exchange.wiped.brushNL, .25);
assert.equal(exchange.stayed.brushNL, .25);

// Setting protects the old deposit. The card takes half the new deposit.
const fixed = [...test.slice(0, 2), [2700, 'set', -1, 3, 1, 0], ...test.slice(2), [
  2700,
  'card',
  -1,
  3,
  .5,
  0,
]];
const sample = first(fixed);
assert.deepEqual(sample.shares, { wiped: .125, stayed: 1 });
assert.equal(sample.stayed.setNL, 1);
assert.equal(sample.stayed.takeNL, 0);
assert.equal(sample.wiped.cardNL, .125);

// Repeated draws can exceed the amount of original paint.
const recycled = first([
  test[0],
  [2700, 'draw', 8, 94, 1, 0],
  [2700, 'wipe', 8, 100, 1, 0],
  [2700, 'draw', 2, 100, 1, 0],
  [2700, 'contact', 2, 3, 1, 0],
]);
assert.equal(recycled.wiped.drawNL, 2);
assert.equal(recycled.wiped.filmNL, 1);
assert.equal(recycled.stayed.filmNL, 1);
assert.deepEqual(recycled.shares, { wiped: 1, stayed: 1 });
assert.throws(() => first([...test, [2700, 'contact', 2, 3, 1, 1.01]]));
assert.throws(() => first([...test, [2699, 'contact', 2, 3, 1, 0]]));

const [tape, source, ...extra] = process.argv.slice(2);
assert.ok(extra.length === 0);
if (tape) {
  const { revision, inchSHA256, ...fresh } = roll(tape, source);
  const actualInch = source ? JSON.parse(readFileSync(source, 'utf8')) : inch;
  assert.equal(revision, actualInch.revision);
  assert.equal(inchSHA256, digest(actualInch));
  assert.deepEqual({ ...actualInch, revision: inch.revision }, inch);
  assert.deepEqual({ ...fresh, revision: expected.revision, inchSHA256: expected.inchSHA256 }, expected);
}
console.log(tape ? 'Roll replay and synthetic checks passed' : 'Roll archive and synthetic checks passed');
