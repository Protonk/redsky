// Sit on the interface. Sum the flux leaving into an angular interval,
// whether it comes up from the bed or reflects on the air side.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { interfaceRows } from '../../site/refraction.js';
import { left, opening, sitting } from '../../site/studies/section.js';

const record = JSON.parse(
  readFileSync(new URL('../../site/studies/records/section-sky.json', import.meta.url)),
);
const air = Number(process.argv.find((arg) => arg.startsWith('--air='))?.slice(6) ?? .2);
assert.ok(air >= .1375 && air <= .5, 'Enter the sky height in metres above the highest rock');
const { field: f, step, cut, seconds } = sitting(opening(), record, { air });
const { width, bins, level, stride } = f;
const surfaces = [];
for (let x = 0; x < width; x++) {
  const c = (level - 1) * width + x;
  if (f.material[c] !== 2) continue;
  for (const down of [false, true]) {
    const source = down ? c + width : c;
    const n = down ? 1 : 1.333;
    const rows = interfaceRows(bins, n, down ? 1.333 : 1, down ? -cut.tilt[x] : cut.tilt[x]);
    for (const [q, row] of rows.entries()) {
      const dir = q + (down ? bins : 0);
      const base = source * stride + 3 * dir;
      const travel = f.travel / n;
      const area = Math.abs(f.directions[dir].y) * travel / f.spacing;
      for (const p of row.parts) {
        if (p.cross === down) continue;
        const angle = Math.abs(p.k + .5 - bins / 2) * 180 / bins;
        const group = angle < 22.5 ? 0 : angle >= 67.5 ? 2 : 1;
        surfaces.push({ x, base, group, down, part: area * p.fraction });
      }
    }
  }
}
const sum = () => [0, 0, 0];
const groups = ['0–22.5°', '22.5–67.5°', '67.5–90°'].map((angle) => ({
  angle,
  mirror: sum(),
  up: sum(),
  again: sum(),
}));
const frames = [];
const windows = [null, 0, .325].flatMap((center) =>
  groups.map(({ angle }, group) => ({
    angle,
    group,
    center,
    mirror: [],
    up: [],
  }))
);
const total = (v) => v.reduce((s, x) => s + x, 0);
for (let i = 1; i <= 1200 / seconds; i++) {
  const row = Array(9 * width).fill(0);
  for (const w of windows) {
    w.mirror.push(0);
    w.up.push(0);
  }
  for (const { x, base, group, down, part } of surfaces) {
    const g = groups[group], offset = 9 * x;
    let flux = 0;
    for (let b = 0; b < 3; b++) {
      const k = base + b;
      const weight = part * (down ? 1 : 1 - f.removed[b]);
      const value = weight * (f.first[k] + f.returned[k] + f.under[k]);
      flux += value;
      if (down) g.mirror[b] += value;
      else {
        g.up[b] += value;
        g.again[b] += weight * f.under[k];
        row[offset + 6 + b] += weight * f.under[k];
      }
      if (group === 0) row[offset + b] += value;
      if (group === 2) row[offset + 3 + b] += value;
    }
    const at = left + (x + .5) * f.spacing;
    for (const w of windows) {
      if (w.group === group && (w.center === null || Math.abs(w.center - at) < .05)) {
        (down ? w.mirror : w.up)[i - 1] += flux;
      }
    }
  }
  frames.push(row);
  step();
  if (i * seconds % 600 !== 0) continue;
  for (const [key, book] of [['up', 'emerged'], ['again', 'afterTurn']]) {
    for (let b = 0; b < 3; b++) {
      const flux = total(groups.map((g) => g[key][b]));
      assert.ok(Math.abs(flux - f.ledger[book][b]) < 1e-13);
    }
  }
  console.log('Cumulative through', i * seconds, 's');
  console.table(groups.map(({ angle, mirror, up, again }) => ({
    angle,
    fromBelow: total(up) / (total(mirror) + total(up)),
    redOverBlue: (mirror[0] + up[0]) / (mirror[2] + up[2]),
    second: total(again) / total(up),
  })));
}

