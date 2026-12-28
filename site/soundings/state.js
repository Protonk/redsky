import { paintStep } from '../simulation.js';

// Only the CPU world and film are copied. Preserve identity inside the
// copy (pollen borrows pool arrays, each brush has a well), prototypes,
// typed views and the present position of each random stream.
export function fork(source) {
  const seen = new Map();
  function copy(x, key = 'root') {
    if (!x || (typeof x !== 'object' && typeof x !== 'function')) return x;
    if (seen.has(x)) return seen.get(x);
    let value;
    if (typeof x === 'function') {
      if (typeof x.fork !== 'function') throw Error('Cannot copy callback at ' + key);
      value = x.fork();
    } else if (x instanceof ArrayBuffer) value = x.slice(0);
    else if (ArrayBuffer.isView(x)) value = new x.constructor(copy(x.buffer), x.byteOffset, x.length);
    else {
      if (Object.prototype.toString.call(x) !== '[object Object]' && !Array.isArray(x)) {
        throw Error('Unsupported ' + x.constructor.name + ' at ' + key);
      }
      value = Array.isArray(x) ? [] : Object.create(Object.getPrototypeOf(x));
      seen.set(x, value);
      for (const key of Object.keys(x)) value[key] = copy(x[key], key);
      return value;
    }
    seen.set(x, value);
    return value;
  }
  return typeof source?.fork === 'function' ? source.fork(copy) : copy(source);
}

export function options(input, names) {
  if (!input || Object.getPrototypeOf(input) !== Object.prototype) {
    throw TypeError('Use an options object with ' + names.join(', '));
  }
  for (const key of Object.keys(input)) {
    if (!names.includes(key)) throw RangeError('Unknown option ' + key);
  }
  return input;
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

export function synchronous(value) {
  if (typeof value?.then === 'function') {
    Promise.resolve(value).catch(() => {});
    throw TypeError('Use a synchronous observation');
  }
  return value;
}

// A saved reading should keep its rows without keeping the morning alive.
export function recorder(limit, ready, trigger) {
  const stops = new Set();
  let id = 0;
  return {
    listen(disconnect) {
      const journal = record(limit, ++id, { ready, trigger, disconnect, stops });
      stops.add(journal.read.stop);
      return journal;
    },
    close() {
      for (const stop of stops) stop();
    },
  };
}

function record(limit, id, link) {
  let count = 0, condition;
  const rows = [];
  function stop() {
    if (!link) return false;
    link.disconnect();
    link.stops.delete(stop);
    link = condition = null;
    return true;
  }
  const read = {
    id,
    get count() {
      return count;
    },
    latest: () => count ? structuredClone(rows[(count - 1) % limit]) : null,
    history() {
      const start = count > limit ? count % limit : 0;
      return structuredClone(rows.slice(start).concat(rows.slice(0, start)));
    },
    until(test) {
      if (!link) throw Error('Observer is disconnected');
      link.ready();
      if (typeof test !== 'function') throw TypeError('Expected a condition');
      condition = test;
      return read;
    },
    stop,
  };
  return {
    read,
    add(row) {
      if (!link) return;
      const saved = structuredClone(row);
      rows[count++ % limit] = saved;
      if (condition && synchronous(condition(structuredClone(saved)))) {
        condition = null;
        link?.trigger({ observer: id, row: saved });
      }
    },
  };
}
