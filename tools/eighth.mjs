// Read the sparse archive or an unpacked sitting through the same windows.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import {
  difference,
  measure,
  packetGap,
  packets,
  passages,
  predict,
  studios,
  sums,
  windowSites,
} from '../site/studies/deal.js';

export const hash = (bytes) => createHash('sha256').update(bytes).digest('hex');
export const corners = [0, 1, 2, 4];
const looks = ['A', 'B'];
const labels = looks.flatMap((look) => studios.map((s) => s + look));
const length = 384 * 252 * 3;

function windows(id, axis) {
  const areas = passages[id].map(windowSites);
  const mask = new Uint8Array(length);
  for (const [i, sites] of areas.entries()) {
    assert.equal(sites.length, 540);
    for (const site of sites) for (let j = 0; j < 3; j++) mask[3 * site + j] |= 1 << i;
  }
  function read(r) {
    const all = sums(r, axis);
    return [
      measure(all),
      ...areas.flatMap((cells) => {
        const a = sums(r, axis, cells);
        return [measure(a), measure(all, a)];
      }),
    ];
  }
  return { mask, read };
}

// Compare multiplicities, separately from comparing the means.
function pairable(hashes) {
  const [even, odd] = packets(hashes.length === 16).map((group) => group.map((i) => hashes[i]).sort());
  return even.every((x, i) => x === odd[i]);
}

export function inspect(load, read) {
  const films = [], contrasts = [];
  for (const look of looks) {
    const deck = [];
    const prediction = predict(0, (i) => deck[i] = load(studios[i] + look));
    deck[0] = load('AAA' + look);
    const r = difference(deck[0], prediction);
    assert.deepEqual(packetGap(deck).map((v) => 4 * v), r);
    films.push(...deck);
    contrasts.push(r);
  }
  const change = difference(...contrasts);
  assert.deepEqual(packetGap(films).map((v) => 8 * v), change);
  // Independently draw either first impression with equal weight in
  // each packet. Both empirical distributions must now be identical.
  const ids = films.map(hash);
  const [a, b] = packets(true).map((packet) => packet.flatMap((i) => [ids[i % 8], ids[i % 8 + 8]]).sort());
  assert.deepEqual(a, b);
  assert.deepEqual(a, ids.slice().sort());
  const individual = studios.map((_, i) => read(difference(films[i], films[i + 8])));
  const vectors = [...contrasts, change];
  const result = {
    A: read(contrasts[0]),
    B: read(contrasts[1]),
    change: read(change),
    individual,
    pairable: [ids.slice(0, 8), ids.slice(8), ids].map(pairable),
  };
  return { result, vectors, films };
}

export function areaReader(id, axis) {
  return windows(id, axis).read;
}

export { labels, length, windows };
