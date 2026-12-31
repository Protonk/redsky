// Read the published observations without loading today's painter or asking
// for the raw tapes. See docs/remember.md for the independent replay.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (file) => readFileSync(new URL('../../' + file, import.meta.url), 'utf8');
const archive = (id, name) => JSON.parse(read(`docs/stills/remember/${id}/${name}.json`));
const names = { firline: 'Firline', 'monkeys-birthday': 'Monkey’s birthday', 'the-ledge': 'The Ledge Below' };
const manuscript = read('MIXING.md');
const wet = manuscript.indexOf('\n## V · While the paint is wet\n');
const deal = manuscript.indexOf('\n## VI · Leave one card face down\n');
assert.ok(wet >= 0 && deal > wet, 'Check the order of Papers V and VI');
const paper = manuscript.slice(wet, deal);
const starts = read('docs/sittings/starts.md');
const count = (n) => n.toLocaleString('en-US');
const sum = (rows, f) => rows.reduce((n, row) => n + f(row), 0);
const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-12, `${a} vs ${b}`);

// Compare cells, leaving the interpretation and wording of the text to the reader.
function table(text, header, rows) {
  const lines = text.split('\n');
  const i = lines.findIndex((s) => s.startsWith('| ' + header + ' |'));
  assert.ok(i >= 0, 'Missing table ' + header);
  const cells = lines.slice(i + 2, i + 2 + rows.length).map((row, j) =>
    row.split('|').slice(1, 1 + rows[j].length).map((s) => s.trim())
  );
  assert.deepEqual(cells, rows.map((r) => r.map(String)), header);
  assert.ok(!lines[i + 2 + rows.length]?.startsWith('|'), 'Extra row in ' + header);
  for (const row of rows) console.log(row.join(' · '));
}

const rooms = Object.entries(names).map(([id, name]) => {
  const record = archive(id, 'remember'), service = archive(id, 'service'), trials = archive(id, 'trials');
  const { mark, grid, receipts } = record.info;
  assert.equal(mark.settings.profile, id);
  assert.equal(service.seat, id);
  assert.deepEqual([mark.version, mark.width, mark.height, grid], [11, 640, 420, [384, 252]]);
  assert.deepEqual(service.inputs, receipts.ordinary);
  assert.equal(service.gallery.film.sha256, record.books.gallery.sha256);
  assert.equal(record.looks.length, 240);
  assert.equal(receipts.ordinary.count, 240);
  assert.deepEqual(Object.keys(trials).sort(), ['gallery', 'plain']);
  for (const sample of Object.values(trials)) {
    const keys = new Set(sample.map((r) => [r.look, r.brush, r.site].join('/')));
    assert.equal(keys.size, sample.length, 'Repeated intervention in ' + id);
    for (const row of sample) {
      assert.ok(row.look >= 15 && row.look <= 225 && row.look % 30 === 15);
      assert.ok(row.look <= row.accepted && row.accepted <= row.look + 15);
      assert.ok(['share', 'plain', 'neither', 'both', 'recipe'].includes(row.group));
      for (const k of [1, 5, 15]) assert.ok(row[k].length === 4 && row[k].every(Number.isFinite));
    }
  }
  assert.ok(
    record.looks.every((r) => r.flow > 0 && r.flow <= r.folded + 1e-15 && r.folded <= r.sweep + 1e-15),
  );
  const comparison = (left, right) => {
    const hits = record.comparisons.filter((c) => c.left === left && c.right === right);
    assert.equal(hits.length, 1, left + ' / ' + right);
    return hits[0];
  };
  assert.deepEqual(comparison('gallery', 'control').first, {});
  assert.deepEqual(comparison('on-load-count', 'residue').first, {});
  assert.equal(comparison('on-load-count', 'zero').first.mass, 2);
  const listeners = record.listening.results;
  const gaps = service.gallery.water.gaps;
  assert.equal(sum(Object.values(gaps), (n) => n), listeners.find((r) => r.forget === 'on-transfer').half);
  return { name, record, service, trials, comparison, listeners, gaps };
});

