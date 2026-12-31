import { clamp, mix } from '../base/math.js';

// Foam fraction and damp rock on a 24 × 18 m patch. The moving surface
// remains the 32-mode sea. Only long crests feed this slower memory.
export const width = 120, height = 90;
export const dx = .2, start = 5;
const dt = 1 / 12, modes = 14;
const cells = width * height;
export class Wash {
  static on(shore, seaLevel) {
    const [near, far] = shore.range;
    if (near > start || far < start + height * dx) {
      return undefined;
    }
    return new Wash(shore, seaLevel);
  }
  constructor(shore, seaLevel) {
    this.depth = new Float32Array(cells);
    this.slope = new Float32Array(cells);
    this.phase = new Float32Array(2 * cells * modes);
    this.a = new Float32Array(2 * cells);
    this.b = new Float32Array(2 * cells);
    this.data = new Float32Array(2 * cells);
    this.clock = 0;
    for (let i = 0; i < cells; i++) {
      const x = (i % width + .5) * dx - width * dx / 2, z = (Math.floor(i / width) + .5) * dx + start;
      this.depth[i] = seaLevel - shore.height(x, z);
      const left = shore.height(x - .5 * dx, z), right = shore.height(x + .5 * dx, z);
      const back = shore.height(x, z - .5 * dx), front = shore.height(x, z + .5 * dx);
      this.slope[i] = clamp(Math.hypot(right - left, front - back) / dx);
    }
  }
  attach(sea) {
    for (let i = 0; i < cells; i++) {
      const x = (i % width + .5) * dx - width * dx / 2, z = (Math.floor(i / width) + .5) * dx + start;
      for (let j = 0; j < modes; j++) {
        const phi = x * sea.modes[4 * j] + z * sea.modes[4 * j + 1];
        this.phase[2 * (i * modes + j)] = Math.cos(phi);
        this.phase[2 * (i * modes + j) + 1] = Math.sin(phi);
      }
    }
    return this;
  }
  advance(time, sea) {
    this.clock += time;
    while (this.clock >= dt) {
      this.clock -= dt;
      this.step(sea, this.clock);
    }
  }
  step(sea, behind) {
    const { a, b, depth, phase } = this;
    let variance = 0;
    const waves = new Float64Array(4 * modes);
    for (let j = 0; j < modes; j++) {
      const k = j * 4, w = sea.modes;
      const omega = sea.seeds[j].omega, p = w[k + 3] + omega * behind;
      variance += .5 * w[k + 2] ** 2;
      waves[k] = w[k + 2] * Math.cos(p);
      waves[k + 1] = -w[k + 2] * Math.sin(p);
      waves[k + 2] = 9.81 * w[k] / omega;
      waves[k + 3] = 9.81 * w[k + 1] / omega;
    }
    for (let i = 0; i < cells; i++) {
      let h = 0, u = 0, v = 0;
      for (let j = 0; j < modes; j++) {
        const k = 4 * j, m = 2 * (i * modes + j);
        const f = phase[m] * waves[k] + phase[m + 1] * waves[k + 1];
        h += f;
        u += f * waves[k + 2];
        v += f * waves[k + 3];
      }
      const x = clamp(i % width - u * dt / dx, 0, width - 1.001);
      const z = clamp(Math.floor(i / width) - v * dt / dx, 0, height - 1.001);
      const l = Math.floor(x), m = Math.floor(z);
      const p = 2 * (l + m * width), q = p + 2 * width;
      const foam = mix(mix(a[p], a[p + 2], x - l), mix(a[q], a[q + 2], x - l), z - m);
      const flooded = h + depth[i] > 0;
      // Depth-limited breaking proxy. Retain aeration for a few seconds
      // as the crest runs on. Rock dries more slowly after exposure.
      const energyHeight = Math.sqrt(variance) * (1 + .42 * this.slope[i]);
      const source = flooded ? clamp((energyHeight + h - .34 * Math.max(0, depth[i])) * 6) : 0;
      const remain = foam * Math.exp(-dt / 2.9);
      b[i * 2] = remain + (1 - remain) * source * (1 - Math.exp(-dt / .25));
      b[i * 2 + 1] = flooded ? 1 : a[i * 2 + 1] * Math.exp(-dt / 22);
    }
    [this.a, this.b] = [b, a];
  }
  volume() {
    for (let i = 0; i < this.data.length; i++) this.data[i] = mix(this.b[i], this.a[i], this.clock / dt);
    return this.data;
  }
}
