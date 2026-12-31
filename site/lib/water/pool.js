import {
  bilinear,
  clock,
  crossWeight,
  fast,
  meanStep,
  middle,
  shearStep,
  slow,
  slowMean,
  surfaceVelocity,
} from '../../vendor/motion.js';
import { center, topMean } from '../../vendor/coast.js';
import { fifthContrast, fifthCurrent, fifthDecay, fifthShift } from '../../vendor/reading.js';

export const nx = 64, nz = 40, ds = 0.08, poolStep = 1 / 60;
const area = ds * ds;
export const columnRate = .0026;
const memory = .8, fade = poolStep / memory, survival = Math.exp(-fade);
const cells = () => new Float64Array(nx * nz);

// Each cosine decays over the step by its own exponent x. The ripple
// memory weights its contribution at fraction r by exp(-fade*(1-r)).
// Factor out survival and use the same integral with x shifted by fade.
// Without that shift this is the ordinary signed mean (lean/RedSky/Water/Travel.lean).
function topIntegral(M, S, Q, t, shift) {
  const third = slowMean(9 * t - shift);
  const fifth = Q ? slowMean(25 * t - shift) : 0;
  return topMean(slowMean(t - shift), third, fifth, M, S, Q);
}

export function pressureKick(eta, i, j, h) {
  return -9.81 * poolStep * h * (eta[j] - eta[i]) / ds;
}

// The basin and a single face replaying recorded impulses use this same step.
export function coastFace(m, s, Q, top, fading, i, h, kick, pressure) {
  const M = m[i] + kick + pressure;
  const S = s[i] + kick;
  const t = clock(columnRate, poolStep, h), a = slow(t), b = fast(t);
  const c = middle(a, b), d = crossWeight(a, b);
  // Both observations start from the kicked state.
  top[i] = topIntegral(M, S, Q[i], t, 0);
  fading[i] = survival * topIntegral(M, S, Q[i], t, fade);
  m[i] = meanStep(c, d, M, S);
  s[i] = shearStep(c, d, M, S);
  if (Q[i]) {
    const decay = fifthDecay(t), dm = fifthShift(Q[i], b, decay);
    m[i] += dm;
    s[i] = fifthContrast(s[i], dm);
    Q[i] *= decay;
  }
}

