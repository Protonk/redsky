import { GPU } from '../gpu.js';
import { Painter } from '../painter.js';
import { paintStep, shoreOf } from '../world.js';
import { Lens, seat } from './lens.js';
import { cuts, measure } from './marks.js';
import { section } from './lip.js';
import { opening } from './section.js';

const el = (id) => document.getElementById(id);
const choice = (name) => document.querySelector('input[name="' + name + '"]:checked').value;
const canvas = el('image'), { width, height } = canvas;
const state = () => Number(choice('state'));
const oil = () => choice('view') === 'oil';
const loss = () => el('loss').value;

function report(results, dry) {
  const rows = [], marks = [];
  const percent = (value) => (100 * value).toFixed(0) + '%';
  for (const [i, current] of results.entries()) {
    const name = 'ABC'[i], reference = dry[i];
    const cells = current
      ? [
        Math.round(current.depth * 1000) + ' mm',
        current.span.toFixed(1) + ' px',
        reference ? (current.area / reference.area).toFixed(2) + '×' : '—',
        percent(current.light),
        percent(current.seen),
      ]
      : Array(5).fill('—');
    rows.push('<tr><th scope="row">' + name + '</th><td>' + cells.join('</td><td>') + '</td></tr>');
    if (!current) continue;
    const ticks = current.spots.map(({ x, y }) => 'M' + x + ' ' + y + 'm0 -12v8m0 8v8');
    const end = current.spots[2];
    marks.push(
      '<path d="' + ticks.join(' ') + '"/><text x="' + (end.x + 12) + '" y="' + (end.y + 7) + '">' + name +
        '</text>',
    );
  }
  el('rows').innerHTML = rows.join('');
  el('marks').innerHTML = marks.join('');
  el('shown').textContent = oil() ? 'Oil' : 'Screen';
}

function drawSection(lens) {
  const { height, profile, distance, depth, exit, dry, still } = section(lens.terrain, lens.env.eye, cuts[2]);
  const svg = el('crossing');
  const x = (s) => (distance - s) * 1000, y = (level) => -1000 * level;
  const floor = y(Math.min(...profile.map((p) => p[1]))) + 38;
  const end = x(0) + ',' + y(-depth);
  const bed = profile.map(([s, h]) => x(s).toFixed(2) + ',' + y(h).toFixed(2)).join(' ');
  svg.setAttribute('viewBox', [-28, y(height) - 46, x(0) + 88, floor - y(height) + 46].join(' '));
  svg.innerHTML = `
    <path fill="#d2e3e5" d="M0 0H${x(0)}V${floor}H0Z"/>
    <path stroke="#8aafb2" stroke-width="2" d="M0 0H${x(0)}"/>
    <polygon fill="#b1a08a" points="${bed} 0,${floor} ${x(0)},${floor}"/>
    <path d="M0 ${y(height)} L${end}" stroke="#8e402d" stroke-width="5" stroke-dasharray="11 8"/>
    <path d="M0 ${y(height)} L${x(exit)} 0 L${end}" fill="none" stroke="#205776" stroke-width="5"/>
    <circle cx="0" cy="${y(height)}" r="11"/><text x="24" y="${y(height) - 6}">Eye</text>
    <circle cx="${x(exit)}" cy="0" r="8" fill="#205776"/>
    <circle cx="${x(0)}" cy="${y(-depth)}" r="10"/><text x="${x(0) + 18}" y="${y(-depth) + 12}">C</text>`;
  function describe({ margin, visible }) {
    if (margin >= 0 && !visible) return ' is blocked by the bed.';
    const mm = Math.round(Math.abs(margin) * 1000);
    const label = mm ? mm + ' mm' : 'less than 1 mm';
    return (visible ? ' clears the lip by ' : ' is blocked by ') + label + '.';
  }
  el('straight').textContent = 'The straight path' + describe(dry);
  el('bent').textContent = 'The path through water' + describe(still);
}

