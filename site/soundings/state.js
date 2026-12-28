import { paintStep } from '../simulation.js';

// Only the CPU world and film are copied. Preserve identity inside the
// copy (pollen borrows pool arrays, each brush has a well), prototypes,
// typed views and the present position of each random stream.
export function fork(source) {
  const seen = new Map();
  function copy(x) {
    if (!x || (typeof x !== 'object' && typeof x !== 'function')) return x;
    if (seen.has(x)) return seen.get(x);
    let value;
    if (typeof x === 'function') {
      if (!x.fork) throw Error('Cannot copy an unregistered callback');
      value = x.fork();
    } else if (x instanceof ArrayBuffer) value = x.slice(0);
    else if (ArrayBuffer.isView(x)) value = new x.constructor(copy(x.buffer), x.byteOffset, x.length);
    else {
      value = Array.isArray(x) ? [] : Object.create(Object.getPrototypeOf(x));
      seen.set(x, value);
      for (const key of Object.keys(x)) value[key] = copy(x[key]);
      return value;
    }
    seen.set(x, value);
    return value;
  }
  return copy(source);
}

export function framesFor(seconds) {
  const count = Math.round(seconds / paintStep);
  if (!Number.isFinite(seconds) || seconds < 0 || !Number.isSafeInteger(count)) {
    throw RangeError('Expected nonnegative seconds');
  }
  return count;
}

export function index(x, y, w, h) {
  if (!Number.isInteger(x) || !Number.isInteger(y) || x < 0 || x >= w || y < 0 || y >= h) {
    throw RangeError('Outside the grid');
  }
  return x + y * w;
}

// Observers never retain a mutable view into the calculation. A trigger
// is checked even when its sample would wrap the ring.
export function record(limit) {
  let count = 0;
  const rows = [];
  return {
    add(row) {
      rows[count++ % limit] = structuredClone(row);
    },
    read: {
      get count() {
        return count;
      },
      latest: () => count ? structuredClone(rows[(count - 1) % limit]) : null,
      history() {
        const start = count > limit ? count % limit : 0;
        return structuredClone(rows.slice(start).concat(rows.slice(0, start)));
      },
    },
  };
}
