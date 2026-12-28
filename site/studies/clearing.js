import { clearing } from './clearing-lab.js';
import { pigments } from '../palette.js';
const el = (id) => document.getElementById(id), v = (id) => el(id).value;
const names = [...Object.keys(pigments), 'Linseed oil'];
const sum = (a) => a.reduce((x, y) => x + y, 0);
const since = (frame, t) => t ? ((frame - t) / 15).toFixed(1) + ' s ago' : 'at preparation or earlier';
const nl = (n) => (50 * n).toFixed(3);
function describe(d, frame, width, history = false) {
  const [i, touch, move, light, free, ...mass] = d;
  const film = sum(mass);
  let s = 'Site (' + (i % width) + ', ' + Math.floor(i / width) + '). ' + touch + ' contacts ' +
    (history ? 'in this interval' : 'since preparation') + '. Last transfer ' + since(frame, move) + '. ';
  if (light !== null) s += 'Last three-count sample change ' + since(frame, light) + '. ';
  s += 'Film ' + (50 * film).toFixed(2) + ' μm. Free oil ' + nl(free) + ' nL.';
  return s;
}
let record, serial = 0, freeSpeed = v('speed');
function inspect() {
  if (!record) return;
  const x = +v('x'), y = +v('y'), i = x + (20 - y) * 21;
  const mark = record.values[i];
  el('marker').style.left = (x + .5) / 21 * 100 + '%';
  el('marker').style.top = (y + .5) / 21 * 100 + '%';
  el('reading').textContent = describe(mark, record.frame, record.w, true);
  el('materials').innerHTML = names.map((name, k) =>
    '<tr><td>' + name + '</td><td>' + nl(mark[5 + k]) + '</td><td>' + nl(mark[14 + k]) + '</td></tr>'
  ).join('');
}
function point(e, box, w, h) {
  const rect = box.getBoundingClientRect();
  return [
    Math.min(w - 1, Math.max(0, Math.floor((e.clientX - rect.left) * w / rect.width))),
    Math.min(h - 1, Math.max(0, Math.floor((e.clientY - rect.top) * h / rect.height))),
  ];
}
el('patch').onclick = (e) => {
  [el('x').value, el('y').value] = point(e, el('patch'), 21, 21);
  inspect();
};
el('x').oninput = el('y').oninput = inspect;
async function change() {
  const id = ++serial, t = +v('time'), base = './records/' + v('condition') + '-' + t + '-';
  const speed = el('speed'), held = v('condition') !== 'both';
  if (!speed.disabled) freeSpeed = speed.value;
  speed.disabled = held;
  speed.value = held ? 'ordinary' : freeSpeed;
  el('locked').hidden = !held;
  const tag = base + v('rule') + '-' + v('speed');
  el('reference').src = base + 'light.png';
  el('coat').src = tag + '.png';
  el('status').textContent = 'Reading the record…';
  el('reading').textContent = '';
  el('materials').textContent = '';
  record = null;
  try {
    const r = await fetch(tag + '.json');
    if (!r.ok) throw Error('Record unavailable');
    const d = await r.json();
    if (id !== serial) return;
    record = d;
    const start = { 60: 30, 120: 60, 450: 120 }[t];
    el('status').textContent = 'From ' + start + ' to ' + t + ' s the hand made ' +
      d.contacts.toLocaleString('en-US') + ' contacts. Paint moved at ' + d.moved + ' of the 441 sites.';
    inspect();
  } catch {
    if (id === serial) el('status').textContent = 'Cannot read this plate. Reload or try a local run below.';
  }
}
el('controls').onchange = change;
change();
let lab, tick = 0, stop, active, request, showLight = false, description, selected;
const canvas = el('live');
function show() {
  lab.show(showLight ? -1 : 0);
  el('progress').textContent = description + ' · ' + (tick / 15).toFixed(1) + ' / ' + stop / 15 + ' s';
  const c = lab.controls[0], f = c.film;
  if (selected !== undefined) {
    const d = c.inspect(selected);
    el('site').textContent = describe(d, tick, f.w) + ' ' +
      names.map((name, j) => name + ' ' + nl(d[5 + j] + d[14 + j]) + ' nL').join(' · ');
  }
}
function suspend() {
  active = false;
  cancelAnimationFrame(request);
  el('pause').textContent = 'Resume';
}
function step() {
  if (!active) return;
  const count = Math.min(4, stop - tick);
  lab.advance(count);
  tick += count;
  show();
  if (tick === stop) {
    suspend();
    el('pause').disabled = true;
  } else request = requestAnimationFrame(step);
}
function resume() {
  active = true;
  el('pause').textContent = 'Pause';
  el('pause').disabled = false;
  request = requestAnimationFrame(step);
}
el('rerun').onclick = () => {
  if (!el('end').reportValidity() || !v('end')) return;
  suspend();
  lab?.dispose();
  lab = null;
  try {
    lab = clearing(canvas, v('condition'), [[v('rule'), v('rate')]]);
    description = ['rate', 'rule', 'condition'].map((id) => el(id).selectedOptions[0].textContent).join(
      ' · ',
    );
    tick = 0;
    stop = +v('end') * 15;
    el('working').hidden = false;
    el('raw').hidden = false;
    show();
    if (canvas.getBoundingClientRect().bottom > innerHeight) el('run').scrollIntoView({ block: 'start' });
    resume();
  } catch (e) {
    el('progress').textContent = 'Could not start this WebGL 2 run. ' + e.message;
  }
};
el('pause').onclick = () => active ? suspend() : resume();
canvas.onclick = (e) => {
  if (!lab) return;
  const { w, h } = lab.controls[0].film, [x, y] = point(e, canvas, w, h);
  selected = x + (h - 1 - y) * w;
  show();
};
el('raw').onclick = () => {
  if (!lab) return;
  showLight = !showLight;
  el('raw').setAttribute('aria-pressed', showLight);
  el('raw').textContent = showLight ? 'Show painting' : 'Show light';
  show();
};
