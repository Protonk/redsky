import { paintStep } from '../simulation.js';

export { fork } from '../fork.js';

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
