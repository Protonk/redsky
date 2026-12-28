import { backtrace, dx, field, H, interval, N, phase, plane, saturation, size } from './air-grid.js';
import { mix, random } from './math.js';

// Only the height dependence of the initial humidity sounding survives
// as a target. The interior gets the same tendency everywhere in a layer.
function sounding(j, temperature) {
  if (temperature > 22) {
    return .61 + .38 * Math.exp(-(((j - 3.3) / 2.48) ** 2)) + .36 * Math.exp(-(((j - 15) / 1.7) ** 2));
  }
  return .66 + .36 * Math.exp(-(((j - 1.7) / 1.15) ** 2)) +
    .36 * Math.exp(-(((j - 6.2) / 2.4) ** 2)) + .42 * Math.exp(-(((j - 16) / 1.45) ** 2));
}

// At the seams of the periodic box, exchange air with an external atmosphere.
// Independent innovations for two wind components, heat and moisture, smooth
// over 3.3 km horizontally and 1.5 km vertically. No prescribed liquid field.
const knots = 6, layer = knots * knots, count = layer * knots;
const decay = Math.exp(-interval / 420), innovation = Math.sqrt(1 - decay * decay);
const taper = (x) => Math.max(0, 1 - Math.min(x + .5, N - x - .5) / 4);
class Margin {
  constructor(seed) {
    this.rng = random(seed + 92631);
    this.data = new Float32Array(count * 4);
    this.strips = [];
    for (let j = 0; j < H; j++) {
      for (let z = 0; z < N; z++) {
        for (let x = 0; x < N; x++) {
          const ax = taper(x), az = taper(z);
          if (!ax && !az) continue;
          const X = x * knots / N, Z = z * knots / N, Y = j * (knots - 1) / H;
          const l = X | 0, m = Z | 0, n = Y | 0;
          this.strips.push({
            i: x + N * z + plane * j,
            j,
            ax,
            az,
            base: l + knots * m + n * layer,
            right: l === knots - 1 ? 1 - knots : 1,
            front: m === knots - 1 ? knots - layer : knots,
            h: X - l,
            k: Z - m,
            g: Y - n,
          });
        }
      }
    }
    this.renew(0, 1);
  }
  renew(a, b) {
    const r = this.rng, d = this.data;
    // Sum of three uniforms, centered and scaled to unit variance.
    for (let i = 0; i < d.length; i++) d[i] = a * d[i] + b * (r() + r() + r() - 1.5) * 2;
  }
  exchange(fields, target, wind) {
    const [u, w, , t, r, c] = fields, d = this.data;
    let input = 0;
    this.renew(decay, innovation);
    for (const { i, j, ax, az, base, right, front, h, k, g } of this.strips) {
      const { U, W, q0, qs } = target[j];
      const weight = Math.min(1, (ax * Math.abs(U) + az * Math.abs(W)) * interval / (2 * dx));
      for (let f = 0; f < 4; f++) {
        const I = base + f * count, J = I + layer;
        const ext = mix(
          mix(mix(d[I], d[I + right], h), mix(d[I + front], d[I + right + front], h), k),
          mix(mix(d[J], d[J + right], h), mix(d[J + front], d[J + right + front], h), k),
          g,
        );
        if (f === 0) u[i] += weight * (U + .46 * wind * ext - u[i]);
        if (f === 1) w[i] += weight * (W + .46 * wind * ext - w[i]);
        if (f === 2) t[i] += weight * (.8 * ext - t[i]);
        if (f === 3) {
          const change = Math.max(-r[i], weight * (Math.max(0, q0 + .32 * qs * ext) - r[i] - c[i]));
          r[i] += change;
          input += change;
        }
      }
    }
    return input;
  }
}

// One face transfer debits and credits the adjacent cells equally. Positive
// face velocities are the ones used in Weather.project's backward divergence.
function transfer(q, b, u, w, v, ratio) {
  b.set(q);
  for (let i = 0; i < size; i++) {
    const R = i + (i % N === N - 1 ? 1 - N : 1);
    const F = i + (i % plane >= plane - N ? N - plane : N), A = i + plane;
    const U = u[i], W = w[i], V = v[i];
    const fx = ratio * U * (U > 0 ? q[i] : q[R]), fz = ratio * W * (W > 0 ? q[i] : q[F]);
    b[i] -= fx + fz;
    b[R] += fx;
    b[F] += fz;
    if (A < size) {
      const fy = ratio * V * (V > 0 ? q[i] : q[A]);
      b[i] -= fy;
      b[A] += fy;
    }
  }
}

function transport(a, b, scratch) {
  const [u, w, v] = a;
  let peak = 0;
  for (let i = 0; i < size; i++) {
    const L = i + (i % N ? -1 : N - 1), B = i + (i % plane < N ? plane - N : -N);
    const out = Math.max(0, u[i]) + Math.max(0, -u[L]) + Math.max(0, w[i]) +
      Math.max(0, -w[B]) + Math.max(0, v[i]) + (i < plane ? 0 : Math.max(0, -v[i - plane]));
    peak = Math.max(peak, out);
  }
  const steps = Math.max(1, Math.ceil(peak * interval / (.9 * dx)));
  if (!Number.isFinite(steps)) throw Error('Nonfinite atmospheric flow');
  for (let q = 3; q < 6; q++) {
    let src = a[q];
    for (let k = steps; k > 0; k--) {
      const dest = k % 2 ? b[q] : scratch;
      transfer(src, dest, u, w, v, interval / (steps * dx));
      src = dest;
    }
  }
  return steps;
}

