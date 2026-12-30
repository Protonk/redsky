import { beginning, compare, conditions, readReceipt, verdicts, verify } from './compare.js';
import { examples } from './examples.js';
import { proposal } from './program.js';
import { presentSource } from '../instrument.js';
import { GPU } from '../gpu.js';
import { Painter } from '../painter.js';

const el = (id) => document.getElementById(id);
const pick = el('examples'), editor = el('study'), button = el('run'), frame = el('frame');
const pictures = el('pictures'), views = el('views'), status = el('status');
const output = document.querySelector('output');
const node = (tag, text) => {
  const item = document.createElement(tag);
  item.textContent = text;
  return item;
};

const nextFrame = () => new Promise((resolve) => requestAnimationFrame(resolve));
const screen = document.createElement('canvas');
let display, url;
function renderer(w, h) {
  if (display === undefined) {
    try {
      screen.width = 3 * w;
      screen.height = 3 * h;
      display = new Painter(new GPU(screen), screen.width, screen.height, { pitch: 3 });
    } catch {
      display = null;
    }
  }
  return display;
}

// The display calculation gets a copy of a cut. It cannot enter the next decision.
function show(ctx, cut, w, h, oil) {
  if (oil) {
    oil.film = cut;
    oil.show();
    ctx.drawImage(screen, 0, 0);
    return;
  }
  const image = ctx.createImageData(w, h);
  for (let i = 0; i < w * h; i++) {
    const j = 4 * ((h - 1 - Math.floor(i / w)) * w + i % w);
    image.data.set(cut.color.subarray(4 * i, 4 * i + 3), j);
    image.data[j + 3] = 255;
  }
  ctx.putImageData(image, 0, 0);
}

function table({ reports, second }, frame) {
  const t = document.createElement('table');
  function row(name, get, tag = 'td') {
    const tr = t.insertRow();
    tr.append(node('th', name), ...reports.map((r) => node(tag, get(r))));
  }
  row('Painter', (r) => r.rule.name, 'th');
  if (frame) {
    const cut = (r) => r.intervals[frame - 1];
    for (
      const [label, key] of [
        ['New allowance', 'available'],
        ['Credit in', 'brought'],
        ['Work booked', 'worked'],
        ['Idle', 'idle'],
        ['Credit out', 'carried'],
      ]
    ) row(label + ' · s', (r) => (cut(r)[key] / second).toFixed(3));
    row('Contacts', (r) => cut(r).contacts);
    row('With transfer', (r) => cut(r).transfers);
    row('Without transfer', (r) => cut(r).contacts - cut(r).transfers);
    row('Of those, resisted', (r) => cut(r).resisted);
    return t;
  }
  row('Brushes', (r) => r.brushes);
  row('Working places', (r) => r.places);
  row('Looks', (r) => r.looks);
  for (const key of ['available', 'service', 'flight', 'contact', 'credit', 'idle', 'waiting']) {
    row(key + ' · s', (r) => r.time[key] === undefined ? '—' : (r.time[key] / second).toFixed(3));
  }
  row('Contacts', (r) => r.totals.contacts);
  row('With transfer', (r) => r.totals.transfers);
  row('Without transfer', (r) => r.totals.misses);
  row('Of those, resisted', (r) => r.totals.resisted);
  row('Free oil · nL', (r) => r.totals['free-oil'].toFixed(2));
  row('Mean film · µm', (r) => r.totals['mean-height'].toFixed(3));
  return t;
}

