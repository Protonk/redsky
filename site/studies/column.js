import { columnRate, ds, nx, Pool, poolStep } from '../pool.js';
import { amplitudes, fifthCurrent, fifthDecay, fifthReflect, fifthShift } from '../vendor/reading.js';
import { clock, fast, surfaceVelocity } from '../vendor/motion.js';

// An eastward face near a submerged stone at the standard firline seat.
export const face = nx * 22 + 24;
export const receiver = face + 1;
export const position = [(receiver % nx + .5) * ds - 2.56, (Math.floor(receiver / nx) + .5) * ds + 2];
export function profile(p) {
  const h = (p.depth[face] + p.depth[receiver]) / 2;
  const m = p.mx[face] / h, s = p.sx[face] / h, q = p.qx[face] / h;
  const { a, b } = amplitudes(m, s);
  return {
    h,
    m,
    s,
    q,
    coefficients: [a, b + 3 * q, 5 * q],
    energy: h * (a * a + (b + 3 * q) ** 2 + (5 * q) ** 2) / 4,
    top: fifthCurrent(surfaceVelocity(m, s), q),
    lastMean: p.time ? p.topX[face] / h : null,
    height: p.eta[receiver],
  };
}
export function release(shore, ticks = 1, contrast = .12) {
  if (
    !Number.isInteger(ticks) || ticks < 0 || ticks > 60 || !Number.isFinite(contrast) ||
    Math.abs(contrast) > .2
  ) throw RangeError('Invalid column trial');
  const pair = [new Pool(shore), new Pool(shore)];
  const h = profile(pair[0]).h;
  if (!pair[0].depth[face] || !pair[0].depth[receiver]) throw Error('Study face is dry');
  for (const p of pair) p.sx[face] = h * contrast;
  const q = fifthReflect(amplitudes(0, contrast).b);
  pair[1].qx[face] = h * q;
  const t = clock(columnRate, poolStep, h);
  const prediction = poolStep / ds * h * fifthShift(q, fast(t), fifthDecay(t));
  const initial = pair.map(profile);
  for (let i = 0; i < ticks; i++) for (const p of pair) p.step();
  return { pair, initial, now: pair.map(profile), prediction };
}
