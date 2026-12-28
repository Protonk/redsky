import assert from 'node:assert/strict';
import { Easel, Oil } from '../site/oil.js';
import { Brushes } from '../site/box.js';
import { drawdowns } from '../site/studies/swatch.js';

const white = [1, 0, 0, 0, 0, 0, 0, 0], black = [0, 1, 0, 0, 0, 0, 0, 0];
const put = (f, i, m, v) => {
  f.dip(m, v);
  f.contact(i, 128, .08, v);
  f.lift();
};
const twins = drawdowns().map(({ mixture }) => {
  const f = new Oil(1, 1, 'B');
  put(f, 0, mixture, 1);
  assert.deepEqual([...f.color], [60, 60, 60, 180]);
  put(f, 0, white, .2);
  return f.color[0];
});
assert.deepEqual(twins, [74, 68]);
const f = new Oil(4, 1, 'B', undefined, 20);
for (const i of [0, 1, 2, 3]) put(f, i, i % 2 ? black : white, i < 2 ? .5 : 1);
assert.ok(f.rate[0] > f.rate[2] && f.rate[2] > f.rate[3]);
const cool = new Oil(1, 1, 'B', undefined, 10);
put(cool, 0, white, 1);
assert.ok(cool.rate[0] < f.rate[2]);
f.rest(350);
assert.ok(f.dry[0] && f.mobile[3]);
f.rest(1500);
for (const i of [0, 1, 2, 3]) put(f, i, white, .032);
assert.ok(f.color[0] > f.color[4], 'thin white retains the dark below it');
for (let coat = 0; coat < 4; coat++) {
  f.rest(1500);
  put(f, 0, white, 1);
}
const e = new Easel(4, 1);
e.observe(f);
assert.ok(f.height[0] > 4 && f.color[3] === 255 && e.rake[1] < 0);
for (const mode of ['B', 'C']) {
  const a = new Oil(64, 32, mode), br = new Brushes(a), h = a.heads[0];
  br.plan(h, 210, 182, 96);
  br.begin(h, 1.8);
  br.press(0, 100, .5, .6, 1);
  br.end(h);
  assert.ok(h.volume > 0 && h.volume < 1.8);
  br.plan(h, 40, 60, 100);
  br.begin(h, 1.8);
  br.press(0, 128, .55, .7, 1);
  br.end(h);
  assert.ok(br.wipes > 0 && a.picked > 0);
  for (const row of br.ledger().rows) assert.ok(Math.abs(row.error) < 1e-8);
}
console.log(
  'Aging by pigment, temperature and thickness, pocketed charges, coloured backing and deep relief passed.',
);
