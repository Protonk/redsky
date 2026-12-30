import { left, opening, sitting } from './section.js';

const get = (id) => document.getElementById(id);
const section = get('section'), rose = get('rose'), cursor = get('cursor');
const time = get('time'), play = get('play'), layer = get('layer');
const stone = get('stone'), loss = get('loss'), rate = get('rate');
const ctx = section.getContext('2d'), dial = rose.getContext('2d');
const point = { x: 72, y: 12 };
const total = (v) => v[0] + v[1] + v[2];
const limit = (i, n) => Math.max(0, Math.min(i, n - 1));

function table(id, titles) {
  const body = get(id).querySelector('tbody');
  const rows = Object.entries(titles).map(([key, title]) => {
    const row = body.insertRow();
    row.dataset.event = key;
    const label = document.createElement('th');
    label.scope = 'row';
    label.textContent = title;
    row.append(label);
    const cells = Array.from({ length: 3 }, () => row.insertCell());
    return (account) =>
      cells.forEach((cell, i) => {
        const x = account[key][i];
        cell.textContent = key === 'error' || (x > 0 && x < .000001)
          ? Math.abs(x).toExponential(1)
          : x.toFixed(6);
      });
  });
  return (account) => rows.forEach((update) => update(account));
}

const events = table('events', {
  input: 'From the sky',
  emerged: 'Up into air',
  afterTurn: 'After a turn',
});
const ledger = table('ledger', {
  input: 'From the sky',
  flight: 'In flight',
  stone: 'Kept by stone',
  water: 'Lost in water',
  top: 'Out at top',
  sides: 'Out at sides',
  error: 'Absolute error',
});

function chosen(field) {
  switch (layer.value) {
    case 'first':
      return [field.first];
    case 'rock':
      return [field.returned, field.under];
    case 'under':
      return [field.under];
    default:
      return [field.first, field.returned, field.under];
  }
}

function energy(fields, start, count) {
  const v = [0, 0, 0];
  for (const f of fields) {
    for (let i = start; i < start + count; i += 3) {
      v[0] += f[i];
      v[1] += f[i + 1];
      v[2] += f[i + 2];
    }
  }
  return v;
}

// One fixed response to mean energy density. Keep the ratio between
// bands in the signal, including in the much dimmer third history.
function colour(v, area) {
  const mean = total(v) / 3;
  const factor = mean ? 210 * Math.asinh(800 * mean / area) / Math.asinh(440) / mean : 0;
  return 'rgb(' + [12, 23, 37].map((d, i) => Math.round(d + v[i] * factor)).join(',') + ')';
}

function draw({ field, read }) {
  const { width, height, stride, spacing, material, level, reflectance } = field;
  const size = section.width / width;
  for (let c = 0; c < material.length; c++) {
    const x = c % width, y = Math.floor(c / width);
    if (material[c]) {
      ctx.fillStyle = colour(read(c * stride, stride), spacing * spacing);
    } else {
      const rgb = reflectance.subarray(x * 3, x * 3 + 3).map((v) => Math.round(21 + 103 * Math.sqrt(v)));
      ctx.fillStyle = 'rgb(' + rgb.join(',') + ')';
    }
    ctx.fillRect(x * size, (height - 1 - y) * size, size, size);
  }
  ctx.save();
  ctx.beginPath();
  for (let x = 0; x < width; x++) {
    let h = 0;
    while (!material[h * width + x]) h++;
    ctx.rect(x * size, (height - h) * size, size, h * size);
  }
  ctx.clip();
  ctx.beginPath();
  for (let x = 0; x < section.width + section.height; x += 12) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x - section.height, section.height);
  }
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = 'rgba(255,242,207,.19)';
  ctx.stroke();
  ctx.restore();
  const row = (level - 1) * width;
  for (let x = 0; x < width; x++) {
    if (material[row + x] !== 2) continue;
    ctx.fillStyle = 'rgba(7,22,31,.53)';
    ctx.fillRect(x * size, (height - level) * size - 4, size, 8);
    ctx.fillStyle = '#e8eee4';
    ctx.fillRect(x * size, (height - level) * size - 2, size, 4);
  }
  inspect({ field, read });
}

function inspect({ field, read }) {
  const { width, height, stride, spacing, level, material, directions } = field;
  const { x, y } = point, c = y * width + x;
  cursor.style.left = 100 * (x + .5) / width + '%';
  cursor.style.top = 100 * (height - y - .5) / height + '%';
  const bands = directions.map((_, q) => read(c * stride + 3 * q, 3));
  const sum = bands.reduce((s, v) => s + total(v), 0);
  dial.clearRect(0, 0, 360, 360);
  dial.lineWidth = 1.6;
  dial.strokeStyle = '#bdb6a4';
  dial.beginPath();
  dial.arc(180, 180, 173, 0, Math.PI * 2);
  dial.moveTo(0, 180);
  dial.lineTo(360, 180);
  dial.moveTo(180, 0);
  dial.lineTo(180, 360);
  dial.stroke();
  let up = 0;
  if (sum) {
    const peak = Math.max(...bands.map(total));
    const half = Math.PI / bands.length;
    for (const [q, d] of directions.entries()) {
      const v = bands[q], theta = Math.atan2(-d.y, d.x);
      const intensity = total(v);
      if (!intensity) continue;
      if (d.y > 0) up += intensity;
      dial.beginPath();
      dial.moveTo(180, 180);
      dial.arc(180, 180, 173 * Math.sqrt(intensity / peak), theta - half + .006, theta + half - .006);
      dial.closePath();
      dial.fillStyle = 'rgb(' + v.map((a) => Math.round(40 + 155 * a / intensity)).join(',') + ')';
      dial.fill();
    }
  }
  const name = ['Stone', 'Air', 'Water'][material[c]];
  const heightCm = (y + .5 - level) * spacing * 100;
  get('placeName').textContent = name + ' · ' + Math.abs(heightCm).toFixed(1) + ' cm ' +
    (heightCm > 0 ? 'above' : 'below') + ' the line';
  const where = 'x = ' + ((left + (x + .5) * spacing) * 100).toFixed(1) + ' cm. ';
  get('reading').textContent = where +
    (!material[c]
      ? 'Stone returns a share of the incident light at its surface.'
      : sum
      ? (sum / (3 * spacing ** 2)).toPrecision(3) + ' per m². ' + (100 * up / sum).toFixed(1) + '% upward, ' +
        (100 * (1 - up / sum)).toFixed(1) + '% downward.'
      : 'No light in this selection.');
}

