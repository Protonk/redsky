// These are memories of observations, never reserves of pigment. An entry
// holds a weighted sum of three colour counts and the weight that earned it.
import { testCard } from '../observation/card.js';
import { usesWater } from '../observation/forms.js';

function enter(memory, p, values, q, weight) {
  for (let j = 0; j < 3; j++) memory[p + j] += weight * values[q + j];
  memory[p + 3] += weight;
}
function listens(when, moved, give, take) {
  switch (when) {
    case 'always':
      return true;
    case 'miss':
      return !moved;
    case 'transfer':
      return moved;
    case 'delivery':
      return give > 0;
    case 'pickup':
      return take > 0;
  }
}
function offset(def, id) {
  return def.scope === 'room' ? 0 : 4 * id;
}

// Copy the nonempty registers for a reader. Sums keep the actual values
// used by the hand, including any rounding in the chosen measure.
function report({ def, memory, samples, uses, weight }) {
  const held = [];
  for (let p = 0; p < memory.length; p += 4) {
    if (memory[p + 3]) {
      held.push({
        brush: def.scope === 'room' ? null : p / 4,
        sum: Array.from(memory.subarray(p, p + 3)),
        weight: memory[p + 3],
      });
    }
  }
  return { name: def.name, samples, uses, weight, held };
}

// Mutable parts of the instrument belong to one studio and fork with it.
// No tool receives the world or a callback into the comparison reader.
export class Instruments {
  constructor(studio, rule) {
    this.frame = 0;
    this.samples = 0;
    this.uses = 0;
    this.grants = 0;
    this.probes = 0;
    this.lastGrant = null;
    this.cards = [];
    this.cardNL = this.samplerSeconds = 0;
    this.flow = null;
    this.current = 0;
    this.slots = rule.tools.map((def) => {
      if (def.at === 'card' && def.site >= studio.surface.n) throw RangeError('Test site outside the canvas');
      const count = def.scope === 'brush' ? studio.surface.heads.length : 1;
      return { def, memory: new Float64Array(count * 4), samples: 0, uses: 0, weight: 0 };
    });
    this.colour = new Float64Array(3);
    this.aim = studio.mind.aim;
    this.face = studio.easel.face;
    this.light = studio.mind.light;
    this.time = 0;
    studio.surface.heads.forEach((h, i) => h.number = i);
  }
  look(studio, seconds) {
    this.frame++;
    this.time = seconds;
    for (const slot of this.slots) {
      const { def, memory } = slot;
      if (def.forget === 'on-look') memory.fill(0);
      if (usesWater(def) && !(Number.isFinite(this[def.weight]) && this[def.weight] >= 0)) {
        throw Error('Missing ' + def.weight + ' reading');
      }
      if (def.at !== 'card' || (this.frame !== 1 && (!def.every || (this.frame - 1) % def.every))) continue;
      const { reading, receipt } = testCard(studio, def);
      this.probes++;
      if (def.where === 'live') this.cardNL += receipt.liftNL;
      this.samplerSeconds += receipt.seconds;
      if (this.cards.length >= 900) this.cards.shift();
      this.cards.push({ frame: this.frame, ...receipt });
      if (reading) {
        enter(memory, 0, reading, 0, 1);
        this.samples++;
        slot.samples++;
        slot.weight++;
      }
    }
  }
  offer(sender, receiver, site) {
    this.grants++;
    this.lastGrant = { sender: sender.number, receiver: receiver.number, site, frame: this.frame };
  }
  // Planning can be repeated or abandoned. Only an actual service consumes
  // a reading. Multiple instruments offer their colours in declaration order.
  plan(head, r, g, b) {
    const v = this.colour;
    v[0] = r;
    v[1] = g;
    v[2] = b;
    for (const { def, memory } of this.slots) {
      const p = offset(def, head.number), weight = memory[p + 3];
      if (weight && def.share) {
        for (let j = 0; j < 3; j++) v[j] += def.share * (memory[p + j] / weight - v[j]);
      }
    }
    return v;
  }
  load(head) {
    for (const slot of this.slots) {
      const { memory, def } = slot;
      const p = offset(def, head.number);
      if (!memory[p + 3]) continue;
      if (def.share) {
        this.uses++;
        slot.uses++;
      }
      if (def.forget === 'on-load') memory.fill(0, p, p + 4);
    }
  }
  contact(i, moved, give, take, mm) {
    for (const slot of this.slots) {
      const { memory, def } = slot;
      const p = offset(def, this.current);
      if ((def.forget === 'on-transfer' && moved) || (def.forget === 'on-delivery' && give > 0)) {
        memory.fill(0, p, p + 4);
      }
      if (def.at !== 'contact' || !listens(def.when, moved, give, take)) continue;
      const w = def.weight === 'distance'
        ? mm
        : def.weight === 'delivered'
        ? 50 * give
        : def.weight === 'pickup'
        ? 50 * take
        : def.weight === 'elapsed'
        ? this.time
        : usesWater(def)
        ? this[def.weight]
        : 1;
      if (w > 0) {
        const source = def.source === 'aim' ? this.aim : def.source === 'face' ? this.face : this.light;
        enter(memory, p, source, i * 4, w);
        this.samples++;
        slot.samples++;
        slot.weight += w;
      }
    }
  }
  account() {
    const { frame, samples, uses, grants, lastGrant, cards, probes, cardNL, samplerSeconds } = this;
    const instruments = this.slots.map(report);
    return {
      frame,
      samples,
      uses,
      grants,
      lastGrant: lastGrant && { ...lastGrant },
      cards: cards.length ? structuredClone(cards) : [],
      probes,
      cardNL,
      samplerSeconds,
      instruments,
    };
  }
}
