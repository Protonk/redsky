import { index, synchronous } from './state.js';
import { face } from './water.js';

export function watches(state, listen, date, ready) {
  const water = new Set(), exposures = new Set();

  function subscribe(list, read, before) {
    const journal = listen(() => list.delete(sensor));
    const sensor = {
      before,
      sample() {
        journal.add({ ...date(), ...read() });
      },
    };
    list.add(sensor);
    return Object.freeze(journal.read);
  }

  const watch = Object.freeze({
    face(x, z, axis) {
      ready();
      const probe = face(state.world.pool, x, z, axis);
      return subscribe(water, probe.read, probe.before);
    },
    ray(u, v) {
      ready();
      if (!state.display) throw Error('A ray needs a renderer');
      if (![u, v].every((n) => Number.isFinite(n) && n >= 0 && n <= 1)) {
        throw RangeError('Use unit coordinates');
      }
      return subscribe(exposures, () => state.display.probe(u, v));
    },
    deposit(x, y) {
      ready();
      const { film } = state;
      if (!film?.surface) throw Error('Deposit needs oil paint');
      const i = index(x, y, film.w, film.h);
      return subscribe(exposures, () => film.inspect(i));
    },
    sample(read) {
      ready();
      if (typeof read !== 'function') throw TypeError('Expected a reader');
      return subscribe(exposures, () => {
        const value = synchronous(read(state.world));
        // structuredClone otherwise copies the entire backing terrain or field.
        if (ArrayBuffer.isView(value) && value.byteLength < value.buffer.byteLength) {
          if (value instanceof DataView) {
            return {
              value: new DataView(value.buffer.slice(value.byteOffset, value.byteOffset + value.byteLength)),
            };
          }
          return { value: value.slice() };
        }
        return { value };
      });
    },
  });
  return {
    watch,
    beforePool(omitted) {
      for (const sensor of water) sensor.before(omitted);
    },
    afterPool() {
      for (const sensor of water) sensor.sample();
    },
    expose() {
      for (const sensor of exposures) sensor.sample();
    },
  };
}
