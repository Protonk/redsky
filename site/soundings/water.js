import { coastFace, columnRate, nx, nz, poolStep, pressureKick } from '../pool.js';
import { paintStep } from '../simulation.js';
import { clock, surfaceVelocity } from '../vendor/motion.js';
import { fifthCurrent } from '../vendor/reading.js';
import { fork, framesFor, index, options } from './state.js';
import { travelParts } from './turn.js';

// The coast starts after both impulses, before the solver overwrites the face.
function legs(m, s, q, wind, pressure, h) {
  const t = clock(columnRate, poolStep, h);
  return travelParts((m + wind + pressure) / h, (s + wind) / h, q / h, t, poolStep);
}

export function face(pool, x, z, axis) {
  if (!pool) throw Error('There is no pool at this seat');
  if (axis !== 'x' && axis !== 'z') throw RangeError('Choose x or z');
  const i = index(x, z, nx, nz);
  const j = axis === 'x' ? index(x + 1, z, nx, nz) : index(x, z + 1, nx, nz);
  if (!pool.depth[i] || !pool.depth[j]) throw RangeError('Choose a face between wet cells');
  const h = (pool.depth[i] + pool.depth[j]) / 2;
  const [m, s, q, top, wind] = axis === 'x'
    ? [pool.mx, pool.sx, pool.qx, pool.topX, pool.windX]
    : [pool.mz, pool.sz, pool.qz, pool.topZ, pool.windZ];
  let travel = 0, windKick, pressure, removedWindKick, leftBefore, rightBefore, parts;
  return {
    initial: { m: m[i], s: s[i], q: q[i], h },
    before(omitted) {
      leftBefore = pool.eta[i];
      rightBefore = pool.eta[j];
      removedWindKick = omitted?.axis === axis && omitted.x === x && omitted.z === z
        ? omitted.windKick
        : null;
      windKick = wind[i] * poolStep;
      pressure = pressureKick(pool.eta, i, j, h);
      parts = legs(m[i], s[i], q[i], windKick, pressure, h);
    },
    read() {
      const surfaceMean = top[i] / h;
      travel += surfaceMean * poolStep;
      return {
        x,
        z,
        axis,
        h,
        windKick,
        removedWindKick,
        leftBefore,
        rightBefore,
        pressure,
        clock: clock(columnRate, poolStep, h),
        mean: m[i] / h,
        contrast: s[i] / h,
        fifth: q[i] / h,
        surface: fifthCurrent(surfaceVelocity(m[i], s[i]), q[i]) / h,
        surfaceMean,
        ...parts,
        travel,
        rise: pool.eta[j],
      };
    },
    omit() {
      const saved = wind[i];
      wind[i] = 0;
      return {
        x,
        z,
        axis,
        windKick: saved * poolStep,
        restore() {
          wind[i] = saved;
        },
      };
    },
  };
}

export function checkStep(n) {
  if (!Number.isSafeInteger(n) || n < 1) throw RangeError('Pool steps start at 1');
}

// Replay one staggered face, with the original pressure history. The
// basin and the replay call the same coast on the same discharges.
function playback(initial) {
  const m = [initial.m], s = [initial.s], q = [initial.q], top = [0], fading = [0];
  const { h } = initial;
  let travel = 0;
  return (kick, pressure) => {
    const parts = legs(m[0], s[0], q[0], kick, pressure, h);
    coastFace(m, s, q, top, fading, 0, h, kick, pressure);
    const surfaceMean = top[0] / h;
    travel += surfaceMean * poolStep;
    return {
      windKick: kick,
      pressure,
      surfaceMean,
      ...parts,
      travel,
      mean: m[0] / h,
      contrast: s[0] / h,
      surface: fifthCurrent(surfaceVelocity(m[0], s[0]), q[0]) / h,
    };
  };
}

// The air and the sea receive no feedback from the pool. Give the two
// basins their identical forcing at each accepted step. The free branch
// recomputes its own slopes, including any inlet response.
export function replyWind(source, x, z, axis, input = {}, origin) {
  const { seconds = 1, omit = 1 } = options(input, ['seconds', 'omit']);
  checkStep(omit);
  const frames = framesFor(seconds);
  if (!source?.prepared) throw Error('Prepare the world first');
  const start = origin ?? { frame: 0, step: 0, tick: source.ticks, poolSeconds: 0 };
  const predicted = (source.credit.pool + frames * paintStep * source.rates.pool) / poolStep;
  // Limit both the number of rows held in memory and the synchronous work.
  if (Math.floor(predicted) > 36000 || frames > 9000) {
    throw RangeError('Use a shorter reply (600 s maximum for either clock)');
  }
  if (omit > predicted + 1e-8) throw RangeError('Omitted step is outside the interval');
  face(source.pool, x, z, axis);
  const world = fork(source), pool = world.pool, live = fork(pool);
  const ref = face(pool, x, z, axis), alt = face(live, x, z, axis);
  const play = playback(ref.initial);
  const rows = [];
  let frame = start.frame;
  const observe = {
    beforePool(head) {
      ref.before();
      live.windX.set(pool.windX);
      live.windZ.set(pool.windZ);
      const removed = rows.length + 1 === omit ? alt.omit() : null;
      alt.before(removed);
      live.step(head);
      removed?.restore();
    },
    afterPool() {
      const offset = rows.length + 1, step = start.step + offset;
      const original = ref.read(), free = alt.read();
      const replay = play(offset === omit ? 0 : original.windKick, original.pressure);
      rows.push({
        offset,
        step,
        frame,
        poolSeconds: step * poolStep,
        tick: world.ticks,
        original,
        replay,
        live: free,
        replayDelta: replay.travel - original.travel,
        liveDelta: free.travel - original.travel,
        reply: free.travel - replay.travel,
      });
    },
  };
  for (let n = 0; n < frames; n++) {
    frame++;
    world.exposure(observe);
  }
  if (rows.length < omit) throw RangeError('Omitted step is outside the interval');
  return { x, z, axis, start, omit, initial: ref.initial, rows, last: rows.at(-1) };
}
