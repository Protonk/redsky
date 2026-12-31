import { halfWidth, shadow } from './ridge.js';
import { sun } from '../light.js';
import { getProfile } from '../profiles.js';

const byId = (id) => document.getElementById(id);
const pair = byId('pair'), height = byId('height'), distance = byId('distance'), reach = byId('reach');
const figures = Array.from(document.querySelectorAll('#plates figure'));
const ctx = figures.map((f) => f.querySelector('canvas').getContext('2d', { willReadFrequently: true }));
const width = 640, rows = 420;
const labels = {
  column: 'Gallery',
  open: 'No ridge',
  shade: 'Solar shadow only',
  ridge: 'Rock behind us',
  air: 'Wind over rock',
};
const notes = {
  'open-air':
    'A ridge rises behind the seat. It takes away some sky, intercepts the sun and diverts the coastal air.',
  'open-ridge': 'The same droplets move through both views. Only the light encounters the rock.',
  'ridge-air':
    'The same ridge stands behind both seats. In II, air must pass over it. Watch the water near the foot of the bluff.',
  'open-shade':
    'The ridge interrupts direct sunlight, including the light scattered from that beam by the fog. Leave the rest of the sky alone.',
  'shade-ridge':
    'Keep the solar shadow. In II the face of the ridge replaces some diffuse sky behind the observer.',
  'column-open':
    'Both seats have open sky behind them. The gallery estimates sunlight from the fog overhead. In II we follow the sloping beam across the fog.',
};
const query = new URLSearchParams(location.search);
if (Object.hasOwn(notes, query.get('pair'))) pair.value = query.get('pair');
const choice = (id, key, fallback) =>
  [...byId(id).children].some((b) => b.value === query.get(key)) ? query.get(key) : fallback;
let date = choice('dates', 't', '20'),
  mode = choice('mode', 'mode', 'oil'),
  view = choice('view', 'view', 'both');
