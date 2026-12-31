import assert from 'node:assert/strict';
import {
  afterService,
  firstSheet,
  fixedHistory,
  request,
  sheet,
  twoLookDifference,
} from '../experiments/paper/offers.mjs';

const close = (actual, expected, tolerance = 1e-10) =>
  assert.ok(Math.abs(actual - expected) < tolerance, `${actual} vs ${expected}`);
const vecClose = (actual, expected, tolerance = 1e-10) =>
  actual.forEach((value, i) => close(value, expected[i], tolerance));

assert.deepEqual(
  firstSheet.map(({ label, slip, source, freshBlue, freshClear, carriedBlue, totalBlue }) => [
    label,
    slip?.toString() ?? null,
    source,
    freshBlue.toString(),
    freshClear.toString(),
    carriedBlue.toString(),
    totalBlue.toString(),
  ]),
  [
    ['13 then 15', '1/2', 'slip', '1/8', '1/8', '3/16', '5/16'],
    ['15 then 13', '0', 'slip', '0', '1/4', '3/16', '3/16'],
    ['either order', null, 'final well', '1/16', '3/16', '3/16', '1/4'],
  ],
);
for (const moves of [[13, 15], [15, 13]]) {
  const lost = sheet(moves, false);
  assert.equal(lost.freshBlue.toString(), '1/16');
  assert.equal(lost.freshClear.toString(), '3/16');
}

const aim = [164, 122, 69], share = 1 / 4;
const flow = request(aim, share, fixedHistory, 'flow');
const sweep = request(aim, share, fixedHistory, 'sweep');
vecClose(flow, [137.27, 103.81, 57.43], 0.01);
vecClose(sweep, [146.48, 110.23, 61.57], 0.01);
vecClose(request(aim, share, afterService, 'flow'), [135.75, 102.75, 56.75], 0.01);
vecClose(request(aim, share, afterService, 'sweep'), [135.75, 102.75, 56.75], 0.01);

// The zero reading is a colour with positive weight. Zero weight is absence.
assert.equal(request([164], share, [{ color: [0], count: 1 }], 'count')[0], 123);
assert.equal(request([164], share, [{ color: [0], count: 0 }], 'count')[0], 164);

const look63 = fixedHistory.filter((entry) => entry.look === 63);
vecClose(request(aim, share, look63, 'flow'), request(aim, share, look63, 'sweep'));
for (let channel = 0; channel < 3; channel++) {
  const lookMean = (look, key) => {
    const rows = fixedHistory.filter((entry) => entry.look === look);
    const weight = rows.reduce((sum, row) => sum + row[key], 0);
    return rows.reduce((sum, row) => sum + row.color[channel] * row[key], 0) / weight;
  };
  const A = fixedHistory.filter((entry) => entry.look === 63).reduce((sum, row) => sum + row.flow, 0);
  const B = fixedHistory.filter((entry) => entry.look === 64).reduce((sum, row) => sum + row.flow, 0);
  const C = fixedHistory.filter((entry) => entry.look === 63).reduce((sum, row) => sum + row.sweep, 0);
  const D = fixedHistory.filter((entry) => entry.look === 64).reduce((sum, row) => sum + row.sweep, 0);
  close(
    flow[channel] - sweep[channel],
    twoLookDifference(share, lookMean(63, 'flow'), lookMean(64, 'flow'), A, B, C, D),
  );
}
assert.notDeepEqual(flow, sweep);

console.log('Workshop offers passed.');
