import { pigments, stride } from '../paint.js';
import { index } from './state.js';

const names = [...Object.keys(pigments), 'linseed oil'];

function component(name) {
  const j = names.indexOf(name);
  if (j < 0) throw RangeError('Choose a pigment by name or linseed oil');
  return j;
}

function amount(field, i, j) {
  if (j !== null) return 50 * field[i * stride + j];
  let v = 0;
  for (let k = 0; k < stride; k++) v += field[i * stride + k];
  return 50 * v;
}

function places(where, w, asOf) {
  const rows = [];
  for (const [place, map] of Object.entries(where)) {
    for (const [i, nL] of map) {
      const location = place === 'mobile' || place === 'set' ? { x: i % w, y: Math.floor(i / w) } : { id: i };
      rows.push({ ...asOf, place, ...location, nL });
    }
  }
  return rows;
}

// A tag labels existing volume in nL. The same fractions act on every
// constituent. In particular, a dip uses the well *after* any refill.
// No new constituent, binder demand, colour or decision enters the film.
function tag(source, i, j, initial, w, journal) {
  const at = { mobile: new Map(), set: new Map(), brush: new Map(), well: new Map(), card: new Map() };
  if (initial) at[source].set(i, initial);
  function set(map, key, n) {
    if (n) map.set(key, n);
    else map.delete(key);
  }
  function move(kind, from, a, to, b, f, g, date, film) {
    // Simultaneous exchange. A brush cannot pick up its own fresh gift.
    let out, back;
    if (!initial) {
      // A pickup tag begins on the brush with only the lifted fraction.
      // This hook runs before the two mixtures exchange their contents.
      if (kind !== 'contact' || !g) return;
      back = amount(film.mass, b, j) * g;
      if (!back) return;
      initial = back;
      out = 0;
      at.brush.set(a, back);
    } else {
      const u = at[from].get(a) ?? 0, v = at[to].get(b) ?? 0;
      out = u * f;
      back = v * g;
      if (!out && !back) return;
      set(at[from], a, u * (1 - f) + back);
      set(at[to], b, v * (1 - g) + out);
    }
    const site = kind === 'card' ? a : to === 'mobile' || to === 'set' ? b : null;
    journal.add({
      kind,
      ...date(),
      stroke: kind === 'set' || kind === 'card' ? null : film.strokes,
      oilSeconds: film.time,
      from,
      fromId: a,
      to,
      toId: b,
      ...(site === null ? {} : { x: site % w, y: Math.floor(site / w) }),
      outNL: out,
      backNL: back,
    });
  }
  // Conservation of a label alone cannot catch a missed transfer. Compare
  // each destination against the real held volume at every exposure.
  let asOf, maxExcessNL = 0, worst = null;
  function check(film, date) {
    asOf = date;
    const fields = { mobile: film.mass, set: film.setMass, well: film.tray, card: film.card };
    for (const [place, map] of Object.entries(at)) {
      for (const [id, nL] of map) {
        const actualNL = place === 'brush' ? amount(film.heads[id].mass, 0, j) : amount(fields[place], id, j);
        const excess = nL - actualNL;
        if (!Number.isFinite(excess)) throw Error('Invalid material inventory');
        if (excess > maxExcessNL) {
          maxExcessNL = excess;
          worst = { ...date, place, id, nL, actualNL };
        }
      }
    }
  }
  const read = Object.freeze(Object.assign(journal.read, {
    where: () => places(at, w, asOf),
    account() {
      const result = {
        ...asOf,
        initialNL: initial,
        pending: !initial,
        maxExcessNL,
        worst: worst && { ...worst },
      };
      let total = 0;
      for (const [place, map] of Object.entries(at)) {
        let value = 0;
        for (const n of map.values()) value += n;
        total += value;
        result[place + 'NL'] = value;
      }
      return { ...result, totalNL: total, errorNL: total - initial };
    },
  }));
  return { move, read, check };
}

export function followers(state, listen, date, ready) {
  const tags = new Set();
  let heads;
  function requireOil() {
    ready();
    const f = state.film?.surface;
    if (!f || !['B', 'C'].includes(f.mode)) {
      throw Error('Follow needs the following or looking hand with painter B or C');
    }
    return f;
  }
  function transfer(kind, from, a, to, b, out, back = 0) {
    for (const item of tags) item.move(kind, from, a, to, b, out, back, date, state.film.surface);
  }
  function brush() {
    const id = heads.get(state.film.surface.load);
    if (id === undefined) throw Error('Unidentified brush');
    return id;
  }
  function start(place, i, field, j) {
    const f = state.film.surface;
    const initial = field ? amount(field, i, j) : 0;
    if (field && !(initial > 0)) throw RangeError('No such material at the source');
    const journal = listen(() => {
      tags.delete(item);
      if (!tags.size) {
        delete f.transfers;
        heads = null;
      }
    });
    const item = tag(place, i, j, initial, f.w, journal);
    if (!heads) {
      heads = new Map(f.heads.map((head, id) => [head.mass, id]));
      f.transfers = {
        contact: (cell, out, back) => transfer('contact', 'brush', brush(), 'mobile', cell, out, back),
        card: (cell, share) => transfer('card', 'mobile', cell, 'card', 0, share),
        set: (cell) => transfer('set', 'mobile', cell, 'set', cell, 1),
        draw: (id, share) => transfer('draw', 'well', id, 'brush', brush(), share),
        wipe: (id, share) => transfer('wipe', 'brush', brush(), 'well', id, share),
      };
    }
    item.check(f, date());
    tags.add(item);
    return item.read;
  }
  const follow = Object.freeze({
    pickup(name) {
      requireOil();
      return start('pickup', null, null, name === undefined ? null : component(name));
    },
    pigment(x, y, name) {
      const f = requireOil();
      return start('mobile', index(x, y, f.w, f.h), f.mass, component(name));
    },
    mixture(x, y) {
      const f = requireOil();
      return start('mobile', index(x, y, f.w, f.h), f.mass, null);
    },
    well(id, name) {
      const f = requireOil();
      if (!Number.isInteger(id) || !state.film.brush.box.wells[id]) throw RangeError('No such well');
      return start('well', id, f.tray, name === undefined ? null : component(name));
    },
    richest(name) {
      const f = requireOil();
      const j = name === undefined ? null : component(name);
      let best = null;
      for (let i = 0; i < f.n; i++) {
        const nL = amount(f.mass, i, j);
        if (nL > (best?.nL ?? 0)) best = { x: i % f.w, y: Math.floor(i / f.w), nL };
      }
      return best;
    },
  });
  return {
    follow,
    check() {
      for (const item of tags) item.check(state.film.surface, date());
    },
  };
}