// Linear long waves on a staggered grid. East and seaward faces are stored
// with their left and near cells. A missing connection is a reflecting wall.
export class Pool {
  constructor(shore) {
    this.shift = shore.shift ?? [0, 0];
    this.ripples = new Float32Array(32);
    for (let j = 0; j < 8; j++) {
      const k = 18 + j * 6.81, a = 0.74 * Math.sin(41 * j) - 0.39;
      this.ripples.set([k * Math.cos(a), k * Math.sin(a), 0, j * 3.1], 4 * j);
    }
    this.depth = cells();
    this.eta = cells();
    this.mx = cells();
    this.mz = cells();
    this.sx = cells();
    this.sz = cells();
    // A retained fifth-mode coordinate Q = h*q on each face. Zero in the
    // ordinary two-mode pool. Wind and pressure inject no hidden component.
    this.qx = cells();
    this.qz = cells();
    // Mean over the last coast of h times the signed current at the top
    // of each face (m²/s). The instantaneous readings stay in read().
    this.topX = cells();
    this.topZ = cells();
    // The same face integrals with the ripple memory kernel (m²/s).
    this.fadingX = cells();
    this.fadingZ = cells();
    this.driftX = cells();
    this.driftZ = cells();
    this.windX = cells();
    this.windZ = cells();
    this.wet = [];
    this.inlet = 0;
    this.incoming = 0;
    this.outgoing = 0;
    this.dosed = 0;
    this.time = 0;
    for (let z = 1; z < nz - 1; z++) {
      for (let x = 1; x < nx - 1; x++) {
        const i = x + z * nx, X = (x + 0.5) * ds - 2.56, Z = 2 + (z + 0.5) * ds;
        const east = X + this.shift[0], north = Z + this.shift[1];
        const d = -shore.height(east, north);
        if (d < 0.025 || shore.edge(east, north) > 0) continue;
        this.depth[i] = d;
        this.wet.push(i);
        if (Math.abs(X - 0.45) < 0.25 && i > this.inlet) this.inlet = i;
      }
    }
    this.initial = this.volume();
  }
  volume() {
    let sum = 0;
    for (const i of this.wet) sum += this.depth[i] + this.eta[i];
    return sum * area;
  }
  // Uniform addition in m³ on the fixed wet mask, independent of the inlet.
  dose(volume) {
    if (!Number.isFinite(volume) || !this.wet.length) throw RangeError('Invalid volume');
    const rise = volume / (area * this.wet.length);
    if (this.wet.some((i) => this.depth[i] + this.eta[i] + rise <= 0)) {
      throw RangeError('Dose would dry a cell');
    }
    for (const i of this.wet) this.eta[i] += rise;
    this.dosed += volume;
    return rise;
  }
  inspect() {
    const volume = this.volume();
    return {
      volume,
      initial: this.initial,
      incoming: this.incoming,
      outgoing: this.outgoing,
      dosed: this.dosed,
      error: volume - this.initial - this.incoming + this.outgoing - this.dosed,
      range: [Math.min(...this.eta), Math.max(...this.eta)],
    };
  }
  // Each face carries discharge at its own resting depth. A wall
  // contributes zero normal velocity and still counts in the average.
  velocity(i, offset, discharge) {
    const h = this.depth[i], forward = this.depth[i + offset], back = this.depth[i - offset];
    return center(
      back ? discharge[i - offset] : 0,
      middle(h, back),
      forward ? discharge[i] : 0,
      middle(h, forward),
    );
  }
  read(i) {
    const h = this.depth[i];
    if (!h) return null;
    const x = this.velocity(i, 1, this.mx), z = this.velocity(i, nx, this.mz);
    const a = this.velocity(i, 1, this.sx), b = this.velocity(i, nx, this.sz);
    return {
      height: h + this.eta[i],
      upper: [x + a, z + b],
      lower: [x - a, z - b],
      surface: [
        fifthCurrent(surfaceVelocity(x, a), this.velocity(i, 1, this.qx)),
        fifthCurrent(surfaceVelocity(z, b), this.velocity(i, nx, this.qz)),
      ],
      surfaceMean: this.time === 0 ? null : [
        this.velocity(i, 1, this.topX),
        this.velocity(i, nx, this.topZ),
      ],
      drift: [this.driftX[i], this.driftZ[i]],
    };
  }
  stress(weather) {
    const [ux, uz] = weather.wind(this.shift[0], 3 + this.shift[1], 0.5);
    for (let i = 0; i < 32; i += 4) {
      const k = Math.hypot(this.ripples[i], this.ripples[i + 1]);
      const speed = (ux * this.ripples[i] + uz * this.ripples[i + 1]) / k;
      const target = Math.min(.007, Math.max(0, speed) * .0025) / k;
      this.ripples[i + 2] += (target - this.ripples[i + 2]) * (1 - survival * survival);
    }
    // Piecewise bilinear gust reconstruction from a 0.32 m lattice.
    for (let z = 0; z < nz; z += 4) {
      for (let x = 0; x < nx; x += 4) {
        const [u, w] = weather.wind(x * ds - 2.56 + this.shift[0], z * ds + 2 + this.shift[1], 0.42);
        const f = 0.000008 * Math.hypot(u, w);
        const i = x + nx * z;
        this.windX[i] = f * u;
        this.windZ[i] = f * w;
      }
    }
    for (const wind of [this.windX, this.windZ]) {
      for (const i of this.wet) {
        const x = i % nx, z = i / nx | 0, l = Math.min(x & ~3, nx - 8), m = Math.min(z & ~3, nz - 8);
        const k = l + nx * m, a = Math.min(1, (x - l) / 4), b = Math.min(1, (z - m) / 4);
        wind[i] = bilinear(a, b, wind[k], wind[k + 4], wind[k + 4 * nx], wind[k + 4 * nx + 4]);
      }
    }
  }
  faces(offset, m, s, wind) {
    const { eta, depth } = this;
    const Q = offset === 1 ? this.qx : this.qz;
    const top = offset === 1 ? this.topX : this.topZ;
    const fading = offset === 1 ? this.fadingX : this.fadingZ;
    for (const i of this.wet) {
      const j = i + offset;
      if (!depth[j]) continue;
      const h = 0.5 * (depth[i] + depth[j]);
      coastFace(m, s, Q, top, fading, i, h, wind[i] * poolStep, pressureKick(eta, i, j, h));
    }
  }
  step(seaHead = null) {
    this.faces(1, this.mx, this.sx, this.windX);
    this.faces(nx, this.mz, this.sz, this.windZ);
    for (const i of this.wet) {
      this.eta[i] += poolStep / ds * (this.mx[i - 1] - this.mx[i] + this.mz[i - nx] - this.mz[i]);
      // D' = U - D / memory, with U reconstructed from the two faces.
      this.driftX[i] = survival * this.driftX[i] + poolStep * this.velocity(i, 1, this.fadingX);
      this.driftZ[i] = survival * this.driftZ[i] + poolStep * this.velocity(i, nx, this.fadingZ);
    }
    if (seaHead !== null) {
      const i = this.inlet;
      const volume = poolStep * 0.018 *
        (Math.max(0, seaHead - 0.008) ** 1.5 - Math.max(0, this.eta[i] - 0.008) ** 1.5);
      this.eta[i] += volume / area;
      this.incoming += Math.max(0, volume);
      this.outgoing += Math.max(0, -volume);
    }
    for (let i = 0; i < 32; i += 4) {
      const k = Math.hypot(this.ripples[i], this.ripples[i + 1]);
      this.ripples[i + 3] = (this.ripples[i + 3] - poolStep * Math.sqrt(9.81 * k + .000074 * k ** 3)) %
        (2 * Math.PI);
    }
    this.time += poolStep;
  }
}
