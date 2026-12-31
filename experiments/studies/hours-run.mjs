// From one exposure tape to ten workshops. Preserve intermediate diffuse
// colour for observations and the exact display inputs for the plates.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createReadStream, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { isMainThread, Worker, workerData } from 'node:worker_threads';
import { choices, height, Sitting, width } from '../../site/studies/hours-clock.js';
import { second } from '../../site/studies/workshop.js';
import { profiles } from '../../site/profiles.js';
import { instrument } from '../../site/instrument.js';

const stride = width * height * 4;
const digest = (b) => createHash('sha256').update(b).digest('hex');
function paint(tape, dest, seconds, capacity) {
  const get = (i) => tape.subarray((4 + i) * stride, (5 + i) * stride);
  const s = new Sitting([-4, -3, -2, -1, 0].map(get), seconds, capacity);
  const { surface: f } = s.workshop.studio;
  const name = seconds + '-' + capacity;
  const read = () => Buffer.concat([f.color, f.direction, Buffer.from(f.height.buffer)]);
  const start = read();
  const results = { start: digest(start), opening: s.read() };
  const snapshots = [start];
  // A common 7.5 Hz grid, irrespective of the number of studio looks.
  const diffuse = Buffer.alloc(451 * stride);
  diffuse.set(f.color);
  for (let i = 0; i < 960; i += 2) {
    s.span(get(i), get(i + 1));
    if (s.frame <= 900) diffuse.set(f.color, s.frame / 2 * stride);
    if ([150, 300, 600, 900, 960].includes(s.frame)) {
      const t = s.frame / 15;
      const report = s.read();
      const { ledger: l } = report;
      assert.equal(
        l.available,
        second * (Math.min(t, 60) / 60 * seconds * capacity + Math.max(0, t - 60) * 1536),
      );
      assert.equal(l.elapsed, second * (Math.min(t, 60) / 60 * seconds + Math.max(0, t - 60)));
      assert.ok(report.rows.every((row) => Math.abs(row.error) < 1e-6 && row.brush >= 0 && row.mobile >= 0));
      const plate = read();
      snapshots.push(plate);
      results[t] = { ...report, hash: digest(plate) };
    }
  }
  writeFileSync(join(dest, name + '.display'), Buffer.concat(snapshots));
  writeFileSync(join(dest, name + '.diffuse'), diffuse);
  writeFileSync(join(dest, name + '.json'), JSON.stringify(results) + '\n');
  const l = results[60].ledger;
  console.log(
    dest.split('/').pop(),
    name,
    l.contacts,
    l.failed,
    (100 * (1 - l.idle / l.available)).toFixed(1) + '%',
  );
}
async function run() {
  const [root, output, ...ids] = process.argv.slice(2);
  if (!root || !output) throw Error('Supply recording root and output folder');
  const queue = [];
  for (const id of ids.length ? ids : Object.keys(profiles)) {
    assert.ok(Object.hasOwn(profiles, id));
    const source = join(root, id), dest = join(output, id);
    const note = JSON.parse(readFileSync(join(source, 'record.json')));
    assert.deepEqual([note.mark.settings.profile, note.mark.version, note.count], [
      id,
      instrument.version,
      965,
    ]);
    const hash = createHash('sha256');
    for await (const bytes of createReadStream(join(source, 'light.f32'))) hash.update(bytes);
    assert.equal(hash.digest('hex'), note.light);
    const tape = new Uint8Array(new SharedArrayBuffer(965 * stride));
    const bytes = readFileSync(join(source, 'brush.u8'));
    assert.equal(bytes.length, tape.length);
    tape.set(bytes);
    assert.equal(digest(tape), note.hand);
    mkdirSync(dest, { recursive: true });
    // Start with the three equal allowances and the long excursion.
    const jobs = [...choices].sort(([a, k], [b, j]) =>
      Number(b * j === 46080) - Number(a * k === 46080) || b - a
    );
    for (const [t, k] of jobs) queue.push([tape, dest, t, k]);
  }
  async function next() {
    while (queue.length) {
      await new Promise((resolve, reject) => {
        const w = new Worker(new URL(import.meta.url), { workerData: queue.shift() });
        w.once('error', reject);
        w.once('exit', (code) => code ? reject(Error('Worker failed')) : resolve());
      });
    }
  }
  await Promise.all(Array.from({ length: 4 }, next));
}
if (isMainThread) await run();
else paint(...workerData);
