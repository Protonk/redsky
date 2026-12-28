import { clamp, random } from './math.js';

// Three broad bands, infinite-thickness Kubelka–Munk. Each row gives
// K/S followed by relative scattering per unit volume. Studio estimates.
export const pigments = {
  'flake white': [.009, .014, .029, 1.5],
  'ivory black': [68, 64, 59, .19],
  'vermilion': [.115, 13, 25, .88],
  'yellow ochre': [.088, .86, 11, .72],
  'rose madder': [2.4, 38, 11, .27],
  'cobalt blue': [33, 18, 4, .55],
  'Prussian blue': [68, 19, 8, .24],
  'viridian': [37, 5.6, 15, .59],
};
const inks = Object.values(pigments), count = inks.length;
export const validStock = (amounts) =>
  amounts.length === count && amounts.every((x) => x >= 0 && Number.isFinite(x));
const blank = () => new Float64Array(count);
const bin = (rgb, p) => ((rgb[p] >> 5) * 64 + (rgb[p + 1] >> 5) * 8 + (rgb[p + 2] >> 5)) * count;
const inverse = (q) => 1 / (1 + q + Math.sqrt(q * (q + 2)));
const cross = (a, b) => [a[1] * b[2] - b[1] * a[2], a[2] * b[0] - b[2] * a[0], a[0] * b[1] - b[0] * a[1]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
// Tetrahedra in K/S space share the white-black axis. Use the sector
// containing the measured chroma. Project infeasible mixtures onto its face.
const sectors = [2, 3, 7, 6, 5, 4].map((a, i, order) => {
  const b = order[(i + 1) % order.length];
  const [u, v, w] = [1, a, b].map((j) => inks[j].map((k, c) => k - inks[0][c]));
  const det = dot(u, cross(v, w));
  return { a, b, rows: [cross(v, w), cross(w, u), cross(u, v)].map((r) => r.map((x) => x / det)) };
});
const ratios = Float64Array.from({ length: 256 }, (_, i) => {
  const R = Math.max(.008, (i / 255) ** 2.1);
  return (1 - R) ** 2 / (2 * R);
});
export function recipe(r, g, b, out = blank()) {
  const q = [ratios[r] - .009, ratios[g] - .014, ratios[b] - .029];
  out.fill(0);
  for (const { a, b, rows } of sectors) {
    const x = dot(rows[1], q), y = dot(rows[2], q);
    if (x < -1e-8 || y < -1e-8) continue;
    const z = Math.max(0, dot(rows[0], q));
    out[0] = Math.max(0, 1 - x - y - z) / inks[0][3];
    out[1] = z / inks[1][3];
    out[a] = Math.max(0, x) / inks[a][3];
    out[b] = Math.max(0, y) / inks[b][3];
    break;
  }
  let sum = 0;
  for (let j = 0; j < count; j++) sum += out[j];
  if (sum === 0) out[0] = 1;
  else for (let j = 0; j < count; j++) out[j] /= sum;
  return out;
}

export function reflectance(mass, k = 0, out = new Float64Array(3)) {
  let r = 0, g = 0, b = 0, s = 0;
  for (let j = 0; j < count; j++) {
    const p = inks[j], w = mass[k + j] * p[3];
    r += p[0] * w;
    g += p[1] * w;
    b += p[2] * w;
    s += w;
  }
  if (s > 0) {
    out[0] = inverse(r / s);
    out[1] = inverse(g / s);
    out[2] = inverse(b / s);
  } else out.fill(0);
  return out;
}

// One site per brush contact. Units of volume are site area × one film thickness.
// A brush traverses short rows. Its heel carries a part of the lifted mixture
// into the next impression. C sorts scrap by its visible colour. Each well
// retains its actual mixture, and never releases its constituents separately.
export class Film {
  constructor(w, h, mode = 'B', budget) {
    this.w = w;
    this.h = h;
    this.mode = mode;
    this.n = w * h;
    this.time = 0;
    this.mass = new Float64Array(this.n * count);
    this.wet = new Float32Array(this.n);
    this.previous = new Uint8Array(this.n * 4);
    this.color = new Uint8Array(this.n * 4);
    this.tray = new Float64Array(512 * count);
    this.supplied = blank();
    this.cup = blank();
    this.stock = blank();
    this.strokes = 0;
    this.picked = 0;
    this.reused = 0;
    this.initial = blank();
    if (mode === 'C') {
      const amounts = budget || [.85, .37, .095, .12, .053, .22, .19, .105];
      if (!validStock(amounts)) throw Error('Invalid stock');
      this.stock.set(amounts.map((x) => x * this.n));
      this.initial.set(this.stock);
    }
    const rng = random(513);
    this.tooth = Float32Array.from({ length: this.n }, () => 0.83 + 0.34 * rng());
  }
  apply(samples, dt) {
    const { mass, wet, previous, stock, cup, mode, n, color } = this;
    if (samples.length !== 4 * n) throw Error('Mismatched optical sample count');
    const fresh = mode === 'A';
    if (fresh) {
      mass.fill(0);
      this.supplied.fill(0);
      cup.fill(0);
      this.picked = 0;
      this.strokes = 0;
    }
    const first = fresh || !this.strokes;
    const dry = Math.exp(-dt / 140);
    const tip = blank(), mix = blank(), R = new Float64Array(3);
    const tray = this.tray;
    let last = 0;
    const release = () => {
      for (let j = 0; j < count; j++) {
        cup[j] += tip[j];
        tray[last + j] += tip[j];
        tip[j] = 0;
      }
    };
    const reclaim = (k, well, amount) => {
      let volume = 0;
      for (let j = 0; j < count; j++) volume += tray[well + j];
      if (volume < 1e-10 || amount <= 0) return 0;
      const fraction = Math.min(1, amount / volume);
      for (let j = 0; j < count; j++) {
        const v = tray[well + j] * fraction;
        tray[well + j] -= v;
        cup[j] -= v;
        mass[k + j] += v;
      }
      this.reused += volume * fraction;
      return volume * fraction;
    };
    for (let i = 0; i < n; i++) {
      const p = i * 4, k = i * count;
      if (i % 7 === 0 || i % this.w === 0) release();
      const diff = Math.abs(previous[p] - samples[p]) + Math.abs(previous[p + 1] - samples[p + 1]) +
        Math.abs(previous[p + 2] - samples[p + 2]);
      wet[i] *= dry;
      if (!first && !diff && wet[i] > .85) continue;
      // A resting knife leaves the film alone. New light renews the load.
      if (!first && diff < 3 && i % 29 !== this.frame % 29) continue;
      const pressure = first ? 1 : clamp((1 - Math.exp(-dt * 8)) * (.16 + diff * .013), .08, .88);
      const yieldFraction = pressure * (.6 + .4 * wet[i]);
      const target = this.tooth[i] * (.91 + .15 * samples[p + 1] / 255);
      recipe(samples[p], samples[p + 1], samples[p + 2], mix);
      let amount = target;
      last = bin(color, p);
      for (let j = 0; j < count; j++) {
        const old = mass[k + j];
        const lift = old * yieldFraction;
        mass[k + j] = old - lift + tip[j];
        amount -= mass[k + j];
        this.picked += lift;
        tip[j] = lift * .18;
        const scrap = lift - tip[j];
        cup[j] += scrap;
        if (mode === 'C') tray[last + j] += scrap;
      }
      amount = Math.max(0, amount);
      if (mode === 'C') amount -= reclaim(k, bin(samples, p), amount * .78);
      let deficit = 0;
      for (let j = 0; j < count; j++) {
        let load = mix[j] * amount;
        if (mode === 'C') {
          deficit += Math.max(0, load - stock[j]);
          load = Math.min(load, stock[j]);
          stock[j] -= load;
        } else this.supplied[j] += load;
        mass[k + j] += load;
      }
      if (deficit > 0) {
        deficit -= reclaim(k, bin(samples, p), deficit);
        if (deficit > 0) reclaim(k, last, deficit);
      }
      this.strokes++;
      wet[i] += (1 - wet[i]) * pressure;
      reflectance(mass, k, R);
      let thickness = 0;
      for (let j = 0; j < count; j++) thickness += mass[k + j];
      const cover = clamp(thickness * 1.13);
      for (let j = 0; j < 3; j++) {
        const primer = [.205, .162, .122][j];
        color[p + j] = Math.round(255 * (primer + (R[j] - primer) * cover) ** (1 / 2.1));
        previous[p + j] = samples[p + j];
      }
      color[p + 3] = Math.min(255, Math.round(thickness * 190));
    }
    release();
    this.frame = (this.frame || 0) + 1;
    this.time += dt;
    return color;
  }
  account() {
    const film = blank();
    for (let k = 0; k < this.mass.length; k++) film[k % count] += this.mass[k];
    const rows = Object.keys(pigments).map((name, i) => {
      const initial = this.initial[i],
        added = this.supplied[i],
        deposited = film[i],
        cup = this.cup[i],
        stock = this.stock[i];
      return {
        name,
        initial,
        added,
        deposited,
        cup,
        stock,
        error: initial + added - deposited - cup - stock,
      };
    });
    return {
      mode: this.mode,
      time: this.time,
      strokes: this.strokes,
      picked: this.picked,
      reused: this.reused,
      rows,
    };
  }
}
