// Recount the published deal without WebKit, the original tape or any
// of the private material arrays. Also check every discarded frame's
// signed incremental dot product against the saved windows.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { join } from 'node:path';
import { areaReader, inspect } from '../experiments/paper/deal.mjs';
import { corners, hash } from '../experiments/paper/first-look.mjs';
import { dates, difference, passages, predict, sign, studios, unpack } from '../site/studies/deal.js';

const dir = process.argv[2] || 'site/studies/records/eighth';
for (const id of process.argv.length > 3 ? process.argv.slice(3) : Object.keys(passages)) {
  const file = (name) => readFileSync(join(dir, id, name));
  const data = (name) => gunzipSync(file(name + '.bin'));
  const { info, pilot, history, maxErrorNL, passages: boxes } = JSON.parse(file('readings.json'));
  assert.deepEqual(boxes, passages[id]);
  assert.deepEqual(history.map((row) => row.frame), dates);
  assert.equal(info.revision, pilot.source);
  assert.equal(info.runtime.node, pilot.node);
  assert.deepEqual(info.grid, [384, 252]);
  if (!process.argv[2]) {
    const trial = JSON.parse(readFileSync(join('docs/stills/remember', id, 'stranger.json')));
    assert.deepEqual(trial.source, info.receipts.ordinary);
    assert.deepEqual(trial.preparation, info.receipts.prep);
    assert.equal(trial.instrument, info.mark.version);
  }
  assert.deepEqual([info.hold, info.mark.settings.profile, info.mark.version, info.receipts.future.count], [
    'sea',
    id,
    11,
    9000,
  ]);
  assert.ok(maxErrorNL < .001);
  // Rebuild the shipment from the untouched opening stocks. Each
  // studio still owns its own purchase receipts after the exchange.
  const accounts = JSON.parse(gunzipSync(file('accounts.json.gz')));
  const opening = accounts[0];
  for (const { frame, hashes } of history) {
    for (const name of Object.keys(hashes)) {
      const { rows, ...receipt } = accounts[frame][name];
      assert.deepEqual(receipt, hashes[name]);
      const i = studios.indexOf(name.slice(0, 3));
      const left = corners.includes(i), mask = left ? i : i ^ 7;
      assert.equal(rows.length, 9);
      for (const [j, row] of rows.entries()) {
        const cargo = ({ deposited, cup, brush, stock }) =>
          mask === 1 ? deposited : mask === 2 ? cup + brush + stock : 0;
        const shipment = (left ? 1 : -1) * (cargo(opening.BBBA.rows[j]) - cargo(opening.AAAA.rows[j]));
        const error = row.initial + row.added + shipment - row.mobile - row.set - row.cup - row.brush -
          row.stock;
        assert.ok(Math.abs(50 * error) < .001, name + ' at ' + frame + ' ' + row.name);
      }
    }
  }
  for (const [key, entry] of Object.entries(pilot.inputs)) assert.deepEqual(entry, info.receipts[key]);
  const light = data('first'), other = data('released'), gap = data('difference');
  assert.equal(light.length, info.bytes);
  assert.equal(hash(light), info.receipts.first.sha256);
  assert.equal(hash(other), info.receipts.released.sha256);
  assert.equal(pilot.nullIntervention, light.equals(other));
  for (let i = 0; i < info.bytes; i++) assert.equal(gap.readInt16LE(2 * i), light[i] - other[i]);
  const transfers = Object.fromEntries(
    ['A', 'B'].map((
      look,
    ) => [look, [new Float64Array(light.length / 4), new Float64Array(light.length / 4)]]),
  );
  const foot = [];
  for (const [index, code] of studios.entries()) {
    for (const look of ['A', 'B']) {
      const entry = pilot.studios[code][look], bytes = file(code + look + '.json.gz');
      assert.equal(hash(bytes), entry.receipt);
      const { contacts, actions, heads } = JSON.parse(gunzipSync(bytes));
      assert.equal(heads.length, 1536);
      assert.equal(heads.reduce((sum, row) => sum + row[2], 0), entry.work);
      assert.equal(actions.length, entry.strokes);
      assert.equal(contacts.length, entry.contacts);
      assert.deepEqual(
        actions.flatMap(({ head, path }) => path.map(([i, , p]) => [head, i, p])),
        contacts.map((c) => c.slice(0, 3)),
      );
      for (const [head, i, , give, take] of contacts) {
        transfers[look][0][i] += sign[index] * give;
        transfers[look][1][i] += sign[index] * take;
        if (look === 'A' && i === 290 + 384 * (251 - 114)) {
          foot.push([code, head, give.toFixed(2), take.toFixed(2)]);
        }
      }
      assert.equal(contacts.filter((x) => !x[5]).length, entry.misses);
      assert.equal(contacts.filter((x) => !x[5] && (x[3] || x[4])).length, entry.residues);
      for (const [i, sum] of [[3, entry.deliveryNL], [4, entry.pickupNL]]) {
        assert.ok(Math.abs(contacts.reduce((a, c) => a + c[i], 0) - sum) < 1e-8);
      }
    }
  }
  // Check the example in the paper only for the published sitting.
  if (!process.argv[2] && id === 'the-ledge') {
    assert.deepEqual(foot, [['BBA', 852, '34.00', '6.31']]);
  }
  for (const [k, unit] of ['deliveryNL', 'pickupNL'].entries()) {
    const A = transfers.A[k], B = transfers.B[k];
    for (const [look, field] of Object.entries({ A, B, change: difference(A, B) })) {
      const square = field.reduce((sum, v) => sum + v * v, 0);
      assert.ok(Math.abs(square - pilot.contrast[unit][look].square) < 1e-8);
    }
  }
  assert.deepEqual(pilot.fixed.slice(0, 4), pilot.fixed.slice(4));
  const start = [data('join-0'), data('join-1')];
  const view = areaReader(id, difference(...start));
  for (const { frame, hashes, ...stored } of history) {
    const deck = {};
    const { result, films, vectors } = inspect((name) => {
      const base = start[name[0] === 'B' ? 1 : 0];
      const ref = name[3] === 'A' ? base : deck[name.slice(0, 3) + 'A'];
      const film = frame ? unpack(data(name + '-' + frame), ref) : base;
      assert.equal(hash(film), hashes[name].rgb);
      if (frame === 1) assert.equal(hash(film), pilot.studios[name.slice(0, 3)][name[3]].rgb);
      return deck[name] = film;
    }, view);
    assert.deepEqual(result, stored);
    for (const [i, film] of films.entries()) {
      const p = predict(i % 8, (j) => films[j + (i < 8 ? 0 : 8)]);
      const v = vectors[i < 8 ? 0 : 1], s = sign[i % 8];
      for (let k = 0; k < v.length; k++) {
        if (film[k] - p[k] !== s * v[k]) throw Error(id + ' wrong prediction at ' + frame + ' in ' + i);
      }
    }
  }
  const lines = gunzipSync(file('increments.csv.gz')).toString().trim().split('\n');
  assert.equal(lines.length, 9001);
  const dot = new Float64Array(12);
  for (let i = 1; i < lines.length; i++) {
    const fields = lines[i].split(',').map(Number);
    assert.equal(fields.length, 25);
    assert.ok(fields.every(Number.isSafeInteger));
    assert.equal(fields[0], i);
    for (let j = 0; j < 12; j++) dot[j] += fields[2 * j + 2];
    const saved = history.find((h) => h.frame === i);
    if (saved) {
      for (const [a, key] of ['A', 'B', 'change'].entries()) {
        for (const [w, b] of [0, 1, 3, 5].entries()) assert.equal(dot[a * 4 + w], saved[key][b].dot);
      }
    }
  }
  console.log(id, 'All sixteen films, ten dates, packet means, seven regions and 9,000 increments passed.');
}
