import { demand } from '../oil/oil.js';
import { reflectance } from '../oil/palette.js';
import { capacity, oil, stride } from '../oil/paint.js';
import { request } from './relief.js';

export const liftSeconds = .008;

// Fixed piles cut with white before looking. Complementary pairs give several greys.
const piles = [
  [0, 1],
  [0, 0, 1],
  [0, 0, 0, 1],
  [0, 0, 0, 0, 1],
  [0, 0, 0, 0, 0, 1],
  [0, 0, 0, 0, 0, 0, 1],
  [0, 0, 0, 0, 0, 0, 0, 1],
  [0, 0, .52, .48],
  [0, 0, .3, 0, .1, .6],
  [0, 0, 0, .86, 0, 0, .14],
  [0, 0, 0, .95, 0, 0, 0, .05],
  [0, .08, 0, 0, .05, .87],
  [0, .2, .1, .7],
  [0, 0, 0, .41, .31, 0, .28],
  [0, 0, .42, 0, 0, .58],
  [0, .13, 0, .045, 0, .825],
  [0, 0, 0, .02, 0, .58, .08, .32],
];
function paint(parts) {
  const m = new Float64Array(stride);
  m.set(parts);
  for (let j = 0; j < oil; j++) m[oil] += m[j] * demand[j];
  const v = m.reduce((a, b) => a + b);
  return m.map((x) => x / v);
}
const initial = [paint([1])];
for (const pile of piles) {
  for (const white of [0, .075, .25, .65, 1.8, 4, 10, 24, 65, 200]) {
    initial.push(paint([white, ...pile.slice(1)]));
  }
}
function swatch(a, k, out) {
  reflectance(a, k, out);
  for (let j = 0; j < 3; j++) out[j] = 255 * out[j] ** (1 / 2.1);
}
function distance(c, r, g, b) {
  const x = c[0] - r, y = c[1] - g, z = c[2] - b;
  return .9 * x * x + 1.2 * y * y + z * z;
}
// A sealed box. Tube contents arrive in the fixed proportions of each pile.
// Recovered mixtures alter the next dip. No separation into constituents.
export class Box {
  constructor(f) {
    this.f = f;
    this.wells = initial.map((_, i) => ({
      k: i * stride,
      id: i,
      v: 0,
      rgb: new Float64Array(3),
      returned: 0,
    }));
    this.charge = Math.max(.04, f.n * .00065);
    for (const well of this.wells) this.refill(well, this.charge);
  }
  refill(well, amount) {
    const f = this.f, parts = initial[well.id];
    if (f.mode === 'C') {
      for (let j = 0; j < stride; j++) {
        if (parts[j]) amount = Math.min(amount, Math.max(0, f.stock[j]) / parts[j]);
      }
    }
    if (amount < 1e-10) return;
    for (let j = 0; j < stride; j++) {
      const x = parts[j] * amount;
      if (f.mode === 'C') f.stock[j] = Math.max(0, f.stock[j] - x);
      else f.supplied[j] += x;
      f.tray[well.k + j] += x;
      f.cup[j] += x;
    }
    f.reserveFree[well.id] += parts[oil] * amount;
    well.v += amount;
    swatch(f.tray, well.k, well.rgb);
  }
  nearest(r, g, b) {
    let score = Infinity, best;
    for (const well of this.wells) {
      if (well.v < 1e-8) continue;
      const d = distance(well.rgb, r, g, b);
      if (d < score) {
        score = d;
        best = well;
      }
    }
    return best;
  }
  draw(well, volume) {
    const f = this.f;
    if (well.v < volume) this.refill(well, Math.max(volume - well.v, this.charge));
    if (well.v <= 0) return;
    const fraction = Math.min(1, volume / well.v);
    f.transfers?.draw(well.id, fraction);
    for (let j = 0; j < stride; j++) {
      const x = f.tray[well.k + j] * fraction;
      f.load[j] += x;
      f.cup[j] -= x;
      f.tray[well.k + j] -= x;
    }
    const free = f.reserveFree[well.id] * fraction;
    f.reserveFree[well.id] -= free;
    f.loadFree += free;
    f.loaded += well.v * fraction;
    well.v *= 1 - fraction;
    f.reused += well.returned * fraction;
    well.returned *= 1 - fraction;
    if (well.v < 1e-8) this.refill(well, this.charge);
  }
  wipe(well, fraction) {
    const f = this.f;
    f.transfers?.wipe(well.id, fraction);
    for (let j = 0; j < stride; j++) {
      const x = f.load[j] * fraction;
      f.tray[well.k + j] += x;
      f.cup[j] += x;
      f.load[j] -= x;
    }
    f.reserveFree[well.id] += f.loadFree * fraction;
    well.v += f.loaded * fraction;
    well.returned += f.loaded * fraction;
    f.loadFree *= 1 - fraction;
    f.loaded *= 1 - fraction;
    swatch(f.tray, well.k, well.rgb);
  }
}

