import { GPU } from '../gpu.js';
import { paintStep } from '../simulation.js';
import { compare, contrast, landscape, pool, thread } from './thread.js';

const el = (id) => document.getElementById(id);
const query = new URLSearchParams(location.search);
const canvas = el('image');
const intro = el('intro').textContent;
const dye = () => el('scene').value === 'dye';
const seam = () => el('scene').value === 'seam';
const view = () => document.querySelector('input[name=view]:checked').value;
const row = (name, cells) =>
  '<tr><th scope="row">' + name + '</th><td>' + cells.join('</td><td>') + '</td></tr>';
const bend = 36;
let gpu, record, trial, run, frame, extra, last, request;

function report() {
  if (!trial || !el('measure').open || el('measure').hidden) return;
  el('wait').hidden = !run;
  el('numbers').hidden = !!run;
  if (run) return;
  const { pair } = trial;
  el('dye').hidden = !dye();
  if (dye()) {
    const { accepted, total, median, p95 } = compare(trial);
    const degrees = (a, i) => a.slice(i, i + 2).map((v) => v.toFixed(1) + '°');
    el('angles').innerHTML = row('Proposed · median', degrees(median, 0)) +
      row('In oil · median', degrees(median, 2)) +
      row('Proposed · 95th percentile', degrees(p95, 0)) +
      row('In oil · 95th percentile', degrees(p95, 2));
    el('sites').textContent = 'Across the centre and two flanks. The bundle took a bearing at ' +
      accepted + ' of ' + total + ' sites. All sites count towards the errors.';
    const curves = ['light', 'point', 'bundle'].map((v) => contrast(trial, v));
    pair.show(view());
    const count = (i) => curves.map((x) => x[i].toFixed(1));
    el('darkness').innerHTML = row('At the thread', count(0)) + row('At the start', count(1));
  }
  const ledger = [pair.point, pair.bundle].map((p) => p.film.account());
  const volume = (key) => ledger.map((a) => (a.rows.reduce((s, r) => s + r[key], 0) * .05).toFixed(1));
  el('accounts').innerHTML = row('Strokes', ledger.map((a) => a.strokes)) +
    row('Contacts', ledger.map((a) => a.contacts)) +
    row('Mobile · µL', volume('mobile')) + row('Set · µL', volume('set')) +
    row('In the brushes · µL', volume('brush'));
  const votes = pair.bearings.accepted;
  const fraction = votes.reduce((s, v) => s + v, 0) / votes.length;
  el('vote').textContent = 'Across the whole frame the bundle used its own bearing at ' +
    (100 * fraction).toFixed(1) + '% of sites on the last look.';
}

function show() {
  trial.pair.show(view());
  const subject = el('scene').selectedOptions[0].textContent;
  const label = document.querySelector('input[name=view]:checked + span').textContent;
  canvas.setAttribute('aria-label', subject + ' · ' + label);
  canvas.dataset.frame = frame;
  canvas.dataset.extra = extra;
  const clock = (n) => (n * paintStep).toFixed(2) + ' s';
  el('clock').value = clock(frame) + (extra ? ' + ' + clock(extra) + ' in oil' : '');
}

function controls() {
  el('options').hidden = !seam();
  el('step').hidden = dye();
  el('continue').hidden = seam();
  el('continue').disabled = (dye() && frame !== bend) || run === 'moving';
  el('play').textContent = run === 'moving' ? 'Pause' : dye() && frame === bend ? 'Watch it bend' : 'Play';
  el('continue').textContent = run === 'held' ? 'Pause' : 'Work on';
  el('reset').textContent = dye() ? 'Paint it still' : 'Start over';
  report();
}

function pause() {
  cancelAnimationFrame(request);
  run = null;
}

function failure(error) {
  pause();
  el('bench').disabled = true;
  el('status').hidden = false;
  el('status').textContent = 'The study stopped. ' + error.message;
  console.error(error);
}

