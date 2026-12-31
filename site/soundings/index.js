// Browser and Node share the same observers, continuations and pool clocks.
import { paintStep } from '../simulation.js';
import { poolStep } from '../pool.js';
import { compilePainter } from '../compare/program.js';
import { usesWater } from '../compare/forms.js';
import { validateChange } from '../settings.js';
import { fork, framesFor, options, recorder } from './state.js';
import { followers } from './follow.js';
import { watches } from './watch.js';
import { checkStep, face, replyWind } from './water.js';

export { replyWind };

// A Node caller may bring a prepared Studio and a stream of brush samples.
// Only the browser host needs a display. Neither path replays from dawn.
export function open(source, input = {}) {
  const { film: original, samples, display: mount, limit = 2048 } = options(input, [
    'film',
    'samples',
    'display',
    'limit',
  ]);
  if (!source?.prepared) throw Error('Prepare the world first');
  if (!Number.isSafeInteger(limit) || limit < 1) throw RangeError('Use a positive history limit');
  if (samples && !original) throw Error('Supply a film with brush samples');
  if (samples && mount) throw Error('Choose a display or recorded brush samples');
  if (!mount && original && typeof samples !== 'function') {
    throw TypeError('Supply brush samples with a film');
  }
  const world = fork(source), film = original ? fork(original) : null;
  return continuation({ world, film, display: mount?.(world, film), samples }, limit);
}

