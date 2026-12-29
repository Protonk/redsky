import assert from 'node:assert/strict';
import { bluff } from '../site/ledge.js';
import { waterIndex } from '../site/immersion.js';
import { crossing, section } from '../site/studies/lip.js';
import { camera, count, extent, origin, seat } from '../site/studies/lens.js';
import { cuts, measure } from '../site/studies/marks.js';
import { shelfSample } from '../site/studies/section.js';
import { weathered } from '../site/studies/shale.js';

const close = (x, y, tolerance = 1e-10) => assert.ok(Math.abs(x - y) < tolerance, x + ' vs ' + y);
const n = waterIndex;
for (const d of [.003, .05, .14, .3]) {
  for (const h of [.2, .3, .72, 1.4]) {
    const D = .83;
    const a = crossing(D, d, h), b = D - a;
    close(crossing(D, d, h, 1), D * d / (h + d));
    close(n * a / Math.hypot(a, d), b / Math.hypot(b, h));
    close(crossing(D, h, d, 1 / n), b);
    assert.ok(a * h < b * d);
  }
}

// Which distinctions are still available before introducing light?
// Sample the same discs in plan as the image measurement.
const shore = bluff(137), source = shore.sample, chart = shore.survey();
function compare(read) {
  return cuts.map(([x, z]) => {
    const [a, b, c] = [-.035, 0, .035].map((dx) => {
      let y = 0;
      for (let j = -25; j <= 25; j++) {
        for (let i = -25; i <= 25; i++) {
          if (i * i + j * j > 625) continue;
          const [, [r, g, b]] = read(x + dx + i * .0002, z + j * .0002);
          y += .27 * r + .62 * g + .11 * b;
        }
      }
      return y;
    });
    return Math.round(100 * (a + c - 2 * b) / (a + c + 2 * b));
  });
}
const original = compare(source), coarse = compare((x, z) => shelfSample(chart, x, z));
assert.deepEqual(original, [90, 89, 84]);
assert.deepEqual(coarse, [70, 36, -1]);
console.log('Reflectance contrast in percent at A, B, C.', { original, coarse });
const pitch = extent / (count - 1);
const seen = [];
for (const rock of [source, weathered(source, 137)]) {
  const cache = new Map();
  const terrain = {
    count,
    origin,
    pitch,
    at(i, j) {
      const key = i + j * count;
      if (!cache.has(key)) {
        const x = origin[0] + pitch * i, z = origin[1] + pitch * j;
        const [y, c] = rock(x, z);
        assert.ok(Math.abs(y - source(x, z)[0]) < .012);
        assert.ok(c.slice(0, 3).every((v) => v >= 0 && v <= 1));
        cache.set(key, Math.fround(y));
      }
      return cache.get(key);
    },
  };
  for (const shift of [-.0325, 0, .0325]) {
    for (let cm = 27; cm <= 73; cm++) {
      const { x, z, height: h, tangent: t } = seat(cm / 100);
      close(h * Math.hypot(1, t), camera.height * Math.hypot(1, camera.tangent));
      const eye = [x + shift, h, z - h * t];
      const c = section(terrain, eye, cuts[2]);
      assert.ok(c.still.margin > c.dry.margin && c.still.visible);
      // The shader uses four fixed-point iterations. Compare with the
      // independent flat-water solution at the centre of the far cut.
      let s = 0;
      for (let k = 0; k < 4; k++) {
        const b = c.distance - s;
        s = c.depth * b / Math.sqrt(n * n * h * h + (n * n - 1) * b * b);
      }
      close(s, c.exit, .00005);
      if (cm === 27) {
        const middle = section(terrain, eye, cuts[1]);
        assert.ok(!middle.still.visible && !middle.dry.visible);
        assert.ok(!c.dry.visible);
        if (!shift) seen.push([c.dry.margin, c.still.margin].map((v) => Math.round(1000 * v)));
      }
      if (!shift && rock !== source) assert.equal(c.dry.visible, cm >= 32);
    }
  }
}
assert.deepEqual(seen, [[-20, 37], [-20, 37]]);

// Known image with a darker centre and an inverted painted response.
const coords = [], light = [], oil = [];
for (let j = -1; j <= 1; j++) {
  coords.push(cuts[0][0] + j * .035, 0, cuts[0][1], 0);
  const c = j ? 3 : 1;
  light.push(c, c, c, 1);
  oil.push(4 - c, 4 - c, 4 - c, 255);
}
const [sample, hidden] = measure(coords, 3, light, oil);
assert.equal(hidden, null);
assert.equal(sample.span, 2);
close(sample.light, .5);
close(sample.seen, -.5);
console.log('Independent section, reciprocal crossing, sight lines and image readings passed.', seen);