let live, frame, token = 0, reading, report, playing = false;
const say = (s) => byId('status').textContent = s;
const toggle = (id, v) => {
  for (const b of byId(id).children) b.setAttribute('aria-pressed', b.value === v);
};
const names = () => pair.value.split('-');
function layout() {
  toggle('view', view);
  toggle('mode', mode);
  toggle('dates', date);
  byId('plates').classList.toggle('single', view !== 'both');
  for (const [i, f] of figures.entries()) {
    f.hidden = !(view === ['first', 'second', 'difference'][i] || i < 2 && view === 'both');
  }
  const [a, b] = names();
  for (const [i, name] of [a, b].entries()) {
    const label = (i === 0 ? 'I' : 'II') + ' · ' + labels[name];
    figures[i].querySelector('figcaption').textContent = label;
    figures[i].querySelector('button').ariaLabel = label +
      (view === 'both' ? ' · enlarge' : ' · switch view');
  }
  byId('reason').textContent = notes[pair.value];
  if (!live) {
    const params = new URLSearchParams({ pair: pair.value, t: date, mode, view });
    history.replaceState(null, '', '?' + params);
  }
}
function display() {
  if (live) {
    byId('time').value = (live.frame / 15).toFixed(2) + ' s';
    for (const [i, room] of live.rooms.entries()) ctx[i].drawImage(live.show(room, mode === 'light'), 0, 0);
  }
  if (view === 'difference' || byId('readings').open) {
    const [a, b] = ctx.slice(0, 2).map((c) => c.getImageData(0, 0, width, rows).data);
    const out = ctx[2].createImageData(width, rows);
    let square = 0;
    for (let i = 0; i < a.length; i++) {
      const d = b[i] - a[i];
      if (i % 4 === 3) {
        out.data[i] = 255;
        continue;
      }
      out.data[i] = 128 + 8 * d;
      square += d * d;
    }
    ctx[2].putImageData(out, 0, 0);
    reading = Math.sqrt(square / (width * rows * 3));
    if (byId('readings').open) numbers();
  }
}
async function still() {
  const id = ++token;
  layout();
  try {
    const images = await Promise.all(
      names().map(async (name) => {
        const img = new Image();
        img.src = './records/ridge/' + name + '-' + mode + '-' + date + '.webp';
        await img.decode();
        return img;
      }),
    );
    if (id !== token) return;
    images.forEach((img, i) => ctx[i].drawImage(img, 0, 0));
    say('');
    display();
  } catch {
    if (id === token) say('Could not load this pair. Choose another time to retry.');
  }
}
async function numbers() {
  if (!live && !report) {
    try {
      report = await (await fetch('./records/ridge/readings.json')).json();
    } catch {
      byId('numbers').textContent = 'The recorded readings could not be loaded.';
      return;
    }
  }
  const data = live
    ? live.rooms.map(({ world: w, painter: p }) => {
      const grid = w.local.volume();
      return {
        column: grid[225] + 4 * grid[224],
        wind: w.local.wind(0, 5, 1),
        account: p.film.account(),
        exposure: p.key,
      };
    })
    : names().map((n) => report.frames[date].notes[n]);
  const items = [
    ['Wind seaward · m/s', (r) => r.wind[1].toFixed(2)],
    ['Droplet column', (r) => r.column.toFixed(3)],
    ['Exposure', (r) => r.exposure.toFixed(2)],
    ['Brush contacts', (r) => r.account.contacts.toLocaleString('en')],
    ['White on canvas · µL', (r) => (.05 * r.account.rows[0].deposited).toFixed(2)],
  ];
  byId('numbers').innerHTML = '<table><thead><tr><th>Reading</th><th>I</th><th>II</th></tr></thead><tbody>' +
    items.map(([key, value]) =>
      '<tr><td>' + key + '</td><td>' + value(data[0]) + '</td><td>' + value(data[1]) + '</td></tr>'
    ).join('') +
    '</tbody></table><p class="small">Display difference in ' + mode + ' · ' + reading.toFixed(3) + '</p>';
}
function section() {
  const h = +height.value, d = +distance.value;
  const profile = getProfile('the-ledge');
  const light = sun(0, profile.elevation, profile.latitude, profile.bearing).vector;
  const end = -d - h * light[2] / light[1];
  const scale = Math.min(1.46, 620 / (d + 166));
  const x = (z) => Math.round(72 + (d + z) * scale), floor = 154, peak = floor - scale * h;
  const top = x(-d) + ' ' + peak, foot = x(-d + halfWidth);
  byId('soil').setAttribute(
    'd',
    'M0 154H' + x(-d - halfWidth) + 'L' + top + 'L' + foot + ' 154H' + x(8) + 'V175H0Z',
  );
  byId('sea').setAttribute('d', 'M' + x(8) + ' 154H660V175H' + x(8) + 'Z');
  byId('sun').setAttribute(
    'd',
    'M' + (72 - scale * 28) + ' ' + (peak + scale * 28 * light[1] / light[2]) + 'L' + x(end) + ' 154',
  );
  byId('shadow').setAttribute(
    'd',
    end > -d + halfWidth ? 'M' + top + 'L' + x(end) + ' 154H' + foot + 'Z' : '',
  );
  byId('eye').setAttribute('cx', x(0));
  byId('eye').setAttribute('cy', floor - scale * profile.view.eye);
  byId('heightLabel').value = h + ' m';
  const cap = shadow({ height: h, distance: d }, 6, light);
  byId('sectionReading').textContent = 'At the opening, the line from the sun to the middle of the pool ' +
    (cap < 0 ? 'clears the crest by ' : 'falls below the crest by ') + Math.abs(cap).toFixed(1) + ' m.';
}
function options() {
  const air = names().includes('air'), column = names().includes('column');
  for (const o of distance.options) o.disabled = air && +o.value > 70;
  if (air && +distance.value > 70) distance.value = '70';
  height.disabled = distance.disabled = column || !!live;
  reach.disabled = !!live;
  byId('terrain').hidden = column;
  section();
}
function transport(active) {
  pair.disabled = byId('run').disabled = active;
  byId('clock').hidden = !active;
  byId('dates').hidden = active;
  options();
}
function pause() {
  playing = false;
  cancelAnimationFrame(frame);
  byId('play').textContent = 'Play';
}
function stop() {
  pause();
  live?.dispose();
  live = null;
  transport(false);
  still();
}
function step() {
  if (!live) return;
  try {
    live.step();
    display();
    if (live.frame === 900) {
      pause();
      byId('play').disabled = byId('step').disabled = true;
      say('One minute complete.');
    } else if (playing) frame = requestAnimationFrame(step);
  } catch (e) {
    pause();
    say(e.message);
  }
}
byId('run').onclick = async () => {
  byId('run').disabled = pair.disabled = true;
  say('Preparing two canvases…');
  try {
    const { RidgeVisit, variation } = await import('./ridge-lab.js');
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = rows;
    const choices = names().map((name) => ({
      ...variation(name, +height.value, +distance.value),
      reach: +reach.value,
    }));
    live = new RidgeVisit(canvas, choices);
    ++token;
    transport(true);
    byId('play').disabled = byId('step').disabled = false;
    display();
    say('New sitting. Press Play to continue.');
    byId('play').focus();
  } catch (e) {
    if (live) stop();
    transport(false);
    say(e.message);
  }
};
byId('play').onclick = () => {
  if (playing) pause();
  else {
    playing = true;
    say('');
    byId('play').textContent = 'Pause';
    frame = requestAnimationFrame(step);
  }
};
byId('step').onclick = () => {
  pause();
  say('');
  step();
};
byId('stop').onclick = () => {
  stop();
  byId('run').focus();
};
byId('readings').ontoggle = () => {
  if (byId('readings').open) display();
};
function switchView(value) {
  view = value;
  layout();
  display();
}
for (const [i, b] of document.querySelectorAll('.frame').entries()) {
  b.onclick = () => {
    // Hiding the first plate in a column removes a whole picture above the tap.
    const top = b.getBoundingClientRect().top;
    switchView(view === 'both' ? (i ? 'second' : 'first') : (i ? 'first' : 'second'));
    const selected = figures.find((f) => !f.hidden).querySelector('.frame');
    selected.focus({ preventScroll: true });
    const box = selected.getBoundingClientRect();
    const keep = Math.max(0, Math.min(top, innerHeight - box.height));
    scrollBy(0, box.top - keep);
  };
}
for (const b of byId('view').children) b.onclick = () => switchView(b.value);
for (const b of byId('mode').children) {
  b.onclick = () => {
    mode = b.value;
    if (live) {
      layout();
      display();
    } else still();
  };
}
for (const b of byId('dates').children) {
  b.onclick = () => {
    date = b.value;
    still();
  };
}
for (const d of [42, 56, 70, 84, 112, 168, 224, 336, 448]) distance.add(new Option(d + ' m', String(d)));
height.oninput = distance.onchange = section;
pair.onchange = () => {
  options();
  still();
};
byId('study').hidden = false;
options();
still();
