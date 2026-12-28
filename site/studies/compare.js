import { shoreOf } from '../world.js';
import { position, release } from './column.js';
import { seat, showError } from './seat.js';
import { pigments, stride } from '../paint.js';

const el = (id) => document.getElementById(id);
const row = (key, a, b) => '<tr><td>' + key + '</td><td>' + a + '</td><td>' + b + '</td></tr>';
function profiles(now) {
  const ctx = el('chart').getContext('2d');
  ctx.clearRect(0, 0, 760, 380);
  const scale = 1000;
  ctx.lineWidth = 1;
  ctx.fillStyle = '#485965';
  ctx.font = '23px system-ui';
  ctx.textAlign = 'center';
  for (let x = -30; x <= 30; x += 10) {
    ctx.fillText(String(x), 380 + 10 * x, 28);
    ctx.fillRect(380 + 10 * x, 45, 1, 315);
  }
  for (const y of [45, 202, 360]) ctx.fillRect(50, y, 660, 1);
  ctx.lineWidth = 5;
  now.forEach(({ coefficients: [a, b, c] }, j) => {
    ctx.beginPath();
    ctx.strokeStyle = j ? '#a63e24' : '#255875';
    for (let k = 0; k <= 315; k++) {
      const t = k / 315 * Math.PI / 2;
      ctx.lineTo(380 + scale * (a * Math.cos(t) + b * Math.cos(3 * t) + c * Math.cos(5 * t)), 45 + k);
    }
    ctx.stroke();
  });
}
// Change the first k differing pixels in scan order. Bisect an interval
// whose endpoints disagree on deposited mass. No monotonicity assumption.
function isolate(rig, trials, offsets, site) {
  const { gpu, light, painter, exposure, w } = rig;
  const [a, b] = trials, start = site * stride;
  const at = (film) => film.mass.slice(start, start + stride);
  const input = a.rgb.slice(), saved = painter.film;
  const sample = (k) => {
    input.set(a.rgb);
    for (let i = 0; i < k; i++) {
      const p = offsets[i];
      input.set(b.rgb.subarray(p, p + 3), p);
    }
    gpu.upload(light, input);
    const s = painter.sample(light, exposure);
    painter.film.apply(s, 0);
    return at(painter.film);
  };
  let l = 0, r = offsets.length, before = at(a.film), after = at(b.film);
  painter.reset('A');
  try {
    while (r - l > 1) {
      const m = (l + r) >> 1, mass = sample(m);
      if (before.every((x, i) => x === mass[i])) l = m;
      else {
        r = m;
        after = mass;
      }
    }
    before = sample(l);
    after = sample(r);
  } finally {
    gpu.upload(light, b.rgb);
    gpu.upload(painter.impressions, b.samples);
    painter.film = saved;
  }
  let k = 0;
  for (let i = 1; i < stride; i++) if (Math.abs(after[i] - before[i]) > Math.abs(after[k] - before[k])) k = i;
  if (before[k] === after[k]) throw Error('Pixel trial failed to reproduce');
  const j = offsets[l] / 4;
  const name = Object.keys(pigments)[k] ?? 'linseed oil';
  // The input buffer counts from the lower left. The crop starts at
  // the top left. Mark the sample centre in light only, never on a deposit.
  const [left, top, width, height] = a.rect;
  const x = j % w, y = Math.floor(j / w);
  const u = (x + .5 - left) / width, v = (rig.h - y - .5 - top) / height;
  const inside = u >= 0 && u < 1 && v >= 0 && v < 1;
  if (inside && el('view').value === 'light') {
    for (const mark of document.querySelectorAll('.sight')) {
      mark.style.left = u * 100 + '%';
      mark.style.top = v * 100 + '%';
      mark.hidden = false;
    }
  }
  el('pixel').textContent = 'Replacing one light pixel changes ' + name +
    ' at one brush site from ' + (50 * before[k]).toFixed(6) + ' to ' + (50 * after[k]).toFixed(6) +
    ' nL. The test compares two hybrid inputs that differ only there. The pictures show the original pair.' +
    (inside ? '' : ' The pixel lies outside these enlargements.');
  el('replacement').textContent = 'Pixel (' + x + ', ' + y +
    ') from the lower left. Both test inputs already contain the first ' + l + ' replacements in scan order.';
}
function measure(rig) {
  const { world, optics, exposure, light, painter: b, gpu } = rig;
  const ticks = Number(el('ticks').value), contrast = Number(el('contrast').value);
  el('time').textContent = ticks + ' / 60 s';
  const { initial, pair, now, prediction } = release(shoreOf(world), ticks, contrast);
  profiles(now);
  const metric = (label, fn) => row(label, ...now.map(fn));
  const cm = (v) => (100 * v).toFixed(4);
  const micron = (v) => (v * 1e6).toFixed(3);
  el('readings').innerHTML = metric('Surface now', (x) => cm(x.top)) +
    metric('Surface over last step', (x) => x.lastMean === null ? '—' : cm(x.lastMean)) +
    metric('Upper half', (x) => cm(x.m + x.s)) +
    metric('Lower half', (x) => cm(x.m - x.s)) + metric('Mean', (x) => cm(x.m)) +
    metric('Rise · µm', (x) => micron(x.height)) +
    row('Initial energy¹', ...initial.map((x) => (x.energy * 1000).toFixed(6)));
  el('prediction').textContent =
    '¹ Initial kinetic energy per area and density, in 10⁻³ m³/s². The A pulso prediction for the difference after the first step is ' +
    micron(prediction) + ' µm. The measured difference at the selected time is ' +
    micron(now[1].height - now[0].height) + ' µm.';
  const uv = rig.project(position);
  const trials = pair.map((p, i) => {
    optics.waterPass(p);
    const probe = optics.probe(...uv);
    if (!probe.water?.bedHit) throw Error('Receiver is not visible');
    const target = el(i ? 'three' : 'two');
    b.reset('A');
    const samples = b.sample(light, exposure);
    b.film.apply(samples, 0);
    if (el('view').value === 'paint') b.show();
    else b.reference(light, exposure);
    const rect = rig.crop(target, uv, 160, 70);
    return { rect, probe, film: b.film, samples, rgb: gpu.read(light) };
  });
  const [a, beta] = trials;
  const offsets = [];
  let marks = 0, biggest = 0, index = 0;
  for (let j = 0; j < a.rgb.length; j += 4) {
    if (a.rgb[j] !== beta.rgb[j] || a.rgb[j + 1] !== beta.rgb[j + 1] || a.rgb[j + 2] !== beta.rgb[j + 2]) {
      offsets.push(j);
    }
  }
  for (let i = 0; i < b.film.n; i++) {
    let delta = 0;
    for (let k = i * stride; k < (i + 1) * stride; k++) delta += Math.abs(a.film.mass[k] - beta.film.mass[k]);
    if (delta > 0) marks++;
    if (delta > biggest) {
      biggest = delta;
      index = i;
    }
  }
  const changed = offsets.length;
  el('pixel').textContent = '';
  el('replacement').textContent = '';
  for (const mark of document.querySelectorAll('.sight')) mark.hidden = true;
  el('isolate').hidden = !marks;
  el('isolate').onclick = () => {
    try {
      isolate(rig, trials, offsets, index);
    } catch (e) {
      showError(e);
    }
  };
  el('status').textContent = changed + ' linear-light pixels and ' + marks +
    ' deposited mixtures differ across the two full frames.';
  const sample = (label, fn) => row(label, ...trials.map(fn));
  const lightRow = (label, fn) => sample(label, (t) => fn(t.probe).toExponential(5));
  const rgb = (data, i) => data.slice(i * 4, i * 4 + 3).join(' · ');
  const table = lightRow('Normal x', (p) => p.water.normal[0]) +
    lightRow('Red reflected', (p) => p.water.reflection[0] * p.water.weight) +
    lightRow('Red from bed¹', (p) => p.water.transmittedOrScattered[0] * (1 - p.water.weight)) +
    lightRow('Red arriving', (p) => p.radiance[0]);
  const detail = marks
    ? sample('Brush RGB', (t) => rgb(t.samples, index)) + sample('Film RGB', (t) =>
      rgb(t.film.color, index)) +
      sample('White · nL', (t) => (50 * t.film.mass[index * stride]).toFixed(5))
    : '';
  el('ray').innerHTML = '<table><thead>' + row('Receiver ray', 'Two', 'Three') + '</thead><tbody>' + table +
    detail + '</tbody></table>' +
    '<p class="small">¹ Includes water scatter. The ray passes through the projected center of the receiving cell at rest. Radiances are weighted, in relative solar units. The final pixel is stored at half precision. ' +
    (marks
      ? 'The last three rows compare the site with the largest total absolute change in constituent volumes, at (' +
        index % b.w + ', ' + Math.floor(index / b.w) + ') from the lower left.'
      : 'No material difference was resolved.') +
    '</p>';
  if (gpu.gl.getError()) throw Error('WebGL measurement failed');
  return { changed, marks, prediction, delta: now[1].height - now[0].height };
}

try {
  const rig = seat();
  const update = () => {
    try {
      return measure(rig);
    } catch (error) {
      showError(error);
    }
  };
  for (const id of ['ticks', 'contrast', 'view']) el(id).oninput = update;
  if (new URLSearchParams(location.search).has('dev')) globalThis.study = { rig, update };
  update();
} catch (error) {
  showError(error);
}
