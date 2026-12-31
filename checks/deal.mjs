import assert from 'node:assert/strict';
import {
  difference,
  measure,
  packetGap,
  packets,
  passages,
  predict,
  sign,
  studios,
  sums,
  unpack,
  windowSites,
} from '../site/studies/deal.js';

for (const p of Object.values(passages).flat()) assert.equal(windowSites(p).length, 540);
assert.deepEqual(windowSites(passages['the-ledge'][0]).slice(0, 2), [271 + 384 * 134, 272 + 384 * 134]);
const axis = [1, 0, 0, 0, 2, 0, 0, 0, 0];
for (const triple of [0, 1]) {
  const term = [1, 2, 0, -1, 3, -5, 8, 0, 0].map((x) => x * triple);
  const films = studios.map((code) => {
    const [x, y, z] = Array.from(code, (c) => c === 'A' ? 1 : -1);
    return term.map((v, k) => 100 + x * 3 + y * k - z * 2 + x * y * 4 - y * z * k + x * z + v * x * y * z);
  });
  for (let flip = 0; flip < 8; flip++) {
    for (let omit = 0; omit < 8; omit++) {
      const seen = new Set();
      const p = predict(omit, (i) => {
        assert.notEqual(i, omit);
        seen.add(i);
        return films[i ^ flip];
      });
      assert.equal(seen.size, 7);
      const r = difference(films[omit ^ flip], p);
      for (const [k, v] of term.entries()) assert.ok(r[k] === 8 * sign[omit ^ flip] * v);
      const all = sums(r, axis);
      const a = sums(r, axis, [0]);
      assert.equal(measure(a).projection, 8 * sign[omit ^ flip] * term[0] || 0);
      assert.deepEqual(measure(all, a), measure(sums(r, axis, [1, 2])));
      assert.equal(measure(sums(r, axis, [2])).projection, null);
      assert.equal(measure(sums(r, axis, [2])).rms, Math.sqrt((8 * term[6]) ** 2 / 3));
      assert.ok(
        Math.abs(measure(all).rms ** 2 - measure(all).parallel ** 2 - measure(all).perpendicular ** 2) <
          1e-10,
      );
    }
  }
}
assert.deepEqual([...predict(0, (i) => sign[i] === 1 ? [255, 0, 0] : [0, 255, .125])], [-765, 1020, .5]);
for (const both of [false, true]) {
  const labels = both ? ['A', 'B'].flatMap((c) => studios.map((s) => s + c)) : studios;
  for (let i = 0; i < labels[0].length; i++) {
    const [even, odd] = packets(both).map((group) =>
      group.map((j) => labels[j].slice(0, i) + labels[j].slice(i + 1)).sort()
    );
    assert.deepEqual(even, odd);
    assert.equal(new Set(even).size, labels.length / 2);
  }
}
const decks = Array.from({ length: 16 }, (_, i) => [i * i * i, i % 5]);
const [x, y] = [decks.slice(0, 8), decks.slice(8)].map(packetGap);
assert.deepEqual(packetGap(decks), difference(x, y).map((v) => v / 2));
assert.deepEqual([...packetGap([...decks.slice(0, 8), ...decks.slice(0, 8)])], [0, 0]);
assert.deepEqual([...unpack(new Uint8Array([255, 2]), [2, 255])], [1, 1]);
console.log('Eight omissions, label reversals, pair and triple effects, windows, gamut and packets passed.');
