import assert from 'node:assert/strict';
import { Bearings } from '../site/bearing.js';
import { coast, depth, transmit } from '../site/studies/shear.js';

const w = 35, h = 27, mid = 13 * w + 17;
const hand = new Bearings(w, h);
const samples = Uint8Array.from({ length: 4 * w * h }, (_, i) => i % 4 === 3 ? 85 : i % 251);
function test(pattern, expected, scale = 1) {
  const light = new Float32Array(4 * w * h);
  for (let i = 0; i < w * h; i++) {
    light.set(pattern(i % w - 17, Math.floor(i / w) - 13).map((v) => v * scale), i * 4);
  }
  const before = samples.slice(), copy = light.slice();
  const trial = hand.turn(light, samples);
  assert.deepEqual(samples, before);
  assert.deepEqual(light, copy);
  for (let i = 0; i < w * h; i++) {
    for (let c = 0; c < (hand.accepted[i] ? 3 : 4); c++) {
      assert.equal(trial[4 * i + c], before[4 * i + c]);
    }
  }
  assert.equal(!!hand.accepted[mid], expected !== null);
  if (expected !== null) {
    const angle = 180 * (trial[4 * mid + 3] / 255 - .5);
    assert.ok(Math.abs(Math.sin((angle - expected) * Math.PI / 180)) < .007, String(angle));
  }
}

test(() => [0, 0, 0], null);
test((x) => [1 + .001 * x, 1, 1], null);
test((x, y) => [20 + x, 20 + y, 0], null);
test((x, y) => [20 + x + y, 20, 0], -45);
test((x, y) => [20 + x - y, 20, 0], 45);
test((_, y) => [Math.abs(y), 0, 0], 0);
test((x) => [0, Math.abs(x), 0], 90);
for (const scale of [1e-6, 1, 1e3]) {
  // Exactly constant under the point hand's grey weights.
  test((x) => [20 + .62 * x, 20 - .27 * x, 0], 90, scale);
}
assert.throws(() => hand.turn([], samples), RangeError);

// On the centreline and both flanks, across the full bend, including
// unfavourable grid phases. All angles are compared modulo half a turn.
for (const reverse of [false, true]) {
  const w = 384, h = 184, hand = new Bearings(w, h);
  for (const seconds of [0, .4, 1.25, 2.4, 4]) {
    const flow = coast(seconds, reverse);
    const light = transmit(new Float32Array(w * h * 4), w, h, flow);
    const trial = hand.turn(light, new Uint8Array(light.length));
    const errors = [];
    let total = 0;
    for (let y = 4; y < h - 4; y++) {
      const z = (h - y - .5) * depth / h;
      for (const u of [-.002, 0, .002]) {
        const x = Math.floor(w / 2 + (flow.travel(z) + u) * h / depth);
        const i = x + w * y;
        total++;
        if (!hand.accepted[i]) continue;
        const theta = Math.PI * (trial[4 * i + 3] / 255 - .5);
        const target = Math.atan2(1, -flow.slope(z));
        errors.push(Math.asin(Math.abs(Math.sin(theta - target))) * 180 / Math.PI);
      }
    }
    errors.sort((a, b) => a - b);
    const p95 = errors[Math.floor(.95 * errors.length)];
    console.log({ reverse, seconds, read: errors.length, total, p95 });
    assert.ok(errors.length >= .95 * total && p95 < 5);
  }
}
