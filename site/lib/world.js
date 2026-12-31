import { paintStep, Simulation } from './simulation.js';
import { fork as copy } from './base/fork.js';

/** Assemble the common solver from explicit components, with no gallery defaults. */
export function createWorld(options) {
  if (!options || typeof options !== 'object') throw TypeError('Pass explicit world options');
  const required = [
    'seed',
    'elevation',
    'latitude',
    'bearing',
    'seaLevel',
    'datum',
    'fetch',
    'air',
    'surface',
    'forest',
  ];
  const missing = required.filter((key) => options[key] === undefined);
  if (missing.length) throw TypeError(`Missing explicit world options: ${missing.join(', ')}`);
  if (!Number.isFinite(options.seed)) throw TypeError('World seed must be finite');
  if (!Number.isFinite(options.fetch) || options.fetch <= 0) throw RangeError('World fetch must be positive');
  if (typeof options.forest.step !== 'function') throw TypeError('Forest must provide step(dt, localAir)');
  // The assembler reads these records throughout the run. Copy their plain
  // configuration so later edits to an artist's recipe cannot alter a world.
  return new Simulation({
    ...options,
    rates: options.rates && { ...options.rates },
    air: { ...options.air },
  });
}

/** Run a whole number of fixed solver ticks; optionally observe each tick. */
export function advance(world, ticks = 1, rates = world.rates, observer) {
  if (!Number.isInteger(ticks) || ticks < 0) throw RangeError('ticks must be a non-negative integer');
  if (
    observer !== undefined && observer !== null && typeof observer !== 'object' &&
    typeof observer !== 'function'
  ) {
    throw TypeError('Observer must be an object of pool callbacks');
  }
  const chosen = { ...world.rates, ...rates };
  for (const key of Object.keys(world.rates)) {
    if (!Number.isFinite(chosen[key]) || chosen[key] < 0) throw RangeError(`Invalid ${key} rate`);
  }
  for (let i = 0; i < ticks; i++) world.step(chosen, observer);
  return world;
}

/** Expose the shared prehistory once before an artist begins observing. */
export function prepare(world, expose) {
  world.prepare(expose);
  return world;
}

/** Read stable, useful state without requiring a renderer. */
export function inspect(world) {
  const sun = world.sun;
  return {
    ticks: world.ticks,
    clocks: { ...world.clocks },
    sun: { angle: sun.angle, vector: [...sun.vector] },
    weather: { time: world.weather.time, wind: Array.from(world.weather.wind(0, 0)) },
    sea: world.sea.sample(0, 0),
    pool: world.pool?.inspect?.() ?? null,
    paintStep,
    rates: { ...world.rates },
  };
}

export function fork(world) {
  return copy(world);
}

/** Replay tick counts and rate changes on the supplied world. */
export function replay(world, records, observer) {
  if (!Array.isArray(records)) throw TypeError('Replay records must be an array');
  if (
    observer !== undefined && observer !== null && typeof observer !== 'object' &&
    typeof observer !== 'function'
  ) {
    throw TypeError('Observer must be an object of pool callbacks');
  }
  for (const record of records) {
    if (typeof record !== 'number' && (!record || typeof record !== 'object')) {
      throw TypeError('Each replay record must be a tick count or a record object');
    }
    const ticks = typeof record === 'number' ? record : record.ticks;
    const rates = typeof record === 'number' ? world.rates : { ...world.rates, ...record.rates };
    advance(world, ticks, rates, observer);
  }
  return world;
}