// A head keeps its own charge. Between contacts the unused charge is
// parked in a sealed ferrule. Only a paid wipe gives it back to the box.
export class Brushes {
  constructor(f) {
    this.f = f;
    this.box = new Box(f);
    this.wipes = 0;
    this.dips = 0;
    this.continued = 0;
    this.failed = 0;
    this.mixTime = 0;
    this.rgb = new Float64Array(3);
    this.trial = new Float64Array(stride);
    this.blends = 0;
    for (const head of f.heads) {
      delete head.ready;
      head.mass = new Float64Array(stride);
      head.free = head.volume = 0;
      head.well = this.box.wells[0];
    }
  }
  // Inspect the charge optically. Decide on service before spending travel time.
  plan(head, r, g, b) {
    if (this.tools) [r, g, b] = this.tools.plan(head, r, g, b);
    this.loadWell = null;
    this.tint = null;
    this.returnWell = null;
    if (head.volume > 1e-9) {
      swatch(head.mass, 0, this.rgb);
      const d = distance(this.rgb, r, g, b);
      if (head.volume > .31 && d < 310) return liftSeconds;
      if (d > 1200) this.returnWell = this.box.nearest(...this.rgb) || head.well;
    }
    this.loadWell = this.box.nearest(r, g, b);
    if (this.loadWell) this.tryTint(r, g, b);
    return .025 + (this.returnWell ? .020 : 0) + (this.tint ? .018 : 0);
  }
  // Nominate a second pile from the visible chips. Test a small number
  // of cuts with the known, possibly contaminated contents of the box.
  tryTint(r, g, b) {
    const base = this.loadWell, c = base.rgb;
    let best = distance(c, r, g, b);
    if (best < 49) return;
    const u = r - c[0], v = g - c[1], w = b - c[2];
    let partner, penalty = best;
    for (const well of this.box.wells) {
      if (well === base || well.v < 1e-8) continue;
      const x = well.rgb[0] - c[0], y = well.rgb[1] - c[1], z = well.rgb[2] - c[2];
      const d = x * x + y * y + z * z;
      if (d < 4) continue;
      const t = (u * x + v * y + w * z) / d;
      if (t <= 0 || t >= 1) continue;
      const score = (u - t * x) ** 2 + (v - t * y) ** 2 + (w - t * z) ** 2 + .005 * d;
      if (score < penalty) {
        penalty = score;
        partner = well;
      }
    }
    if (!partner) return;
    const paint = this.f.tray;
    for (const part of [.125, .25, .5, .75]) {
      for (let j = 0; j < oil; j++) {
        this.trial[j] = paint[base.k + j] * (1 - part) / base.v + paint[partner.k + j] * part / partner.v;
      }
      swatch(this.trial, 0, this.rgb);
      const error = distance(this.rgb, r, g, b);
      if (error + 9 < best) {
        best = error;
        this.tint = partner;
        this.part = part;
      }
    }
  }
  resume(head) {
    if (this.tools) this.tools.current = head.number;
    const f = this.f;
    f.load = head.mass;
    f.loaded = head.volume;
    f.loadFree = head.free;
  }
  // A relay can start with the charge on the brush. Pay a lift without
  // planning a mixture or consuming a reading meant for the next mix.
  lift(head) {
    this.resume(head);
    this.f.strokes++;
    this.continued++;
    this.mixTime += liftSeconds;
  }
  begin(head, volume) {
    this.tools?.load(head);
    const f = this.f;
    this.resume(head);
    f.strokes++;
    if (this.returnWell) {
      this.box.wipe(this.returnWell, .965);
      this.wipes++;
    }
    if (this.loadWell) {
      const add = Math.max(0, Math.min(capacity, volume) - f.loaded);
      const cut = this.tint ? add * this.part : 0;
      this.box.draw(this.loadWell, add - cut);
      if (cut) {
        this.box.draw(this.tint, cut);
        this.blends++;
      }
      head.well = this.loadWell;
      this.dips++;
    } else this.continued++;
  }
  press(i, angle, pressure, target, cost) {
    const f = this.f;
    // Yield and capacity are physical responses local to this contact.
    const lift = f.movable(i, pressure);
    const give = Math.max(0, request(f, i, target, this.relief) + lift);
    const moved = f.contact(i, angle, pressure, give, cost, this.tools);
    if (!moved) this.failed++;
    return moved;
  }
  end(head) {
    const f = this.f;
    head.volume = f.loaded;
    head.free = f.loadFree;
    f.load = this.station;
    f.loaded = f.loadFree = 0;
  }
  station = new Float64Array(stride);
  flight(mm) {
    this.f.air += mm;
  }
  ledger() {
    const out = this.f.account();
    for (const [j, row] of out.rows.entries()) {
      const held = this.f.heads.reduce((v, h) => v + h.mass[j], 0);
      row.brush += held;
      row.error -= held;
    }
    return {
      ...out,
      failed: this.failed,
      wipes: this.wipes,
      dips: this.dips,
      blends: this.blends,
      continued: this.continued,
      serviceSeconds: this.mixTime,
    };
  }
}
