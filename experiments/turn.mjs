import assert from 'node:assert/strict';
import { travelParts } from '../site/soundings/turn.js';
import { coastFace, columnRate, poolStep } from '../site/pool.js';

const near = (actual, expected, tolerance, label) => {
  assert.ok(
    Math.abs(actual - expected) <= tolerance,
    `${label}: ${actual} vs ${expected} (tol ${tolerance})`,
  );
};

// Independent Simpson integration of the surface reading. The local coast
// coordinate runs from 0 to t during dt seconds, so scale its integral by dt/t.
function reference(a, b, q, t, dt) {
  const speed = (z) => a * Math.exp(-z) + (b + 3 * q) * Math.exp(-9 * z) + 5 * q * Math.exp(-25 * z);
  if (t === 0) {
    const v = a + b + 8 * q;
    return { forward: Math.max(0, v) * dt, backward: Math.max(0, -v) * dt };
  }
  const n = 1 << 18;
  let forward = 0, backward = 0;
  for (let i = 0; i <= n; i++) {
    const v = speed(t * i / n), weight = i === 0 || i === n ? 1 : i % 2 ? 4 : 2;
    forward += weight * Math.max(v, 0);
    backward += weight * Math.max(-v, 0);
  }
  const scale = dt / (3 * n);
  return { forward: forward * scale, backward: backward * scale };
}

function moments(a, b) {
  const m = 2 / Math.PI * (a - b / 3);
  return { m, s: (Math.SQRT2 - 1) * m + 8 * b / (3 * Math.PI * Math.SQRT2) };
}

function modalCoefficients(m, s) {
  const delta = Math.SQRT2 / 4 * (s - (Math.SQRT2 - 1) * m);
  return { a: Math.PI / 2 * (m + delta), b: 3 * Math.PI / 2 * delta };
}

function check(name, a, b, q, t, dt, tolerance = 2e-10) {
  const { m, s } = moments(a, b);
  const actual = travelParts(m, s, q, t, dt);
  const expected = reference(a, b, q, t, dt);
  assert.ok(actual.forward >= 0 && actual.backward >= 0, `${name}: negative distance`);
  near(actual.forward, expected.forward, tolerance, `${name} forward`);
  near(actual.backward, expected.backward, tolerance, `${name} backward`);
  return actual;
}

// Water.Fifth.pair_initial / pair_signs: equal layer readings and energy,
// with one surface turning at log(2)/8 and its partner staying positive.
const qForward = 3 / 17;
const zero = Math.log(2) / 8;
for (const z of [0, zero - 1e-6, zero, zero + 1e-6, .2, 1]) {
  const turnParts = check(`Water.Fifth.turns ${z}`, .5, -1, 0, z, .37);
  const forwardParts = check(`Water.Fifth.forward ${z}`, .5, -1, qForward, z, .37);
  if (z <= zero) assert.equal(turnParts.forward, 0, `turns moves only backward before root at ${z}`);
  if (z > zero) {
    assert.ok(
      turnParts.forward > 0 && turnParts.backward > 0,
      `turns records both legs after its root at ${z}`,
    );
  }
  assert.equal(forwardParts.backward, 0, `forward profile stays positive at ${z}`);
}
check('zero physical duration', .5, -1, 0, .2, 0);

// Two sign changes inside one coast. With y=e^(-8z),
// v=e^(-z)(y-.75)(y-.5)(y+1.25).
const polynomial = { a: 15 / 32, b: -143 / 80, q: 1 / 5 };
const twoParts = check('two reversals', polynomial.a, polynomial.b, polynomial.q, .6, .41, 4e-9);
assert.ok(twoParts.forward > 0 && twoParts.backward > 0, 'two-reversal profile travels in both directions');

// Ordinary two-mode opposition and representative post-kick face values.
check('constant coast', 0, 0, 0, 1, .5);
// A double root touches zero at y = 1/2 without reversing.
const touch = check('tangent', .25, -1.35, .2, .2, .41);
near(touch.backward, 0, 1e-15, 'tangency');
check('ordinary opposing modes', .02, -.01, 0, .08, 1 / 60);
const h = .37, faceT = columnRate * poolStep / (h * h), face = 0;
const m = new Float64Array(1), s = new Float64Array(1), q = new Float64Array(1);
const top = new Float64Array(1), fading = new Float64Array(1);
m[face] = h * .0017;
s[face] = h * -.0008;
q[face] = h * .0002;
const postImpulseMean = m[face] / h, postImpulseContrast = s[face] / h, fifth = q[face] / h;
coastFace(m, s, q, top, fading, face, h, 0, 0);
const faceCoefficients = modalCoefficients(postImpulseMean, postImpulseContrast);
const faceTravel = travelParts(postImpulseMean, postImpulseContrast, fifth, faceT, poolStep);
const faceMean = top[face] / h * poolStep;
check('representative coastFace', faceCoefficients.a, faceCoefficients.b, fifth, faceT, poolStep);
near(faceTravel.forward - faceTravel.backward, faceMean, 2e-12, 'coastFace signed travel');

console.log('Directional coast travel matches independent quadrature, including one and two reversals.');
