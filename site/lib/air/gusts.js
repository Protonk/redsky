import { clamp, mix, random, tau } from '../base/math.js';
import { dx, interval, N, plane } from './air-grid.js';

const center = N / 2 + plane / 2;
const roughness = .08, height = dx / 2;
const depth = Math.log1p(height / roughness);
const profile = (y) => clamp(Math.log1p(Math.max(0, y) / roughness) / depth);
const transport = profile(10);

// Center horizontal face velocities and estimate a mean shear and a variance
// from the neighborhood around the seat. Coordinates match the vapor texture.
export function localFlow([u, w, v]) {
  const k = center;
  const x = (i) => .5 * (u[i] + u[i - 1]);
  const z = (i) => .5 * (w[i] + w[i - N]);
  const U = x(k), W = z(k);
  const ux = (u[k] - u[k - 1]) / dx, wz = (w[k] - w[k - N]) / dx;
  const uz = (x(k + N) - x(k - N)) / (2 * dx), wx = (z(k + 1) - z(k - 1)) / (2 * dx);
  let variance = 0;
  for (let j = -1; j <= 1; j++) {
    for (let i = -1; i <= 1; i++) {
      const p = k + i + j * N;
      variance += (x(p) - U) ** 2 + (z(p) - W) ** 2 + v[p] ** 2;
    }
  }
  const shear2 = (x(k + plane) - U) ** 2 + (z(k + plane) - W) ** 2;
  const friction = .4 * Math.hypot(U, W) / depth;
  // Closure for the horizontal fluctuation speed at 10 m. The resolved
  // flow supplies the entire variance budget, including surface drag.
  const sigma = Math.sqrt((3.5 * friction) ** 2 + .65 * shear2 + variance / 9);
  return { U, W, ux, uz, wx, wz, sigma };
}

function renew(eddy, born, heading) {
  const { rng, scale } = eddy;
  const length = scale * 2 ** (rng() - .5), k = tau / length;
  const angle = heading + (rng() - .5) * .8 * Math.PI;
  eddy.u = Math.cos(angle);
  eddy.w = Math.sin(angle);
  eddy.kx = -k * eddy.w;
  eddy.kz = k * eddy.u;
  eddy.ky = k * .35 * (rng() - .5);
  eddy.phase = tau * rng();
  eddy.weight = Math.cbrt(length);
  eddy.birth = born;
  eddy.end = born + length * (.6 + .6 * rng());
}

// Each mode lives for a finite integral of sigma dt. The envelope and its
// first derivative vanish at renewal. Its random stream is private to it,
// so changes of query order or sample rate cannot reroll another mode.
export class Gusts {
  constructor(seed, start, end) {
    this.start = start;
    this.end = end;
    this.x = this.z = this.age = 0;
    const heading = Math.atan2(start.W, start.U);
    const rng = random(seed + 114113);
    this.modes = Array.from({ length: 16 }, (_, i) => {
      const mode = { rng: random(rng() * 4294967296), scale: [3.6, 9.5, 24, 64][i % 4] };
      renew(mode, 0, heading);
      mode.birth = -mode.rng() * mode.end;
      mode.end += mode.birth;
      return mode;
    });
    this.at(0);
  }
  append(next) {
    this.at(1);
    this.x = this.offsetX;
    this.z = this.offsetZ;
    this.age = this.distance;
    this.start = this.end;
    this.end = next;
  }
  // Advance monotonically across the current pair of resolved states.
  // Integrating the linear interpolant exactly keeps this independent of
  // how many times wind() is sampled between atmospheric solves.
  at(t) {
    const a = this.start, b = this.end;
    const dt = t * interval;
    this.U = mix(a.U, b.U, t);
    this.W = mix(a.W, b.W, t);
    this.ux = mix(a.ux, b.ux, t);
    this.uz = mix(a.uz, b.uz, t);
    this.wx = mix(a.wx, b.wx, t);
    this.wz = mix(a.wz, b.wz, t);
    this.sigma = mix(a.sigma, b.sigma, t);
    this.offsetX = this.x + dt * transport * mix(a.U, b.U, t / 2);
    this.offsetZ = this.z + dt * transport * mix(a.W, b.W, t / 2);
    this.distance = this.age + dt * mix(a.sigma, b.sigma, t / 2);
    let power = 0;
    for (const e of this.modes) {
      while (this.distance >= e.end) renew(e, e.end, Math.atan2(a.W, a.U));
      const age = (this.distance - e.birth) / (e.end - e.birth);
      const amp = e.weight * Math.sin(Math.PI * age) ** 2;
      power += amp ** 2;
      e.du = amp * e.u;
      e.dw = amp * e.w;
      e.shift = e.phase - e.kx * this.offsetX - e.kz * this.offsetZ;
    }
    // Independent uniform phases have E[sin²] = 1/2.
    this.gain = power ? this.sigma * Math.sqrt(2 / power) : 0;
  }
  wind(x, z, y = 10) {
    let u = 0, w = 0;
    for (const e of this.modes) {
      const f = Math.sin(e.kx * x + e.kz * z + e.ky * y + e.shift);
      u += e.du * f;
      w += e.dw * f;
    }
    const mean = profile(y), gain = this.gain * Math.sqrt(mean / transport);
    return [
      mean * (this.U + x * this.ux + z * this.uz) + gain * u,
      mean * (this.W + x * this.wx + z * this.wz) + gain * w,
    ];
  }
}