function stamp(seconds) {
  const s = Math.round(seconds);
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}

// Keep the two bracketing states. Interpolate their energy, before
// calculating either the direction shares or the display response.
// Only an integer solver step ever supplies the next step's input.
function readings({ field, seconds }) {
  const histories = ['first', 'returned', 'under'];
  const before = Object.fromEntries(histories.map((key) => [key, new Float64Array(field[key].length)]));
  let old, current, fraction = 1;
  function remember() {
    for (const key of histories) before[key].set(field[key]);
    old = field.account();
    current = null;
  }
  function interpolate(a, b) {
    return b.map((x, i) => a[i] * (1 - fraction) + x * fraction);
  }
  function sample() {
    const a = chosen(before), b = chosen(field);
    return {
      field,
      read: (start, n) => {
        const value = energy(b, start, n);
        return fraction === 1 ? value : interpolate(energy(a, start, n), value);
      },
    };
  }
  function show(position) {
    fraction = 1 - (field.ticks - position);
    draw(sample());
    current ??= field.account();
    const a = {};
    for (const [key, v] of Object.entries(current)) a[key] = fraction === 1 ? v : interpolate(old[key], v);
    events(a);
    ledger(a);
    get('clock').textContent = stamp(position * seconds);
    section.dataset.tick = position;
  }
  return { remember, show, sample };
}

async function begin() {
  const url = new URL('./records/section-sky.json', import.meta.url);
  url.search = new URL(import.meta.url).search;
  const response = await fetch(url);
  if (!response.ok) throw Error('Sky record missing');
  const record = await response.json(), world = opening();
  const open = () => sitting(world, record, { medium: loss.value, grey: stone.value === 'grey' });
  let scene = open(), view = readings(scene), playing = false, handle = 0, last = 0;
  let position = time.valueAsNumber, ready = false;
  const end = Number(time.max);
  function pause() {
    playing = false;
    play.textContent = 'Play';
  }
  function schedule() {
    if (!handle) handle = requestAnimationFrame(frame);
  }
  function restart() {
    scene = open();
    view = readings(scene);
    delete section.dataset.tick;
    ready = false;
  }
  // Budget the work when seeking. Slower devices can take longer to
  // reach the requested time without ever increasing the optical step.
  function frame(now) {
    handle = 0;
    if (playing && ready) {
      if (now - last < 40) {
        schedule();
        return;
      }
      const elapsed = Math.min(250, now - last) * Number(rate.value) / 1000;
      position = Math.min(end, position + elapsed / scene.seconds);
      time.valueAsNumber = Math.round(position);
    }
    const target = Math.ceil(position);
    if (target < scene.field.ticks) restart();
    const until = performance.now() + 15;
    while (scene.field.ticks < target && performance.now() < until) {
      if (scene.field.ticks === target - 1) view.remember();
      scene.step();
    }
    ready = scene.field.ticks === target;
    if (ready) {
      view.show(position);
      time.setAttribute('aria-valuetext', stamp(position * scene.seconds));
      get('desk').hidden = false;
      get('status').hidden = true;
      if (position === end) pause();
    }
    last = now;
    if (playing || !ready) schedule();
  }
  function seek() {
    pause();
    ready = false;
    position = time.valueAsNumber;
    schedule();
  }
  time.oninput = seek;
  get('start').onclick = () => {
    time.value = '0';
    seek();
  };
  play.onclick = () => {
    if (playing) {
      pause();
      return;
    }
    if (position === end) {
      time.value = '0';
      seek();
    }
    playing = true;
    play.textContent = 'Pause';
    last = performance.now();
    schedule();
  };
  layer.onchange = () => {
    if (ready) draw(view.sample());
  };
  stone.onchange = loss.onchange = () => {
    pause();
    restart();
    schedule();
  };
  section.onclick = (e) => {
    const r = section.getBoundingClientRect(), { width, height } = scene.field;
    point.x = limit(Math.floor((e.clientX - r.left) / r.width * width), width);
    point.y = limit(height - 1 - Math.floor((e.clientY - r.top) / r.height * height), height);
    if (ready) inspect(view.sample());
  };
  section.onkeydown = (e) => {
    const delta = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
    if (!delta) return;
    e.preventDefault();
    point.x = limit(point.x + delta[0], scene.field.width);
    point.y = limit(point.y + delta[1], scene.field.height);
    if (ready) inspect(view.sample());
  };
  schedule();
}

begin().catch((e) => {
  get('status').textContent = 'Unable to open this section of The Ledge Below.';
  console.error(e);
});
