import { clamp, mix, noise } from '../base/math.js';

// A saturated boundary layer, below the first cloud sample. Advect the
// liquid anomaly in horizontal slices. A cold sea continually replenishes
// droplets, even in the driest parcel. No sharp top or humidity threshold.
export const side = 48, levels = 12, spacing = 20, dz = 14;
const interval = 1, plane = side * side;
const mass = () => new Float32Array(plane * levels);
export const extinction = .15; // m²/g, geometric optics for 10 µm water drops

// Liquid water content in g/m³. A lifted maximum and dilution into
// drier air above. Continue the exponential above the texture in GLSL.
export function liquid(y, fraction) {
  const cloud = 1 - Math.exp(-Math.max(0, y - 7) / 39);
  // A second, shallow maximum over cold water in the wettest parcels.
  // It can obscure the distant surface while overhead weather differs.
  const low = .055 * (1 - cloud) ** 3 * fraction ** 2;
  return (.033 + low + .081 * cloud + (.018 + .69 * cloud) * fraction) *
    Math.exp(-Math.max(0, y - 62) / 54);
}

export class MarineLayer {
  constructor(seed, air, concentration = 1) {
    this.concentration = concentration;
    this.noise = noise(seed + 981);
    this.a = mass();
    this.b = mass();
    this.data = new Float32Array(2 * this.a.length);
    this.clock = 0;
    this.lowTravel = new Float64Array(2);
    this.travel = new Float64Array(levels * 2);
    for (let i = 0; i < this.a.length; i++) {
      const j = Math.floor(i / plane);
      this.a[i] = this.supply(i % side, Math.floor(i / side) % side, j, air);
    }
    this.step(air);
  }
  supply(x, z, j, air) {
    const n = this.noise;
    const X = x - this.travel[2 * j] / spacing, Z = z - this.travel[2 * j + 1] / spacing;
    const broad = n(X / 4.8 + .18 * j, Z / 4.3 - .13 * j);
    const eddy = n(X / 1.7 - .34 * j, Z / 1.6 + .26 * j);
    return clamp(.32 + 1.23 * broad + .48 * eddy + air.forcing.humidity);
  }
  step(air) {
    const { a, b } = this;
    for (let j = 0; j < levels; j++) {
      const y = (j + .5) * dz;
      const [u, w] = air.wind(0, 0, y);
      this.travel[2 * j] += u * interval;
      this.travel[2 * j + 1] += w * interval;
      // Sample the shared gust field every 40 m. Backtrace within each
      // periodic slice and relax towards the upstream marine supply.
      for (let z = 0; z < side; z += 2) {
        for (let x = 0; x < side; x += 2) {
          const [vx, vz] = air.wind((x + 1 - side / 2) * spacing, (z + 1 - side / 2) * spacing, y);
          const X = -vx * interval / spacing, Z = -vz * interval / spacing;
          const l = Math.floor(X), m = Math.floor(Z);
          for (let r = z; r < z + 2; r++) {
            for (let q = x; q < x + 2; q++) {
              const left = (q + l + side) % side, right = (left + 1) % side;
              const row = (r + m + side) % side, next = (row + 1) % side;
              const at = j * plane + row * side, up = j * plane + next * side;
              const amount = mix(
                mix(a[at + left], a[at + right], X - l),
                mix(a[up + left], a[up + right], X - l),
                Z - m,
              );
              b[j * plane + r * side + q] = mix(
                amount,
                this.supply(q, r, j, air),
                1 - Math.exp(-interval / 19),
              );
            }
          }
        }
      }
    }
    [this.a, this.b] = [b, a];
  }
  sample(x, z, y) {
    const j = clamp(Math.floor(y / dz), 0, levels - 1);
    const k = j * plane + Math.floor(side / 2 + x / spacing) + side * Math.floor(side / 2 + z / spacing);
    return mix(this.b[k], this.a[k], this.clock / interval);
  }
  advance(dt, air) {
    const [u, w] = air.wind(0, 0, 24);
    this.lowTravel[0] += dt * u;
    this.lowTravel[1] += dt * w;
    this.clock += dt;
    while (this.clock >= interval) {
      this.step(air);
      this.clock -= interval;
    }
  }
  // Coefficient (m⁻¹) and upward optical depth. Interpolate successive
  // solutions on the weather clock before integrating the column.
  volume() {
    const { data, a, b } = this;
    for (let k = 0; k < plane; k++) {
      let depth = 0;
      for (let j = levels - 1; j >= 0; j--) {
        const i = k + j * plane;
        const sigma = this.concentration * extinction *
          liquid((j + .5) * dz, mix(b[i], a[i], this.clock / interval));
        if (j === levels - 1) depth = sigma * (54 - dz / 2);
        data[2 * i] = sigma;
        data[2 * i + 1] = depth + sigma * dz / 2;
        depth += sigma * dz;
      }
    }
    return data;
  }
}
