import { add, div, mul, q, sub } from './rational.js';

const zero = q(0), one = q(1), half = q(1, 2);
function batch(volume = zero, original = zero, fresh = zero) {
  return { volume, original, fresh };
}
function combine(a, b) {
  return batch(add(a.volume, b.volume), add(a.original, b.original), add(a.fresh, b.fresh));
}
function scale(a, k) {
  return batch(mul(a.volume, k), mul(a.original, k), mul(a.fresh, k));
}
export function blue(a) {
  return add(a.original, a.fresh);
}
export function fraction(a) {
  return div(blue(a), a.volume);
}

function index(wells, i) {
  if (!Number.isSafeInteger(i) || i < 0 || i >= wells.length) throw new RangeError('Unknown well');
  return i;
}
export function start({ volumes = Array(24).fill(1), origin = 4 } = {}) {
  index(volumes, origin);
  const wells = Array.from(volumes, (v, i) => {
    const volume = q(v);
    if (volume.n < 0n) throw new RangeError('Negative volume');
    return batch(volume, i === origin ? volume : zero);
  });
  const stocks = { blue: batch(one, zero, one), clear: batch(one) };
  const paths = wells.map((a, i) => ({ origin: i, word: '', place: i, ...a }));
  for (const place of ['blue', 'clear']) paths.push({ origin: place, word: '', place, ...stocks[place] });
  return {
    wells,
    stocks,
    brush: batch(),
    card: batch(),
    rag: batch(),
    reading: null,
    delivered: null,
    order: null,
    paths,
  };
}

function get(state, place) {
  if (place === 'blue' || place === 'clear') return state.stocks[place];
  if (place === 'brush' || place === 'rag' || place === 'card') return state[place];
  return state.wells[index(state.wells, place)];
}

function put(state, place, value) {
  if (typeof place === 'number') state.wells[place] = value;
  else if (place === 'blue' || place === 'clear') state.stocks[place] = value;
  else state[place] = value;
}

function collect(state) {
  state.wells = state.wells.map(() => batch());
  state.stocks = { blue: batch(), clear: batch() };
  state.brush = batch();
  state.card = batch();
  state.rag = batch();
  for (const path of state.paths) {
    put(state, path.place, combine(get(state, path.place), path));
  }
}

function pour(state, from, to, amount, method) {
  const source = get(state, from);
  if (amount.n < 0n || sub(source.volume, amount).n < 0n) throw new RangeError('Insufficient paint');
  if (!amount.n) return;
  if (method === 'transport') {
    const share = div(amount, source.volume);
    put(state, from, scale(source, sub(one, share)));
    put(state, to, combine(get(state, to), scale(source, share)));
  }
  const available = state.paths.reduce((sum, p) => p.place === from ? add(sum, p.volume) : sum, zero);
  state.paths = state.paths.flatMap((p) => {
    if (p.place !== from) return [p];
    // Every path is pure. Its origin identifies the constituent.
    const piece = (place, volume) => ({
      ...p,
      place,
      volume,
      original: p.original.n ? volume : zero,
      fresh: p.origin === 'blue' ? volume : zero,
    });
    const drawn = div(mul(p.volume, amount), available);
    const left = sub(p.volume, drawn);
    const taken = piece(to, drawn);
    return left.n ? [piece(from, left), taken] : [taken];
  });
  if (method === 'paths') collect(state);
}

function measure(state, well, method) {
  if (method === 'transport') return fraction(state.wells[well]);
  let total = zero, pigment = zero;
  for (const p of state.paths) {
    if (p.place !== well) continue;
    total = add(total, p.volume);
    if (p.original.n || p.fresh.n) pigment = add(pigment, p.volume);
  }
  return div(pigment, total);
}

function step(previous, action, method) {
  const state = { ...previous, wells: previous.wells.slice(), stocks: { ...previous.stocks } };
  const { wells } = state;
  if ('move' in action) {
    if (!Number.isSafeInteger(action.move)) throw new TypeError('Expected an integer step');
    const n = wells.length, shift = (action.move % n + n) % n;
    if (method === 'transport') {
      state.wells = wells.map((a, i) => scale(combine(a, wells[(i + n - shift) % n]), half));
    }
    state.paths = state.paths.flatMap((p) => {
      if (typeof p.place !== 'number') return [p];
      const portion = {
        ...p,
        volume: div(p.volume, q(2)),
        original: div(p.original, q(2)),
        fresh: div(p.fresh, q(2)),
      };
      return [{ ...portion, word: p.word + '0' }, {
        ...portion,
        word: p.word + '1',
        place: (p.place + shift) % n,
      }];
    });
  } else if ('exchange' in action) {
    if (!Array.isArray(action.exchange) || action.exchange.length !== 2) {
      throw new TypeError('Expected two wells');
    }
    const [a, b] = action.exchange.map((i) => index(wells, i));
    if (method === 'transport') [wells[a], wells[b]] = [wells[b], wells[a]];
    state.paths = state.paths.map((p) => {
      if (p.place === a) return { ...p, place: b };
      if (p.place === b) return { ...p, place: a };
      return p;
    });
  } else if ('read' in action) {
    const well = index(wells, action.read);
    state.reading = { well, fraction: measure(state, well, method) };
    state.delivered = null;
  } else if ('deliver' in action) {
    if (!state.reading || typeof action.deliver !== 'boolean') {
      throw new TypeError('Expected a slip and a delivery decision');
    }
    state.delivered = action.deliver;
  } else if ('draw' in action) {
    pour(state, index(wells, action.draw), 'brush', q(action.amount), method);
  } else if ('order' in action) {
    const well = index(wells, action.order);
    const ratio = state.delivered ? state.reading.fraction : measure(state, well, method);
    const volume = sub(one, state.brush.volume);
    const fresh = mul(volume, ratio);
    pour(state, 'blue', 'brush', fresh, method);
    pour(state, 'clear', 'brush', sub(volume, fresh), method);
    state.order = {
      well,
      source: state.delivered ? 'slip' : 'well',
      fraction: ratio,
      ...batch(volume, zero, fresh),
    };
  } else if ('card' in action) {
    if (typeof action.card !== 'boolean') throw new TypeError('Expected a card decision');
    if (action.card) pour(state, 'brush', 'card', state.brush.volume, method);
  } else if ('wipe' in action) {
    if (!['brush', 'card'].includes(action.wipe)) index(wells, action.wipe);
    pour(state, action.wipe, 'rag', q(action.amount), method);
  } else throw new TypeError('Unknown action');
  if (method === 'paths' && ('move' in action || 'exchange' in action)) collect(state);
  return state;
}

export function run(state, actions, method = 'transport') {
  if (method !== 'transport' && method !== 'paths') throw new TypeError('Unknown calculation');
  return actions.reduce((previous, action) => step(previous, action, method), state);
}
