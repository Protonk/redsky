import { present } from '../observation/instrument.js';
import { move } from '../hand/motion.js';
import { Instruments } from './tools.js';
import { Easel, Oil } from '../oil/oil.js';
import { Brushes } from '../hand/box.js';
import { Attention, overlap } from '../hand/attention.js';
import { Following } from '../hand/following.js';
import { Film } from '../oil/paint.js';

export const usesOil = (hand) => hand === 'looking' || hand === 'following';

export function makeFilm(w, h, mode, budget, hand = 'historical', temperature, reach, prime = 0) {
  if (usesOil(hand)) {
    const studio = new Studio(w, h, mode, budget, temperature, reach, hand, prime);
    if (hand === 'following') studio.equip(present);
    return studio;
  }
  const f = new Film(w, h, mode, budget, prime);
  f.hand.requireTransfer = hand === 'transfer';
  return f;
}

// Compressed workshop time between observed preparatory exposures. The
// visitor never sees these rests. The world and the meter keep their own clocks.
const rests = [0, 344, 182, 78, 0];
export class Studio {
  constructor(w, h, mode = 'B', budget, temperature, reach = 'square', hand = 'looking', prime = 0) {
    this.surface = new Oil(w, h, mode, budget, temperature, prime);
    this.hand = hand;
    this.reach = reach;
    if (reach === 'overlap') overlap(this.surface);
    this.w = w;
    this.h = h;
    this.mode = mode;
    this.easel = new Easel(w, h);
    this.reset();
  }
  equip(rule) {
    if (rule.stroke !== 'exposure' || this.hand !== 'following') {
      throw Error('Need a following exposure hand');
    }
    const tools = rule.tools.length || rule.relay === 'target' ? new Instruments(this, rule) : null;
    this.rule = rule;
    this.tools = tools;
  }
  reset() {
    this.brush = new Brushes(this.surface);
    const Policy = this.hand === 'following' ? Following : Attention;
    this.mind = new Policy(this.w, this.h);
    this.prehistory = 0;
    this.frames = 0;
    if (this.rule) this.equip(this.rule);
  }
  get color() {
    return this.surface.color;
  }
  get direction() {
    return this.surface.direction;
  }
  get height() {
    return this.surface.height;
  }
  apply(samples, dt, stage = -1) {
    const f = this.surface;
    if (samples.length !== 4 * f.n) throw Error('Mismatched optical sample count');
    if (!Number.isFinite(dt) || dt < 0) throw RangeError('Invalid paint interval');
    if (this.mode === 'A' && this.frames) {
      f.clear();
      f.time = 0;
      this.reset();
    }
    const first = this.frames === 0, preparing = first || stage >= 0;
    if (!first && !dt) return this.color;
    const rest = preparing && !first ? (rests[stage] || 0) : 0;
    const work = rest ? 1.2 : dt;
    f.rest(rest + work);
    if (!preparing) this.tools?.look(this, work);
    this.easel.observe(f);
    this.mind.see(samples, this.easel, f.time, rest + work, first, preparing);
    if (preparing) {
      for (const head of f.heads) {
        this.mind.work(head, this.brush, this.easel, f.time, work, first, true);
        head.credit = 0;
      }
    } else if (this.tools) {
      this.brush.tools = this.tools;
      try {
        move(this, work, this.rule);
      } finally {
        delete this.brush.tools;
      }
    } else move(this, work, this.rule);
    if (preparing) this.prehistory = f.time;
    this.frames++;
    return this.color;
  }
  account() {
    const a = this.brush.ledger();
    return {
      ...a,
      ...(this.tools ? { tools: this.tools.account() } : {}),
      hand: this.hand,
      reach: this.reach,
      prehistory: this.prehistory,
      temperature: this.surface.temperature,
      setSites: this.surface.drySpots,
      elapsed: this.surface.time - this.prehistory,
      liftAndDipSeconds: null,
    };
  }
  inspect(i) {
    const m = this.mind, f = this.surface;
    return {
      ...f.inspect(i),
      time: f.time,
      prehistory: this.prehistory,
      lastAttempt: Number.isFinite(m.lastTried[i]) ? m.lastTried[i] : null,
      attemptsWithoutTransfer: m.strength[i],
      lastIntended: Array.from(m.intent.slice(4 * i, 4 * i + 3)),
      lastObserved: Array.from(m.lastFace.slice(4 * i, 4 * i + 3)),
      rememberedLight: Array.from(m.recent.slice(4 * i, 4 * i + 3)),
      ...(m instanceof Following
        ? {
          integratedLight: Array.from(m.light.slice(4 * i, 4 * i + 3)),
          lightChange: m.change[i],
          neighbourPriority: m.priority[i],
        }
        : {}),
      rakeAtLastLook: this.easel.rake[i],
    };
  }
}