async function prepare(straight = false) {
  pause();
  el('bench').disabled = true;
  el('status').hidden = false;
  el('status').textContent = 'Preparing two canvases…';
  try {
    if (seam() && !record) {
      const url = new URL('./records/section-sky.json', import.meta.url);
      url.search = new URL(import.meta.url).search;
      record = await (await fetch(url)).json();
    }
    trial = null;
    gpu.clear();
    canvas.height = dye() ? 460 : seam() ? 540 : 630;
    if (!el('intro').hidden) {
      el('title').textContent = dye() ? 'A thread of blue' : 'A turn of the brush';
      el('intro').textContent = dye()
        ? intro
        : 'The same light falls on two canvases. Point takes its bearing at one place. Bundle lets neighbouring bristles help turn the brush.';
    }
    extra = 0;
    frame = dye() && !straight ? bend : 0;
    if (dye()) {
      trial = thread(gpu, frame * paintStep);
      el('note').textContent = 'Paint it still starts afresh at the bend. Watch it bend starts upright. ' +
        'Both stop at 2.4 seconds. Work on holds the water still while the brushes continue.';
    } else if (seam()) {
      trial = pool(
        gpu,
        record,
        Number(el('level').value) / 100,
        Number(el('state').value),
        el('stone').value,
      );
      el('note').textContent = 'Changing the eye, water or rock starts two fresh canvases. ' +
        'Only Ripples changes the light as the hands work.';
    } else {
      trial = landscape(gpu, el('scene').value);
      el('note').textContent = 'Both canvases keep receiving each exposure. Pause and choose Work on ' +
        'to hold the light while the brushes continue. Play sets the morning moving again.';
    }
    show();
    controls();
    el('status').hidden = true;
    el('bench').disabled = false;
  } catch (error) {
    failure(error);
  }
}

function step() {
  if (run === 'held') {
    extra++;
    trial.pair.apply(paintStep);
  } else {
    frame++;
    trial.next();
  }
  show();
}

function animate(now) {
  try {
    if (now - last >= paintStep * 1000) {
      last = now - Math.min(paintStep * 500, now - last - paintStep * 1000);
      step();
      if (dye() && run === 'moving' && frame === bend) {
        pause();
        controls();
        return;
      }
    }
    request = requestAnimationFrame(animate);
  } catch (error) {
    failure(error);
  }
}

async function toggle(mode) {
  const stop = run === mode;
  pause();
  if (!stop) {
    if (mode === 'moving' && dye() && frame === bend) await prepare(true);
    if (el('bench').disabled) return;
    run = mode;
    last = performance.now();
    request = requestAnimationFrame(animate);
  }
  controls();
}

function start() {
  gpu = new GPU(canvas);
  for (const key of ['scene', 'state', 'stone', 'level']) {
    const input = el(key);
    if (Array.from(input.options).some((o) => o.value === query.get(key))) input.value = query.get(key);
    input.onchange = () => prepare();
  }
  // For a first visit the host may withhold the names and readings. The
  // order is explicit and repeatable. This changes only the labels.
  const order = query.get('pair');
  const unnamed = order === '1' || order === '2';
  const views = document.querySelectorAll('input[name=view]');
  if (unnamed) {
    el('measure').hidden =
      el('how').hidden =
      el('intro').hidden =
      el('tag').hidden =
        true;
    document.querySelector('footer').hidden = true;
    document.title = 'Two canvases · Red Sky';
    el('title').textContent = 'Two canvases';
    if (order === '2') {
      views[1].value = 'bundle';
      views[2].value = 'point';
    }
    views[1].nextElementSibling.textContent = 'A';
    views[2].nextElementSibling.textContent = 'B';
    views[1].checked = true;
  }
  for (const input of views) {
    if (!unnamed && input.value === query.get('view')) input.checked = true;
    input.onchange = show;
  }
  el('play').onclick = () => toggle('moving');
  el('continue').onclick = () => toggle('held');
  el('step').onclick = () => {
    pause();
    step();
    controls();
  };
  el('reset').onclick = () => prepare();
  el('measure').ontoggle = report;
  if (query.has('dev')) {
    globalThis.study = {
      get trial() {
        return trial;
      },
      compare,
      contrast,
    };
  }
  return prepare();
}

try {
  start();
} catch (error) {
  failure(error);
}
