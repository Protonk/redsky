import { mix, polynomial } from '../vendor/coast.js';
import { fast, fastMean, slow, slowMean } from '../vendor/motion.js';
import { amplitudes, fifthDecay } from '../vendor/reading.js';

// Restrict the coast to one monotone interval of its sign polynomial.
// An endpoint zero, including a double root at the extremum, costs no distance.
function crossing(a, b, q, lo, hi) {
  const at = (z) => polynomial(a, b, q, Math.exp(-8 * z));
  const left = at(lo), right = at(hi);
  if (!left || !right || (left > 0) === (right > 0)) return null;
  if (!q) return Math.log(-b / a) / 8;
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    if (mid === lo || mid === hi) break;
    const value = at(mid);
    if (!value) return mid;
    if ((value > 0) === (left > 0)) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

// Initial velocities after the impulses in m/s. The column clock runs
// from 0 to t over dt seconds. Both legs are nonnegative distances in metres.
export function travelParts(m, s, q, t, dt) {
  const { a, b } = amplitudes(m, s);
  let forward = 0, backward = 0;
  function leg(lo, hi) {
    const width = hi - lo;
    const mean = mix(
      slow(lo) * slowMean(width),
      fast(lo) * fastMean(width),
      fifthDecay(lo) * slowMean(25 * width),
      a,
      b,
      q,
    );
    const distance = mean * dt * (t ? width / t : 1);
    if (distance > 0) forward += distance;
    else backward -= distance;
  }
  function span(lo, hi) {
    const turn = crossing(a, b, q, lo, hi);
    if (turn !== null && turn > lo && turn < hi) {
      leg(lo, turn);
      leg(turn, hi);
    } else leg(lo, hi);
  }
  // Travel.factored gives a + (b + 3q)y + 5qy³ at y = exp(-8z).
  // Its derivative has at most one zero for y > 0 unless constant.
  const y2 = q ? -(b + 3 * q) / (15 * q) : 0;
  const cut = y2 > 0 && y2 < 1 ? -Math.log(y2) / 16 : 0;
  if (cut && cut < t) {
    span(0, cut);
    span(cut, t);
  } else span(0, t);
  return { forward, backward };
}
