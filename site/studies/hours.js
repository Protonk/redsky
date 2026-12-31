import { places, times } from './hours-clock.js';
import { second } from './workshop.js';

const el = (id) => document.getElementById(id);
const query = new URLSearchParams(location.search);
const scene = el('painting'), allocation = el('allocation'), material = el('material');
const buttons = (group) => [...el(group).querySelectorAll('button')];
const titles = ['I', 'II', 'III', 'Light', 'Public'];
const format = (x, d = 0) =>
  x.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const base = () => './records/hours/' + scene.value + '/';
const dateButtons = buttons('dates'), viewButtons = buttons('views');
const gpuCanvas = document.createElement('canvas');
gpuCanvas.width = 640;
gpuCanvas.height = 420;
let date = 60, view = matchMedia('(max-width:860px)').matches ? '0' : 'all', zoom;
let live, playing = false, request, revision = 0, reportId = 0;
let loaded, records;
function initial(select, key) {
  const value = query.get(key);
  if ([...select.options].some((o) => o.value === value)) select.value = value;
}
initial(scene, 'scene');
initial(allocation, 'work');
if (dateButtons.some((b) => b.dataset.t === query.get('t'))) date = Number(query.get('t'));
if (viewButtons.some((b) => b.dataset.view === query.get('view'))) view = query.get('view');
function plate(title, i) {
  const figure = document.createElement('figure'), frame = document.createElement('button');
  const canvas = document.createElement('canvas'), caption = document.createElement('figcaption');
  canvas.width = 640;
  canvas.height = 420;
  frame.className = 'frame';
  frame.append(canvas);
  figure.append(frame, caption);
  el('pictures').append(figure);
  frame.onclick = (e) => {
    const b = frame.getBoundingClientRect();
    const x = e.detail ? (e.clientX - b.left) / b.width : .5,
      y = e.detail ? (e.clientY - b.top) / b.height : .5;
    const centre = (v) => Math.max(0, Math.min(2, v * 3 - .5)) * 100;
    zoom = zoom ? null : [centre(x), centre(y)];
    magnify();
  };
  return { figure, frame, canvas, ctx: canvas.getContext('2d'), caption, title, i };
}
const panes = titles.map(plate);
function magnify() {
  for (const p of panes) {
    p.frame.setAttribute('aria-pressed', String(!!zoom));
    p.frame.setAttribute(
      'aria-label',
      (zoom ? 'Restore full views' : 'Enlarge the same detail') + ' · ' + p.title,
    );
    p.canvas.style.transform = zoom ? 'translate(-' + zoom[0] + '%, -' + zoom[1] + '%) scale(3)' : '';
  }
}
function group() {
  const mode = allocation.value;
  if (mode === 'equal') return [[30, 1536], [60, 768], [120, 384]];
  if (mode === 'long') return [[60, 1536], [120, 1536], [600, 1536]];
  const n = Number(mode.slice(1));
  return mode.startsWith('k') ? times.map((t) => [t, n]) : places.map((k) => [n, k]);
}
function description() {
  const mode = allocation.value;
  if (mode === 'equal') {
    return 'Each workshop has 12 hours and 48 minutes of possible brush work. The third has four times as long as the first to spend it.';
  }
  if (mode === 'long') {
    return 'All 1,536 places are open. The studios take one minute, two minutes and ten minutes over the same light.';
  }
  if (mode.startsWith('t')) {
    return 'All three studios have the same time. At each easel a different number of brushes can work at once.';
  }
  return 'The same number of brushes can work at once. The studios get half a minute, one minute and two minutes.';
}
function label() {
  const positions = group();
  for (const p of panes) {
    p.figure.hidden = view === 'all' ? p.i >= 3 : String(p.i) !== view;
    if (p.i < 3) {
      const [t, k] = positions[p.i];
      p.caption.innerHTML = '<em>' + p.title + '</em>' + t + ' s &ensp;·&ensp; ' + format(k) + ' places';
    } else p.caption.textContent = p.i === 3 ? 'Light before oil' : 'The public painting';
  }
  el('pictures').classList.toggle('single', view !== 'all');
  for (const b of viewButtons) b.setAttribute('aria-pressed', String(view === b.dataset.view));
  for (const b of dateButtons) b.setAttribute('aria-pressed', String(date === Number(b.dataset.t)));
  const after = live ? live.frame > 900 : date === 64;
  el('reading').textContent = after
    ? 'The common return. All three now have the same time and all 1,536 places. The labels give their earlier conditions.'
    : description();
  const state = new URLSearchParams({ scene: scene.value, work: allocation.value, t: date, view });
  history.replaceState(null, '', '?' + state);
}
function table(heading, values) {
  const head = '<tr><th scope="col">' + heading +
    '</th><th scope="col">I</th><th scope="col">II</th><th scope="col">III</th></tr>';
  const rows = values.map(([title, values]) =>
    '<tr><th scope="row">' + title + '</th><td>' + values.join('</td><td>') + '</td></tr>'
  );
  return '<table><thead>' + head + '</thead><tbody>' + rows.join('') + '</tbody></table>';
}
async function accounts() {
  if (!el('accounts').open) return;
  const token = ++reportId;
  let entries, departure;
  if (live) {
    entries = live.films.map((f) => f.read());
    departure = live.departure;
  } else {
    if (loaded !== scene.value) {
      loaded = scene.value;
      records = fetch(base() + 'accounts.json').then((r) => {
        if (!r.ok) throw Error('Missing accounts');
        return r.json();
      });
    }
    let data;
    try {
      data = await records;
    } catch {
      if (token === reportId) {
        el('mode').textContent = 'The record could not be loaded. Close and reopen to retry.';
        el('tables').replaceChildren();
        el('inventory').replaceChildren();
        el('data').removeAttribute('href');
        loaded = null;
      }
      return;
    }
    if (token !== reportId) return;
    entries = group().map((pair) => data.reports[pair.join('-')][date || 'opening']);
    if (date === 64) departure = group().map((pair) => data.reports[pair.join('-')][60].ledger);
  }
  const t = entries[0].morningSeconds;
  el('mode').textContent = (live ? 'This run' : 'Recorded') + ' · ' + format(t, live ? 2 : 0) +
    ' s of morning. Totals begin after preparation.' + (t > 60 ? ' The common return is included.' : '');
  const measure = (key, div = 1, d = 0) => entries.map((r) => format(r.ledger[key] / div, d));
  const hours = (key) => measure(key, 3600 * second, 3);
  const count = (fn, d) => entries.map((r) => format(fn(r), d));
  const pct = count((r) => r.ledger.available ? 100 * (1 - r.ledger.idle / r.ledger.available) : 0, 1);
  const transfers = (l) => l.contacts - l.failed;
  const returned = t > 60
    ? table('Since 60 s', [
      ['Contacts', entries.map((r, i) => format(r.ledger.contacts - departure[i].contacts))],
      ['With transfer', entries.map((r, i) => format(transfers(r.ledger) - transfers(departure[i])))],
    ])
    : '';
  el('tables').innerHTML = table('Brush hours', [
    ['Available', hours('available')],
    ['Service', hours('service')],
    ['Flight', hours('flight')],
    ['Contact', hours('contact')],
    ['Idle', hours('idle')],
    ['Used · %', pct],
    ['Waiting outside', hours('waiting')],
  ]) +
    '<p class="small">Service, flight, contact and idle time exhaust the allowance. The waiting brushes occupy no place. Figures are rounded independently.</p>' +
    table('Work', [
      ['Studio seconds', measure('elapsed', second, 2)],
      ['Proposed', measure('proposed')],
      ['Faded', measure('faded')],
      ['Taken by another', measure('overtaken')],
      ['In line', measure('queued')],
      ['Under way', measure('active')],
      ['Completed', measure('finished')],
      ['Contacts', measure('contacts')],
      ['No transfer', measure('failed')],
      ['With transfer', count((r) => transfers(r.ledger))],
    ]) + returned +
    '<p class="small">A proposed start can lose its reason in the next light or another stroke can take the site. A stroke can touch several sites. Each contact that gives or takes paint counts once, including repeat visits.</p>';
  if (material.options.length === 1) {
    for (const { name } of entries[0].rows) material.add(new Option(name, name));
  }
  const amount = (key) =>
    count(
      (r) =>
        .05 * r.rows.reduce((v, row) =>
          v + (material.value === 'all' || material.value === row.name ? row[key] : 0), 0),
      2,
    );
  const items = [
    ['Supplied', amount('added')],
    ['In the box', amount('cup')],
    ['On the brushes', amount('brush')],
    ['Mobile film', amount('mobile')],
    ['Set film', amount('set')],
  ];
  if (material.value === 'linseed oil') items.push(['Free in film¹', count((r) => r.freeOilNL / 1000, 2)]);
  el('inventory').innerHTML = table('Inventory · µL', items) +
    '<p class="small">Includes the ground and preparation. Mean thickness in µm for I, II and III is ' +
    count((r) => r.meanMicrons, 2).join(' / ') + '.' +
    (material.value === 'linseed oil' ? ' ¹ Free oil on the canvas is part of the mobile film.' : '') +
    '</p>';
  el('data').href = base() + 'accounts.json';
  el('data').download = scene.value + '-hours.json';
}
async function stills() {
  const seq = ++revision;
  ++reportId;
  const path = base(), pairs = group();
  label();
  el('status').textContent = '';
  const visible = panes.filter((p) => !p.figure.hidden);
  el('pictures').setAttribute('aria-busy', 'true');
  try {
    const list = await Promise.all(visible.map(async (p) => {
      const name = p.i === 3 ? 'light' : p.i === 4 || !date ? 'ordinary' : pairs[p.i].join('-');
      const pic = new Image();
      pic.src = path + name + '-' + date + '.webp';
      await pic.decode();
      return pic;
    }));
    if (seq === revision) visible.forEach((p, i) => p.ctx.drawImage(list[i], 0, 0));
  } catch {
    if (seq === revision) {
      el('status').textContent = 'Could not load the plates. Choose a date to try again.';
      visible.forEach((p) => p.ctx.clearRect(0, 0, 640, 420));
    }
  } finally {
    if (seq === revision) el('pictures').removeAttribute('aria-busy');
  }
  if (seq === revision) accounts();
}
function play(on) {
  playing = on;
  cancelAnimationFrame(request);
  el('play').textContent = playing ? 'Pause' : live?.frame === 900 ? 'Four more seconds' : 'Continue';
  el('play').disabled = live?.frame === 960;
  el('step').disabled = playing || live?.frame === 960;
  if (on) request = requestAnimationFrame(proceed);
}
function draw() {
  for (const p of panes) if (!p.figure.hidden) live.show(p.i, p.ctx);
  el('clock').textContent = (live.frame / 15).toFixed(2) + ' s';
  if (!playing || live.frame % 10 === 0) accounts();
}
function proceed() {
  try {
    live.step();
    if (!playing || live.frame === 900 || live.frame === 960) play(false);
    if (live.frame === 902) label();
    draw();
    if (playing) request = requestAnimationFrame(proceed);
  } catch (e) {
    stop(e);
  }
}
function controls(active) {
  el('run').hidden = active;
  el('dates').hidden = active;
  scene.disabled = active;
  allocation.disabled = active;
  el('transport').hidden = !active;
}
function stop(error) {
  play(false);
  ++revision;
  live?.dispose();
  live = null;
  controls(false);
  stills();
  if (error) el('status').textContent = 'The local calculation stopped. ' + error.message;
}
el('run').onclick = async () => {
  const seq = ++revision;
  ++reportId;
  el('run').disabled = true;
  el('status').textContent = 'Preparing three canvases…';
  try {
    const { Morning } = await import('./hours-live.js');
    if (seq !== revision) return;
    live = new Morning(gpuCanvas, scene.value, group());
    el('pictures').removeAttribute('aria-busy');
    el('status').textContent = '';
    controls(true);
    label();
    draw();
    play(true);
    el('play').focus();
  } catch (e) {
    stop(e);
  } finally {
    el('run').disabled = false;
  }
};
el('stop').onclick = () => {
  stop();
  el('run').focus();
};
el('step').onclick = proceed;
el('play').onclick = () => {
  play(!playing);
  accounts();
};
el('accounts').ontoggle = accounts;
material.onchange = accounts;
function switchView(key) {
  view = key;
  if (live) {
    label();
    draw();
  } else stills();
}
for (const b of viewButtons) b.onclick = () => switchView(b.dataset.view);
for (const b of dateButtons) {
  b.onclick = () => {
    date = Number(b.dataset.t);
    stills();
  };
}
scene.onchange = () => {
  zoom = null;
  magnify();
  stills();
};
allocation.onchange = stills;
document.addEventListener('keydown', (event) => {
  if (event.target instanceof HTMLSelectElement || event.ctrlKey || event.metaKey || event.altKey) return;
  if (['1', '2', '3'].includes(event.key)) switchView(String(Number(event.key) - 1));
  if (event.key === 'Escape') {
    zoom = null;
    magnify();
  }
});
el('study').hidden = false;
magnify();
stills();
