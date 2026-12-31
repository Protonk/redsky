// Like ordinary's Parley, a form contains only words and other forms.
// There are no calls into the host language or arbitrary property lookups.
export function forms(text) {
  if (typeof text !== 'string' || text.length > 4096) throw Error('Use at most 4,096 characters');
  const stack = [[]];
  for (const token of text.replace(/;[^\n]*/g, '').match(/\(|\)|[^\s()]+/g) ?? []) {
    if (token === '(') {
      if (stack.length > 5) throw Error('Too many nested forms');
      stack.push([]);
    } else if (token === ')') {
      if (stack.length === 1) throw Error('Unexpected closing parenthesis');
      const form = stack.pop();
      if (!form.length || typeof form[0] !== 'string') throw Error('Each form needs a name');
      stack.at(-1).push(form);
    } else {
      if (stack.length === 1) throw Error('Outside a form — ' + token);
      stack.at(-1).push(token);
    }
  }
  if (stack.length !== 1) throw Error('Missing closing parenthesis');
  return stack[0];
}

export function natural(word, lo, hi) {
  const n = Number(word);
  if (typeof word !== 'string' || !Number.isInteger(n) || String(n) !== word || n < lo || n > hi) {
    throw Error('Expected an integer from ' + lo + ' to ' + hi + ', received ' + word);
  }
  return n;
}

const waterWeights = ['flow', 'sweep'];
export function usesWater(tool) {
  return waterWeights.includes(tool.weight);
}

// Only earlier declarations and these words can be resolved.
function word(name) {
  if (typeof name !== 'string' || !/^[a-z][a-z0-9-]*$/.test(name) || name === 'none') {
    throw Error('Expected a short lower-case name');
  }
  return name;
}
function fields(parts, names) {
  const result = new Map();
  for (const p of parts) {
    if (!Array.isArray(p) || !names.includes(p[0]) || p.length < 2) {
      throw Error('Expected one of ' + names.join(', '));
    }
    if (result.has(p[0])) throw Error('Repeated rule ' + p[0]);
    result.set(p[0], p.slice(1));
  }
  return result;
}
function value(parts, key, choices, fallback) {
  const args = parts.get(key);
  if (!args && fallback !== undefined) return fallback;
  if (args?.length !== 1 || typeof args[0] !== 'string') throw Error('Expected (' + key + ' value)');
  if (typeof choices[0] === 'number') return natural(args[0], ...choices);
  if (!choices.includes(args[0])) throw Error('Choose ' + key + ' from ' + choices.join(', '));
  return args[0];
}
function tool([, id, ...args]) {
  const name = word(id);
  const spec = fields(args, ['at', 'when', 'remember', 'offer', 'forget']);
  const [at, ...params] = spec.get('at') ?? [];
  const [source, ...memory] = spec.get('remember') ?? [];
  const [output, ...target] = spec.get('offer') ?? ['none'];
  const options = fields(memory, ['weighted-by', 'scope']);
  const scope = value(options, 'scope', ['room', 'brush'], at === 'card' ? 'room' : 'brush');
  const forget = value(
    spec,
    'forget',
    ['on-load', 'on-transfer', 'on-delivery', 'on-look', 'never'],
    'on-load',
  );
  const sink = fields(target, ['at', 'share']);
  if (output === 'mean-colour') value(sink, 'at', ['next-mix']);
  else if (output !== 'none' || sink.size) throw Error('Offer mean-colour at next-mix or none');
  const shares = ['1', '1/2', '1/4', '1/8', '1/16'];
  const share = output === 'none' ? 0 : 1 / Number(value(sink, 'share', shares, '1').split('/').at(-1));
  const common = { name, at, source, scope, share, forget };
  if (at === 'card') {
    if (scope !== 'room' || source !== 'reading' || options.has('weighted-by') || spec.has('when')) {
      throw Error('A card remembers its reading in the room');
    }
    const card = fields(params, ['site', 'pressure', 'where', 'view', 'every']);
    return Object.freeze({
      ...common,
      site: value(card, 'site', [0, 10000000]),
      pressure: value(card, 'pressure', [0, 1000]) / 1000,
      where: value(card, 'where', ['live', 'fork']),
      view: value(card, 'view', ['sighted', 'blind']),
      every: value(card, 'every', [1, 1000000], 0),
    });
  }
  if (at !== 'contact' || params.length || !['aim', 'face', 'light'].includes(source)) {
    throw Error('At contact remember aim, face or light');
  }
  const when = value(spec, 'when', ['always', 'miss', 'transfer', 'delivery', 'pickup'], 'always');
  const weight = value(
    options,
    'weighted-by',
    ['distance', 'count', 'delivered', 'pickup', 'elapsed', ...waterWeights],
    'count',
  );
  return Object.freeze({ ...common, when, weight });
}

