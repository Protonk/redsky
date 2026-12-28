import { profiles } from '../profiles.js';
import { paintStep } from '../simulation.js';
import { Sitting } from './sittings.js';
import { clearShelf, putAway, takeDown } from './shelf.js';

const get = (id) => document.getElementById(id);
const canvas = document.querySelector('canvas'), choice = get('painting');
const views = [...get('views').querySelectorAll('button')];
function seconds(s) {
  if (s < 60) return s.toFixed(2) + ' s';
  if (s < 3600) return Math.floor(s / 60) + ' min ' + Math.floor(s % 60) + ' s';
  return Math.floor(s / 3600) + ' h ' + Math.floor(s / 60 % 60) + ' min';
}
const elapsed = () => Math.max(0, (Date.now() - room.departure.leftAt) / 1000);
const repaint = () => new Promise((resolve) => requestAnimationFrame(resolve));
for (const { id, name } of Object.values(profiles)) {
  choice.add(new Option(name[0].toUpperCase() + name.slice(1), id));
}

let room, view = 'one', playing = false, saved = false, storage = true;
let last = 0, lag = 0, timer, request;
function schedule() {
  cancelAnimationFrame(request);
  if (playing && !document.hidden) request = requestAnimationFrame(frame);
}

function play(on) {
  playing = on;
  last = lag = 0;
  get('play').textContent = on ? 'Pause' : 'Continue';
  schedule();
}

function phase(state) {
  const initial = state === 'first', back = state === 'return', away = state === 'away';
  clearInterval(timer);
  choice.disabled = !initial;
  for (const id of ['views', 'record', 'again', 'replay']) get(id).hidden = !back;
  get('leave').hidden = !initial;
  get('moving').hidden = !(initial || back);
  get('away').hidden = !away;
  get('restart').hidden = !(away || back);
  get('when').textContent = initial ? 'First sitting' : back ? 'Since return' : away ? 'Time away' : '';
  get('time').textContent = get('hint').textContent = '';
  get('record').open = false;
  play(false);
}

function setView(name) {
  view = name;
  if (view === 'before') play(false);
  for (const button of views) button.setAttribute('aria-pressed', String(button.dataset.view === view));
  room.show(view);
}

function clock() {
  const frames = room.frames - (room.hands ? room.departure.frames : 0);
  get('time').textContent = seconds(frames * paintStep);
}

function step() {
  room.step(view);
  clock();
  if (room.first?.length === 2 && room.frames === room.departure.frames + 1) {
    const amount = (f) => f.laidUL.toFixed(2) + ' µL and lifted ' + f.liftedUL.toFixed(2) + ' µL';
    get('pass').textContent = 'In the first fifteenth of a second, the brushes in I laid down ' +
      amount(room.first[0]) + '. In II they laid down ' + amount(room.first[1]) + '.';
    const [a, b] = room.first.map((r) => r.first);
    get('touch').textContent = a && b && a.i === b.i && a.pressure === b.pressure
      ? 'At the very first touch, on the same square at pressure ' + a.pressure.toFixed(3) +
        ', I lifted ' + a.takeNL.toFixed(3) + ' nL and II lifted ' + b.takeNL.toFixed(3) + ' nL.'
      : '';
  }
}

function frame(now) {
  if (!playing || document.hidden) return;
  if (last) lag += (now - last) / 1000;
  last = now;
  if (lag >= paintStep) {
    // Keep every impression. The displayed time is simulation time.
    try {
      step();
    } catch (error) {
      fail(error);
      return;
    }
    lag -= paintStep;
  }
  request = requestAnimationFrame(frame);
}

function away() {
  phase('away');
  room.show(room.hands ? 'before' : 'one');
  get('hint').textContent = saved
    ? 'Saved in this browser. You can close the tab and come back, or choose an interval now.'
    : 'Keep this tab open. You can also choose an interval now.';
  get('duration').value = 'clock';
  const update = () => get('time').textContent = seconds(Math.floor(elapsed()));
  update();
  timer = setInterval(update, 1000);
}

