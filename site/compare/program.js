import { declarations, forms, natural, usesWater } from './forms.js';
import { presentSource } from '../instrument.js';
export const proposal = '(painter proposed plain (stroke committed) (rate 2) (places 1/2))';
const library = declarations(forms(presentSource + '\n' + proposal));
function read(list) {
  return declarations(list, new Map(library.painters), new Map(library.instruments)).painters;
}
export function compilePainter(text) {
  const list = forms(text), last = list.at(-1);
  if (last?.[0] !== 'painter') throw Error('End with a painter declaration');
  return read(list).get(last[1]);
}

const scalar = [
  'budget',
  'contacts',
  'transfers',
  'misses',
  'resisted',
  'free-oil',
  'mean-height',
  'samples',
  'uses',
  'probes',
  'grants',
  'card-nl',
  'sampler-seconds',
  'debt',
];

// The first painter is the reference. Every arm receives the same
// recording and observation dates. Only "from" shares the prepared state.
export function compile(text) {
  const list = forms(text), last = list.pop();
  if (last?.[0] !== 'compare') throw Error('End with (compare present proposed (on …))');
  const names = read(list);
  const group = [], checks = [];
  let source, through, from;
  for (const part of last.slice(1)) {
    if (typeof part === 'string') {
      if (source || from || checks.length) throw Error('Name the painters before the readings');
      if (!names.has(part)) throw Error('Unknown painter ' + part);
      const arm = names.get(part);
      if (group.includes(arm)) throw Error('Repeated painter ' + part);
      group.push(arm);
      continue;
    }
    const [op, body] = part;
    if (op === 'from') {
      if (from || part.length !== 2 || !names.has(body)) {
        throw Error('Use one (from painter) naming a known painter');
      }
      from = names.get(body);
    } else if (op === 'on') {
      if (source || typeof body !== 'string' || !/^[a-z][a-z0-9-]*$/.test(body) || part.length > 3) {
        throw Error('Use one (on passage) or (on passage exposures)');
      }
      source = body;
      if (part.length === 3) through = natural(part[2], 1, 900);
    } else {
      if (
        !['ask', 'require'].includes(op) || part.length !== 2 || !Array.isArray(body) || body.length !== 2
      ) {
        throw Error('Expected (ask (same rgb)) or another comparison, received ' + op);
      }
      const [relation, field] = body;
      const final = ['same', 'more', 'less'].includes(relation) && scalar.includes(field);
      const surface = relation === 'same' && ['rgb', 'height', 'direction'].includes(field);
      if (!final && !surface && !(relation === 'within' && field === 'budget')) {
        throw Error('Unsupported comparison — ' + body.join(' '));
      }
      checks.push({ op, relation, field });
    }
  }
  if (group.length < 2 || group.length > 4) throw Error('Compare two to four distinct painters');
  if (!source) throw Error('Choose a passage with (on …)');
  if (from) {
    for (const rule of group) {
      for (const field of ['ground', 'reach']) {
        if (rule[field] !== from[field]) {
          throw Error(rule.name + ' cannot change ' + field + ' after preparation by ' + from.name);
        }
      }
    }
  }
  for (const p of group) {
    if (p.tools.some(usesWater)) throw Error('Flow and sweep need a Sounding with a pool face');
  }
  return { group, source, through, checks, from };
}

export function places(rule, count) {
  return rule === 'all' ? count : Math.ceil(count / Number(rule.slice(2)));
}
