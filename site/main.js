import { GPU } from './gpu.js';
import { paintStep, tick, World } from './world.js';
import { validateChange } from './settings.js';
import { Optics } from './optics.js';
import { Painter } from './painter.js';

const owners = new WeakSet();

// A host supplies the canvas and the times of display refreshes. This module
// installs no handlers and can run deterministically without any refreshes.
export function createPainting(canvas, initial, options = {}) {
  if (owners.has(canvas)) throw Error('Canvas already in use');
  const settings = structuredClone(initial);
  const { mode, budget, pitch, grain } = settings;
  const gpu = new GPU(canvas);
  let world = new World(settings), painter, optics;
  let reference = !!options.raw, paused = !!options.paused, disposed = false;
  let frames = 0, lag = 0, stamp = 0, lastCost = 0, edits = [];

  function requireActive() {
    if (disposed) throw Error('Painting disposed');
  }
  function resize(w, h) {
    requireActive();
    if (![w, h].every((n) => Number.isInteger(n) && n > 0)) throw RangeError('Invalid canvas dimensions');
    // A tiny CSS resize that preserves both framing and contact grid needs no new exposure.
    if (
      optics && w * canvas.height === h * canvas.width &&
      Math.ceil(w / pitch) === painter.w && Math.ceil(h / pitch) === painter.h
    ) return;
    const opacity = optics?.opacity ?? settings.opacity, exposure = painter?.gain ?? settings.gain;
    gpu.clear();
    canvas.width = w;
    canvas.height = h;
    optics = new Optics(gpu, world, w, h, { haze: settings.haze, opacity });
    painter = new Painter(gpu, w, h, {
      mode,
      budget,
      grain,
      pitch,
      exposure,
      hand: settings.hand,
      reach: settings.reach,
      temperature: settings.studioTemperature,
      meterMode: settings.meterMode,
      raking: settings.raking,
      prime: settings.prime,
    });
    if (!world.prepared) prepare();
    else {
      edits.push({ frame: frames, reset: true });
      paint(0, true);
    }
    stamp = 0;
  }
  function prepare() {
    let stage = 0;
    world.prepare((dt) => paint(dt, false, stage++));
  }
  function paint(dt, first = false, stage = -1) {
    const light = optics.render(world);
    if (first || dt > 0) painter.paint(light, dt, stage);
    if (reference) painter.reference(light);
  }
  function next(expose = true) {
    const start = performance.now();
    world.step();
    world.step();
    if (expose) paint(paintStep * world.rates.paint);
    frames++;
    lastCost = performance.now() - start;
  }
  function frame(now) {
    if (paused || disposed || !now) {
      stamp = 0;
      return;
    }
    if (stamp) {
      lag += (now - stamp) * .001 * settings.speed;
      // Keep every scheduled physical and paint step. Lag is observable in stats().
      if (lag >= paintStep) {
        next();
        lag -= paintStep;
      }
    }
    stamp = now;
  }
  function pause(value = true) {
    paused = value;
    stamp = 0;
  }
  function advance(seconds = paintStep) {
    requireActive();
    const steps = Math.round(seconds / paintStep);
    if (!Number.isSafeInteger(steps) || seconds < 0) throw RangeError('Invalid interval');
    pause();
    for (let i = 0; i < steps; i++) next();
    return stats();
  }
  function stats() {
    return {
      profile: settings.profile,
      frames,
      lag,
      lastCost,
      paused,
      ticks: world.ticks,
      clocks: { ...world.clocks },
      sun: world.sun,
      water: world.pool?.inspect() ?? null,
      pollen: world.pool?.pollen?.inspect(),
      exposure: painter.key === null ? null : painter.key * painter.gain,
      hand: painter.hand,
    };
  }
  function apply({ rates, forcing, exchange, opacity, gain }) {
    Object.assign(world.rates, rates);
    Object.assign(world.weather.forcing, forcing);
    if (exchange !== undefined) world.exchange = exchange;
    if (opacity !== undefined) optics.opacity = opacity;
    if (gain !== undefined) painter.gain = gain;
  }
  function controls(change) {
    requireActive();
    if (change === undefined) {
      return {
        rates: { ...world.rates },
        forcing: { ...world.weather.forcing },
        exchange: world.exchange,
        opacity: optics.opacity,
        gain: painter.gain,
      };
    }
    const copy = structuredClone(change);
    validateChange(copy);
    apply(copy);
    edits.push({ frame: frames, change: copy });
  }
  function bookmark() {
    return structuredClone({
      version: 1,
      settings,
      frames,
      edits,
      width: canvas.width,
      height: canvas.height,
    });
  }
  function replay(mark = bookmark()) {
    requireActive();
    // Original bookmarks predate the version field and the explicit resolution cap.
    const legacy = mark.version === undefined;
    const saved = { ...mark.settings };
    if (legacy) saved.resolution = settings.resolution;
    const defaults = {
      hand: 'historical',
      reach: 'square',
      meterMode: 'instant',
      raking: 1,
      prime: 0,
      studioTemperature: 19,
      weatherModel: 'historical',
      pollen: false,
    };
    for (const [k, v] of Object.entries(defaults)) if (k in settings && !(k in saved)) saved[k] = v;
    if (
      (!legacy && mark.version !== 1) || mark.width !== canvas.width || mark.height !== canvas.height ||
      // JSON omits settings with undefined values, such as the default pigment budget.
      Object.keys(saved).some((k) => !Object.hasOwn(settings, k)) ||
      Object.keys(settings).some((k) => JSON.stringify(saved[k]) !== JSON.stringify(settings[k]))
    ) {
      throw Error('Replay requires a matching bookmark, settings and final dimensions');
    }
    const history = structuredClone(mark.edits);
    if (!Array.isArray(history) || !Number.isSafeInteger(mark.frames) || mark.frames < 0) {
      throw Error('Invalid bookmark');
    }
    let last = 0;
    for (const e of history) {
      if (!Number.isSafeInteger(e.frame) || e.frame < last || e.frame > mark.frames) {
        throw Error('Invalid edit frame');
      }
      if (e.reset === true) {
        if (e.change !== undefined) throw Error('Ambiguous reset');
      } else {
        if (e.reset !== undefined || !e.change) throw Error('Invalid edit');
        validateChange(e.change);
      }
      last = e.frame;
    }
    pause();
    world = new World(settings);
    frames = lag = lastCost = 0;
    painter.reset(mode);
    painter.gain = settings.gain;
    optics.opacity = settings.opacity;
    edits = history;
    // No information flows from the film back to the world. Advance through discarded
    // canvases without painting them, keeping same-frame edits in their original order.
    const reset = edits.findLastIndex((e) => e.reset);
    if (reset < 0) prepare();
    else world.prepare();
    for (const [index, e] of edits.entries()) {
      while (frames < e.frame) next(index > reset);
      if (index === reset) paint(0, true);
      else if (!e.reset) apply(e.change);
    }
    while (frames < mark.frames) next();
    return stats();
  }
  function capture() {
    requireActive();
    pause();
    return {
      mark: bookmark(),
      png: canvas.toDataURL(),
      account: painter.film.account(),
      rgb: gpu.read(optics.light),
      stats: stats(),
    };
  }
  // An explicit optical recording. Stride is simulation ticks between exposures.
  // Sparse tapes run a new painting experiment and do not imitate omitted strokes.
  function record(count = 8, stride = 2) {
    requireActive();
    pause();
    if (!Number.isSafeInteger(count) || count < 1 || !Number.isSafeInteger(stride) || stride < 1) {
      throw Error('Invalid sampling');
    }
    const copy = new World(settings);
    copy.prepare();
    Object.assign(copy.rates, world.rates);
    Object.assign(copy.weather.forcing, world.weather.forcing);
    copy.exchange = world.exchange;
    const tape = { w: canvas.width, h: canvas.height, frames: [] };
    try {
      for (let i = 0; i < count; i++) {
        if (i) { for (let j = 0; j < stride; j++) copy.step(); }
        const light = optics.render(copy);
        tape.frames.push({ dt: i ? tick * stride * copy.rates.paint : 0, rgb: gpu.read(light) });
      }
    } finally {
      optics.render(world);
    }
    return tape;
  }
  function compare(tape, index = tape.frames.length - 1, stock = budget) {
    requireActive();
    pause();
    if (
      tape.w !== canvas.width || tape.h !== canvas.height || !Number.isInteger(index) || !tape.frames[index]
    ) {
      throw Error('Invalid tape size or frame');
    }
    const films = ['A', 'B', 'C'].map((m) => painter.fresh(m, stock));
    const key = painter.key;
    const old = painter.film, impressions = gpu.read(painter.impressions);
    const result = {};
    try {
      painter.key = null;
      for (let i = 0; i <= index; i++) {
        const sample = tape.frames[i];
        gpu.upload(optics.light, sample.rgb);
        const samples = painter.sample(optics.light, painter.expose(optics.light, sample.dt));
        for (const film of films) film.apply(samples, sample.dt);
      }
      painter.reference(optics.light);
      result.reference = canvas.toDataURL();
      for (const film of films) {
        painter.film = film;
        painter.show();
        result[film.mode] = { png: canvas.toDataURL(), account: film.account() };
      }
    } finally {
      painter.film = old;
      painter.key = key;
      optics.render(world);
      gpu.upload(painter.impressions, impressions);
      raw(reference);
    }
    return result;
  }
  function raw(on = true) {
    requireActive();
    reference = on;
    if (on) painter.reference(optics.light);
    else painter.show();
  }
  function dispose() {
    if (disposed) return;
    disposed = true;
    gpu.dispose();
    owners.delete(canvas);
  }

  owners.add(canvas);
  try {
    resize(options.width ?? canvas.width, options.height ?? canvas.height);
  } catch (error) {
    dispose();
    throw error;
  }
  return {
    get world() {
      return world;
    },
    get optics() {
      return optics;
    },
    get painter() {
      return painter;
    },
    gpu,
    stats,
    pause,
    advance,
    frame,
    resize,
    controls,
    bookmark,
    replay,
    capture,
    record,
    compare,
    raw,
    dispose,
    deposit(x, y) {
      requireActive();
      if (!painter.film.inspect) throw Error('Use ?studio or ?hand=looking for the deposit history');
      if (
        !Number.isInteger(x) || !Number.isInteger(y) || x < 0 || y < 0 || x >= painter.w || y >= painter.h
      ) throw RangeError('Outside the brush grid');
      return painter.film.inspect(x + painter.w * y);
    },
    inspect(x, y) {
      requireActive();
      return optics.probe(x, y);
    },
  };
}