const { record, service } = rooms.find((r) => r.service.seat === 'the-ledge');
const { single } = service, target = service.gallery.water.largest;
const trace = archive('the-ledge', 'contact');
const { mark, grid } = record.info;
const specimen = [mark.version, `${mark.width} × ${mark.height}`, grid.join(' × '), count(trace.brushes)];
assert.ok(
  read('docs/common.md').includes(`| Brush experiment | ${specimen.join(' | ')} |`),
  'Check docs/common.md',
);
console.log('Instrument, buffer, support and brushes', ...specimen);
assert.deepEqual(trace.inputs, service.inputs);
assert.deepEqual([trace.brush, trace.look], [target.brush, target.look]);
const xy = (i) => [i % record.info.grid[0], Math.floor(i / record.info.grid[0])];
const misses = trace.events.filter((e) => e.look < trace.look && e.moved === false);
const quotes = trace.events.filter((e) => e.quote === target.site);
assert.deepEqual(quotes.map((r) => [r.look, r.paid]), [[64, false], [65, false], [66, true]]);
assert.ok(misses.every((e) => e.mm === 1));
assert.deepEqual(trace.following.flow.atMiss, trace.following.sweep.atMiss);
const lastMiss = xy(misses.at(-1).contact);
assert.equal(Math.hypot(...xy(single.example.site).map((n, i) => n - lastMiss[i])), 1);
console.log('Brush', trace.brush, 'at', xy(target.site), 'aim', target.aim);
table(paper, 'Look | Place', misses.map((r) => [r.look, xy(r.contact).join(', '), r.aim.join(', ')]));
const dates = [...new Set(misses.map((r) => r.look))];
const measures = ['flow', 'folded', 'sweep'];
const weight = (r, key) => record.looks[r.look - 1][key];
table(
  paper,
  'Look | Absolute net $F$',
  dates.map((look) => [look, ...measures.map((key) => (weight({ look }, key) * 1e9).toFixed(2) + ' nm')]),
);

// Work from the contacts and unrounded readings. Cross-check the two
// offers that went to the box independently of the passive comparison.
const mix = (rows, key) =>
  target.aim.map((u, c) =>
    .75 * u + .25 * sum(rows, (r) => r.aim[c] * weight(r, key)) / sum(rows, (r) => weight(r, key))
  );
const [flow, folded, sweep] = measures.map((key) => mix(misses, key));
for (const key of ['flow', 'sweep']) {
  mix(misses, key).forEach((x, j) => close(x, target[key].request[j]));
  const order = target[key], after = trace.following[key];
  console.log(
    key,
    'seconds',
    order.seconds,
    'wipe',
    order.wipe,
    'base',
    order.base,
    'tint',
    order.tint,
    'fraction',
    order.cut,
  );
  assert.deepEqual(single[key], { accepted: true, contacts: [{ site: target.site, give: 0, take: 0 }] });
  assert.equal(after.miss, misses.at(-1).contact);
  assert.equal(after.site, single.example.site);
  assert.deepEqual(after.face, single.example[key]);
  assert.ok(after.orders.some((r) => r.wipe === null && r.added > 0));
  console.log('Next look', xy(after.site), after.face, 'at the miss', xy(after.miss), after.atMiss);
}
const lastService = trace.events.findLast((e) => e.paid && e.look < trace.look);
const kept = trace.events.slice(trace.events.indexOf(lastService) + 1).filter((e) =>
  e.look < trace.look && e.moved === false
);
const [a, b] = ['flow', 'sweep'].map((key) => mix(kept, key)[0]);
for (const q of quotes) {
  assert.deepEqual(q.aim, target.aim);
  mix(kept, 'flow').forEach((v, i) => close(v, q.request[i]));
  console.log('Quote', q.look, q.request, q.paid ? 'paid' : 'abandoned');
}
table(paper, 'Clear the register', [
  ['At service', a.toFixed(2), b.toFixed(2)],
  ['At transfer', flow[0].toFixed(2), sweep[0].toFixed(2)],
]);
close(sweep[0] - flow[0], record.listening.results.find((r) => r.forget === 'on-transfer').maximum);
console.log(
  'First look share (%)',
  measures.map((key) =>
    100 * sum(misses.filter((r) => r.look === dates[0]), (r) => weight(r, key)) /
    sum(misses, (r) => weight(r, key))
  ),
);
console.log('Red with step nets', folded[0], 'diagonal gap', (a + sweep[0] - b - flow[0]) / 2);
console.log(
  'First mass',
  single.first.mass,
  single.mass.peak,
  xy(single.mass.site),
  'brush',
  single.mass.brush,
);
console.log('First RGB', single.first.color, 'brush', single.example.brush, 'changed sites', single.counts);