export function inventory([, , , , r, c]) {
  let water = 0;
  for (let i = 0; i < size; i++) water += r[i] + c[i];
  return water / size;
}

export class Circulation {
  constructor(seed, initial) {
    this.margin = new Margin(seed);
    this.gravity = 9.81;
    this.scratch = field();
    this.past = new Float32Array(4 * size);
    this.present = new Float32Array(4 * size);
    this.detail = new Float32Array(4 * size);
    // Mean g/kg over the entire constant-density volume.
    this.water = {
      initial: inventory(initial),
      surface: 0,
      layers: 0,
      boundary: 0,
      rain: 0,
      condensed: 0,
      evaporated: 0,
    };
  }
  // The mean advection of each level is already carried by air.flow. Keep
  // a short memory of departures from it to move detail through the volume.
  // Store g/kg followed by displacements (km, in the shader's x,z,y order).
  carry(air) {
    [this.past, this.present] = [this.present, this.past];
    const [u, w, v, , , c] = air.a;
    const { past, present } = this;
    const decay = Math.exp(-interval / 45), gain = .001 * 45 * (1 - decay);
    for (let j = 0; j < H; j++) {
      const meanX = (air.flow[2 * j] - air.previous[2 * j]) / interval;
      const meanZ = (air.flow[2 * j + 1] - air.previous[2 * j + 1]) / interval;
      for (let i = j * plane; i < (j + 1) * plane; i++) {
        const L = i + (i % N ? -1 : N - 1), B = i + (i % plane < N ? plane - N : -N);
        const k = 4 * i;
        present[k] = c[i];
        present[k + 1] = decay * past[k + 1] + gain * (.5 * (u[i] + u[L]) - meanX);
        present[k + 2] = decay * past[k + 2] + gain * (.5 * (w[i] + w[B]) - meanZ);
        present[k + 3] = decay * past[k + 3] + gain * .5 * (v[i] + (j ? v[i - plane] : 0));
      }
    }
  }
  texture(t) {
    const { detail, past, present } = this;
    for (let k = 0; k < detail.length; k++) detail[k] = mix(past[k], present[k], t);
    return detail;
  }
  advance(air) {
    const { a, b, flow, forcing } = air, dt = interval;
    const [u, w, v, t, r, c] = b;
    const { temperature, humidity } = forcing;
    this.substeps = transport(a, b, this.scratch);
    const target = [], surface = saturation(0, 0, temperature);
    let sea = 0, layers = 0, rain = 0, condensed = 0, evaporated = 0;
    for (let j = 0; j < H; j++) {
      const y = (j + .5) * dx;
      const [U, W] = air.prevailing(j);
      const qs = saturation(y, 0, temperature);
      const q0 = qs * Math.max(0, sounding(j, temperature) + humidity);
      target.push({ U, W, q0, qs });
      let mean = 0;
      for (let i = j * plane; i < (j + 1) * plane; i++) mean += r[i] + c[i];
      const supply = (q0 - mean / plane) * dt / 1600;
      for (let z = 0; z < N; z++) {
        for (let x = 0; x < N; x++) {
          const i = j * plane + z * N + x;
          backtrace(a, b, i, x, z, j, 3);
          if (!j) {
            const exchange = .0016 * dt / dx * Math.hypot(u[i], w[i]);
            const flux = exchange * Math.max(0, surface - r[i]);
            r[i] += flux;
            sea += flux;
            t[i] += exchange * (3 - t[i]);
          }
          const input = Math.max(-r[i], supply);
          r[i] += input;
          layers += input;
          const vertical = .5 * (a[2][i] + (j ? a[2][i - plane] : 0));
          t[i] += dt * (-.0028 * vertical - t[i] / 1200);
          const d = phase(y, t[i], r[i], c[i], dt, temperature);
          r[i] -= d;
          c[i] += d;
          t[i] += 2.48 * d;
          if (d >= 0) condensed += d;
          else evaporated -= d;
          const falling = dt / 900 * Math.max(0, c[i] - .45);
          c[i] -= falling;
          rain += falling;
          u[i] += (U - u[i]) * dt / 1050;
          w[i] += (W - w[i]) * dt / 1050;
        }
      }
    }
    const { water } = this;
    water.boundary += this.margin.exchange(b, target, forcing.wind) / size;
    water.layers += layers / size;
    water.surface += sea / size;
    water.condensed += condensed / size;
    water.evaporated += evaporated / size;
    water.rain += rain / size;
    for (let j = 0; j < H; j++) {
      let su = 0, sw = 0;
      for (let i = j * plane; i < (j + 1) * plane; i++) {
        su += u[i];
        sw += w[i];
        if (j === H - 1) v[i] = 0;
        else {
          const buoyancy = this.gravity * .5 * ((t[i] + t[i + plane]) / 280 - .001 * (c[i] + c[i + plane]));
          v[i] += dt * (buoyancy - v[i] / 480);
        }
      }
      flow[2 * j] += su * dt / plane;
      flow[2 * j + 1] += sw * dt / plane;
    }
  }
}
