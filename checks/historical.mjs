// CPU control on Node 24. Expected bytes came from a6fb358 before extracting its policy.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { Film } from '../site/paint.js';
const controls = {
  A: '7ace5ac9e11a4653868cfcdfceb5b990d3af45a86dd395b9bd3d50d274280bac',
  B: '7568ce13d3f2caf7e83d160e1c1ba8f04be23359728d97053d531cbd31b36199',
  C: '906f49a0e79db03173e6e374a509419a2bb0a6e7f73f9c43465ad634fbd1e19c',
};
for (const [mode, target] of Object.entries(controls)) {
  const f = new Film(39, 23, mode), s = new Uint8Array(4 * f.n);
  for (let j = 0; j < 180; j++) {
    for (let i = 0; i < s.length; i++) s[i] = (i * 89 + Math.floor(i / 16) * 3 + j * (i % 17)) % 256;
    f.apply(s, j === 100 ? 435 : 1 / 15);
  }
  assert.equal(createHash('sha256').update(f.color).update(f.direction).digest('hex'), target, mode);
}
for (const requireTransfer of [false, true]) {
  const film = new Film(1, 1);
  film.hand.requireTransfer = requireTransfer;
  film.apply([100, 100, 100, 127], 0);
  film.rest(200);
  const mark = film.color.slice();
  film.apply([103, 100, 100, 127], 1 / 15);
  assert.deepEqual(film.color, mark);
  assert.equal(film.previous[0], requireTransfer ? 100 : 103);
}
console.log(
  'Sitting II matches the original A/B/C color and direction. A missed contact distinguishes the two rules.',
);
