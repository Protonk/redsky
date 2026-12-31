// The observer sees three signed channels per site, in contact-grid order.
// Bit zero changes the canvas, bit one the kit and bit two the hand.
export const studios = ['AAA', 'BAA', 'ABA', 'BBA', 'AAB', 'BAB', 'ABB', 'BBB'];
export const sign = studios.map((s) => s.split('B').length % 2 ? 1 : -1);
export const dates = [0, 1, 15, 60, 150, 450, 900, 1800, 4500, 9000];
export const passages = {
  'the-ledge': [['Foot of the rock', 451, 167], ['Breaking surf', 502, 184], ['Fold', 159, 277]],
  'firline': [['Opening among the firs', 158, 106], ['Cloud beside the crown', 230, 113], ['Sea', 388, 259]],
  'monkeys-birthday': [['Crown', 441, 81], ['Sea', 129, 287], ['Sand', 421, 338]],
};

export function predict(omit, read) {
  if (!sign[omit]) throw RangeError('Unknown studio');
  let result;
  for (const [i, s] of sign.entries()) {
    if (i === omit) continue;
    const film = read(i);
    result ??= new Float64Array(film.length);
    if (film.length !== result.length) throw RangeError('Unequal films');
    const factor = -sign[omit] * s;
    for (let k = 0; k < result.length; k++) result[k] += factor * film[k];
  }
  return result;
}

export function difference(a, b) {
  if (a.length !== b.length) throw RangeError('Unequal films');
  const result = new Float64Array(a.length);
  for (let k = 0; k < a.length; k++) result[k] = a[k] - b[k];
  return result;
}

// Rectangles have a top-left origin on the 640 × 420 view. The stored
// film runs up from the bottom. Test centres with integer arithmetic.
export function windowSites([, x, y]) {
  const cells = [];
  for (let j = 0; j < 252; j++) {
    const v = (2 * (251 - j) + 1) * 5;
    if (v < 6 * y || v >= 6 * (y + 30)) continue;
    for (let i = 0; i < 384; i++) {
      const u = (2 * i + 1) * 5;
      if (u >= 6 * x && u < 6 * (x + 50)) cells.push(i + 384 * j);
    }
  }
  return cells;
}

// Retain the exact sums for byte films. Subtract sums before normalising
// to read a complement. An empty axis has no direction.
export function sums(vector, axis, sites) {
  if (vector.length !== axis.length) throw RangeError('Unequal films');
  const count = sites ? sites.length : vector.length / 3;
  let square = 0, dot = 0, norm = 0;
  for (let i = 0; i < count; i++) {
    const p = 3 * (sites ? sites[i] : i);
    for (let k = p; k < p + 3; k++) {
      const r = vector[k], d = axis[k];
      square += r * r;
      dot += r * d;
      norm += d * d;
    }
  }
  return { count, square, dot, norm };
}

export function measure(total, remove) {
  const { count, square, dot, norm } = total;
  if (remove) {
    return measure({
      count: count - remove.count,
      square: square - remove.square,
      dot: dot - remove.dot,
      norm: norm - remove.norm,
    });
  }
  const size = 3 * count;
  if (!size) throw RangeError('Empty reading');
  return {
    count,
    square,
    dot,
    norm,
    rms: Math.sqrt(square / size),
    axis: Math.sqrt(norm / size),
    projection: norm ? dot / norm : null,
    parallel: norm ? dot / Math.sqrt(norm * size) : null,
    perpendicular: norm ? Math.sqrt(Math.max(0, square - dot * dot / norm) / size) : null,
  };
}

// Packet members are array indices. In a four-letter deal the second
// block of eight took the released look. Dropping any letter pairs the
// two sides. Read the letter strings independently of predictor signs.
export function packets(both = false) {
  const labels = both ? ['A', 'B'].flatMap((look) => studios.map((s) => s + look)) : studios;
  const groups = [[], []];
  for (const [index, code] of labels.entries()) {
    const count = Array.from(code).filter((c) => c === 'B').length;
    groups[count % 2].push(index);
  }
  return groups;
}

export function packetGap(films) {
  if (films.length !== 8 && films.length !== 16) throw RangeError('Incomplete deal');
  const means = packets(films.length === 16).map((group) => {
    const result = new Float64Array(films[0].length);
    for (const i of group) {
      const v = films[i];
      if (v.length !== result.length) throw RangeError('Unequal films');
      for (let k = 0; k < v.length; k++) result[k] += v[k] / group.length;
    }
    return result;
  });
  return difference(...means);
}

// Storage alone uses byte residues. Restore the whole film before
// forming signed sums. Each studio can be read without any other
// studio at this date.
export function unpack(residue, base) {
  if (residue.length !== base.length) throw RangeError('Incomplete film');
  for (let k = 0; k < residue.length; k++) residue[k] += base[k];
  return residue;
}
