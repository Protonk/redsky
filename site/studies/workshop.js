// Study IX. A place belongs to one head from the decision to mix until
// completion of the last contact. All timestamps are integer thirds of a
// microsecond. The 15 Hz look and the millisecond service costs are exact.
import { speed } from '../attention.js';
import { random } from '../math.js';

export const second = 3000000, interval = second / 15;
const travel = (mm) => Math.round(mm * second / speed);

// Only a brush with a reservation has an event. Break ties in order
// of admission, including simultaneous calls on the common paint box.
const earlier = (a, b) => a.due < b.due || (a.due === b.due && a.ticket < b.ticket);
function insert(q, job) {
  let i = q.length;
  while (i) {
    const p = (i - 1) >> 1;
    if (!earlier(job, q[p])) break;
    q[i] = q[p];
    i = p;
  }
  q[i] = job;
}
function pop(q) {
  const job = q[0], last = q.pop();
  if (!q.length) return job;
  let i = 0;
  while (2 * i + 1 < q.length) {
    let child = 2 * i + 1;
    if (child + 1 < q.length && earlier(q[child + 1], q[child])) child++;
    if (!earlier(q[child], last)) break;
    q[i] = q[child];
    i = child;
  }
  q[i] = last;
  return job;
}

function task(head) {
  return {
    head,
    stage: null,
    waiting: false,
    site: 0,
    due: 0,
    ticket: 0,
    travel: 0,
    service: 0,
    path: new Uint32Array(6),
    colour: new Uint8Array(24),
    weight: new Float32Array(6),
    loadWell: null,
    returnWell: null,
    tint: null,
    part: 0,
    index: 0,
    length: 0,
    angle: 0,
    target: 0,
    pressure: 0,
  };
}
function validPlaces(k, heads) {
  if (!Number.isInteger(k) || k < 1 || k > heads.length) throw RangeError('Invalid number of places');
}

