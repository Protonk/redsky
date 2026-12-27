import { clamp, mix, noise, random, tau } from './math.js';

// x right, z seaward, y up. Cubic cells with periodic sides and rigid lids.
// Velocities in m/s, temperature perturbation in K, both water fields in g/kg.
export const N = 44, H = 20, dx = 450, interval = 4;
const plane = N * N, size = H * plane;
const field = () => new Float32Array(size);
const fields = () => Array.from({ length: 6 }, field);
const saturation = (y, temp, surface = 14) => {
  const T = surface - 0.0064 * y + temp;
  return 380160 / (101325 * Math.exp(-y / 8190)) * Math.exp(17.67 * T / (T + 243.5));
};
export function phase(y, temp, vapor, water, dt, surface = 14) {
  const qs = saturation(y, temp, surface);
  // Approximate thermal feedback during saturation adjustment.
  return Math.max(-water, (vapor - qs) * (1 - Math.exp(-dt / 11)) / (1 + 0.17 * qs));
}
export class Weather {
  constructor(seed, forcing = {}) {
    this.forcing = { wind: 5.8, humidity: 0, temperature: 14, ...forcing };
    this.time = 0;
    this.a = fields();
    this.b = fields();
    this.div = field();
    this.p = field();
    this.q = field();
    this.cloud = field();
    this.flow = new Float32Array(H * 2);
    this.previous = new Float32Array(H * 2);
    this.noise = noise(seed);
    const rng = random(seed + 103);
    // A solenoidal horizontal unresolved field, carried by the bottom layer.
    this.eddies = Array.from({ length: 14 }, (_, i) => {
      const angle = rng() * tau, length = 95 * Math.pow(0.745, i);
      return {
        kx: tau * Math.cos(angle) / length,
        kz: tau * Math.sin(angle) / length,
        u: -Math.sin(angle),
        w: Math.cos(angle),
        amplitude: 0.22 * (length / 32) ** 0.35,
        offset: rng() * tau,
      };
    });
    const [u, w, v, t, r, c] = this.a;
    for (let j = 0; j < H; j++) {
      const y = (j + 0.5) * dx;
      const [a, b] = this.prevailing(j);
      for (let z = 0; z < N; z++) {
        for (let x = 0; x < N; x++) {
          const i = x + z * N + j * plane;
          u[i] = a + this.noise(x / 6, j / 4 + z / 8) * 2;
          w[i] = b + this.noise(z / 6 + 12, j / 6 + x / 9) * 2;
          v[i] = j === H - 1 ? 0 : this.noise(x / 5 + j, z / 5);
          t[i] = 0.7 * this.noise(x / 4 - j / 3, z / 7);
          const total = saturation(y, 0, this.forcing.temperature) * this.reservoir(x, z, j, 0);
          c[i] = Math.max(0, total - saturation(y, t[i], this.forcing.temperature)) * 0.55;
          r[i] = total - c[i];
        }
      }
    }
    for (let i = 0; i < 12; i++) this.step();
    this.clock = 0;
    this.step();
    this.reconstruct(0);
  }
  prevailing(j) {
    const f = this.forcing.wind;
    return [f * (1 + 0.14 * j - 0.041 * Math.max(0, j - 7) ** 2), f * (-0.52 + 0.045 * j - 0.006 * j * j)];
  }
  reservoir(x, z, j, time) {
    const [u, w] = this.prevailing(j);
    x -= u * time / dx;
    z -= w * time / dx;
    const band = j < 4 ? 0 : j < 12 ? 1 : 2;
    const f = this.noise(x / 5.3 + 26 * band, z / 4.8 + j / 9) + 0.54 * this.noise(x / 2.3 + j / 3, z / 1.8);
    if (this.forcing.temperature > 22) {
      // Vertically correlated moist plumes above a warm boundary layer.
      const plumes = this.noise(x / 3.95 + 8, z / 3.7) + .38 * this.noise(x / 1.66, z / 2.23);
      const low = Math.exp(-(((j - 3.3) / 2.48) ** 2));
      const high = Math.exp(-(((j - 15) / 1.7) ** 2));
      return .61 + .19 * f + (.38 + .27 * plumes) * low + .36 * high + this.forcing.humidity;
    }
    const layer = 0.36 * Math.exp(-(((j - 1.7) / 1.15) ** 2)) +
      0.36 * Math.exp(-(((j - 6.2) / 2.4) ** 2)) + 0.42 * Math.exp(-(((j - 16) / 1.45) ** 2));
    return 0.66 + layer + f * 0.19 + this.forcing.humidity;
  }
  // Backtrace all fields with the same trilinear stencil.
  step() {
    const dt = interval, f = dt / dx;
    const a = this.a, b = this.b;
    const [u, w, v, t, r, c] = b;
    this.previous.set(this.flow);
    for (let j = 0; j < H; j++) {
      const y = (j + 0.5) * dx;
      const [U, W] = this.prevailing(j);
      let su = 0, sw = 0;
      for (let z = 0; z < N; z++) {
        for (let x = 0; x < N; x++) {
          const i = x + N * z + plane * j;
          const X = (x - f * a[0][i] + N) % N,
            Z = (z - f * a[1][i] + N) % N,
            Y = clamp(j - f * a[2][i], 0, H - 1.00001);
          const l = X | 0, m = Z | 0, n = Y | 0, h = X - l, k = Z - m, g = Y - n;
          const i0 = l + N * m + n * plane, i1 = i0 + (l === N - 1 ? 1 - N : 1);
          const iz = m === N - 1 ? N - plane : N, i2 = i0 + iz, i3 = i1 + iz;
          for (let q = 0; q < 6; q++) {
            const s = a[q];
            b[q][i] = mix(
              mix(mix(s[i0], s[i1], h), mix(s[i2], s[i3], h), k),
              mix(mix(s[i0 + plane], s[i1 + plane], h), mix(s[i2 + plane], s[i3 + plane], h), k),
              g,
            );
          }
          const supply = this.reservoir(x, z, j, this.time);
          r[i] += (saturation(y, 0, this.forcing.temperature) * supply - r[i] - c[i]) * dt / 420;
          r[i] = Math.max(0, r[i]);
          t[i] += (-0.0028 * v[i] - t[i] / 250) * dt;
          const d = phase(y, t[i], r[i], c[i], dt, this.forcing.temperature);
          r[i] -= d;
          c[i] += d;
          t[i] += 2.48 * d;
          u[i] += (U - u[i]) * dt / 375;
          w[i] += (W - w[i]) * dt / 375;
          v[i] = j === H - 1 ? 0 : v[i] + dt * (9.81 * (t[i] / 280 - 0.001 * c[i]) - v[i] / 110);
          su += u[i];
          sw += w[i];
        }
      }
      this.flow[2 * j] += su * dt / plane;
      this.flow[2 * j + 1] += sw * dt / plane;
    }
    this.a = b;
    this.b = a;
    this.project();
    this.time += dt;
  }
  // Backward divergence and its negative adjoint, with a warm pressure solve.
  project() {
    const [u, w, v] = this.a;
    const { div } = this;
    let { p, q } = this;
    for (let pass = -1; pass <= 14; pass++) {
      for (let j = 0; j < H; j++) {
        for (let z = 0; z < N; z++) {
          for (let x = 0; x < N; x++) {
            const i = x + N * z + j * plane;
            const L = x ? i - 1 : i + N - 1, R = x === N - 1 ? i - N + 1 : i + 1;
            const B = z ? i - N : i + plane - N, F = z === N - 1 ? i - plane + N : i + N;
            const D = j ? i - plane : i, A = j === H - 1 ? i : i + plane;
            if (pass < 0) div[i] = u[i] - u[L] + w[i] - w[B] + v[i] - (j ? v[D] : 0);
            else if (pass < 14) q[i] = (p[L] + p[R] + p[B] + p[F] + p[D] + p[A] - div[i]) / 6;
            else {
              u[i] -= p[R] - p[i];
              w[i] -= p[F] - p[i];
              v[i] -= p[A] - p[i];
            }
          }
        }
      }
      if (pass >= 0 && pass < 14) [p, q] = [q, p];
    }
    this.p = p;
    this.q = q;
  }
  advance(dt) {
    this.clock += dt;
    while (this.clock >= interval) {
      this.step();
      this.clock -= interval;
    }
    this.reconstruct(this.clock / interval);
  }
  reconstruct(t) {
    const k = N / 2 + N * N / 2;
    this.u = mix(this.b[0][k], this.a[0][k], t);
    this.w = mix(this.b[1][k], this.a[1][k], t);
    this.offsetX = mix(this.previous[0], this.flow[0], t);
    this.offsetZ = mix(this.previous[1], this.flow[1], t);
  }
  volume() {
    for (let i = 0; i < size; i++) this.cloud[i] = mix(this.b[5][i], this.a[5][i], this.clock / interval);
    return this.cloud;
  }
  wind(x, z, y = 10) {
    const scale = clamp(Math.log(1 + y / 0.08) / Math.log(1 + 225 / 0.08), 0, 1);
    let u = this.u, w = this.w;
    for (const e of this.eddies) {
      const f = e.amplitude *
        Math.sin(e.kx * (x - this.offsetX) + e.kz * (z - this.offsetZ) + e.offset + 0.035 * y);
      u += e.u * f * this.forcing.wind;
      w += e.w * f * this.forcing.wind;
    }
    return [scale * u, scale * w];
  }
}
