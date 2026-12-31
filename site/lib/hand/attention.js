import { clamp, random } from '../base/math.js';
import { revisionTarget } from './relief.js';

// Exchange neighbouring stroke starts once at setup. Every site still
// belongs to exactly one brush, and each brush has the same number of
// starts as before. Flights are charged from the actual last contact.
export function overlap({ w, h, n, heads }) {
  const rng = random(5763);
  const assigned = Uint32Array.from({ length: n }, (_, i) => i);
  for (let i = 0; i < n; i++) {
    const x = i % w + Math.round((rng() - .5) * 5);
    const y = Math.floor(i / w) + Math.round((rng() - .5) * 5);
    if (x < 0 || x >= w || y < 0 || y >= h) continue;
    const j = x + w * y, t = assigned[j];
    assigned[j] = assigned[i];
    assigned[i] = t;
  }
  for (const head of heads) {
    head.sites = head.sites.map((i) => assigned[i]);
    head.end = head.sites[0];
  }
}

// A decision reads a view of the present canvas, an optical history, an
// estimate of the relief, and the receipt from the previous application.
// Nothing here can look up the pigment or set state of any site.
export const speed = 250;
const gap = (a, i, b, j) =>
  Math.abs(a[i] - b[j]) + Math.abs(a[i + 1] - b[j + 1]) + Math.abs(a[i + 2] - b[j + 2]);
