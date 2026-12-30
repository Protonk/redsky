// No seat, renderer or study presets here. An interval runs from the last
// available observation to the next one. The two hands sample opposite ends.
import { instrument } from '../instrument.js';
import { fork } from '../fork.js';
import { speed } from '../attention.js';
import { Studio } from '../studio.js';
import { interval, second, Workshop } from '../studies/workshop.js';
import { places } from './program.js';

const dt = interval / second;
const sum = (xs) => xs.reduce((s, x) => s + x, 0);

// A committed hand looks at the start of each interval it occupies.
// At half rate the first look has already happened at the first cut.
const looksAt = (rule, frame) => Math.ceil(rule.rate * frame);
export function exposeWorkshop(shop, rule, frame, sample) {
  const end = looksAt(rule, frame + 1);
  for (let j = looksAt(rule, frame); j < end; j++) shop.apply(sample);
}

export function openStudio(rule, w, h, opening) {
  if (instrument.mode !== 'B' || instrument.hand !== 'following' || opening.length !== 5) {
    throw Error('Expected five impressions for the continuing, following hand');
  }
  const studio = new Studio(
    w,
    h,
    instrument.mode,
    undefined,
    rule.room,
    rule.reach,
    instrument.hand,
    rule.ground,
  );
  opening.forEach((light, stage) => studio.apply(light.slice(), dt, stage));
  return studio;
}

export function depart(group, from, w, h, opening) {
  const shared = from && openStudio(from, w, h, opening);
  return group.map((p) => start(p, shared ? fork(shared) : openStudio(p, w, h, opening)));
}

// Only at the opening can we change rooms and start a new scheduler.
// Memory, cursor positions, loads and drying history belong to the studio.
function start(rule, studio) {
  const { surface: f, brush } = studio;
  f.setTemperature(rule.room);
  const capacity = places(rule.places, f.heads.length);
  const shop = rule.stroke === 'committed' ? new Workshop(studio, capacity) : null;
  const base = {
    contacts: f.contacts,
    failed: brush.failed,
    service: brush.mixTime,
    flight: f.air,
    contact: f.distance,
  };
  let frame = 0, resisted = 0;
  const intervals = [];
  let previous = reading();

  // With a positive load and no possible lift at this pressure, zero
  // delivery implies that the wet film already meets the brush's target.
  function observe(i, give, take, pressure) {
    if (!give && !take && f.loaded > 0 && f.free[i] > 0 && !f.movable(i, pressure)) resisted++;
  }

  function advance(start, end) {
    if (!frame && !shop) studio.equip(rule);
    f.observe = observe;
    try {
      if (shop) {
        exposeWorkshop(shop, rule, frame, start.slice());
      } else studio.apply(end.slice(), dt);
    } finally {
      delete f.observe;
    }
    frame++;
    const next = reading(), a = previous.time, b = next.time;
    const available = b.available - a.available, idle = b.idle - a.idle;
    const worked = (b.service - a.service) + (b.flight - a.flight) + (b.contact - a.contact);
    const gap = available + a.credit - worked - idle - b.credit;
    if (!(Math.abs(gap) < 1 && idle > -1)) throw Error('Unbalanced exposure ' + frame);
    intervals.push({
      frame,
      available,
      worked,
      brought: a.credit,
      carried: b.credit,
      idle,
      contacts: next.contacts - previous.contacts,
      transfers: next.transfers - previous.transfers,
      resisted: next.resisted - previous.resisted,
      samples: next.samples - previous.samples,
      uses: next.uses - previous.uses,
      grants: next.grants - previous.grants,
      probes: next.probes - previous.probes,
    });
    previous = next;
  }

  function reading() {
    const looks = looksAt(rule, frame), available = capacity * looks * interval;
    const contacts = f.contacts - base.contacts, failed = brush.failed - base.failed;
    let time;
    if (shop) {
      const l = shop.ledger();
      if (
        l.available !== available || l.elapsed !== looks * interval ||
        l.contacts !== contacts || l.failed !== failed
      ) throw Error('Workshop and brush disagree');
      time = { ...l, credit: 0 };
    } else {
      // Exposure service and travel are continuous seconds. Keep fractional
      // ticks here. Unspent credit is reserved, neither work nor idle time.
      const service = (brush.mixTime - base.service) * second;
      const flight = (f.air - base.flight) / speed * second;
      const contact = (f.distance - base.contact) / speed * second;
      let idle = 0, credit = 0;
      for (const head of f.heads) {
        const held = head.credit / speed, spare = frame * dt - head.spent - held;
        if (spare < -1e-8) throw Error('Exposure brush exceeded its allowance');
        credit += held * second;
        idle += Math.max(0, spare) * second;
      }
      time = { available, service, flight, contact, credit, idle };
    }
    if (!(Math.abs(time.service + time.contact + time.flight + time.credit + time.idle - available) < 1)) {
      throw Error('Unbalanced time account');
    }
    const { samples = 0, uses = 0, grants = 0, probes = 0 } = studio.tools ?? {};
    return { time, contacts, transfers: contacts - failed, resisted, samples, uses, grants, probes };
  }

  function account() {
    const { time, contacts, transfers, resisted } = previous;
    const stats = studio.account();
    for (const row of stats.rows) {
      const spare = row.initial + row.added - row.stock - row.mobile - row.set - row.cup - row.brush -
        (row.card ?? 0);
      if (!(Math.abs(spare) < 1e-6)) throw Error('Unbalanced ' + row.name);
    }
    return {
      rule,
      ...(stats.tools ? { tools: stats.tools } : {}),
      brushes: f.heads.length,
      places: capacity,
      looks: looksAt(rule, frame),
      time,
      intervals: intervals.map((cut) => ({ ...cut })),
      rows: stats.rows,
      totals: {
        budget: time.available / second,
        debt: f.heads.reduce((sum, h) => sum + Math.max(0, -h.credit) / speed, 0),
        samples: stats.tools?.samples ?? 0,
        uses: stats.tools?.uses ?? 0,
        grants: stats.tools?.grants ?? 0,
        probes: stats.tools?.probes ?? 0,
        'card-nl': stats.tools?.cardNL ?? 0,
        'sampler-seconds': stats.tools?.samplerSeconds ?? 0,
        contacts,
        transfers,
        misses: contacts - transfers,
        resisted,
        'free-oil': sum(f.free) * 50,
        'mean-height': sum(f.height) * 50 / f.n,
      },
    };
  }
  // A committed stroke can outlive the last exposure. Keep its queue,
  // recipe and deadline in the closing record, including references to the film.
  return { studio, advance, account, closing: shop ?? studio };
}