async function start() {
  el('status').hidden = false;
  const url = new URL('./records/section-sky.json', import.meta.url);
  url.search = new URL(import.meta.url).search;
  const record = await (await fetch(url)).json();
  const gpu = new GPU(canvas), painter = new Painter(gpu, width, height);
  let world = opening();
  if (world.seed !== record.seed) throw Error('Mismatched sky and shore');
  const lens = new Lens(gpu, width, height, shoreOf(world).sample, record);
  const exposure = painter.measure(lens.render(0));
  let playing = false, frame = 0, primed = false, last = 0;
  let reference, moved = false;
  lens.waves(world.pool);

  function reading() {
    const active = el('measures').open && !playing;
    el('marks').toggleAttribute('hidden', !active);
    el('hold').hidden = !playing;
    el('numbers').hidden = playing;
    if (!active) return;
    // Both render targets are separate from the canvas and its pigments.
    const pixels = new Uint8Array(width * height * 4);
    const g = gpu.gl;
    gpu.bind(null);
    g.readPixels(0, 0, width, height, g.RGBA, g.UNSIGNED_BYTE, pixels);
    const light = gpu.read(lens.light);
    const locate = (k) => measure(gpu.read(lens.render(k, loss(), true)), width, light, pixels);
    const results = locate(state());
    if (!reference) reference = state() < 2 ? results : locate(0);
    report(results, reference);
    if (el('section').open) drawSection(lens);
  }

  function prime() {
    if (primed) return;
    painter.reset('B');
    const sample = painter.sample(lens.light, exposure);
    for (let i = 0; i < 5; i++) painter.film.apply(sample, paintStep, i);
    primed = true;
  }
  function show() {
    if (oil()) {
      prime();
      painter.show();
    } else painter.reference(lens.light, exposure);
    el('clock').value = world.clocks.pool.toFixed(1) + ' s';
    canvas.dataset.ticks = world.ticks;
    reading();
  }
  function animate(time) {
    if (time - last >= paintStep * 1000) {
      // Slower devices take longer to display a trial. Never skip a
      // fluid step or a brush contact to catch up with the wall clock.
      last = time - Math.min(paintStep * 500, time - last - paintStep * 1000);
      moved = false;
      const dt = world.exposure();
      lens.waves(world.pool);
      const light = lens.render(state(), loss());
      painter.film.apply(painter.sample(light, exposure), dt);
      show();
    }
    frame = requestAnimationFrame(animate);
  }
  function pause() {
    cancelAnimationFrame(frame);
    playing = false;
    el('play').textContent = 'Play';
  }
  function newView() {
    moved = false;
    primed = false;
    lens.render(state(), loss());
    show();
  }
  function move() {
    const shift = Number(el('eye').value);
    el('offset').value = shift + ' mm';
    const level = Number(el('level').value);
    el('height').value = level + ' cm';
    lens.place(shift / 1000, seat(level / 100));
    moved = true;
    reference = null;
    if (!playing) newView();
  }
  el('play').onclick = () => {
    if (playing) {
      pause();
      if (moved) newView();
      else reading();
      return;
    }
    if (state() !== 3) {
      document.querySelector('[name="state"][value="3"]').checked = true;
      newView();
    }
    prime();
    playing = true;
    el('play').textContent = 'Pause';
    reading();
    last = performance.now();
    frame = requestAnimationFrame(animate);
  };
  el('reset').onclick = () => {
    pause();
    world = opening();
    lens.waves(world.pool);
    newView();
  };
  el('eye').oninput = el('level').oninput = move;
  el('swap').onclick = () => {
    el('eye').value = Number(el('eye').value) <= 0 ? 32.5 : -32.5;
    move();
  };
  function chooseStone() {
    const kind = el('stone').value;
    lens.stone(kind, kind === 'coarse' ? world.terrain : undefined);
    reference = null;
  }
  el('bench').onchange = ({ target }) => {
    if (target.name === 'view') show();
    else if (target.name === 'state' || target.id === 'loss' || target.id === 'stone') {
      pause();
      if (target.id === 'stone') chooseStone();
      newView();
    }
  };
  el('measures').ontoggle = reading;
  el('section').ontoggle = () => {
    if (el('section').open) drawSection(lens);
  };
  chooseStone();
  move();
  el('status').hidden = true;
  el('bench').disabled = false;
}

start().catch((error) => {
  el('status').textContent = 'The experiment could not start. ' + error.message;
  console.error(error);
});