function halfArrival(series) {
  let sum = 0;
  const half = .5 * total(series);
  return seconds * (1 + series.findIndex((v) => (sum += v) >= half));
}
console.log('Seconds to half of each twenty-minute total, with entrance at', air, 'm');
console.table(windows.map(({ angle, center, mirror, up }) => ({
  angle,
  centre: center ?? 'whole',
  mirror: halfArrival(mirror),
  up: halfArrival(up),
})));

// A space-time plot of actual transfers. All three panels share one
// intensity scale. The small profile at the top gives the bed height.
function plot({ frames, bed, first, last, spacing }) {
  const canvas = document.createElement('canvas');
  canvas.width = 1500;
  canvas.height = 1080;
  const g = canvas.getContext('2d');
  g.fillStyle = '#f5f1e7';
  g.fillRect(0, 0, canvas.width, canvas.height);
  const title = ['Nearly vertical', 'Grazing', 'After a turn'];
  const label = ['0–22.5° from vertical', '67.5–90° from vertical', 'All angles from below'];
  const w = (last - first + 1) * 5;
  const y = 180;
  const pitch = 4;
  const height = frames.length * pitch;
  let peak = 0;
  for (const row of frames) {
    for (let k = 0; k < row.length; k += 3) peak = Math.max(peak, (row[k] + row[k + 1] + row[k + 2]) / 3);
  }
  for (let p = 0; p < 3; p++) {
    const x0 = 82 + 480 * p;
    g.fillStyle = '#192e3a';
    g.textAlign = 'center';
    g.font = '34px Georgia';
    g.fillText(title[p], x0 + w / 2, 55);
    g.font = '21px system-ui';
    g.fillStyle = '#475b64';
    g.fillText(label[p], x0 + w / 2, 91);
    for (let x = first; x <= last; x++) {
      const col = x0 + 5 * (x - first);
      const h = Math.max(0, Math.round(-bed[x] / spacing)) * 4;
      g.fillStyle = '#a49884';
      g.fillRect(col, 115 + h, 5, y - 115 - h);
      for (const [j, row] of frames.entries()) {
        const k = 9 * x + 3 * p;
        const mean = (row[k] + row[k + 1] + row[k + 2]) / 3;
        const a = mean ? 174 * Math.asinh(mean * 1e8) / Math.asinh(peak * 1e8) / mean : 0;
        const rgb = [12, 23, 37].map((d, b) => Math.round(d + a * row[k + b]));
        g.fillStyle = 'rgb(' + rgb.join(',') + ')';
        g.fillRect(col, y + j * pitch, 5, pitch);
      }
    }
    for (let t = 0; t <= 20; t++) {
      const top = y + height * t / 20;
      g.fillStyle = '#475b64';
      g.fillRect(x0 - (t % 5 ? 6 : 13), top, t % 5 ? 6 : 13, 1);
      if (!p && t % 5 === 0) {
        g.textAlign = 'right';
        g.font = '21px system-ui';
        g.fillText(t + '′', x0 - 19, top + 6);
      }
    }
    for (const at of [0, .25, .5, .75, 1]) {
      const x = x0 + w * at;
      g.fillRect(x, y + height, 1, 9);
      g.font = '19px system-ui';
      g.textAlign = 'center';
      g.fillText(Math.round(at * w / 5 * spacing * 100) + '', x, y + height + 35);
    }
  }
  g.font = '23px Georgia';
  g.fillStyle = '#192e3a';
  g.fillText('Centimetres from the left waterline', canvas.width / 2, 1044);
  return canvas.toDataURL().split(',')[1];
}
if (process.argv.includes('--write')) {
  assert.equal(air, .2, 'Record the plate at the published entrance height');
  const { webkit } = createRequire(import.meta.url)('playwright');
  const browser = await webkit.launch();
  try {
    const page = await browser.newPage();
    const bytes = await page.evaluate(plot, {
      frames,
      bed: cut.bed,
      first: surfaces[0].x,
      last: surfaces.at(-1).x,
      spacing: f.spacing,
    });
    writeFileSync('docs/stills/sluggish.png', Buffer.from(bytes, 'base64'));
  } finally {
    await browser.close();
  }
}
