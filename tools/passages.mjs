// Extract the common brush input, including all five preparations, from
// a complete Study IX recording. Run from the repository root on Node 24.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { height, width } from '../site/studies/hours-clock.js';
import { strips } from '../site/compare/light.js';

const dir = process.argv[2];
if (!dir) throw Error('Supply a directory containing <painting>/brush.u8');
for (const [name, { x, y, w, h, count }] of Object.entries(strips)) {
  const { receipt } = JSON.parse(readFileSync('site/studies/records/hours/' + name + '/accounts.json'));
  const raw = readFileSync(join(dir, name, 'brush.u8'));
  if (
    raw.length !== receipt.count * width * height * 4 ||
    createHash('sha256').update(raw).digest('hex') !== receipt.hand
  ) throw Error('Wrong source ' + name);
  const bytes = Buffer.alloc(w * h * 4 * count);
  for (let t = 0; t < count; t++) {
    for (let j = 0; j < h; j++) {
      const start = ((t * height + y + j) * width + x) * 4;
      bytes.set(raw.subarray(start, start + w * 4), (t * h + j) * w * 4);
    }
  }
  console.log(name, createHash('sha256').update(bytes).digest('hex'));
  for (let i = bytes.length - 1; i >= w * h * 4; i--) bytes[i] ^= bytes[i - w * h * 4];
  writeFileSync('site/compare/' + name + '.bin', gzipSync(bytes, { level: 9 }));
}
