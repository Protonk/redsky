// Exchange stress and column decay histories independently on the way
// to the two Firline offsets. The only browser operation is record().
import { columnRate, nx, Pool, poolStep } from '../../site/pool.js';
import { getProfile } from '../../site/profiles.js';
import { coast } from '../../site/shore.js';
import { fork } from '../../site/soundings/state.js';
import { clock } from '../../site/vendor/motion.js';
import { World } from '../../site/world.js';
import { approach, shift } from './face-trials.mjs';

const profile = getProfile('firline');
const basin = () => new Pool(coast(profile.seed, profile.view.eye));
const encode = (array) => btoa(String.fromCharCode(...new Uint8Array(array.buffer)));
const decode = (s) => new Float64Array(Uint8Array.from(atob(s), (c) => c.charCodeAt(0)).buffer);

export function record() {
  const factors = new Map(), wind = [];
  // Record the actual stress after each tick, including the constructor's
  // spin-up. The pool consumes these arrays without changing them.
  class Recording extends World {
    step(...args) {
      super.step(...args);
      wind.push(encode(this.pool.windX), encode(this.pool.windZ));
    }
  }
  const world = approach(Recording);
  world.step(); // Include the stress applied on step 25.
  const { pool } = world;
  for (const i of pool.wet) {
    for (const d of [1, nx]) {
      if (!pool.depth[i + d]) continue;
      const h = (pool.depth[i] + pool.depth[i + d]) / 2;
      const t = clock(columnRate, poolStep, h);
      for (const u of [-t, -9 * t]) factors.set(u, Math.exp(u));
    }
  }
  return { depth: encode(pool.depth), wind, factors: [...factors] };
}

function replay(wind, factors, pair) {
  const pool = basin();
  const { x, z } = pair[0], i = x + nx * z;
  const decays = new Map(factors);
  // Synchronous and confined to this Node experiment. Preserve the exact
  // generated operations and substitute only recorded exp evaluations.
  const exp = Math.exp;
  try {
    Math.exp = (t) => {
      if (!decays.has(t)) throw Error('Unrecorded decay argument ' + t);
      return decays.get(t);
    };
    for (let j = 0; j < wind.length; j += 2) {
      pool.windX.set(decode(wind[j]));
      pool.windZ.set(decode(wind[j + 1]));
      if (j + 2 < wind.length) {
        pool.step();
        pool.step();
      }
    }
    const s = pool.sz[i];
    const read = (offset) => {
      const branch = fork(pool);
      branch.sz[i] = shift(s, offset);
      branch.step();
      return branch.eta[i + nx];
    };
    return {
      s,
      m: pool.mz[i],
      before: pool.eta[i + nx],
      base: read(0),
      changed: pair.map((p) => read(p.offset)),
    };
  } finally {
    Math.exp = exp;
  }
}

function expected([p, q]) {
  return {
    s: p.s,
    m: p.m,
    before: p.rightBefore,
    base: p.actual.base.rise,
    changed: [p.actual.changed.rise, q.actual.changed.rise],
  };
}

export function verifyPreparation(assert, pair) {
  const { wind, factors } = record();
  assert.deepEqual(replay(wind, factors, pair), expected(pair));
}

export function exchange(assert, browser, browserPair, nodePair) {
  const node = record();
  assert.equal(node.wind.length, browser.wind.length);
  assert.equal(node.depth, browser.depth, 'Different basin depths');
  const local = new Map(node.factors);
  assert.equal(local.size, browser.factors.length);
  const runs = {
    node: replay(node.wind, node.factors, nodePair),
    stressOnly: replay(browser.wind, node.factors, nodePair),
    decayOnly: replay(node.wind, browser.factors, nodePair),
    both: replay(browser.wind, browser.factors, nodePair),
  };
  assert.deepEqual(runs.node, expected(nodePair));
  assert.deepEqual(runs.both, expected(browserPair));
  return {
    stressFields: node.wind.length,
    differentStressFields: node.wind.filter((s, i) => browser.wind[i] !== s).length,
    decayArguments: local.size,
    differentDecays: browser.factors.filter(([x, y]) => local.get(x) !== y).length,
    changes: Object.fromEntries(Object.entries(runs).map(([k, p]) => [k, p.changed.map((y) => y - p.base)])),
  };
}
