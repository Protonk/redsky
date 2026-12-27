import { getProfile } from './profiles.js';
import { GPU } from './gpu.js';
import { proportional, tick, World } from './world.js';
import { Optics } from './optics.js';
import { Painter } from './painter.js';
import { Film } from './paint.js';

const query = new URLSearchParams(location.search);
const num = (key, fallback, lo = -Infinity, hi = Infinity) => {
  const n = Number(query.get(key));
  return query.has(key) && Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : fallback;
};
const dev = query.has('dev') || query.has('toys');
const mode = ['A', 'B', 'C'].includes(query.get('painter')) ? query.get('painter') : 'B';
const profile = getProfile(query.get('profile'));
const settings = {
  profile: profile.id,
  seed: num('seed', profile.seed),
  elevation: num('elev', profile.elevation, -15, 40),
  exchange: query.has('exchange'),
  rates: Object.fromEntries(
    Object.entries(proportional).map(([key, r]) => [key, num(key, r, 0, key === 'sun' ? 600 : 32)]),
  ),
  forcing: { wind: num('wind', profile.wind, 0, 14), humidity: num('humidity', profile.humidity, -.6, .4) },
  fetch: num('fetch', profile.fetch, 100, 100000),
  opacity: num('opacity', profile.opacity, 0, 24),
  haze: num('haze', profile.haze, 0, 6),
  gain: num('gain', profile.gain, .01, 100),
  pitch: num('pitch', profile.pitch, 1, 15),
  grain: num('grain', 1, 0, 5),
  speed: num('speed', 1, 0, 16),
  mode,
  budget: query.has('stock') ? query.get('stock').split(',').map(Number) : undefined,
};
const canvas = document.querySelector('canvas');
const gpu = new GPU(canvas);
const paintStep = 2 * tick;
let world = new World(settings), painter, optics, reference = query.has('raw');
let paused = dev && query.has('paused');
let frames = 0, lag = 0, stamp = 0, scheduled = false, lastCost = 0, edits = [];
function size() {
  const scale = Math.min(
    devicePixelRatio,
    num('resolution', 1440, 320, 3200) / Math.max(innerWidth, innerHeight),
  );
  const w = Math.max(1, Math.round(innerWidth * scale)), h = Math.max(1, Math.round(innerHeight * scale));
  if (canvas.width === w && canvas.height === h && optics) return;
  gpu.clear();
  canvas.width = w;
  canvas.height = h;
  optics = new Optics(gpu, world, w, h, settings);
  painter = new Painter(gpu, w, h, { ...settings, exposure: settings.gain });
  if (!world.prepared) prepare(world, paint);
  else paint(0, true);
}
function prepare(scene, expose) {
  // Let the painter encounter the moving world before the first visible frame.
  const count = 5;
  for (const k in scene.clocks) scene.clocks[k] = -count * paintStep;
  for (let i = 0; i < count; i++) {
    scene.step(proportional);
    scene.step(proportional);
    if (expose) expose(paintStep, true);
  }
  for (const k in scene.clocks) scene.clocks[k] = 0;
  scene.ticks = 0;
  scene.prepared = true;
}
function paint(dt, first = false) {
  const light = optics.render(world);
  if (first || dt > 0) painter.paint(light, dt);
  if (reference) painter.reference(light);
}
function next() {
  const start = performance.now();
  world.step();
  world.step();
  paint(paintStep * world.rates.paint);
  frames++;
  lastCost = performance.now() - start;
}
function frame(now) {
  if (!paused && !document.hidden && stamp) {
    lag += (now - stamp) * .001 * settings.speed;
    // Keep every scheduled physical and paint step. Lag is observable in stats().
    if (lag >= paintStep) {
      next();
      lag -= paintStep;
    }
  }
  stamp = now;
  requestAnimationFrame(frame);
}
function pause(value = true) {
  paused = value;
  stamp = 0;
}
function advance(seconds = paintStep) {
  pause();
  for (let i = 0; i < Math.round(seconds / paintStep); i++) next();
  return stats();
}
function stats() {
  return {
    profile: profile.id,
    frames,
    lag,
    lastCost,
    paused,
    ticks: world.ticks,
    clocks: { ...world.clocks },
    sun: world.sun,
    water: world.pool.inspect(),
  };
}
function controls(
  { rates = {}, forcing = {}, exchange = world.exchange, opacity = optics.opacity, gain = painter.gain } = {},
  save = true,
) {
  for (const [k, v] of Object.entries(rates)) {
    if (!(k in proportional) || !Number.isFinite(v) || v < 0) throw Error('Bad clock rate');
  }
  Object.assign(world.rates, rates);
  Object.assign(world.weather.forcing, forcing);
  world.exchange = exchange;
  optics.opacity = opacity;
  painter.gain = gain;
  if (save) {
    edits.push({ frame: frames, change: structuredClone({ rates, forcing, exchange, opacity, gain }) });
  }
}
function bookmark() {
  return structuredClone({ settings, frames, edits, width: canvas.width, height: canvas.height });
}
function replay(mark = bookmark()) {
  pause();
  if (
    mark.width !== canvas.width || mark.height !== canvas.height ||
    JSON.stringify(mark.settings) !== JSON.stringify(settings)
  ) throw Error('Replay requires the original URL and dimensions');
  world = new World(settings);
  frames = 0;
  lag = 0;
  painter.reset(mode);
  painter.gain = settings.gain;
  optics.opacity = settings.opacity;
  prepare(world, paint);
  edits = structuredClone(mark.edits);
  for (const e of edits) {
    while (frames < e.frame) next();
    controls(e.change, false);
  }
  while (frames < mark.frames) next();
  return stats();
}
function capture() {
  pause();
  const { light } = optics;
  return {
    mark: bookmark(),
    png: canvas.toDataURL(),
    account: painter.film.account(),
    rgb: gpu.read(light),
    stats: stats(),
  };
}
// An explicit optical recording. Stride is simulation ticks between exposures.
// Sparse tapes run a new painting experiment and do not imitate omitted strokes.
function record(count = 8, stride = 2) {
  pause();
  if (!Number.isInteger(count) || count < 1 || !Number.isInteger(stride) || stride < 1) {
    throw Error('Invalid sampling');
  }
  const copy = new World(settings);
  prepare(copy);
  Object.assign(copy.rates, world.rates);
  Object.assign(copy.weather.forcing, world.weather.forcing);
  copy.exchange = world.exchange;
  const tape = { w: canvas.width, h: canvas.height, frames: [] };
  for (let i = 0; i < count; i++) {
    if (i) { for (let j = 0; j < stride; j++) copy.step(); }
    const light = optics.render(copy);
    tape.frames.push({ dt: i ? tick * stride * copy.rates.paint : 0, rgb: gpu.read(light) });
  }
  optics.render(world);
  return tape;
}
function compare(tape, index = tape.frames.length - 1, budget = settings.budget) {
  pause();
  if (
    tape.w !== canvas.width || tape.h !== canvas.height || !Number.isInteger(index) || !tape.frames[index]
  ) {
    throw Error('Invalid tape size or frame');
  }
  const films = ['A', 'B', 'C'].map((m) => new Film(painter.w, painter.h, m, budget));
  const old = painter.film;
  const result = {};
  for (let i = 0; i <= index; i++) {
    const frame = tape.frames[i];
    gpu.upload(optics.light, frame.rgb);
    const samples = painter.sample(optics.light);
    for (const film of films) film.apply(samples, frame.dt);
  }
  painter.reference(optics.light);
  result.reference = canvas.toDataURL();
  for (const film of films) {
    painter.film = film;
    painter.show();
    result[film.mode] = { png: canvas.toDataURL(), account: film.account() };
  }
  painter.film = old;
  optics.render(world);
  painter.sample(optics.light);
  if (reference) painter.reference(optics.light);
  else painter.show();
  return result;
}
size();
addEventListener('resize', () => {
  if (scheduled) return;
  scheduled = true;
  setTimeout(() => {
    size();
    scheduled = false;
    stamp = 0;
  }, 180);
});
document.addEventListener('visibilitychange', () => {
  stamp = 0;
});
canvas.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
  pause();
});
canvas.addEventListener('webglcontextrestored', () => location.reload());
if (dev) {
  globalThis.redsky = {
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
    controls,
    bookmark,
    replay,
    capture,
    record,
    compare,
    inspect: (x, y) => optics.probe(x, y),
    raw(on = true) {
      reference = on;
      if (on) painter.reference(optics.light);
      else painter.show();
    },
  };
}
requestAnimationFrame(frame);
