// Keep the paired light, account and bed readings. Omit the individual
// brush cards and the high-cloud ray marched at the probe.
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dates, labels } from '../../site/studies/ridge-lab.js';

const src = process.argv[2], dest = 'site/studies/records/ridge';
const read = (name) => JSON.parse(readFileSync(src + '/' + name + '.json', 'utf8'));
const report = { sweep: read('sweep'), starts: read('start'), frames: {} };
mkdirSync(dest, { recursive: true });
for (const time of dates) {
  const frame = read(time);
  for (const id of Object.keys(labels)) {
    const { account, point } = frame.notes[id];
    delete point.clouds;
    delete account.tools.cards;
    delete account.tools.instruments;
    for (const kind of ['light', 'oil']) {
      const file = id + '-' + kind + '-' + time + '.webp';
      copyFileSync(src + '/' + file, dest + '/' + file);
    }
  }
  report.frames[time] = frame;
}
writeFileSync(dest + '/readings.json', JSON.stringify(report, null, 1) + '\n');
