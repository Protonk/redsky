import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { passages, studios, unpack, windowSites } from '../site/studies/deal.js';

const directory = 'site/studies/records/eighth/the-ledge';
const film = (name) => gunzipSync(readFileSync(`${directory}/${name}`));
const sites = windowSites(passages['the-ledge'][0]);
const joinA = film('join-0.bin');
const joinB = film('join-1.bin');
assert.equal(sites.length, 540);
assert.equal(sites[0], 51727);
assert.equal(sites.at(-1), 58284);

const ordinary = [];
const released = [];
for (const studio of studios) {
  const opening = studio[0] === 'A' ? joinA : joinB;
  const firstOrdinary = unpack(film(`${studio}A-1.bin`), opening.slice());
  const firstReleased = unpack(film(`${studio}B-1.bin`), firstOrdinary.slice());
  ordinary.push(firstOrdinary);
  released.push(firstReleased);
}

const matrix = studios.map((_, i) =>
  studios.map((_, j) => {
    let count = 0;
    for (const site of sites) {
      const p = 3 * site;
      if (
        ordinary[i][p] === released[j][p] && ordinary[i][p + 1] === released[j][p + 1] &&
        ordinary[i][p + 2] === released[j][p + 2]
      ) count++;
    }
    return count;
  })
);
const total = (values) => values.reduce((sum, value) => sum + value, 0);
const diagonal = total(matrix.map((row, i) => row[i]));
const allCells = total(matrix.flat());
assert.equal(diagonal, 4217);
assert.equal(allCells, 17010);

// Sum the best address-local triple matches. This permits plates to be cut
// apart, so it is an upper bound on every whole-plate assignment.
let addressBound = 0;
for (const site of sites) {
  const counts = [ordinary, released].map((plates) => {
    const result = new Map();
    for (const plate of plates) {
      const p = 3 * site;
      const key = `${plate[p]},${plate[p + 1]},${plate[p + 2]}`;
      result.set(key, (result.get(key) ?? 0) + 1);
    }
    return result;
  });
  for (const [key, count] of counts[0]) addressBound += Math.min(count, counts[1].get(key) ?? 0);
}

let best = -Infinity;
let worst = Infinity;
const optimum = [];
const minimum = [];
const permutation = [];
const used = new Set();
function visit(row, score) {
  if (row === studios.length) {
    const entry = { score, permutation: permutation.slice() };
    if (score > best) {
      best = score;
      optimum.length = 0;
    }
    if (score === best) optimum.push(entry);
    if (score < worst) {
      worst = score;
      minimum.length = 0;
    }
    if (score === worst) minimum.push(entry);
    return;
  }
  for (let column = 0; column < studios.length; column++) {
    if (used.has(column)) continue;
    used.add(column);
    permutation.push(column);
    visit(row + 1, score + matrix[row][column]);
    permutation.pop();
    used.delete(column);
  }
}
visit(0, 0);
assert.equal(best, diagonal);
assert.equal(best, addressBound);
assert.equal(worst, 64);
assert.equal(optimum.length, 4);
const formatBinding = ({ permutation: columns }) =>
  columns.map((column, row) => `${studios[row]}→${studios[column]}`).join(' ');
const wrongNames = optimum.map(({ permutation: columns }) =>
  columns.reduce((count, column, row) => count + Number(column !== row), 0)
);
assert.equal(Math.max(...wrongNames), 4);
const optimalBindings = new Set(optimum.map(({ permutation: columns }) => columns.join('')));
assert.deepEqual(optimalBindings, new Set(['01234567', '21034567', '01234765', '21034765']));
const freeOfFixedPoints = optimum.filter(({ permutation: columns }) =>
  columns.every((column, row) => column !== row)
);

const equalTriples = (left, right) => {
  let equal = 0;
  for (const site of sites) {
    const p = 3 * site;
    if (
      left[p] === right[p] && left[p + 1] === right[p + 1] && left[p + 2] === right[p + 2]
    ) equal++;
  }
  return equal;
};
const tiedPlateEquality = {
  releasedAaaAba: equalTriples(released[0], released[2]),
  releasedBabBbb: equalTriples(released[5], released[7]),
};
assert.deepEqual(tiedPlateEquality, { releasedAaaAba: 539, releasedBabBbb: 540 });

// Recount the four-shop example on the cards page: two fixed corners per shop.
const monday = ['RR', 'RB', 'BR', 'BB'];
const tuesday = ['BR', 'RB', 'BB', 'RR'];
const cardMatrix = monday.map((left) =>
  tuesday.map((right) => [...left].filter((mark, corner) => mark === right[corner]).length)
);
assert.deepEqual(cardMatrix, [
  [1, 1, 0, 2],
  [0, 2, 1, 1],
  [2, 0, 1, 1],
  [1, 1, 2, 0],
]);
let cardBest = -Infinity;
let cardWorst = Infinity;
function visitCards(row, score, usedCards = new Set()) {
  if (row === monday.length) {
    cardBest = Math.max(cardBest, score);
    cardWorst = Math.min(cardWorst, score);
    return;
  }
  for (let column = 0; column < tuesday.length; column++) {
    if (usedCards.has(column)) continue;
    usedCards.add(column);
    visitCards(row + 1, score + cardMatrix[row][column], usedCards);
    usedCards.delete(column);
  }
}
visitCards(0, 0);
assert.equal(cardMatrix.reduce((sum, row, i) => sum + row[i], 0), 4);
assert.equal(cardBest, 8);
assert.equal(cardWorst, 0);
assert.equal((2 / 4) ** 2 + (2 / 4) ** 2, 1 / 2);

console.log(`addresses: ${sites.length}, first=${sites[0]}, last=${sites.at(-1)}`);
console.log(`matrix row AAA summed across addresses: ${matrix[0].join(', ')}`);
console.log(`same-studio diagonal: ${diagonal}/4320 = ${(diagonal / 4320 * 100).toFixed(5)}%`);
console.log(`fresh released studio: ${allCells}/34560 = ${(allCells / 34560 * 100).toFixed(5)}%`);
console.log(`whole-plate best: ${best}/4320; worst: ${worst}/4320`);
console.log(`optimal bindings (${optimum.length}): ${optimum.map(formatBinding).join(' | ')}`);
console.log(`worst witness: ${formatBinding(minimum[0])}`);
console.log(`address-by-address upper bound: ${addressBound}/4320`);
console.log(
  `tied released plate exact triple matches: AAA/ABA ${tiedPlateEquality.releasedAaaAba}/540; ` +
    `BAB/BBB ${tiedPlateEquality.releasedBabBbb}/540`,
);
console.log(
  `best bindings with no fixed points: ${freeOfFixedPoints.length}; ` +
    `maximum wrong names at best score: ${Math.max(...wrongNames)}`,
);
if (freeOfFixedPoints.length) console.log(`no-fixed-point witness: ${formatBinding(freeOfFixedPoints[0])}`);
console.log(`four-shop page: diagonal 4/8; fresh 1/2; binder best ${cardBest}/8, worst ${cardWorst}/8`);
