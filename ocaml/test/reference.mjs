// Run after dune build --root ocaml test/check.exe
import { readFileSync } from 'node:fs';
import { coastFace, poolStep } from '../../site/pool.js';
import { bedReturn, hemisphere } from '../../site/immersion.js';
import { Oil } from '../../site/oil.js';

const path = hemisphere();
const reference = {
  water(q, dt) {
    if (dt !== poolStep) return;
    const fields = [.031, -.04, q, 0, 0].map((x) => [x]);
    coastFace(...fields, 0, .37, .01, -.001);
    return fields.flat();
  },
  light(depth) {
    const cavity = path(depth, .44);
    return [cavity.sky, cavity.back, bedReturn(.89, cavity)];
  },
  oil(dt, pressure) {
    const f = new Oil(1, 1, 'B', undefined, 19);
    f.mass.set([.3, .1, 0, 0, 0, 0, 0, 0, .2]);
    f.mobile[0] = .3 + .1 + .2;
    f.free[0] = .14;
    f.updateRate(0);
    const rate = f.rate[0];
    f.rest(dt);
    const free = f.free[0], set = f.setMass.reduce((a, b) => a + b);
    f.load[8] = f.loaded = 7.99;
    f.loadFree = .2;
    let seen;
    f.contact(0, 0, pressure, .03, 1, {
      contact(_i, _event, _given, picked) {
        seen = picked;
      },
    });
    return [rate, free, set, f.picked, seen, f.free[0], f.loadFree, ...f.mass, ...f.load];
  },
};

const rows = readFileSync(0, 'utf8');
let count = 0;
for (const row of rows.trim().split('\n')) {
  const [name, ...fields] = row.split(' ');
  const args = fields.map(Number);
  const expected = reference[name](...args);
  if (!expected) continue;
  const actual = args.slice(reference[name].length);
  if (
    actual.length !== expected.length ||
    !expected.every((x, i) => Math.abs(actual[i] - x) <= 2e-14 * Math.max(1, Math.abs(x)))
  ) {
    throw Error(row + '\nexpected ' + expected.join(' '));
  }
  count++;
}
if (count !== 17) throw Error('Incomplete OCaml sample');
console.log(count + ' native calculations agree with Red Sky');
