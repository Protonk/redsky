import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { twins } from '../tools/specimens.mjs';

const worker = fileURLToPath(new URL('../tools/studio.mjs', import.meta.url));
function run(lines) {
  const { status, stdout, stderr } = spawnSync(process.execPath, [worker], {
    input: lines.join('\n') + '\n',
    encoding: 'utf8',
  });
  assert.equal(status, 0, stderr);
  const replies = stdout.trim().split('\n');
  assert.equal(replies.length, lines.length);
  return replies;
}

const grid = '220 90 40 20 55 90 120 128';
const [version, size, blank, dip, busy, press, rest, short, step, copy, a, b, left, right, drop, gone] = run([
  '0 early',
  '1 blank 0 2',
  '1 blank 2 1',
  '1 dip 1 1 .55 0 0 1 0 0 0 0 0',
  '1 step 1 1 ' + grid,
  '1 contact 1 0 128 0 1 1',
  '1 rest 1 2',
  '1 step 1 1 255',
  '1 step 1 1 ' + grid,
  '1 fork 1',
  '1 step 1 .1 ' + grid,
  '1 step 2 .1 ' + grid,
  '1 inspect 1 1',
  '1 inspect 2 1',
  '1 drop 2',
  '1 inspect 2 1',
]);
for (const error of [version, size, busy, short, gone]) assert.match(error, /^error /);
assert.deepEqual([blank, dip, press, rest, copy, drop], [
  'ok 1',
  'ok 1',
  'ok 1 0 1 0 1 0',
  'ok',
  'ok 2',
  'ok',
]);
assert.match(step, /^ok 3 /);
assert.match(a, /^ok 3.1 /);
assert.equal(a, b);
assert.match(left, /^ok /);
assert.equal(left, right);

// Locate a sub-resolution pickup directly on the film, then ask the worker.
const film = twins()[0].surface;
let low = 0, high = 1;
for (let i = 0; i < 40; ++i) {
  const p = (low + high) / 2;
  if (film.movable(20, p) > 0) high = p;
  else low = p;
}
film.contact(20, 128, high, 0, 1);
assert.ok(film.loaded > 0);
const [early, late, before, other, bad, first, second, raw, replay, after, spent] = run([
  '1 early',
  '1 late',
  '1 inspect 1 20',
  '1 inspect 2 20',
  '1 contact 1 20 128 1.01 0 1',
  '1 fork 1',
  '1 fork 1',
  '1 contact 3 20 128 ' + high + ' 0 1',
  '1 contact 4 20 128 ' + high + ' 0 1',
  '1 inspect 1 20',
  '1 inspect 3 20',
]);
assert.deepEqual([early, late, first, second], ['ok 1', 'ok 2', 'ok 3', 'ok 4']);
assert.match(bad, /^error /);
assert.match(before, /^ok /);
assert.notEqual(before, other);
assert.equal(raw, 'ok 0 ' + film.loaded + ' 0 0 0 ' + film.loaded);
assert.equal(raw, replay);
assert.equal(before, after);
assert.notEqual(before, spent);

// A finite duration can still overflow the clock. Reject before painting.
const [, rested, initial, overflowRest, overflowStep, final] = run([
  '1 blank 2 1',
  '1 rest 1 1e308',
  '1 inspect 1 0',
  '1 rest 1 1e308',
  '1 step 1 1e308 ' + grid,
  '1 inspect 1 0',
]);
assert.equal(rested, 'ok');
assert.match(initial, /^ok 1e\+308 /);
assert.match(overflowRest, /^error /);
assert.match(overflowStep, /^error /);
assert.equal(final, initial);

assert.deepEqual(run(['1 blank 1 1', '1 rest 1', '1 step 1 1', '1 rest 1 0x10']).slice(1), [
  'error Expected 2 arguments for rest',
  'error Expected 6 arguments for step',
  'error Expected nonnegative finite numbers',
]);