export const motionDefaults = Object.freeze({
  balance: 'save',
  departure: 'alone',
  relay: 'none',
  wait: 'receipt',
  span: 6,
});
const rules = {
  stroke: ['exposure', 'committed'],
  rate: [1, 10],
  places: ['all', '1/2', '1/3', '1/4', '1/6', '1/8'],
  reach: ['overlap', 'square'],
  room: [0, 40],
  ground: [0, 50],
  balance: ['save', 'debt', 'load'],
  departure: ['alone', 'together'],
  relay: ['none', 'target'],
  wait: ['receipt', 'none', 'transfer', 'visible'],
  span: [1, 64],
};

export function painter(form, library, instruments = new Map()) {
  const [tag, name, ...changes] = form;
  if (tag !== 'painter' || typeof name !== 'string' || !/^[a-z][a-z0-9-]{0,30}$/.test(name)) {
    throw Error('Expected (painter name …) with a short lower-case name');
  }
  if (library.has(name)) throw Error('Repeated painter ' + name);
  const base = library.size ? changes.shift() : null;
  if (library.size && !library.has(base)) throw Error('Unknown parent for ' + name + ' — ' + base);
  const result = { ...motionDefaults, tools: Object.freeze([]), ...library.get(base), name };
  const parts = fields(changes, [...Object.keys(rules), 'tools']);
  for (const [k, choices] of Object.entries(rules)) {
    if (k === 'rate' && parts.get(k)?.[0] === '1/2') {
      value(parts, k, ['1/2']);
      result.rate = .5;
    } else result[k] = value(parts, k, choices, result[k]);
  }
  if (parts.has('tools')) {
    const ids = parts.get('tools');
    if (ids.length > 4 || new Set(ids).size !== ids.length) {
      throw Error('Use up to four distinct instruments');
    }
    result.tools = Object.freeze(
      ids.length === 1 && ids[0] === 'none' ? [] : ids.map((id) => {
        if (!instruments.has(id)) throw Error('Unknown instrument ' + id);
        return instruments.get(id);
      }),
    );
    if (result.tools.filter((t) => t.at === 'card').length > 1) {
      throw Error('One test card sampler per studio');
    }
  }
  if (
    result.stroke === 'committed' &&
    (result.tools.length || Object.keys(motionDefaults).some((k) => result[k] !== motionDefaults[k]))
  ) {
    throw Error('The committed hand has its own schedule. Derive it from plain without exposure tools.');
  }
  if (result.stroke === 'exposure' && (result.rate !== 1 || result.places !== 'all')) {
    throw Error('The exposure hand needs (rate 1) and (places all)');
  }
  library.set(name, Object.freeze(result));
  return result;
}

export function declarations(list, painters = new Map(), instruments = new Map()) {
  for (const form of list) {
    if (form[0] === 'instrument') {
      const d = tool(form);
      if (instruments.has(d.name)) throw Error('Repeated instrument ' + d.name);
      instruments.set(d.name, d);
    } else painter(form, painters, instruments);
  }
  return { painters, instruments };
}
