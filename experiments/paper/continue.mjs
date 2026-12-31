// Run four independent complementary pairs. A first-look receipt is
// required before any brush can go on to the second exposure.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { closeSync, openSync, readFileSync, readSync, writeFileSync, writeSync } from 'node:fs';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { presentSource } from '../../site/instrument.js';
import { paintStep } from '../../site/simulation.js';
import { dates, studios } from '../../site/studies/deal.js';
import { saveFilm } from '../../tools/reunion-tape.mjs';
import { exchange } from './exchange.mjs';
import { corners, hash, parts, recording, rgb } from './first-look.mjs';

const [dir, part, option] = process.argv.slice(2);
const mask = parts.indexOf(part);
assert.ok(mask >= 0 && (!option || option === '--follow'));
const file = (name) => join(dir, name);
const json = (name) => JSON.parse(readFileSync(file(name + '.json')));
const pilot = json('first-look');
const { info, prepare, play, light } = recording(dir);
assert.equal(pilot.node, process.version);
assert.equal(pilot.painter, presentSource);
assert.equal(pilot.source, info.revision);
for (const [key, value] of Object.entries(pilot.inputs)) assert.deepEqual(info.receipts[key], value);
const [a, b] = prepare();
const rooms = {}, films = {}, ledger = [];
for (const look of ['A', 'B']) {
  const pair = rooms[look] = exchange(a, b, mask ? [part] : []);
  for (const [side, i] of [['left', corners[mask]], ['right', corners[mask] ^ 7]]) {
    const studio = pair[side], name = studios[i] + look;
    films[name] = { studio, look, previous: studio.color.slice(), fd: openSync(file(name + '.steps'), 'wx') };
  }
}

function save(frame) {
  const balances = Object.values(rooms).map((p) => p.audit());
  const entries = {};
  for (const [name, { studio, look }] of Object.entries(films)) {
    assert.equal(studio.frames, 905 + frame);
    saveFilm(dir, name + '-' + frame, studio);
    const { strokes, contacts, rows } = studio.account();
    const digest = hash(rgb(studio));
    if (frame === 1) assert.equal(digest, pilot.studios[name.slice(0, 3)][look].rgb);
    entries[name] = {
      strokes,
      contacts,
      rows,
      rgb: digest,
      film: hash(readFileSync(file(name + '-' + frame + '.film'))),
    };
  }
  ledger.push({ frame, balances, entries });
  console.log(info.mark.settings.profile, part, frame);
}

// A sparse, signed channel increment for every look, including empty
// looks. One length word then (channel index, change + 255) in 32 bits.
const scratch = Buffer.alloc(4 * (1 + 3 * info.bytes / 4));
function step(bytes, frame) {
  if (frame === 1) assert.deepEqual(bytes, light.A);
  for (const { look, studio, previous, fd } of Object.values(films)) {
    const input = frame === 1 ? light[look] : bytes;
    studio.apply(input.slice(), paintStep);
    const v = studio.color;
    let p = 4;
    for (let i = 0, k = 0; i < v.length; i += 4, k += 3) {
      for (let c = 0; c < 3; c++) {
        const change = v[i + c] - previous[i + c];
        if (change) {
          scratch.writeUInt32LE(512 * (k + c) + 255 + change, p);
          p += 4;
        }
      }
    }
    previous.set(v);
    scratch.writeUInt32LE(p / 4 - 1);
    assert.equal(writeSync(fd, scratch, 0, p), p);
  }
  if (dates.includes(frame)) save(frame);
}

// Optional overlap with optical recording. Commit the ledger only after
// the complete recording agrees byte for byte with the recorder's receipt.
async function follow() {
  const fd = openSync(file('future.bin'), 'r');
  const digest = createHash('sha256');
  const bytes = new Uint8Array(info.bytes);
  const until = Date.now() + 3600000;
  async function wait() {
    assert.ok(Date.now() < until, 'Incomplete future');
    await delay(500);
  }
  try {
    for (let frame = 1; frame <= dates.at(-1); frame++) {
      let pos = 0;
      while (pos < bytes.length) {
        const n = readSync(fd, bytes, pos, bytes.length - pos);
        if (!n) await wait();
        pos += n;
      }
      digest.update(bytes);
      step(bytes, frame);
    }
    let finished = json('record');
    while (!finished.receipts.future) {
      await wait();
      finished = json('record');
    }
    info.receipts.future = { count: dates.at(-1), sha256: digest.digest('hex') };
    assert.deepEqual(info, finished);
  } finally {
    closeSync(fd);
  }
}

save(0);
if (!info.receipts.future && option) await follow();
else {
  assert.equal(info.receipts.future.count, dates.at(-1));
  play('future', step);
}
for (const { fd } of Object.values(films)) closeSync(fd);
writeFileSync(file(part + '-deal.json'), JSON.stringify({ info, part, ledger }) + '\n');