export class Attention {
  constructor(w, h) {
    this.w = w;
    this.h = h;
    const n = w * h;
    this.recent = new Float32Array(n * 4);
    this.aim = new Uint8ClampedArray(n * 4);
    this.intent = new Uint8Array(n * 4);
    this.lastFace = new Uint8Array(n * 4);
    this.score = new Float32Array(n);
    this.waitUntil = new Float64Array(n);
    this.strength = new Uint8Array(n);
    this.lastTried = new Float64Array(n).fill(-Infinity);
    this.lastMoved = new Float64Array(n).fill(-Infinity);
    this.path = new Int32Array(6);
    this.visited = new Uint8Array(n);
  }
  see(samples, easel, now, dt, first) {
    const { aim, recent, score, lastFace, intent, waitUntil } = this;
    const { face, rake } = easel;
    const update = first ? 1 : -Math.expm1(-dt / 18);
    for (let i = 0, p = 0; i < score.length; i++, p += 4) {
      for (let j = p; j < p + 3; j++) {
        recent[j] += update * (samples[j] - recent[j]);
        aim[j] = .77 * samples[j] + .23 * recent[j];
      }
      aim[p + 3] = samples[p + 3];
      const error = gap(face, p, aim, p);
      const shift = gap(aim, p, intent, p);
      // A changed canvas can recall the hand even in absolutely still light.
      // Leave an already close passage alone. A raised ridge is costly to disturb.
      const cost = 13 + Math.min(22, 180 * Math.abs(rake[i]));
      const wake = first || now >= waitUntil[i] || shift > 18 || gap(face, p, lastFace, p) > 20;
      score[i] = wake && (first || error > cost) ? error + 1 : 0;
    }
    this.visited.fill(0);
  }
  // The timed study reserves a whole path. The public hand can truncate
  // the very same path at the end of an exposure.
  trace(i, budget, reserve = true) {
    const { aim, path, visited, score, w, h } = this;
    const p = i * 4, angle = aim[p + 3], x0 = i % w, y0 = Math.floor(i / w);
    const theta = Math.PI * (angle / 255 - .5), dx = Math.cos(theta), dy = Math.sin(theta);
    const scale = Math.max(Math.abs(dx), Math.abs(dy));
    let last = i, length = 0, distance = 0;
    for (let l = 0; l < path.length; l++) {
      const x = x0 + Math.round(l * dx / scale), y = y0 + Math.round(l * dy / scale);
      if (x < 0 || x >= w || y < 0 || y >= h) break;
      const j = x + y * w;
      if (visited[j] || !score[j] || gap(aim, p, aim, j * 4) > 22) break;
      const cost = l && j % w !== last % w && Math.floor(j / w) !== Math.floor(last / w) ? Math.SQRT2 : 1;
      if (cost > budget) break;
      budget -= cost;
      distance += cost;
      if (reserve) {
        path[length] = j;
        visited[j] = 1;
      }
      length++;
      last = j;
    }
    return { length, distance, last };
  }
  touch(i, first) {
    const { score } = this;
    // A fresh lay-in, thin revisions over a set coat, pressure if a previous
    // attempt failed. The local surface decides how much can be exchanged.
    const effort = clamp((score[i] - 13) / 170);
    const pressure = first ? .58 : clamp(.22 + .64 * effort + .12 * this.strength[i], .2, .94);
    const target = first ? .78 : revisionTarget(effort);
    return { pressure, target };
  }
  receipt(j, now, moved, easel, aim, q, weight) {
    const { intent, lastFace } = this;
    // Three distinct records. Looking, trying and moving paint can disagree.
    this.lastTried[j] = now;
    if (moved) this.lastMoved[j] = now;
    this.strength[j] = moved ? 0 : Math.min(6, this.strength[j] + 1);
    for (let c = q; c < q + 3; c++) {
      intent[j * 4 + c - q] = aim[c];
      lastFace[j * 4 + c - q] = easel.face[j * 4 + c - q];
    }
    const hesitation = 1 + Math.abs(easel.rake[j]) * 12;
    this.waitUntil[j] = now +
      (moved ? .55 + 5 / (1 + weight / 40) : .5 + this.strength[j] ** 2) * hesitation;
  }
  travel(head, i) {
    const { w } = this;
    return Math.hypot(i % w - head.end % w, Math.floor(i / w) - Math.floor(head.end / w));
  }
  service(head, brush, i) {
    if (head.ready) return 0;
    const p = 4 * i;
    return brush.plan(head, this.aim[p], this.aim[p + 1], this.aim[p + 2]);
  }
  // An early load enters these very hairs. Even when the destination
  // changes, the next contact resumes the paid service exactly once.
  charge(head, brush, service, target, length) {
    brush.begin(head, target * length * 1.1 + .15);
    brush.mixTime += service;
  }
  stroke(head, brush, easel, now, i, options) {
    const { air, service, limit = Infinity, first, preparing, wait, reuse } = options;
    const { aim, path, score, w } = this;
    const angle = aim[4 * i + 3];
    const { length, distance, last } = this.trace(i, limit);
    const { pressure, target } = this.touch(i, first);
    if (head.ready) {
      brush.resume(head);
      head.ready = false;
    } else if (reuse) brush.lift(head);
    else this.charge(head, brush, service, target, length);
    let prev = i;
    for (let l = 0; l < length; l++) {
      const j = path[l], q = j * 4;
      const cost = l && j % w !== prev % w && Math.floor(j / w) !== Math.floor(prev / w) ? Math.SQRT2 : 1;
      const moved = brush.press(j, angle, pressure, target, cost);
      this.receipt(j, now, moved, easel, aim, q, score[j]);
      // Only the delay changes. Keep the last attempt and the true
      // transfer receipt even if the new coat has the same diffuse RGB.
      if (
        wait === 'none' || (wait === 'transfer' && !moved) ||
        (wait === 'visible' && !gap(brush.f.color, q, easel.face, q))
      ) this.waitUntil[j] = now;
      prev = j;
    }
    brush.end(head);
    brush.flight(air);
    head.end = last;
    const cost = (air + service * speed + distance) / speed;
    if (preparing) head.preparation += cost;
    else head.spent += cost;
    return distance;
  }
  work(head, brush, easel, now, dt, first, preparing, rule) {
    const { visited, score } = this;
    const { sites } = head;
    const debt = rule?.balance === 'debt';
    let budget = first ? Infinity : head.credit + dt * speed;
    head.credit = 0;
    // A continuation may change the rule for buying the *next* stroke.
    // Work already booked must still be paid before the brush is free.
    if (!debt && budget < 0) {
      head.credit = budget;
      return -1;
    }
    // In the ordinary hand only a pending start carries time forward.
    // With debt, any positive balance buys a whole stroke. Round-off
    // smaller than a billionth of a millimetre never starts one.
    for (let z = 0; z < sites.length; z++) {
      const i = sites[head.cursor];
      head.cursor = (head.cursor + 1) % sites.length;
      if (visited[i] || !score[i]) continue;
      const air = this.travel(head, i);
      const blocked = debt && budget <= 1e-9;
      const service = blocked ? 0 : this.service(head, brush, i);
      const overhead = air + service * speed;
      if (blocked || (!debt && budget < overhead + 1)) {
        head.cursor = (head.cursor + sites.length - 1) % sites.length;
        if (rule?.balance === 'load') {
          if (!head.ready && service * speed <= budget) {
            this.charge(head, brush, service, this.touch(i, first).target, 1);
            brush.end(head);
            head.spent += service;
            head.ready = true;
          }
        } else head.credit = debt ? Math.min(0, budget) : budget;
        return i;
      }
      budget -= overhead;
      budget -= this.stroke(head, brush, easel, now, i, {
        air,
        service,
        limit: debt ? Infinity : budget,
        first,
        preparing,
        wait: rule?.wait,
      });
    }
    // A lull repays debt even if no site was wanted.
    if (debt) head.credit = Math.min(0, budget);
    return -1;
  }
}
