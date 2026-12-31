import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { Oil } from '@protonk/redsky/oil';

const numbers = readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const [old, young] = numbers.splice(0, 2);
const film = new Oil(4, 1, 'B', undefined, 19);
function dab(i) {
  film.dip([0, 0, 1, 0, 0, 0, 0, 0], 1, 1);
  film.contact(i, 0, 0, 1);
}
dab(0);
dab(2);
film.rest(120);
dab(1);
dab(3);
film.rest(60);

const receipts = numbers.splice(0, 12);
assert.deepEqual(numbers.splice(77 * 3, 12), receipts);
const [light, raw, sensed] = receipts.slice(3, 6);
console.log('gentle pressure', light, 'lifted (coats)', raw, 'felt (coats)', sensed);
for (let i = 0; i < 4; i++) {
  const spot = film.inspect(i);
  assert.deepEqual(spot.mobileNL, [0, 0, 25, 0, 0, 0, 0, 0, 25]);
  assert(Math.abs(spot.freeOilNL / 50 - [old, young][i % 2]) < 1e-14);
  const [pressure, taken, picked] = receipts.splice(0, 3);
  let felt;
  film.contact(i, 0, pressure, 0, 1, {
    contact(_, _moved, _delivered, back) {
      felt = back;
    },
  });
  assert(Math.abs(film.loaded - taken) < 1e-14);
  assert(Math.abs(felt - picked) < 1e-14);
  assert.equal(taken > 0, i === 1 || i === 3);
  assert.equal(felt > 0, picked > 0);
  assert.equal(picked > 0, taken > 1e-10);
  film.lift();
}

// Print studio row zero at the top, reflecting the gallery's bottom-left origin.
// Enlarge each studio site to a square of 16 × 16 pixels.
assert.equal(numbers.length, 2 * 77 * 3);
const left = numbers.splice(0, 77 * 3);
const right = numbers;
// Inspect the foot of each black stroke against the unpainted corner.
const marked = (panel, site) => panel[3 * site] < panel[0];
assert.equal(marked(left, 58), raw > 0);
assert.equal(marked(right, 58), sensed > 0);
assert(marked(left, 60) && marked(right, 60));
const image = ['P3', '352 112', '255'];
for (let y = 0; y < 7; y++) {
  const row = [];
  for (const panel of [left, right]) {
    for (let x = 0; x < 11; x++) {
      const i = 3 * (11 * y + x);
      row.push((panel.slice(i, i + 3).join(' ') + ' ').repeat(16));
    }
  }
  image.push((row.join('\n') + '\n').repeat(16));
}
writeFileSync('mark.ppm', image.join('\n'));
