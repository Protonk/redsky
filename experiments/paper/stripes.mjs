// Paper II. Small rings, short continued fractions and modest frequencies.
// All calculations here use floating point. A reading is [real, imaginary].
function mark(turns) {
  const angle = 2 * Math.PI * (turns - Math.round(turns));
  return [Math.cos(angle), Math.sin(angle)];
}

function sum(values, frequency) {
  let real = 0, imaginary = 0;
  values.forEach((amount, j) => {
    const [x, y] = mark(frequency * j / values.length);
    real += amount * x;
    imaginary += amount * y;
  });
  return [real, imaginary];
}

export function waves(amounts) {
  return amounts.map((_, k) => sum(amounts, k));
}

// For real amounts take the real part after reversing the turn.
function count(spectrum, j) {
  let total = 0;
  spectrum.forEach(([real, imaginary], k) => {
    const [x, y] = mark(k * j / spectrum.length);
    total += real * x + imaginary * y;
  });
  return total / spectrum.length;
}

export function counts(spectrum) {
  return spectrum.map((_, j) => count(spectrum, j));
}

// Leave half of every portion behind. Alpha is measured in turns.
export function move([real, imaginary], k, alpha) {
  const [x, y] = mark(k * alpha);
  return [(real * (1 + x) - imaginary * y) / 2, (imaginary * (1 + x) + real * y) / 2];
}

// Recover just the two amounts needed for the correction.
export function exchange(spectrum, a, b) {
  const n = spectrum.length;
  for (const j of [a, b]) {
    if (!Number.isInteger(j) || j < 0 || j >= n) throw new RangeError('Unknown well');
  }
  const difference = count(spectrum, a) - count(spectrum, b);
  return spectrum.map(([real, imaginary], k) => {
    const [x, y] = mark(k * a / n), [u, v] = mark(k * b / n);
    return [real + difference * (u - x), imaginary + difference * (v - y)];
  });
}

// Drop the initial 0/1. Stop if a remainder vanishes.
export function convergents(alpha, count) {
  if (!(alpha > 0 && alpha < 1) || !Number.isSafeInteger(count) || count < 0) {
    throw new RangeError('Choose a fraction of a turn and a nonnegative number of returns');
  }
  const returns = [];
  let p = 0, q = 1, previousP = 1, previousQ = 0;
  while (alpha && returns.length < count) {
    const reciprocal = 1 / alpha;
    const digit = Math.floor(reciprocal);
    [previousP, p] = [p, digit * p + previousP];
    [previousQ, q] = [q, digit * q + previousQ];
    if (!Number.isSafeInteger(q)) throw new RangeError('Denominator too large');
    returns.push([p, q]);
    alpha = reciprocal - digit;
  }
  return returns;
}

// Compare distances to whole turns before rounding lengths or raising
// them to high powers. Keep the first candidate on a tie.
export function survivor(alpha, frequencies) {
  if (!Number.isFinite(alpha) || !frequencies.length) throw new RangeError('Need a turn and a stripe');
  let k, gap = Infinity;
  for (const frequency of frequencies) {
    const turns = frequency * alpha;
    if (!Number.isSafeInteger(frequency) || frequency <= 0 || !Number.isFinite(turns)) {
      throw new RangeError('Choose positive integer frequencies and finite turns');
    }
    const distance = Math.abs(turns - Math.round(turns));
    if (distance < gap) {
      gap = distance;
      k = frequency;
    }
  }
  const length = gap === .5 ? 0 : Math.cos(Math.PI * gap);
  // First positive pass strictly below half. Infinity includes returns
  // too close to distinguish from a whole turn at this precision.
  const belowHalf = length === 1 ? Infinity : Math.floor(Math.log(.5) / Math.log(length)) + 1;
  return { k, gap, length, belowHalf };
}

if (import.meta.main) {
  const initial = waves(Array.from({ length: 24 }, (_, j) => Number(j === 4)));
  for (const [first, last] of [[14, 14], [13, 15], [15, 13]]) {
    const halfway = initial.map((z, k) => move(z, k, first / 24));
    for (const swap of [false, true]) {
      const table = swap ? exchange(halfway, 17, 19) : halfway;
      const end = table.map((z, k) => move(z, k, last / 24));
      const rounded = (z) => z.map((x) => Math.round(x * 1e6) / 1e6 || 0);
      console.log(
        first,
        last,
        swap ? 'exchange' : 'ordinary',
        'k=12',
        rounded(end[12]),
        'k=6',
        rounded(end[6]),
        'well 17',
        +counts(end)[17].toFixed(6),
      );
    }
  }
  const alpha = Math.SQRT2 - 1;
  console.log('Returns', convergents(alpha, 4));
  for (const limit of [5, 6, 11, 12, 29]) {
    const frequencies = Array.from({ length: limit }, (_, j) => j + 1);
    const { k, belowHalf } = survivor(alpha, frequencies);
    console.log('k=1…' + limit, 'best', k, 'below half at', belowHalf);
    console.log(
      'k=' + limit,
      'after one and twenty',
      Math.hypot(...move([1, 0], limit, alpha)),
      Math.abs(Math.cos(Math.PI * limit * alpha)) ** 20,
    );
  }
}