function present(run, cuts) {
  const { reports, input, pairs } = run.evidence;
  const { w, h, frames } = input;
  const oil = w > 1 && renderer(w, h);
  const contexts = [];
  pictures.replaceChildren();
  views.replaceChildren();
  pictures.style.setProperty('--columns', reports.length === 4 ? 2 : reports.length);
  const select = (i) => {
    pictures.classList.toggle('single', i >= 0);
    for (const [j, b] of [...views.children].entries()) b.setAttribute('aria-pressed', j === i + 1);
    for (const [j, f] of [...pictures.children].entries()) f.hidden = i >= 0 && j !== i;
  };
  const together = node('button', 'Together');
  together.onclick = () => select(-1);
  views.append(together);
  for (const [i, r] of reports.entries()) {
    const figure = document.createElement('figure'), canvas = document.createElement('canvas');
    const caption = document.createElement('figcaption');
    canvas.width = oil ? screen.width : w;
    canvas.height = oil ? screen.height : h;
    canvas.style.aspectRatio = '3 / 2';
    canvas.setAttribute('aria-label', input.source + ' · ' + r.rule.name);
    contexts.push(canvas.getContext('2d'));
    caption.append(
      node('b', r.rule.name),
      ' · ' + r.rule.stroke + ' · ' + r.rule.rate + '× · ' + r.places +
        (r.places === 1 ? ' place' : ' places'),
      node('div', conditions(r.rule, run.evidence)),
    );
    figure.append(canvas, caption);
    pictures.append(figure);
    const toggle = node('button', r.rule.name);
    toggle.onclick = () => select(i);
    views.append(toggle);
  }
  frame.max = String(frames);
  frame.value = String(frames);
  frame.oninput = () => {
    const k = Number(frame.value);
    output.textContent = k + ' / ' + frames;
    el('exposure-label').textContent = k ? 'During exposure ' + k : 'At the opening';
    el('exposure-table').replaceChildren(k ? table(run.evidence, k) : 'Measured work begins here.');
    contexts.forEach((ctx, i) => show(ctx, cuts[k][i], w, h, oil));
  };
  frame.oninput();
  select(matchMedia('(max-width:700px)').matches ? 0 : -1);
  el('caption').textContent = beginning(run.evidence) + ' · ' + input.source + ' · ' + w + ' × ' + h +
    ' sites · ' +
    (oil ? 'Oil under raking light' : 'Diffuse colour') +
    '. Switch names to compare in place. The answers cover the full run.';
  const lines = verdicts(run);
  if (!lines.length) {
    for (const p of pairs) {
      lines.push(
        p.reference + ' → ' + p.alternative + ' · ' + p.final.rgb + ' sites differ in colour at the end.',
      );
    }
  }
  el('findings').replaceChildren(...lines.map((s) => node('div', s)));
  el('table').replaceChildren(table(run.evidence));
  if (url) URL.revokeObjectURL(url);
  url = URL.createObjectURL(new Blob([JSON.stringify(run, null, 2)], { type: 'application/json' }));
  el('save').href = url;
  el('share').href = '#' + encodeURIComponent(run.text);
  history.replaceState(null, '', el('share').href);
  el('share').hidden = el('result').hidden = false;
}

async function start(file) {
  button.disabled =
    pick.disabled =
    el('replay').disabled =
    editor.readOnly =
      true;
  frame.oninput = null;
  views.replaceChildren();
  el('edited').textContent = '';
  el('result').hidden = el('share').hidden = true;
  status.textContent = 'Reading the comparison…';
  const cuts = [];
  try {
    let prior;
    if (file) {
      if (file.size > 1024 * 1024) throw Error('Choose a comparison under 1 MB');
      prior = readReceipt(await file.text());
      editor.value = prior.text;
      pick.value = Object.values(examples).includes(editor.value) ? editor.value : '';
    }
    const run = await compare(editor.value, async (src) => {
      const r = await fetch(src);
      if (!r.ok) throw Error('Could not read ' + src.pathname);
      return r.arrayBuffer();
    }, async (k, films) => {
      cuts.push(films);
      if (k % 5 === 0) {
        status.textContent = 'Painting exposure ' + k + '…';
        await nextFrame();
      }
    });
    if (prior) verify(prior, run);
    present(run, cuts);
    status.textContent = (prior ? 'Verified by replay. ' : '') + (run.passed ? '' : 'A requirement failed.');
  } catch (e) {
    status.textContent = el('edited').textContent = e.message;
  } finally {
    button.disabled =
      pick.disabled =
      el('replay').disabled =
      editor.readOnly =
        false;
  }
}

el('rules').textContent = presentSource + '\n' + proposal;
for (const [title, text] of Object.entries(examples)) pick.add(new Option(title, text));
const custom = new Option('Custom comparison', '');
custom.disabled = true;
pick.add(custom);
pick.onchange = () => {
  if (!pick.value) return;
  editor.value = pick.value;
  start();
};
editor.oninput = () => {
  el('share').hidden = true;
  pick.value = '';
  el('edited').textContent = 'Edited · run to update the readings';
};
button.onclick = () => start();
el('replay').onchange = (event) => {
  const file = event.target.files[0];
  if (file) start(file);
  event.target.value = '';
};
try {
  editor.value = decodeURIComponent(location.hash.slice(1)) || pick.value;
  pick.value = Object.values(examples).includes(editor.value) ? editor.value : '';
  start();
} catch {
  status.textContent = 'Invalid comparison link';
}
