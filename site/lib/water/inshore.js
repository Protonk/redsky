import { ds, nx } from './pool.js';
import { phase, saturation } from '../air/air-grid.js';
import { extinction } from '../air/marine.js';
import { clamp, mix, random } from '../base/math.js';
// A staggered coastal volume. Horizontal neighbours wrap, the lids are rigid.
// Metres, seconds, K above the reference sounding, g/kg of vapour and liquid.
export const coastGrid = { n: 15, h: 20, dx: 14, dy: 8, interval: .5 };
const { n, h, dx, dy, interval } = coastGrid, N = n * n, V = N * h;
const mid = (n - 1) / 2, density = 1.22;
const position = (k) => (k - mid) * dx;

// Project open sea and the wet fraction of a closed basin onto the bottom
// of the air volume. The coast beyond the chart continues as land inland,
// water seaward. Shallow water cools the air without donating pool mass.
export function shoreline(shore, seaLevel, pool) {
  const sea = new Float64Array(N), wet = new Float64Array(N);
  const [start, end] = shore.range;
  for (let i = 0; i < N; i++) {
    const x = position(i % n), z = position(Math.floor(i / n));
    for (let j = 0; j < 4; j++) {
      for (let k = 0; k < 4; k++) {
        const Z = z + offset(j), X = x + offset(k);
        if (Z > end || (Z >= start && shore.height(X, Z) < seaLevel)) sea[i] += 1 / 16;
      }
    }
  }
  if (pool) {
    for (const i of pool.wet) {
      const x = Math.round((pool.shift[0] + (i % nx) * ds - 2.56) / dx) + mid;
      const z = Math.round((pool.shift[1] + Math.floor(i / nx) * ds + 2) / dx) + mid;
      wet[x + n * z] += ds * ds / (dx * dx);
    }
  }
  return { sea, wet };
}
function offset(k) {
  return ((k + .5) / 4 - .5) * dx;
}
const field = () => new Float64Array(V);
const mean = (a) => a.reduce((s, x) => s + x, 0) / V;
const right = new Int32Array(V),
  left = new Int32Array(V),
  back = new Int32Array(V),
  front = new Int32Array(V);
