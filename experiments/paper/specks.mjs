// Paper III. One measure per well. Enumerate short lists only.
import { add, mul, q, sub } from '../../site/studies/mixing/rational.js';
import { run, start } from '../../site/studies/mixing/wells.js';

const square = (x) => mul(x, x);
const sum = (xs) => xs.reduce(add, q(0));

function palette({ size = 24, origin = 4 } = {}) {
  return start({ volumes: Array(size).fill(1), origin });
}

// A 1 in shared gives Eve a fair coin for the entire palette on that date.
// A 0 leaves half behind as in I. Each sitting holds equally many words.
export function specks(steps, { shared = '0'.repeat(steps.length), strip = [], ...options } = {}) {
  if (shared.length !== steps.length || /[^01]/.test(shared)) throw new RangeError('Mark each date 0 or 1');
  const initial = palette(options);
  const names = initial.wells.map((_, j) => j);
  if (new Set(strip).size !== strip.length || strip.some((j) => names[j] !== j)) {
    throw new RangeError('Choose distinct wells in the strip');
  }
  for (const j of strip) names[j] = strip[0];
  const sittings = new Map();
  // Condition each word on its sitting by dividing by the chance of that sitting.
  const scale = q(2n ** BigInt([...shared].filter((bit) => bit === '1').length));
  const { paths } = run(initial, steps.map((move) => ({ move })), 'paths');
  for (const { word, place, original } of paths) {
    if (!original.n) continue;
    let tosses = '';
    for (let i = 0; i < word.length; i++) if (shared[i] === '1') tosses += word[i];
    if (!sittings.has(tosses)) sittings.set(tosses, names.map(() => q(0)));
    const row = sittings.get(tosses);
    const j = names[place];
    row[j] = add(row[j], mul(scale, original));
  }
  const rows = [...sittings.values()];
  const average = (f) => mul(q(1, rows.length), sum(rows.map(f)));
  const mean = names.map((_, j) => average((row) => row[j]));
  const same = average((row) => sum(row.map(square)));
  const independent = sum(mean.map(square));
  const variance = mean.map((p, j) => average((row) => square(sub(row[j], p))));
  // Each sitting can contribute at most one meeting per pair.
  return {
    sittings,
    mean,
    same,
    independent,
    variance,
    gap: sub(same, independent),
    maximum: sub(q(1), independent),
  };
}

// Include departure at date zero. Count time in unit intervals ending
// at dates 1,...,n. Count a return only after a separation.
export function pair(steps, left, right, { size = 24, origin = 4 } = {}) {
  if (
    !Number.isSafeInteger(origin) || origin < 0 || !Number.isSafeInteger(size) || size <= origin ||
    !steps.every(Number.isSafeInteger)
  ) throw new RangeError('Choose a starting well and integer steps');
  const trace = (word) => {
    if (word.length !== steps.length || /[^01]/.test(word)) throw new RangeError('One digit per move');
    const places = [origin];
    for (const [i, move] of steps.entries()) {
      const next = places[i] + (word[i] === '1' ? move % size : 0);
      places.push((next + size) % size);
    }
    return places;
  };
  const a = trace(left), b = trace(right);
  const dates = a.map((_, i) => i).filter((i) => a[i] === b[i]);
  const returns = dates.filter((i) => i > 0 && a[i - 1] !== b[i - 1]);
  return { a, b, dates, returns, time: dates.length - 1, together: a.at(-1) === b.at(-1) };
}

// On the final pour put incoming paint on top. Both layers have volume 1/2.
export function layers(steps, well, options) {
  if (!steps.length) throw new RangeError('Need a final pour');
  const { wells } = run(palette(options), steps.slice(0, -1).map((move) => ({ move })));
  const n = wells.length, move = steps.at(-1);
  if (!Number.isSafeInteger(move) || !Number.isInteger(well) || !wells[well]) {
    throw new RangeError('Choose a move and well');
  }
  const bottom = wells[well].original, top = wells[(well + n - move % n) % n].original;
  return { bottom, top, full: mul(q(1, 2), add(bottom, top)) };
}

if (import.meta.main) {
  for (const steps of [[14, 14], [13, 15], [15, 13]]) {
    for (const strip of [[], [17, 18, 19]]) {
      for (const shared of ['00', '10', '01', '11']) {
        const { same, independent, gap, maximum } = specks(steps, { shared, strip });
        console.log(steps, strip, shared, ...[same, independent, gap, maximum].map(String));
      }
    }
    console.log('17 bottom, top, full', ...Object.values(layers(steps, 17)).map(String));
  }
  for (const right of ['010', '011', '100']) console.log('100', right, pair([14, 14, 2], '100', right));
}
