// Projected grain area in m² throughout. See docs/pollen.md for the trial
// conditions. This is optional, with no feedback on water, wind or vegetation.
import { ds, nx, nz, poolStep as dt } from './pool.js';
import { surfaceVelocity } from './vendor/motion.js';
import { fifthCurrent } from './vendor/reading.js';

const cells = () => new Float64Array(nx * nz);
const waterArea = ds * ds, stick = -Math.expm1(-dt / 300);
const dx = 2, width = 24, length = 21, height = 8, plane = width * length;
const airSteps = 15, airDt = dt * airSteps;
const diffusion = .5 * airDt / (dx * dx), settle = .04 * airDt / dx;
const sum = (a) => a.reduce((s, x) => s + x, 0);

function column(x, z) {
  const i = Math.floor((x + 24) / dx), j = Math.floor((z + 6) / dx);
  return i >= 0 && i < width && j >= 0 && j < length ? i + width * j : -1;
}

// Air is advanced once for the entire stand. For paired basins a single
// record of the deposited area can drive several surface calculations.
class Canopy {
  constructor(pool, members) {
    this.stock = Float64Array.from(members, (n) => .015 * (n.area ?? 0));
    this.x = Float64Array.from(members, (n) => n.u);
    this.y = Float64Array.from(members, (n) => n.v);
    this.initial = sum(this.stock);
    this.air = new Float64Array(plane * height);
    this.next = new Float64Array(this.air.length);
    this.fall = new Float64Array(plane);
    this.landing = cells();
    this.escaped = 0;
    this.ground = 0;
    this.delivered = 0;
    this.ticks = 0;
    this.wet = pool.wet;
    this.above = new Int32Array(nx * nz);
    for (const i of this.wet) {
      const x = pool.shift[0] - 2.56 + (i % nx + .5) * ds;
      const z = pool.shift[1] + 2 + (Math.floor(i / nx) + .5) * ds;
      this.above[i] = column(x, z);
    }
  }
  shed(members) {
    for (let i = members.length - 1; i > 0; i--) {
      // Members are stored parent first. Visit in reverse so the support
      // still has its previous position, including when a clock is held.
      const n = members[i], parent = members[n.parent];
      const x = n.u - this.x[i] - n.f * (parent.u - this.x[n.parent]);
      const yStep = n.v - this.y[i] - n.f * (parent.v - this.y[n.parent]);
      this.x[i] = n.u;
      this.y[i] = n.v;
      const release = this.stock[i] * -Math.expm1(-Math.hypot(x, yStep) / 20);
      this.stock[i] -= release;
      const k = column(n.x + n.u, n.z), y = Math.floor((n.y + n.v) / dx);
      if (k < 0 || y >= height) this.escaped += release;
      else if (y < 0) this.ground += release;
      else this.air[k + plane * y] += release;
    }
  }
  // Horizontal transport by forward bilinear remapping of cell area
  // inventories. The four weights sum to one, including escaped shares.
  move(weather) {
    this.next.fill(0);
    for (let index = 0; index < this.air.length; index++) {
      const amount = this.air[index];
      if (!amount) continue;
      const x = index % width, z = Math.floor(index / width) % length, y = Math.floor(index / plane);
      const [u, w] = weather.wind(-24 + (x + .5) * dx, -6 + (z + .5) * dx, (y + .5) * dx);
      const X = x + u * airDt / dx, Z = z + w * airDt / dx;
      const l = Math.floor(X), r = Math.floor(Z), a = X - l, b = Z - r;
      for (let i = 0; i < 2; i++) {
        for (let j = 0; j < 2; j++) {
          const part = amount * (i ? a : 1 - a) * (j ? b : 1 - b);
          if (l + i < 0 || l + i >= width || r + j < 0 || r + j >= length) this.escaped += part;
          else this.next[l + i + width * (r + j) + plane * y] += part;
        }
      }
    }
    // Vertical exchange. No diffusion at either lid. Settling through
    // the lower lid supplies the ground, including the water surface.
    this.air.fill(0);
    for (let i = 0; i < this.next.length; i++) {
      const m = this.next[i];
      const down = m * (settle + (i >= plane ? diffusion : 0));
      const up = i + plane < this.air.length ? m * diffusion : 0;
      if (i < plane) this.fall[i] = down;
      else this.air[i - plane] += down;
      if (up) this.air[i + plane] += up;
      this.air[i] += m - down - up;
    }
    let delivered = 0;
    for (const i of this.wet) {
      const k = this.above[i];
      this.landing[i] = k < 0 ? 0 : this.fall[k] * waterArea / (dx * dx);
      delivered += this.landing[i];
    }
    this.ground += sum(this.fall) - delivered;
    this.delivered += delivered;
  }
  step(members, weather) {
    this.shed(members);
    if (++this.ticks % airSteps) return null;
    this.move(weather);
    return this.landing;
  }
}