for (let i = 0; i < V; i++) {
  right[i] = i % n === n - 1 ? i - n + 1 : i + 1;
  left[i] = i % n === 0 ? i + n - 1 : i - 1;
  front[i] = i % N < N - n ? i + n : i + n - N;
  back[i] = i % N < n ? i - n + N : i - n;
}
// A closed face has a zero pressure difference. The same neighbours
// enter the pressure solve and the gradient on the staggered faces.
function neighbours(solid) {
  const link = (i, j) => solid?.[i] || solid?.[j] ? i : j;
  const horizontal = (list) => solid ? list.map((j, i) => link(i, j)) : list;
  const down = new Int32Array(V), up = new Int32Array(V);
  for (let i = 0; i < V; i++) {
    down[i] = i < N ? i : link(i, i - N);
    up[i] = i >= V - N ? i : link(i, i + N);
  }
  return {
    east: horizontal(right),
    west: horizontal(left),
    north: horizontal(front),
    south: horizontal(back),
    down,
    up,
  };
}
const free = neighbours();
// An explicit initial parcel distribution in a periodic horizontal box.
function perturb(seed) {
  const r = random(seed);
  const modes = Array.from({ length: 12 }, (_, i) => {
    const scale = 1 + Math.floor(i / 4);
    return [Math.floor((r() - .5) * 2 * scale), Math.floor((r() - .5) * 2 * scale), r() * 6.28, 1 / scale];
  });
  return (x, z) =>
    modes.reduce((a, [u, w, p, m]) => a + m * Math.sin((x * u + z * w) * 2 * Math.PI / n + p), 0) / 2;
}
export class Inshore {
  constructor(seed, air, fog, surface) {
    this.air = air;
    this.fog = fog;
    this.surface = surface;
    const solid = surface.solid;
    if (solid && (solid.length !== V || !solid.every((v) => v === 0 || v === 1))) {
      throw RangeError('Invalid coastal obstacle');
    }
    this.links = solid ? neighbours(solid) : free;
    const temperature = air.forcing.temperature;
    const a = perturb(seed + 18), b = perturb(seed + 24);
    this.u = field();
    this.v = field();
    this.w = field();
    this.pressure = field();
    this.t = field();
    this.r = field();
    this.c = field();
    this.div = field();
    this.buf = Array.from({ length: 6 }, field);

    this.cooling = 0;
    this.condensed = 0;
    this.evaporated = 0;
    this.clock = 0;
    this.fraction = 0;
    this.source = 0;
    this.exchange = 0;
    this.sensible = 0;
    this.last = field();
    this.data = new Float32Array(2 * V);
    this.drift = new Float64Array(N * 2);
    this.previous = new Float64Array(N * 2);
    for (let i = 0; i < V; i++) {
      if (solid?.[i]) continue;
      const x = i % n, z = Math.floor(i / n) % n, y = (Math.floor(i / N) + .5) * dy;
      const [u, w] = air.wind(position(x), position(z), y);
      this.u[i] = u;
      this.w[i] = w;
      const offset = a(x, z), cloud = b(x, z);
      this.t[i] = .27 * offset + .72 * (1 + Math.tanh((y - 74 + 5 * offset) / 9));
      const q = saturation(y, this.t[i], temperature);
      const excess = this.stock(y, q, cloud, offset);
      this.r[i] = q + Math.min(0, excess);
      this.c[i] = Math.max(0, excess);
    }
    this.initial = mean(this.r) + mean(this.c);
    this.project(64);
    // Develop local transport before the four-second common prehistory.
    for (let j = 0; j < 20; j++) this.integrate(interval);
    this.store();
    this.previous.set(this.drift);
    this.last.set(this.c);
  }
  stock(y, q, cloud, offset) {
    // Mix a parcel with 78% relative humidity and a maritime reservoir.
    // Only the supply is mixed. The resolved droplets determine extinction.
    const wet = clamp(this.fog?.concentration ?? 0);
    const cap = .5 * (1 + Math.tanh((y - 74 + 5 * offset) / 9));
    const excess = .18 * Math.exp(-(((y - 36 + 6 * offset) / 27) ** 2)) - .045 + .15 * cloud - .55 * cap -
      .065 * offset;
    return Math.max(-.85 * q, wet * excess - (1 - wet) * .22 * q + .12 * q * this.air.forcing.humidity);
  }
  // Restore the unresolved moving gusts and the near-ground log profile.
  // Add only the departure of the projected bottom flow from the driver.
  store() {
    for (let i = 0; i < N; i++) {
      const [u, w] = this.air.wind(position(i % n), position(Math.floor(i / n)), dy / 2);
      this.drift[2 * i] = .5 * (this.u[i] + this.u[left[i]]) - u;
      this.drift[2 * i + 1] = .5 * (this.w[i] + this.w[back[i]]) - w;
    }
  }
  wind(x, z, y = 10) {
    const out = this.air.wind(x, z, y);
    const X = x / dx + mid, Z = z / dx + mid;
    const cover = clamp(Math.min(X, Z, n - 1 - X, n - 1 - Z) / 2);
    if (cover <= 0 || y <= 0) return out;
    const scale = cover * Math.min(1, Math.log1p(y / .08) / Math.log1p(dy / .16)) *
      Math.exp(-Math.max(0, y - dy / 2) / dy);
    const a = Math.floor(X), b = Math.floor(Z), k = 2 * (a + b * n);
    const at = (i) => mix(this.previous[i], this.drift[i], this.fraction / interval);
    for (let j = k; j <= k + 1; j++) {
      out[j - k] += scale *
        mix(mix(at(j), at(j + 2), X - a), mix(at(j + 2 * n), at(j + 2 * n + 2), X - a), Z - b);
    }
    return out;
  }
  advance(dt) {
    this.fraction += dt;
    while (this.fraction >= interval) {
      this.last.set(this.c);
      this.previous.set(this.drift);
      this.integrate(interval);
      this.store();
      this.fraction -= interval;
    }
  }
  get cloudy() {
    return this.c.some((v) => v > 0) || this.last.some((v) => v > 0);
  }
  volume() {
    const data = this.data;
    for (let i = 0; i < N; i++) {
      let total = 0;
      for (let m = h - 1; m >= 0; m--) {
        const j = m * N + i;
        const k = density * extinction *
          mix(this.last[j], this.c[j], this.fraction / interval);
        data[2 * j] = k;
        data[2 * j + 1] = total + k * dy * .5;
        total += k * dy;
      }
    }
    return data;
  }
  project(iterations) {
    const { u, v, w, pressure, div } = this;
    const { east, west, north, south, down, up } = this.links;
    if (this.surface.solid) {
      for (let i = 0; i < V; i++) {
        if (east[i] === i) u[i] = 0;
        if (north[i] === i) w[i] = 0;
        if (up[i] === i) v[i] = 0;
      }
    }
    // Pressure impulse divided by density. Horizontal wrap, rigid lids.
    const ax = 1 / (dx * dx), ay = 1 / (dy * dy), den = 4 * ax + 2 * ay;
    for (let i = 0; i < V; i++) {
      div[i] = (u[i] - u[left[i]] + w[i] - w[back[i]]) / dx + (v[i] - (i < N ? 0 : v[i - N])) / dy;
    }
    let p = pressure, q = this.buf[0];
    for (let j = 0; j < iterations; j++) {
      for (let i = 0; i < V; i++) {
        const neighbours = ax * (p[east[i]] + p[west[i]] + p[north[i]] + p[south[i]]) +
          ay * (p[down[i]] + p[up[i]]);
        q[i] = .20 * p[i] + .8 * (neighbours - div[i]) / den;
      }
      [p, q] = [q, p];
    }
    if (p !== pressure) pressure.set(p);
    for (let i = 0; i < V; i++) {
      u[i] -= (p[east[i]] - p[i]) / dx;
      w[i] -= (p[north[i]] - p[i]) / dx;
      if (i < V - N) v[i] -= (p[up[i]] - p[i]) / dy;
      else v[i] = 0;
    }
  }
  integrate(length) {
    // Subcycle with a bound on the outgoing Courant sum on any cell.
    let max = 0;
    for (let i = 0; i < V; i++) {
      max = Math.max(max, Math.abs(this.u[i]) / dx, Math.abs(this.w[i]) / dx, Math.abs(this.v[i]) / dy);
    }
    const steps = Math.max(1, Math.ceil(6 * length * max / .86));
    for (let j = 0; j < steps; j++) this.step(length / steps);
  }
  step(dt) {
    const { u, v, w, r, t, c, buf } = this;
    const { solid } = this.surface;
    const { temperature } = this.air.forcing;
    // First-order momentum transport on the three staggered face grids.
    for (let i = 0; i < V; i++) {
      const a = right[i], b = front[i], d = i < V - N ? i + N : i;
      const l = left[i], k = back[i], f = i < N ? i : i - N;
      const x = (u[l] + u[i]) * .25, z = (w[k] + w[i]) * .25, y = ((i < N ? 0 : v[f]) + v[i]) * .25;
      for (let j = 0; j < 3; j++) {
        const o = j === 0 ? a : j === 1 ? b : d;
        const m = j === 0 ? u : j === 1 ? w : v;
        const cx = dt * (j === 0 ? u[i] : x + .25 * (u[o] + u[left[o]])) / dx;
        const cz = dt * (j === 1 ? w[i] : z + .25 * (w[o] + w[back[o]])) / dx;
        const cy = dt * (j === 2 ? v[i] : y + .25 * (v[o] + (o < N ? 0 : v[o - N]))) / dy;
        buf[j][i] = m[i] + Math.abs(cx) * (m[cx > 0 ? l : a] - m[i]) +
          Math.abs(cz) * (m[cz > 0 ? k : b] - m[i]) +
          Math.abs(cy) * (m[cy > 0 ? f : d] - m[i]);
      }
    }
    const target = new Float64Array(h * 2);
    for (let m = 0; m < h; m++) target.set(this.air.wind(0, 0, (m + .5) * dy), 2 * m);
    for (let m = 0; m < h; m++) {
      let buoyancy = 0, count = 0;
      for (let i = m * N; i < (m + 1) * N; i++) {
        if (solid?.[i]) continue;
        buoyancy += t[i] / 286 - .001 * c[i];
        count++;
      }
      buoyancy /= Math.max(1, count);
      for (let i = m * N; i < (m + 1) * N; i++) {
        const d = i < V - N ? i + N : i;
        const lift = (t[i] + t[d]) * .5 / 286 - .0005 * (c[i] + c[d]) - buoyancy;
        const drag = dt * (1 / 95 + (m === 0 ? .014 - .01 * this.surface.sea[i] : 0));
        u[i] = buf[0][i] + dt * target[2 * m] / 95 - drag * u[i];
        w[i] = buf[1][i] + dt * target[2 * m + 1] / 95 - drag * w[i];
        v[i] = i >= V - N ? 0 : buf[2][i] + dt * (9.81 * lift - v[i] / 85);
      }
    }
    this.project(22);
    // Opposite updates on each face. No clipping of water inventories.
    const q = [t, r, c];
    for (let a = 0; a < 3; a++) buf[a].set(q[a]);
    for (let i = 0; i < V; i++) {
      const A = dt * u[i] / dx, B = dt * w[i] / dx, C = dt * v[i] / dy;
      const j = right[i], k = front[i], l = i + N;
      for (let a = 0; a < 3; a++) {
        const old = q[a], next = buf[a];
        const x = A * old[A > 0 ? i : j], z = B * old[B > 0 ? i : k], y = l >= V ? 0 : C * old[C > 0 ? i : l];
        next[i] -= x + z + y;
        next[j] += x;
        next[k] += z;
        if (l < V) next[l] += y;
      }
    }
    t.set(buf[0]);
    r.set(buf[1]);
    c.set(buf[2]);
    const above = new Float64Array(N);
    for (let i = V - 1; i >= 0; i--) {
      if (solid?.[i]) continue;
      const m = Math.floor(i / N), a = i % N, y = (m + .5) * dy;
      const wind = Math.hypot(u[i], w[i]);
      // Long-wave loss, capped at 46 W/m² per column, strongest
      // on top of the liquid. Independent of the visible-light solve.
      const tau = dy * 1.22 * .11 * c[i];
      const watts = 46 * Math.exp(-above[a]) * (-Math.expm1(-tau));
      above[a] += tau;
      this.cooling += dt * watts / N;
      t[i] -= dt * (watts / (1.22 * 1005 * dy) + .0034 * (v[i] + (m ? v[i - N] : 0)) / 2);
      if (m === 0) {
        const sea = this.surface.sea[a];
        const wet = Math.min(1, sea + this.surface.wet[a]);
        const f = dt * .0018 * wind / dy;
        const change = f * (mix(.38, -1.2, wet) - t[i]);
        t[i] += change;
        this.sensible += density * 1005 * dy * change / N;
        const added = sea * f * (saturation(0, -1.2, temperature) - r[i]);
        r[i] += added;
        this.exchange += added / V;
      }
      // A finite nest exchanges total water and temperature with its
      // parent. The marine layer supplies the travelling reservoir.
      const f = dt / 170;
      t[i] += f * (1.44 * .5 * (1 + Math.tanh((y - 74) / 9)) - t[i]);
      const q = saturation(y, t[i], temperature);
      const cloud = this.fog ? this.fog.sample(position(a % n), position(Math.floor(a / n)), y) - .5 : 0;
      const target = q + this.stock(y, q, cloud, 0);
      const supply = f * (target - r[i] - c[i]);
      if (supply >= 0) r[i] += supply;
      else {
        const take = -supply / (r[i] + c[i]);
        c[i] *= 1 - take;
        r[i] *= 1 - take;
      }
      this.source += supply / V;
      const d = phase(y, t[i], r[i], c[i], dt, temperature);
      t[i] += 2.48 * d;
      r[i] -= d;
      c[i] += d;
      if (d > 0) this.condensed += d / V;
      else this.evaporated -= d / V;
      if (!(c[i] >= 0 && r[i] >= 0)) throw Error('Water inventory');
    }
    this.clock += dt;
  }
  record() {
    const { u, v, w, c, r } = this;
    let div = 0, vertical = 0, cfl = 0;
    for (let i = 0; i < V; i++) {
      const d = (u[i] - u[left[i]] + w[i] - w[back[i]]) / dx + (v[i] - (i < N ? 0 : v[i - N])) / dy;
      div += d * d;
      vertical += v[i] * v[i];
      cfl = Math.max(cfl, interval * ((Math.abs(u[i]) + Math.abs(w[i])) / dx + Math.abs(v[i]) / dy));
    }
    const liquid = mean(c), vapor = mean(r);
    const residual = liquid + vapor - this.initial - this.source - this.exchange;
    if (Math.abs(residual) > 1e-9) throw Error('Nest drift');
    return {
      liquid,
      vapor,
      supply: this.exchange + this.source,
      sea: this.exchange,
      parent: this.source,
      sensible: this.sensible,
      initial: this.initial,
      residual,
      vertical: Math.sqrt(vertical / V),
      condensed: this.condensed,
      evaporated: this.evaporated,
      divergence: Math.sqrt(div / V),
      cfl,
      cooling: this.cooling,
    };
  }
}