// Handles and readings may outlive the run. Release the CPU and GPU state
// after the last in-flight exposure, even when a predicate calls close().
function continuation(state, limit) {
  let last, exposing = false;
  let meter, travel = 0, sweep = 0;
  let active = true, busy = false, frame = 0, step = 0, hits = [], skip = null, omitted = null, restore;
  function ready() {
    if (!active) throw Error('Sounding closed');
    if (busy) throw Error('Already advancing');
  }
  function date() {
    return { frame, tick: state.world.ticks, step, poolSeconds: step * poolStep };
  }
  function stats() {
    if (last) return structuredClone(last);
    const { world, film } = state;
    return {
      ...date(),
      clocks: { ...world.clocks },
      grid: film ? [film.w, film.h] : null,
      hit: structuredClone(hits[0]?.row ?? null),
      hits: structuredClone(hits),
      pending: skip && { ...skip },
      omitted: omitted && { ...omitted },
    };
  }
  function release() {
    last = stats();
    state.display?.close();
    state.world = null;
    state.film = null;
    state.samples = null;
    state.display = null;
    skip = restore = meter = null;
  }
  function close() {
    if (!active) return false;
    active = false;
    records.close();
    if (!exposing) release();
    return true;
  }
  const records = recorder(limit, ready, (match) => hits.push(match));
  const observers = watches(state, records.listen, date, ready);
  const labels = followers(state, records.listen, date, ready);
  // Only the parked copy can change hands. Resolve the program and any
  // water connection before touching the loaded brushes or their memory.
  function equip(text, input = {}) {
    ready();
    if (frame) throw Error('Equip before the first exposure');
    const { film, world } = state;
    if (film?.hand !== 'following' || film.mode !== 'B') {
      throw Error('Equip a continuing B studio with the following hand');
    }
    const { face: site } = options(input, ['face']);
    const rule = compilePainter(text);
    if (rule.stroke !== 'exposure') throw Error('Soundings need exposure strokes');
    if (
      rule.reach !== film.reach || rule.room !== film.surface.temperature ||
      rule.ground !== film.surface.prime
    ) throw Error('Keep the current reach, room and ground');
    const water = rule.tools.filter(usesWater);
    if (water.length && (!Array.isArray(site) || site.length !== 3)) {
      throw Error('Flow and sweep need a face [x, z, axis]');
    }
    if (!water.length && site !== undefined) throw Error('A face needs a flow or sweep instrument');
    const probe = water.length ? face(world.pool, ...site) : null;
    film.equip(rule);
    meter = probe && { probe, weights: new Set(water.map((t) => t.weight)) };
    return rule.name;
  }
  const observer = {
    beforePool() {
      step++;
      if (skip?.step === step) {
        const { x, z, axis } = skip;
        const removal = face(state.world.pool, x, z, axis).omit();
        restore = removal.restore;
        omitted = { ...date(), x, z, axis, windKick: removal.windKick };
        skip = null;
      }
      meter?.probe.before(restore ? omitted : null);
      observers.beforePool(restore ? omitted : null);
    },
    afterPool() {
      restore?.();
      restore = null;
      if (meter) {
        const row = meter.probe.read();
        travel += row.surfaceMean * poolStep;
        sweep += row.forward + row.backward;
      }
      observers.afterPool();
    },
  };
  function next() {
    exposing = true;
    try {
      frame++;
      const { world, film, display, samples } = state;
      travel = sweep = 0;
      const dt = world.exposure(observer);
      if (!active) return;
      // Only requested distances cross the boundary, once per look.
      if (meter?.weights.has('flow')) film.tools.flow = Math.abs(travel);
      if (meter?.weights.has('sweep')) film.tools.sweep = sweep;
      if (display) display.expose(dt);
      else if (film && dt > 0) film.apply(samples(frame, film.w, film.h), dt);
      labels.check();
      observers.expose();
    } finally {
      exposing = false;
      if (!active) release();
    }
  }
  function start(seconds) {
    ready();
    const count = framesFor(seconds);
    busy = true;
    hits = [];
    return count;
  }
  function advanceSync(seconds = paintStep) {
    const count = start(seconds);
    try {
      for (let i = 0; i < count && active && !hits.length; i++) next();
      return active ? stats() : false;
    } catch (error) {
      close();
      throw error;
    } finally {
      busy = false;
    }
  }
  async function advance(seconds = paintStep) {
    const count = start(seconds);
    try {
      let startTime = performance.now();
      for (let i = 0; i < count && !hits.length; i++) {
        if (!active) return false;
        next();
        if (i + 1 < count && !hits.length && performance.now() - startTime >= 16) {
          await new Promise((resolve) => setTimeout(resolve, 0));
          startTime = performance.now();
        }
      }
      return active ? stats() : false;
    } catch (error) {
      close();
      throw error;
    } finally {
      busy = false;
    }
  }
  return Object.freeze({
    watch: observers.watch,
    follow: labels.follow,
    equip,
    account() {
      ready();
      if (!state.film) throw Error('No film');
      return structuredClone(state.film.account());
    },
    stats,
    close,
    advance,
    advanceSync,
    get active() {
      return active;
    },
    reply: Object.freeze({
      wind(x, z, axis, options) {
        ready();
        if (skip) throw Error('Finish the pending omission first');
        return replyWind(state.world, x, z, axis, options, date());
      },
    }),
    omit: Object.freeze({
      wind(x, z, axis, after = 1) {
        ready();
        checkStep(after);
        if (skip) throw Error('Already omitting an impulse');
        face(state.world.pool, x, z, axis);
        checkStep(step + after);
        const request = { x, z, axis, step: step + after };
        skip = request;
        return Object.freeze({
          ...request,
          cancel() {
            if (!active || skip !== request) return false;
            ready();
            skip = null;
            return true;
          },
        });
      },
    }),
    controls(change) {
      ready();
      const { world, display } = state;
      if (change === undefined) {
        return structuredClone({
          rates: world.rates,
          forcing: world.weather.forcing,
          exchange: world.exchange,
          ...display?.controls(),
        });
      }
      const values = structuredClone(change);
      validateChange(values);
      const { rates, forcing, exchange, gain, opacity } = values;
      if (!display && (gain !== undefined || opacity !== undefined)) throw Error('No renderer');
      Object.assign(world.rates, rates);
      Object.assign(world.weather.forcing, forcing);
      if (exchange !== undefined) world.exchange = exchange;
      display?.controls(values);
    },
    raw(on = true) {
      ready();
      if (!state.display) throw Error('No renderer');
      state.display.raw(on);
    },
    png() {
      ready();
      if (!state.display) throw Error('No renderer');
      return state.display.png();
    },
  });
}
