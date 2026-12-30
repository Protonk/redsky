// Like ordinary's Parley, a form contains only words and other forms.
// There are no calls into the host language or arbitrary property lookups.
export function forms(text) {
  if (typeof text !== 'string' || text.length > 4096) throw Error('Use at most 4,096 characters');
  const stack = [[]];
  for (const token of text.replace(/;[^\n]*/g, '').match(/\(|\)|[^\s()]+/g) ?? []) {
    if (token === '(') {
      if (stack.length > 3) throw Error('Too many nested forms');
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

const rules = {
  stroke: ['exposure', 'committed'],
  rate: [1, 10],
  places: ['all', '1/2', '1/3', '1/4', '1/6', '1/8'],
  reach: ['overlap', 'square'],
  room: [0, 40],
  ground: [0, 50],
};

export function painter(form, library) {
  const [tag, name, ...changes] = form;
  if (tag !== 'painter' || typeof name !== 'string' || !/^[a-z][a-z0-9-]{0,30}$/.test(name)) {
    throw Error('Expected (painter name …) with a short lower-case name');
  }
  if (library.has(name)) throw Error('Repeated painter ' + name);
  const base = library.size ? changes.shift() : null;
  if (library.size && !library.has(base)) throw Error('Unknown parent for ' + name + ' — ' + base);
  const result = { ...library.get(base), name };
  const seen = new Set();
  for (const change of changes) {
    if (!Array.isArray(change) || change.length !== 2 || typeof change[1] !== 'string') {
      throw Error('Expected (rule value) for ' + name);
    }
    const [key, word] = change;
    if (!Object.hasOwn(rules, key)) throw Error('Unknown painter rule ' + key);
    if (seen.has(key)) throw Error('Repeated rule ' + key);
    seen.add(key);
    const choices = rules[key];
    if (typeof choices[0] === 'number') result[key] = natural(word, ...choices);
    else if (choices.includes(word)) result[key] = word;
    else throw Error('Choose ' + key + ' from ' + choices.join(', '));
  }
  for (const key of Object.keys(rules)) if (!Object.hasOwn(result, key)) throw Error('Missing ' + key);
  if (result.stroke === 'exposure' && (result.rate !== 1 || result.places !== 'all')) {
    throw Error('The exposure hand needs (rate 1) and (places all)');
  }
  library.set(name, Object.freeze(result));
  return result;
}