const resets = { 'on-load': 'At service', 'on-transfer': 'At transfer', never: 'Never' };
table(
  paper,
  'Clear the memory',
  Object.entries(resets).map(([forget, label]) => [
    label,
    ...['used', 'mixed', 'half'].map((k) =>
      count(sum(rooms, (r) => r.listeners.find((l) => l.forget === forget)[k]))
    ),
  ]),
);
console.log(
  'Same order, recipe alone, price changed',
  sum(rooms, (r) => r.gaps.same),
  sum(rooms, (r) => r.gaps.recipe),
  sum(rooms, (r) => r.gaps.cheaper + r.gaps.dearer),
);
for (const history of ['gallery', 'plain']) {
  assert.equal(sum(rooms, (r) => r.trials[history].length), 110);
  const total = (f) => sum(rooms, (r) => f(r.service[history]));
  console.log(
    history,
    'starts gained, lost, gained by keeping load',
    total((h) => h.starts.share),
    total((h) => h.starts.plain),
    total((h) => h.saving.keep),
  );
}

const trials = rooms.flatMap((r) => [...r.trials.gallery, ...r.trials.plain]);
function outcomes(rows, look, channel) {
  const tally = [0, 0, 0];
  for (const row of rows) {
    const gap = row[look][channel];
    tally[gap < -1e-12 ? 0 : gap > 1e-12 ? 1 : 2]++;
  }
  return tally;
}
console.log('Trials', trials.length, 'wins, losses, ties');
table(starts, 'Looks after the first quote', [1, 5, 15].map((k) => [k, ...outcomes(trials, k, 0)]));
table(
  starts,
  'Window after 15 looks',
  ['Intended starting site', '3 × 3 mm', '8 × 8 mm'].map((
    label,
    j,
  ) => [label, ...outcomes(trials, 15, j + 1)]),
);
for (const g of ['share', 'plain', 'neither', 'both', 'recipe']) {
  const sample = trials.filter((r) => r.group === g);
  console.log(g, sample.length, outcomes(sample, 15, 0));
}

console.log('Computed net and travel in the first two looks of the isolated release (m)');
for (const r of rooms) assert.deepEqual(r.record.opening, record.opening);
for (const { flow, sweep } of record.opening) console.log(flow, sweep);
console.log('Exact zeros changed mass at look 2. The residuals matched counting through look 240.');
table(
  paper,
  'Painting',
  rooms.map(({ name, comparison }) => [
    name,
    ...['on-load', 'on-transfer'].flatMap((rule) => {
      const c = comparison(rule + '-flow', rule + '-sweep');
      return [c.first.mass ?? 'none', count(c.dates[240].changed)];
    }),
  ]),
);
for (const r of rooms) console.log('Distance-weighted transfer rule', r.name, r.service.returns);

// Two different questions about one sitting. Check the correction to the
// letter against the original accounts and the route shares against the split.
const page = read('docs/workshop/roll.md');
const roll = JSON.parse(read('docs/workshop/roll.json'));
const inch = JSON.parse(read('docs/workshop/inch.json'));
const signed = (x) => (x < 0 ? '−' : '+') + Math.abs(x).toFixed(2);
const nl = (v) => 50 * sum(v.slice(0, 9), (x) => x);
table(
  page,
  'Impression | Drawn difference, nL',
  inch.frames.map(({ frame, three, two }, i) => {
    const delta = (key) => nl(three[key]) - nl(two[key]);
    const entry = roll.threeLessTwoNL[i];
    assert.equal(entry.frame, frame);
    for (const key of ['draw', 'wipe', 'give', 'take', 'held']) close(entry[key], delta(key));
    return [count(frame), signed(delta('draw')), signed(delta('held'))];
  }),
);
table(
  page,
  'Impression | Via well, nL',
  roll.readings.map(({ frame, wiped, stayed }) => [
    count(frame),
    wiped.filmNL.toFixed(6),
    stayed.filmNL.toFixed(6),
    (100 * wiped.filmNL / roll.wipedNL).toFixed(4) + '%',
    (100 * stayed.filmNL / roll.stayedNL).toFixed(4) + '%',
  ]),
);
