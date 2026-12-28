import { index, record } from './state.js';
import { face } from './water.js';

function synchronous(value) {
  if (typeof value?.then === 'function') {
    Promise.resolve(value).catch(() => {});
    throw TypeError('Use a synchronous observation');
  }
  return value;
}

export function watches(world, film, display, limit, date, ready, trigger) {
  const water = new Set(), exposures = new Set();

  function subscribe(list, read, before) {
    const journal = record(limit);
    let condition;
    const sensor = {
      before,
      sample() {
        const row = { ...date(), ...read() };
        journal.add(row);
        if (condition && synchronous(condition(journal.read.latest()))) {
          condition = null;
          trigger(journal.read.latest());
        }
      },
    };
    list.add(sensor);
    return Object.freeze(Object.assign(journal.read, {
      until(test) {
        ready();
        if (!list.has(sensor)) throw Error('Observer is disconnected');
        if (typeof test !== 'function') throw TypeError('Expected a condition');
        condition = test;
        return this;
      },
      stop: () => list.delete(sensor),
    }));
  }

  const watch = Object.freeze({
    face(x, z, axis) {
      ready();
      const probe = face(world.pool, x, z, axis);
      return subscribe(water, probe.read, probe.before);
    },
    ray(u, v) {
      ready();
      if (!display) throw Error('A ray needs a renderer');
      if (![u, v].every((n) => Number.isFinite(n) && n >= 0 && n <= 1)) {
        throw RangeError('Use unit coordinates');
      }
      return subscribe(exposures, () => display.probe(u, v));
    },
    deposit(x, y) {
      ready();
      if (!film?.surface) throw Error('Deposit needs oil paint');
      const i = index(x, y, film.w, film.h);
      return subscribe(exposures, () => film.inspect(i));
    },
    sample(read) {
      ready();
      if (typeof read !== 'function') throw TypeError('Expected a reader');
      return subscribe(exposures, () => ({ value: synchronous(read(world)) }));
    },
  });
  return {
    watch,
    beforePool() {
      for (const sensor of water) sensor.before();
    },
    afterPool() {
      for (const sensor of water) sensor.sample();
    },
    expose() {
      for (const sensor of exposures) sensor.sample();
    },
  };
}
