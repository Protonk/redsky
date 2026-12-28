import { clamp, random } from './math.js';
import { ground, layer, pigments, recipe, validStock } from './palette.js';
export { pigments, recipe, reflectance, validStock } from './palette.js';

// Volumes in one 50 µm coat on a 1 mm² site (0.05 µL). The last
// constituent is oil. Free oil is a subset of total oil, never extra volume.
export const oil = 8, stride = 9, capacity = 8;
const names = [...Object.keys(pigments), 'linseed oil'];
const blank = () => new Float64Array(stride);
const well = (r, g, b) => ((r >> 5) * 64 + (g >> 5) * 8 + (b >> 5));
const decayTime = 140;
// A bank of small brushes with local starting territories. Strokes may
// cross a territory edge. Travel is in mm, service time in seconds.
const span = 8, speed = 250, service = .025;

export class Film {
  constructor(w, h, mode = 'B', budget) {
    this.w = w;
    this.h = h;
    this.n = w * h;
    this.mode = mode;
    const n = this.n;
    this.mass = new Float64Array(n * stride);
    this.setMass = new Float64Array(n * stride);
    this.free = new Float64Array(n);
    this.mobile = new Float64Array(n);
    this.dry = new Float64Array(n);
    this.base = new Float64Array(3 * n);
    this.linear = new Float64Array(3 * n);
    this.direction = new Uint8Array(n);
    this.under = new Uint8Array(n);
    this.previous = new Uint8Array(n * 4);
    this.color = new Uint8Array(n * 4);
    this.tray = new Float64Array(512 * stride);
    this.reserveFree = new Float64Array(512);
    this.supplied = blank();
    this.cup = blank();
    this.stock = blank();
    this.initial = blank();
    this.load = blank();
    this.mix = new Float64Array(oil);
    this.visited = new Uint8Array(n);
    const order = Uint32Array.from({ length: n }, (_, i) => i);
    this.path = new Int32Array(6);
    const rng = random(513);
    this.tooth = Float32Array.from({ length: n }, () => .83 + .34 * rng());
    // Distribute a limited pass across the painting without a visible scan line.
    for (let i = n - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const t = order[i];
      order[i] = order[j];
      order[j] = t;
    }
    const columns = Math.ceil(w / span);
    this.heads = Array.from({ length: columns * Math.ceil(h / span) }, () => ({ sites: [] }));
    for (const i of order) {
      this.heads[Math.floor(i % w / span) + Math.floor(i / w / span) * columns].sites.push(i);
    }
    if (mode === 'C') {
      const amounts = budget || [.85, .37, .095, .12, .053, .22, .19, .105];
      if (!validStock(amounts)) throw Error('Invalid stock');
      this.stock.set(amounts.map((x) => x * n));
      this.stock[oil] = .55 * this.stock.reduce((a, b) => a + b);
      this.initial.set(this.stock);
    }
    this.clear();
    this.time = 0;
  }
  clear() {
    for (
      const a of [
        this.mass,
        this.setMass,
        this.free,
        this.mobile,
        this.dry,
        this.previous,
        this.tray,
        this.reserveFree,
        this.supplied,
        this.cup,
        this.load,
      ]
    ) a.fill(0);
    this.stock.set(this.initial);
    this.loaded = this.loadFree = 0;
    this.reused = this.picked = 0;
    this.strokes = this.contacts = this.distance = 0;
    this.air = 0;
    for (const head of this.heads) {
      head.end = head.sites[0];
      head.credit =
        head.cursor =
        head.spent =
        head.preparation =
          0;
    }
    this.direction.fill(128);
    this.under.fill(128);
    for (let i = 0; i < this.n; i++) {
      this.base.set(ground, i * 3);
      this.read(i);
    }
  }
  read(i) {
    layer(this.mass, i * stride, this.base, i * 3, this.linear, 3 * i);
    for (let j = 0; j < 3; j++) this.color[4 * i + j] = Math.round(255 * this.linear[3 * i + j] ** (1 / 2.1));
    this.color[i * 4 + 3] = Math.min(255, Math.round(180 * (this.dry[i] + this.mobile[i])));
  }
  // Optical contact with the set layers is retained in base, in application order.
  // Only the top film can move. Oil binds in place, with no volume loss.
  rest(dt) {
    if (!Number.isFinite(dt) || dt < 0) throw RangeError('Invalid film interval');
    this.time += dt;
    const decay = Math.exp(-dt / decayTime);
    for (let i = 0; i < this.n; i++) {
      if (!this.mobile[i]) continue;
      const k = stride * i;
      this.free[i] *= decay;
      if (this.free[i] > .05 * this.mass[k + oil]) continue;
      this.base.set(this.linear.subarray(3 * i, 3 * i + 3), 3 * i);
      this.under[i] = this.direction[i];
      for (let j = k; j < k + stride; j++) {
        this.setMass[j] += this.mass[j];
        this.mass[j] = 0;
      }
      this.dry[i] += this.mobile[i];
      this.mobile[i] = this.free[i] = 0;
    }
  }
  // A charge belongs to one continuous stroke. At lift-off the remaining
  // mixture goes into a sealed well. No sorting into individual constituents.
  lift() {
    if (this.loaded) {
      const k = this.bin;
      for (let j = 0; j < stride; j++) {
        this.cup[j] += this.load[j];
        this.tray[k * stride + j] += this.load[j];
      }
      this.reserveFree[k] += this.loadFree;
    }
    this.load.fill(0);
    this.loaded = this.loadFree = 0;
  }
  recover(k, volume) {
    const start = k * stride;
    let total = 0;
    for (let j = 0; j < stride; j++) total += this.tray[start + j];
    if (!total || !volume) return;
    const f = Math.min(1, volume / total);
    for (let j = 0; j < stride; j++) {
      const v = this.tray[start + j] * f;
      this.load[j] += v;
      this.tray[start + j] -= v;
      this.cup[j] -= v;
    }
    this.loadFree += this.reserveFree[k] * f;
    this.reserveFree[k] *= 1 - f;
    this.reused += total * f;
    this.loaded += total * f;
  }
  dip(mix, volume, oilRatio = .55, bin = 0) {
    if (
      !Number.isFinite(volume) || volume < 0 || volume > capacity || !Number.isFinite(oilRatio) ||
      oilRatio < 0 ||
      !validStock(mix) || !Number.isInteger(bin) || bin < 0 || bin >= 512
    ) throw RangeError('Invalid charge');
    this.lift();
    this.strokes++;
    this.bin = bin;
    let parts = 0;
    for (let j = 0; j < oil; j++) parts += mix[j];
    if (!volume || !parts) return;
    const limited = this.mode === 'C';
    if (limited) this.recover(bin, volume * .75);
    let amount = (volume - this.loaded) / (1 + oilRatio);
    if (limited && oilRatio) amount = Math.min(amount, this.stock[oil] / oilRatio);
    let pigment = 0;
    for (let j = 0; j < oil; j++) {
      const want = amount * (mix[j] / parts);
      const v = limited ? Math.min(want, this.stock[j]) : want;
      if (limited) this.stock[j] -= v;
      else this.supplied[j] += v;
      this.load[j] += v;
      pigment += v;
    }
    const binder = limited ? Math.min(this.stock[oil], pigment * oilRatio) : pigment * oilRatio;
    if (limited) this.stock[oil] -= binder;
    else this.supplied[oil] += binder;
    this.load[oil] += binder;
    this.loadFree += binder;
    this.loaded += pigment + binder;
    if (limited && volume > this.loaded) this.recover(bin, volume - this.loaded);
  }
  // Yield and mobility depend on mobile binder per unit film. Remove the
  // released share from the hairs before accepting pickup into the vacated space.
  movable(i, pressure) {
    const h = this.mobile[i];
    if (!h) return 0;
    const oiliness = clamp(this.free[i] / (.35 * h));
    const yieldPoint = .08 + .58 * (1 - oiliness);
    return h * clamp((pressure - yieldPoint) / (1 - yieldPoint)) * (.18 + .82 * oiliness);
  }
  contact(i, angle, pressure, amount, travel = 1) {
    if (
      !Number.isInteger(i) || i < 0 || i >= this.n || !Number.isFinite(amount) || amount < 0 ||
      !Number.isFinite(pressure) || pressure < 0 || pressure > 1 || !(travel > 0 && Number.isFinite(travel))
    ) throw RangeError('Invalid contact');
    const old = this.mobile[i], give = Math.min(this.loaded, amount);
    const take = Math.max(0, Math.min(this.movable(i, pressure), capacity - this.loaded + give));
    this.contacts++;
    this.distance += travel;
    if (!(give || take)) return;
    const out = this.loaded ? give / this.loaded : 0, back = old ? take / old : 0;
    const k = i * stride;
    let h = 0, held = 0;
    for (let j = 0; j < stride; j++) {
      const x = this.load[j], y = this.mass[k + j];
      this.mass[k + j] = y * (1 - back) + x * out;
      this.load[j] = x * (1 - out) + y * back;
      h += this.mass[k + j];
      held += this.load[j];
    }
    const moved = this.loadFree * out, lifted = this.free[i] * back;
    this.loadFree = this.loadFree * (1 - out) + lifted;
    this.free[i] = this.free[i] * (1 - back) + moved;
    this.loaded = held;
    this.picked += take;
    this.mobile[i] = h;
    if (give) this.direction[i] = angle;
    if (!h) this.direction[i] = this.under[i];
    this.read(i);
  }
  // Each seed follows its tangent over *adjacent* lattice sites. A break
  // in the path, a new hue or an untouched interval forces a lift and a new dip.
  apply(samples, dt) {
    if (samples.length !== 4 * this.n) throw Error('Mismatched optical sample count');
    const fresh = this.mode === 'A';
    if (fresh && this.contacts) this.clear();
    this.rest(dt);
    const first = !this.contacts;
    if (!first && dt === 0) return this.color;
    this.visited.fill(0);
    for (const head of this.heads) this.sweep(head, samples, dt, first);
    return this.color;
  }
  sweep(head, samples, dt, first) {
    const { w, h, visited, previous, path } = this;
    const { sites } = head;
    // The prepared ground has its own measured cost. In a continuing
    // painting no head can borrow time from the others or a future frame.
    let budget = first ? Infinity : head.credit + dt * speed;
    head.credit = 0;
    for (let m = 0; m < sites.length; m++) {
      const i = sites[head.cursor];
      head.cursor = (head.cursor + 1) % sites.length;
      if (visited[i]) continue;
      const p = i * 4, r = samples[p], g = samples[p + 1], b = samples[p + 2], angle = samples[p + 3];
      const delta = Math.abs(previous[p] - r) + Math.abs(previous[p + 1] - g) + Math.abs(previous[p + 2] - b);
      if (!first && delta < 3) continue;
      const flight = Math.hypot(i % w - head.end % w, Math.floor(i / w) - Math.floor(head.end / w));
      const overhead = flight + service * speed;
      if (budget < overhead + 1) {
        // Only unfinished work carries across frames. A resting brush
        // cannot bank minutes of idle time for an instantaneous repaint.
        head.credit = budget;
        head.cursor = (head.cursor + sites.length - 1) % sites.length;
        break;
      }
      budget -= overhead;
      this.air += flight;
      const before = this.distance;
      const pressure = first ? 1 : clamp((1 - Math.exp(-dt * 8)) * (.23 + delta * .016), .13, .91);
      const a = Math.PI * (angle / 255 - .5);
      const dx = Math.cos(a), dy = Math.sin(a), scale = Math.max(Math.abs(dx), Math.abs(dy));
      let length = 0, need = 0, last = i;
      for (let l = 0; l < path.length; l++) {
        const x = i % w + Math.round(l * dx / scale), y = Math.floor(i / w) + Math.round(l * dy / scale);
        if (x < 0 || y < 0 || x >= w || y >= h) break;
        const j = x + y * w, q = j * 4;
        if (visited[j]) break;
        if (l) {
          const gap = Math.abs(samples[q] - r) + Math.abs(samples[q + 1] - g) + Math.abs(samples[q + 2] - b);
          if (gap > 21) break;
          if (
            !first && Math.abs(previous[q] - samples[q]) + Math.abs(previous[q + 1] - samples[q + 1]) +
                  Math.abs(previous[q + 2] - samples[q + 2]) < 3
          ) break;
        }
        const cost = l && j % w !== last % w && Math.floor(j / w) !== Math.floor(last / w) ? Math.SQRT2 : 1;
        if (cost > budget) break;
        budget -= cost;
        last = j;
        visited[j] = 1;
        path[length++] = j;
        need += Math.max(0, this.tooth[j] - this.mobile[j] + this.movable(j, pressure));
      }
      recipe(r, g, b, this.mix);
      this.dip(this.mix, need, .55, well(r, g, b));
      last = i;
      for (let l = 0; l < length; l++) {
        const j = path[l], q = j * 4;
        const cost = l && j % w !== last % w && Math.floor(j / w) !== Math.floor(last / w) ? Math.SQRT2 : 1;
        this.contact(
          j,
          angle,
          pressure,
          Math.max(0, this.tooth[j] - this.mobile[j] + this.movable(j, pressure)),
          cost,
        );
        previous[q] = samples[q];
        previous[q + 1] = samples[q + 1];
        previous[q + 2] = samples[q + 2];
        last = j;
      }
      this.lift();
      head.end = last;
      const cost = (overhead + this.distance - before) / speed;
      if (first) head.preparation += cost;
      else head.spent += cost;
    }
  }
  account() {
    const rows = names.map((name, j) => {
      let mobile = 0, set = 0;
      for (let k = j; k < this.mass.length; k += stride) {
        mobile += this.mass[k];
        set += this.setMass[k];
      }
      const deposited = mobile + set,
        initial = this.initial[j],
        added = this.supplied[j],
        cup = this.cup[j],
        stock = this.stock[j],
        brush = this.load[j];
      return {
        name,
        initial,
        added,
        deposited,
        mobile,
        set,
        brush,
        cup,
        stock,
        error: initial + added - deposited - cup - stock - brush,
      };
    });
    return {
      mode: this.mode,
      time: this.time,
      strokes: this.strokes,
      contacts: this.contacts,
      travelMm: this.distance,
      flightMm: this.air,
      brushes: this.heads.length,
      speedMmPerSecond: speed,
      liftAndDipSeconds: service,
      longestPreparation: this.heads.reduce((a, h) => Math.max(a, h.preparation), 0),
      longestActiveTime: this.heads.reduce((a, h) => Math.max(a, h.spent), 0),
      picked: this.picked,
      reused: this.reused,
      rows,
    };
  }
}
