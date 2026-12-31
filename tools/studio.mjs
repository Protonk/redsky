// Local, sequential stdio worker. See ocaml/studio/README.md.
import { createInterface } from 'node:readline';
import { fork } from '../site/fork.js';
import { instrument } from '../site/instrument.js';
import { makeFilm } from '../site/studio.js';
import { twins } from './specimens.mjs';

const paintings = new Map();
let serial = 0;

function keep(studio) {
  paintings.set(++serial, studio);
  return [serial];
}

function check(condition, message) {
  if (!condition) throw RangeError(message);
}

function contact(f, [site, angle, pressure, amount, travel]) {
  check(Number.isInteger(angle) && angle <= 255, 'Expected angle byte');
  let give, take, delivered, picked;
  f.observe = (_, out, back) => {
    give = out;
    take = back;
  };
  try {
    const moved = f.contact(site, angle, pressure, amount, travel, {
      contact(_, _transferred, out, back) {
        delivered = out;
        picked = back;
      },
    });
    return [give, take, delivered, picked, Number(moved), f.loaded];
  } finally {
    delete f.observe;
  }
}

function request(line) {
  const [version, op, ...fields] = line.trim().split(/\s+/);
  check(version === '1', 'Expected protocol 1');
  const args = fields.map((word) => {
    const value = Number(word);
    check(
      !/^0[xob]/i.test(word) && Number.isFinite(value) && value >= 0,
      'Expected nonnegative finite numbers',
    );
    return value;
  });
  function count(n) {
    check(fields.length === n, 'Expected ' + n + ' arguments for ' + op);
  }
  if (op === 'blank') {
    count(2);
    const [w, h] = args;
    check(
      Number.isInteger(w) && Number.isInteger(h) && w && h && w * h <= 262144,
      'Expected positive dimensions up to 262144 sites',
    );
    const { mode, hand, studioTemperature, reach, prime } = instrument;
    return keep(makeFilm(w, h, mode, undefined, hand, studioTemperature, reach, prime));
  }
  if (op === 'early' || op === 'late') {
    count(0);
    return keep(twins()[Number(op === 'late')]);
  }
  const id = args.shift(), studio = paintings.get(id);
  check(studio, 'Unknown studio');
  const f = studio.surface;
  if (op === 'rest' || op === 'step') {
    count(op === 'rest' ? 2 : 2 + 4 * f.n);
    check(Number.isFinite(f.time + args[0]), 'Invalid elapsed time');
  }
  switch (op) {
    case 'fork':
      count(1);
      return keep(fork(studio));
    case 'drop':
      count(1);
      paintings.delete(id);
      return [];
    case 'inspect': {
      count(2);
      const [i] = args;
      const { mobileNL, setNL, freeOilNL } = f.inspect(i);
      return [f.time, ...f.color.subarray(4 * i, 4 * i + 3), freeOilNL, ...mobileNL, ...setNL];
    }
    case 'rest':
      f.rest(args[0]);
      return [];
    case 'dip': {
      count(11);
      const [volume, ratio, ...parts] = args;
      const total = parts.reduce((sum, part) => sum + part, 0);
      check(total > 0 && Number.isFinite(total), 'Invalid pigment sum');
      f.dip(parts, volume, ratio);
      return [f.loaded];
    }
    case 'contact':
      count(6);
      return contact(f, args);
    case 'lift':
      count(1);
      f.lift();
      return [];
    case 'step': {
      check(!f.loaded, 'Lift the manual brush before stepping');
      const dt = args.shift();
      check(args.every((v) => Number.isInteger(v) && v <= 255), 'Expected light bytes');
      studio.apply(Uint8Array.from(args), dt);
      return [f.time, f.contacts];
    }
    default:
      throw Error('Unknown command');
  }
}

for await (const line of createInterface({ input: process.stdin })) {
  try {
    const reply = request(line);
    check(reply.every(Number.isFinite), 'Nonfinite result');
    console.log(['ok', ...reply].join(' '));
  } catch (error) {
    console.log('error', error.message.replace(/[\r\n]/g, ' '));
  }
}
