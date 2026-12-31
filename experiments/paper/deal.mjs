// Read seven before opening AAA. The published plates store exact diffuse
// RGB at the contact sites. Keep the full .film files for raking light.
import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { gunzipSync, gzipSync } from 'node:zlib';
import {
  dates,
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
} from '../../site/studies/deal.js';
import { hash, parts, recording, rgb } from './first-look.mjs';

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

// Combine sparse channel increments only *after* each room has paid
// for one look. Check the integrated RGB of every studio and all three
// contrasts at every saved date, independently of the .film reader.
function increments(path, start, axis, mask) {
  const streams = labels.map((name, i) => ({ data: path(name + '.steps'), p: 0, film: start[i].slice() }));
  const current = Array.from({ length: 3 }, () => new Int32Array(length));
  const delta = [new Int32Array(length), new Int32Array(length)];
  const marked = new Uint8Array(length), touched = new Uint32Array(length);
  const rows = [
    'look,' +
    ['A', 'B', 'change'].flatMap((kind) =>
      ['whole', 1, 2, 3].flatMap((w) => ['square', 'dot'].map((key) => [kind, w, key].join('_')))
    ).join(','),
  ];
  function advance(frame) {
    let n = 0;
    for (const [i, s] of streams.entries()) {
      const count = s.data.readUInt32LE(s.p);
      s.p += 4;
      const v = delta[i >> 3];
      for (let j = 0; j < count; j++) {
        const word = s.data.readUInt32LE(s.p);
        s.p += 4;
        const k = word >>> 9, x = (word & 511) - 255;
        const value = s.film[k] + x;
        assert.ok(value >= 0 && value < 256);
        s.film[k] = value;
        v[k] += sign[i % 8] * x;
        if (!marked[k]) {
          touched[n++] = k;
          marked[k] = 1;
        }
      }
    }
    const row = new Float64Array(24);
    for (let j = 0; j < n; j++) {
      const k = touched[j], u = delta[0][k], v = delta[1][k];
      for (let t = 0; t < 3; t++) {
        const x = t === 0 ? u : t === 1 ? v : u - v;
        const dot = x * axis[k], sq = x * x;
        const pos = 8 * t;
        row[pos] += sq;
        row[pos + 1] += dot;
        if (mask[k]) {
          for (let m = 0; m < 3; m++) {
            if (mask[k] & (1 << m)) {
              row[pos + 2 + 2 * m] += sq;
              row[pos + 3 + 2 * m] += dot;
            }
          }
        }
        current[t][k] += x;
      }
      delta[0][k] = delta[1][k] = marked[k] = 0;
    }
    rows.push(frame + ',' + row.join(','));
  }
  return {
    advance,
    verify({ films, vectors }) {
      for (const [i, stream] of streams.entries()) assert.equal(hash(stream.film), hash(films[i]));
      for (const [i, v] of vectors.entries()) assert.ok(current[i].every((x, k) => v[k] === x));
    },
    finish() {
      for (const stream of streams) assert.equal(stream.p, stream.data.length);
      return gzipSync(rows.join('\n') + '\n');
    },
  };
}

export function areaReader(id, axis) {
  return windows(id, axis).read;
}

function pack(dir, out) {
  const { info, light } = recording(dir);
  const id = info.mark.settings.profile;
  const source = (name) => readFileSync(join(dir, name));
  const json = (name) => JSON.parse(source(name + '.json'));
  const pilot = json('first-look');
  const dest = join(out, id);
  mkdirSync(dest, { recursive: true });
  const write = (name, bytes) => writeFileSync(join(dest, name), bytes);
  const receipts = {};
  let maxErrorNL = Math.max(...pilot.audits.flatMap(Object.values));
  for (const part of parts) {
    const log = json(part + '-deal');
    assert.deepEqual(log.info, info);
    assert.equal(log.part, part);
    assert.deepEqual(log.ledger.map((row) => row.frame), dates);
    for (const { frame, entries, balances } of log.ledger) {
      maxErrorNL = Math.max(maxErrorNL, ...balances.flatMap(Object.values));
      Object.assign(receipts[frame] ??= {}, entries);
    }
  }
  assert.ok(maxErrorNL < .001);
  write('accounts.json.gz', gzipSync(JSON.stringify(receipts)));
  for (const key of ['first', 'released']) write(key + '.bin', gzipSync(source(key + '.bin')));
  const diff = Int16Array.from(light.A, (x, i) => x - light.B[i]);
  write('difference.bin', gzipSync(diff));
  for (const name of labels) {
    const bytes = source(name + '.json.gz');
    assert.equal(hash(bytes), pilot.studios[name.slice(0, 3)][name[3]].receipt);
    write(name + '.json.gz', bytes);
  }
  function picture(name, frame) {
    const file = source(name + '-' + frame + '.film'), receipt = receipts[frame][name];
    assert.equal(hash(file), receipt.film);
    const film = rgb({ color: file.subarray(0, info.bytes) });
    assert.equal(hash(film), receipt.rgb);
    return film;
  }
  const base = [picture('ABBA', 0), picture('BAAA', 0)];
  const axis = difference(...base);
  const { read, mask } = windows(id, axis);
  for (const [i, v] of base.entries()) write('join-' + i + '.bin', gzipSync(v));
  const history = [];
  let steps;
  for (let frame = 0; frame <= dates.at(-1); frame++) {
    if (frame) steps.advance(frame);
    if (!dates.includes(frame)) continue;
    const trial = inspect((name) => picture(name, frame), read);
    const { films, result } = trial;
    if (!frame) {
      assert.ok(result.pairable.every(Boolean));
      assert.ok(trial.vectors.every((v) => v.every((x) => !x)));
      steps = increments(source, films, axis, mask);
    }
    steps.verify(trial);
    const hashes = {};
    for (const [i, v] of films.entries()) {
      const name = labels[i], r = receipts[frame][name];
      hashes[name] = { rgb: r.rgb, film: r.film, strokes: r.strokes, contacts: r.contacts };
      const ref = i < 8 ? base[i % 2] : films[i - 8];
      if (frame === 0) {
        assert.equal(hash(v), hash(base[i % 2]));
        continue;
      }
      const residual = v.map((x, k) => x - ref[k]);
      const compressed = gzipSync(residual, { level: 9 });
      assert.equal(hash(unpack(gunzipSync(compressed), ref)), r.rgb);
      write(name + '-' + frame + '.bin', compressed);
    }
    if (frame === 1) {
      for (const key of ['A', 'B', 'change']) {
        assert.equal(result[key][0].square, pilot.contrast.rgb[key].square);
      }
    }
    history.push({ frame, hashes, ...result });
    console.log(id, frame, result.A[1].projection, result.change[0].rms / 8);
  }
  write('increments.csv.gz', steps.finish());
  write(
    'readings.json',
    JSON.stringify({ info, pilot, maxErrorNL, passages: passages[id], history }, null, 2) + '\n',
  );
}
if (import.meta.main) pack(...process.argv.slice(2));
