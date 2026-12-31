import { GPU } from '../gpu.js';
import { instrument } from '../instrument.js';
import { landscape } from '../studies/thread.js';
import { drawStrip, observe, travel, windows } from './crossing.js';

const el = (id) => document.getElementById(id);
const scene = new URLSearchParams(location.search).get('scene') === 'firline'
  ? 'firline'
  : 'monkeys-birthday';
const [left, top] = windows[scene];
const image = el('sea');
const labels = {
  light: 'Light',
  request: 'Request',
  integrated: 'Memory',
  aim: 'Aim',
  intent: 'Last try',
  bundle: 'Oil',
  displayed: 'Display',
  point: 'Point oil',
};
const status = (message) => el('status').textContent = message;
let result, selected, reversed = false;

function reading(row, value, rms) {
  const cell = row.insertCell();
  cell.textContent = (value > 0 ? '+' : '') + value.toFixed(3);
  const strength = document.createElement('small');
  strength.textContent = rms.toFixed(2);
  cell.append(strength);
}

// Reverse the measured history. The two painters always run forwards.
function show() {
  const rows = el('rows');
  rows.replaceChildren();
  el('chosen').textContent = 'Column ' + (selected + 1);
  el('column').textContent = 'No. ' + (selected + 1);
  el('clock').textContent = reversed ? '30 s → 0 s' : '0 s → 30 s';
  el('reverse').setAttribute('aria-pressed', String(reversed));
  for (const [name, label] of Object.entries(labels)) {
    const row = rows.insertRow();
    const heading = document.createElement('th');
    heading.scope = 'row';
    heading.textContent = label;
    row.append(heading);
    const strip = document.createElement('canvas');
    strip.width = 900;
    strip.height = 64;
    row.insertCell().append(strip);
    const { columns, columnRms, rms } = result.summary[name];
    const field = reversed ? result.fields[name].toReversed() : result.fields[name];
    drawStrip(strip.getContext('2d'), field, selected);
    const scores = reversed ? columns.map((_, i) => travel(field, 9, i)) : columns;
    reading(row, scores[selected], columnRms[selected]);
    row.cells[2].className = 'active';
    reading(row, travel(field, 9), rms);
    row.insertCell().textContent = 1 + scores.filter((x) => x > scores[selected]).length;
  }
  el('readings').hidden = false;
}

function choose(x) {
  selected = x;
  for (const [i, button] of Array.from(el('choices').children).entries()) {
    button.setAttribute('aria-pressed', String(i === x));
  }
  if (result) show();
}

async function start() {
  el(scene).setAttribute('aria-current', 'page');
  const trial = landscape(new GPU(image), scene);
  const ctx = el('detail').getContext('2d');
  el('box').style.left = 100 * left / 384 + '%';
  el('box').style.top = 100 * top / 252 + '%';
  el('box').hidden = false;
  const preview = () => ctx.drawImage(image, left * 2.5, top * 2.5, 160, 40, 0, 0, 160, 40);
  trial.pair.show('light');
  preview();
  el('reverse').onclick = () => {
    reversed = !reversed;
    show();
  };
  status('Choose a column to start. Your browser will paint 450 exposures.');
  await new Promise((resolve) => {
    for (let i = 0; i < 16; i++) {
      const button = document.createElement('button');
      const label = document.createElement('span');
      label.textContent = i + 1;
      button.append(label);
      button.setAttribute('aria-label', 'Column ' + (i + 1));
      button.setAttribute('aria-pressed', 'false');
      button.onclick = () => {
        if (selected !== undefined && !result) return;
        choose(i);
        resolve();
      };
      el('choices').append(button);
    }
  });
  const buttons = Array.from(el('choices').children);
  for (const b of buttons) b.disabled = true;
  const progress = (frame) => {
    if (frame % 15 === 0) status('Column ' + (selected + 1) + ' · Painting ' + frame / 15 + ' of 30 seconds');
    el('elapsed').style.width = frame / 4.5 + '%';
    preview();
  };
  progress(0);
  result = await observe(trial, windows[scene], progress);
  for (const b of buttons) b.disabled = false;
  status(
    'Instrument ' + instrument.version + ' · 450 exposures. Choose another column to read the same passage.',
  );
  show();
}

start().catch((error) => {
  status('The measurement stopped. ' + error.message);
  console.error(error);
});