export class Pollen {
  constructor(pool) {
    const { wet, depth, shift, mx, mz, sx, sz, qx, qz } = pool;
    // Borrow only the arrays, so a pool may own the tracer without a cycle.
    this.field = { wet, depth, shift, mx, mz, sx, sz, qx, qz };
    this.floating = cells();
    this.change = cells();
    this.coverage = new Float32Array(nx * nz);
    this.stranded = 0;
    this.u = cells();
    this.w = cells();
    this.boundary = pool.wet.filter((i) =>
      !pool.depth[i - 1] || !pool.depth[i + 1] || !pool.depth[i - nx] || !pool.depth[i + nx]
    );
  }
  // Retain the staggered normal component at each wet face. At a wall
  // the absent face has zero velocity. The short-wave drift is not used.
  velocities() {
    const p = this.field;
    let fastest = 0;
    for (const i of p.wet) {
      const d = p.depth[i];
      if (p.depth[i + 1]) {
        const h = .5 * (d + p.depth[i + 1]);
        this.u[i] = fifthCurrent(surfaceVelocity(p.mx[i], p.sx[i]), p.qx[i]) / h;
      }
      if (p.depth[i + nx]) {
        const h = .5 * (d + p.depth[i + nx]);
        this.w[i] = fifthCurrent(surfaceVelocity(p.mz[i], p.sz[i]), p.qz[i]) / h;
      }
      fastest = Math.max(fastest, Math.abs(this.u[i]), Math.abs(this.w[i]));
    }
    return fastest;
  }
  // One conservative donor-cell pass per substep. The sum of all
  // outgoing fractions from a cell is at most four times the maximum
  // face Courant number. Keep a margin even for strong release trials.
  surfaceStep(landing = null) {
    const { wet } = this.field;
    const { floating, change, u, w } = this;
    const parts = Math.max(1, Math.ceil(5 * this.velocities() * dt / ds));
    const fraction = dt / (parts * ds);
    for (let j = 0; j < parts; j++) {
      change.fill(0);
      for (const i of wet) {
        const x = fraction * u[i] * (u[i] >= 0 ? floating[i] : floating[i + 1]);
        const z = fraction * w[i] * (w[i] >= 0 ? floating[i] : floating[i + nx]);
        change[i] -= x + z;
        change[i + 1] += x;
        change[i + nx] += z;
      }
      for (const i of wet) floating[i] += change[i];
    }
    for (const i of this.boundary) {
      const lost = floating[i] * stick;
      this.stranded += lost;
      floating[i] -= lost;
    }
    for (const i of wet) {
      if (landing) floating[i] += landing[i];
      this.coverage[i] = -Math.expm1(-floating[i] / waterArea);
    }
    return parts;
  }
  step(forest, weather) {
    this.canopy ??= new Canopy(this.field, forest.members);
    const landing = this.canopy.step(forest.members, weather);
    this.parts = this.surfaceStep(landing);
    return landing;
  }
  inspect() {
    const { canopy, stranded } = this;
    const initial = canopy?.initial ?? 0;
    const stock = canopy ? sum(canopy.stock) : 0, air = canopy ? sum(canopy.air) : 0;
    const ground = canopy?.ground ?? 0, escaped = canopy?.escaped ?? 0;
    const delivered = canopy?.delivered ?? 0;
    const floating = sum(this.floating);
    return {
      initial,
      stock,
      air,
      ground,
      escaped,
      delivered,
      floating,
      stranded,
      error: initial - stock - air - ground - escaped - floating - stranded,
      waterError: delivered - floating - stranded,
    };
  }
}
