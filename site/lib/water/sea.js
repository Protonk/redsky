import { clamp, random, tau } from '../base/math.js';

export const waveCount = 32;
export class Sea {
  constructor(seed, wind, fetch = 14000) {
    this.fetch = fetch;
    this.time = 0;
    this.modes = new Float32Array(waveCount * 4);
    this.seeds = [];
    const rng = random(seed + 100);
    const angle = Math.atan2(wind[1], wind[0]);
    for (let i = 0; i < waveCount; i++) {
      const swell = i < 5;
      const theta = swell ? -1.32 + 0.4 * (rng() - 0.5) : angle + 1.75 * (rng() - 0.5);
      const omega = swell ? 1.26 + (i - 2) * 0.075 : 1.2 * Math.exp((i - 5 + rng()) * 0.094);
      const k = omega * omega / 9.81;
      this.seeds.push({ omega, theta, phase: rng() * tau, weight: 0.68 + rng() * 0.64 });
      this.modes[4 * i] = k * Math.cos(theta);
      this.modes[4 * i + 1] = k * Math.sin(theta);
    }
    this.advance(1000, wind);
    this.time = 0;
  }
  advance(dt, wind) {
    this.time += dt;
    const speed = clamp(Math.hypot(...wind), 1, 16);
    const peak = 22 * Math.cbrt(9.81 ** 2 / (speed * this.fetch));
    for (let i = 0; i < waveCount; i++) {
      const { omega, theta, phase, weight } = this.seeds[i];
      const aim = Math.max(0, (wind[0] * Math.cos(theta) + wind[1] * Math.sin(theta)) / speed);
      const density = 0.0081 * 9.81 ** 2 / omega ** 5 * Math.exp(-1.25 * (peak / omega) ** 4);
      const target = i < 5 ? 0.068 * weight : Math.sqrt(2 * density * omega * 0.094) * weight * aim;
      this.modes[4 * i + 2] += (target - this.modes[4 * i + 2]) * (-Math.expm1(-dt * omega / 55));
      this.modes[4 * i + 3] = (phase - omega * this.time) % tau;
    }
  }
  sample(x, z) {
    let height = 0, u = 0, w = 0;
    for (let i = 0; i < waveCount; i++) {
      const [kx, kz, a, p] = this.modes.subarray(i * 4, i * 4 + 4);
      const h = a * Math.cos(kx * x + kz * z + p);
      height += h;
      u += h * kx * 9.81 / this.seeds[i].omega;
      w += h * kz * 9.81 / this.seeds[i].omega;
    }
    return { height, u, w };
  }
}