async function start(record) {
  phase('busy');
  view = 'one';
  room?.gpu.dispose();
  const id = record?.id ?? choice.value;
  choice.value = id;
  canvas.setAttribute('aria-label', choice.selectedOptions[0].textContent + ' on the easel');
  room = new Sitting(canvas, id, record);
  saved = !!record;
  if (record) {
    // The saved picture is already visible while the world catches up to it.
    while (!room.restoreBatch()) {
      get('status').textContent = 'Recovering the morning · ' +
        Math.floor(100 * room.frames / record.frames) + '%';
      await repaint();
    }
    get('status').textContent = '';
    away();
  } else {
    phase('first');
    clock();
    get('status').textContent = storage
      ? ''
      : 'Local saving is unavailable. You can still return in this tab.';
    get('hint').textContent = storage
      ? 'Set aside saves this moment in this browser. The morning will wait for you.'
      : 'Set aside stops the morning while you are away.';
    play(true);
  }
}

async function leave() {
  phase('busy');
  const work = room.setAside(Date.now());
  if (storage) {
    get('status').textContent = 'Saving the canvas and brushes…';
    try {
      await putAway(work);
      saved = true;
      get('status').textContent = '';
    } catch {
      get('status').textContent = 'This browser could not save the canvas.';
    }
  }
  away();
}

function resume(duration, side) {
  phase('return');
  room.returnAfter(duration);
  setView(side);
  clock();
  const { boundNL, setSites } = room.receipt;
  get('hint').textContent = 'I and II begin with the picture you left. Switch between them at any time.';
  get('binding').textContent = duration
    ? 'While you were away (' + seconds(duration) + '), ' +
      (boundNL / 1000).toFixed(2) + ' µL of oil bound in I. Paint set at ' +
      setSites.toLocaleString() + ' sites. The canvas in II stayed sealed.'
    : 'No time passed. These two returns should give you exactly the same painting.';
  get('pass').textContent = '';
  get('touch').textContent = 'The brushes have yet to touch the canvas.';
}

async function reset() {
  const running = playing;
  play(false);
  if (saved && !confirm('Erase this saved sitting from this browser and start again?')) {
    play(running);
    return;
  }
  phase('busy');
  if (saved) {
    try {
      await clearShelf();
    } catch {
      get('status').textContent = 'The browser could not erase the saved sitting.';
      away();
      return;
    }
  }
  await start();
}

for (const button of views) button.onclick = () => setView(button.dataset.view);
choice.onchange = () => start().catch(fail);
get('play').onclick = () => {
  if (view === 'before') setView('one');
  play(!playing);
};
get('step').onclick = () => {
  play(false);
  if (view === 'before') setView('one');
  step();
};
get('leave').onclick = () => leave().catch(fail);
get('return').onclick = () => {
  const value = get('duration').value;
  resume(value === 'clock' ? elapsed() : Number(value), 'one');
};
get('replay').onclick = () => resume(room.receipt.seconds, view === 'two' ? 'two' : 'one');
get('again').onclick = away;
get('erase').onclick = () => reset().catch(fail);
document.addEventListener('visibilitychange', () => {
  last = 0;
  schedule();
});
canvas.addEventListener('webglcontextlost', () => fail(Error('Graphics context lost. Reload to return.')));

function fail(error) {
  phase('busy');
  get('status').textContent = 'The sitting stopped. ' + error.message;
  console.error(error);
}

// A link from the sitting notes repeats the recorded protocol locally.
// Leave any work the reader has on the shelf entirely alone.
async function visit(id) {
  phase('busy');
  choice.value = id;
  canvas.setAttribute('aria-label', choice.selectedOptions[0].textContent + ' on the easel');
  room = new Sitting(canvas, id);
  get('erase').textContent = 'Leave this visit';
  get('erase').onclick = () => location.assign('./sitting.html');
  get('when').textContent = 'First sitting';
  get('status').textContent =
    'Painting the first minute at this device’s pace. Your own sitting stays separate.';
  while (room.frames < 900) {
    const end = performance.now() + 45;
    do {
      room.step('one');
    } while (room.frames < 900 && performance.now() < end);
    clock();
    await repaint();
  }
  get('status').textContent = '';
  room.setAside(Date.now());
  resume(8 * 3600, 'one');
}

async function open() {
  const id = new URLSearchParams(location.search).get('visit');
  if (Object.hasOwn(profiles, id)) return visit(id);
  let record;
  try {
    record = await takeDown();
  } catch {
    // Never replace work that this version cannot read.
    storage = false;
  }
  choice.value = 'flor';
  await start(record);
}
open().catch(fail);