export class Workshop {
  constructor(studio, places) {
    if (studio.hand !== 'following' || studio.mode !== 'B' || studio.frames !== 5) {
      throw Error('Prepare a continuing studio first');
    }
    const { surface } = studio;
    validPlaces(places, surface.heads);
    this.studio = studio;
    this.origin = surface.time;
    this.places = places;
    this.jobs = surface.heads.map(task);
    // A fixed permutation breaks the correspondence with raster order.
    const rng = random(1729);
    for (let i = this.jobs.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [this.jobs[i], this.jobs[j]] = [this.jobs[j], this.jobs[i]];
    }
    this.cursor = 0;
    this.time = 0;
    this.since = new Float64Array(surface.n);
    this.line = [];
    this.front = 0;
    this.events = [];
    this.count = { service: 0, flight: 0, contact: 0 };
    this.book = {
      available: 0,
      service: 0,
      flight: 0,
      contact: 0,
      idle: 0,
      waiting: 0,
      proposed: 0,
      faded: 0,
      overtaken: 0,
      started: 0,
      finished: 0,
      contacts: 0,
      failed: 0,
    };
  }
  // Looking is free. An idle brush can propose one beginning. A brush
  // returning for more work joins the back of the line.
  offer(job, first) {
    const h = job.head, m = this.studio.mind;
    if (first) m.prefer(h);
    for (let j = 0; j < h.sites.length; j++) {
      const i = h.sites[h.cursor];
      h.cursor = (h.cursor + 1) % h.sites.length;
      if (m.visited[i] || !m.score[i]) continue;
      job.site = i;
      job.waiting = true;
      this.line.push(job);
      this.book.proposed++;
      return;
    }
  }
  look(samples) {
    const { surface: f, easel, mind: m } = this.studio;
    easel.observe(f);
    m.see(samples, easel, f.time, interval / second, false, false);
    // The rest of a stroke is reserved even when its cause has vanished.
    for (const a of this.events) for (let k = a.index; k < a.length; k++) m.visited[a.path[k]] = 1;
    let keep = 0;
    for (let i = this.front; i < this.line.length; i++) {
      const a = this.line[i];
      if (m.visited[a.site] || !m.score[a.site]) {
        this.book[m.visited[a.site] ? 'overtaken' : 'faded']++;
        a.waiting = false;
      } else this.line[keep++] = a;
    }
    this.line.length = keep;
    this.front = 0;
    for (let j = 0; j < this.jobs.length; j++) {
      const a = this.jobs[(this.cursor + j) % this.jobs.length];
      if (!a.stage && !a.waiting) this.offer(a, true);
    }
    this.cursor = (this.cursor + 1) % this.jobs.length;
  }
  post(a, stage, delay) {
    a.stage = stage;
    this.count[stage]++;
    a.due = this.time + delay;
    insert(this.events, a);
  }
  admit() {
    const { mind: m, brush, w } = this.studio;
    while (this.events.length < this.places && this.front < this.line.length) {
      const a = this.line[this.front++], h = a.head, i = a.site, p = i * 4;
      a.waiting = false;
      if (m.visited[i]) {
        this.book.overtaken++;
        this.offer(a, false);
        continue;
      }
      a.ticket = ++this.book.started;
      a.service = brush.plan(h, m.aim[p], m.aim[p + 1], m.aim[p + 2]);
      a.loadWell = brush.loadWell;
      a.returnWell = brush.returnWell;
      a.tint = brush.tint;
      a.part = brush.part ?? 0;
      a.travel = Math.hypot(i % w - h.end % w, Math.floor(i / w) - Math.floor(h.end / w));
      a.angle = m.aim[p + 3];
      const touch = m.touch(i, false);
      a.target = touch.target;
      a.pressure = touch.pressure;
      a.length = m.trace(i, Infinity).length;
      a.index = 0;
      for (let k = 0; k < a.length; k++) {
        const site = m.path[k];
        a.path[k] = site;
        a.weight[k] = m.score[site];
        for (let c = 0; c < 3; c++) a.colour[4 * k + c] = m.aim[4 * site + c];
      }
      this.post(a, 'service', Math.round(a.service * second));
    }
  }
  nextContact(a) {
    const i = a.path[a.index], j = a.head.end, w = this.studio.w;
    a.mm = a.index && i % w !== j % w && Math.floor(i / w) !== Math.floor(j / w) ? Math.SQRT2 : 1;
    this.post(a, 'contact', travel(a.mm));
  }
  finish(a, end) {
    const { brush, surface: f, mind: m, easel } = this.studio, h = a.head;
    this.count[a.stage]--;
    if (a.stage === 'service') {
      // Reserve a recipe, never a particular pigment mass. Other heads
      // may have changed these wells before the paid dip completes.
      brush.loadWell = a.loadWell;
      brush.returnWell = a.returnWell;
      brush.tint = a.tint;
      brush.part = a.part;
      brush.begin(h, a.target * a.length * 1.1 + .15);
      brush.end(h);
      brush.mixTime += a.service;
      if (a.travel) this.post(a, 'flight', travel(a.travel));
      else this.nextContact(a);
    } else if (a.stage === 'flight') {
      brush.flight(a.travel);
      this.nextContact(a);
    } else {
      const k = a.index, i = a.path[k];
      f.time = this.origin + this.time / second;
      // Bind exactly to this contact, then age the new mixture only for
      // the remainder of the interval. The untouched sites can wait.
      if (f.mobile[i]) f.bindSite(i, (this.time - this.since[i]) / second);
      this.since[i] = this.time;
      brush.resume(h);
      const moved = brush.press(i, a.angle, a.pressure, a.target, a.mm);
      brush.end(h);
      m.receipt(i, f.time, moved, easel, a.colour, 4 * k, a.weight[k]);
      this.book.contacts++;
      if (!moved) this.book.failed++;
      h.end = i;
      if (++a.index < a.length) this.nextContact(a);
      else {
        this.book.finished++;
        a.stage = null;
        if (this.time < end) this.offer(a, false);
      }
    }
  }
  // Integrate occupancies between events. Counting idle places directly
  // gives an independent check at every cut, even halfway through a dip.
  advance(to) {
    const dt = to - this.time, c = this.count, b = this.book;
    const busy = c.service + c.flight + c.contact;
    if (dt < 0 || busy !== this.events.length || busy > this.places) throw Error('Invalid occupation');
    b.available += dt * this.places;
    b.service += dt * c.service;
    b.flight += dt * c.flight;
    b.contact += dt * c.contact;
    b.idle += dt * (this.places - busy);
    b.waiting += dt * (this.line.length - this.front);
    this.time = to;
  }
  apply(samples) {
    const s = this.studio, f = s.surface;
    if (samples.length !== 4 * f.n) throw RangeError('Bad optical impression');
    const end = this.time + interval;
    this.look(samples);
    this.admit();
    while (this.events.length && this.events[0].due <= end) {
      this.advance(this.events[0].due);
      this.finish(pop(this.events), end);
      if (this.time < end) this.admit();
    }
    this.advance(end);
    f.time = this.origin + end / second;
    for (let i = 0; i < f.n; i++) {
      if (f.mobile[i]) f.bindSite(i, (end - this.since[i]) / second);
      this.since[i] = end;
    }
    s.frames++;
  }
  reunite() {
    this.places = this.jobs.length;
  }
  ledger() {
    const b = this.book, queued = this.line.length - this.front, active = this.events.length;
    if (
      !Number.isSafeInteger(b.available) || b.available !== b.service + b.flight + b.contact + b.idle ||
      b.proposed !== queued + b.faded + b.overtaken + b.started || b.started !== b.finished + active
    ) {
      throw Error('Unbalanced workshop');
    }
    return { ...b, queued, active, elapsed: this.time, places: this.places };
  }
}
