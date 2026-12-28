// node experiments/reunion.mjs RECORD [none|film|kit|mind|rest]
// The three letters on a snapshot give the origins of the film, kit and
// mind respectively. A saw the ordinary past. B saw one clock held still.
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { paintStep } from '../site/simulation.js';
import { exchange } from './exchange.mjs';
import { balance, saveFilm, tape } from './reunion-tape.mjs';

const [dir, part = 'none'] = process.argv.slice(2);
const components = ['film', 'kit', 'mind'];
assert.ok(dir && ['none', 'rest', ...components].includes(part), 'Choose a recording and one exchange');
const { info, play, prepare } = tape(dir);
const last = info.receipts.future?.count;
assert.ok(last, 'Finish recording the shared future before replay');
const [a, b] = prepare();
const rest = part === 'rest';
// The rest control starts with TWO copies of A. Both painters spend
// a minute away. An ideal seal suspends binding on the second support.
// In both rooms the kit stays sealed and the world tape waits.
const original = [balance(a), balance(rest ? a : b)];
const { left, right, netNL, audit } = exchange(a, rest ? a : b, components.includes(part) ? [part] : []);
const labels = rest
  ? ['open', 'sealed']
  : ['A', 'B'].map((x, i, all) => components.map((k) => k === part ? all[1 - i] : x).join(''));
let pause;
if (rest) {
  const seconds = 60;
  left.surface.rest(seconds);
  right.surface.time += seconds;
  assert.equal(left.surface.time, right.surface.time);
  for (const key of ['height', 'direction', 'color']) assert.deepEqual(left[key], right[key]);
  const f = left.surface, g = right.surface;
  let boundNL = 0, setSites = 0;
  for (let i = 0; i < f.n; i++) {
    boundNL += 50 * (g.free[i] - f.free[i]);
    if (g.mobile[i] > 0 && !f.mobile[i]) setSites++;
  }
  pause = { seconds, boundNL, setSites };
}
const checkpoint = new Set([0, 1, 15, 60, 150, 450, 900, 1800, 4500, 9000, last]);
const ledger = [];
function save(frame) {
  const pair = [left, right];
  ledger.push({
    frame,
    balances: audit(),
    studios: pair.map((studio) => {
      const { strokes, contacts, rows } = studio.account();
      return { strokes, contacts, rows };
    }),
  });
  for (let i = 0; i < 2; i++) saveFilm(dir, labels[i] + '-' + frame, pair[i]);
  console.log(info.mark.settings.profile, part, frame, 'of', last);
}
save(0);
const copy = new Uint8Array(info.bytes);
play('future', (block, frame) => {
  copy.set(block);
  left.apply(block, paintStep);
  right.apply(copy, paintStep);
  assert.deepEqual(block, copy);
  if (checkpoint.has(frame)) save(frame);
});
for (const s of [left, right]) assert.equal(s.frames, info.prep + info.receipts.ordinary.count + last);
const report = { info, part, labels, original, netNL, ledger, pause };
writeFileSync(join(dir, part + '.json'), JSON.stringify(report) + '\n');
