import { shoreOf } from '../world.js';
import { ds, Pool } from '../pool.js';
import { seat, showError } from './seat.js';

const el = (id) => document.getElementById(id);
const points = { firline: [-.42, 2.97], 'monkeys-birthday': [-2.53, 4.52] };
let rig, uv, dark, source, last;
function darkFrame() {
  const { gpu, optics, world } = rig;
  const rgba = gpu.read(optics.render(world, 0));
  let max = 0;
  for (let i = 0; i < rgba.length; i += 4) {
    max = Math.max(max, Math.abs(rgba[i]), Math.abs(rgba[i + 1]), Math.abs(rgba[i + 2]));
  }
  return max;
}
function changeSeat() {
  rig?.gpu.dispose();
  const id = el('profile').value;
  rig = seat(id);
  uv = rig.project(points[id]);
  dark = darkFrame();
  if (dark !== 0) throw Error('Light remains with source off, maximum ' + dark);
  source = undefined;
  return measure();
}
function measure() {
  const { world, gpu, optics, light, painter, exposure } = rig;
  const level = Number(el('level').value), power = Number(el('power').value);
  el('rise').textContent = level + ' mm';
  el('source').textContent = power + '%';
  if (source !== power) {
    optics.render(world, power / 100);
    source = power;
  }
  const pool = new Pool(shoreOf(world));
  const litres = pool.wet.length * ds * ds * level;
  let windowRect;
  const readings = [0, litres].map((add, i) => {
    pool.dose(add / 1000);
    optics.waterPass(pool);
    const ray = optics.probe(...uv);
    if (!ray.water?.bedHit) throw Error('The test ray missed the pool');
    painter.reference(light, exposure);
    windowRect = rig.crop(el(i ? 'after' : 'before'), uv, 160, 70);
    return ray;
  });
  if (gpu.gl.getError()) throw Error('WebGL measurement failed');
  el('litres').textContent = litres.toFixed(3) + ' L added across ' + pool.wet.length + ' wet cells';
  el('status').textContent = 'With the sun off, all ' + (light.w * light.h).toLocaleString('en') +
    ' pixels return zero in every band. The water account closes to ' +
    Math.abs(pool.inspect().error * 1000).toExponential(1) + ' L.';
  last = { readings, litres, dark, windowRect, error: pool.inspect().error };
  diagram(readings);
  table();
  return last;
}
function table() {
  const band = Number(el('band').value);
  function line(label, fn, fmt) {
    return '<tr><td>' + label + '</td>' +
      last.readings.map((r) => '<td>' + fmt(fn(r.water, r.radiance)) + '</td>').join('') + '</tr>';
  }
  const mm = (label, fn) => line(label, fn, (x) => (x * 1000).toFixed(2));
  const energy = (label, fn) => line(label, fn, (x) => x === 0 ? '0' : x.toExponential(4));
  const reflect = (w) => w.weight * w.reflection[band];
  const transmit = (w) => (1 - w.weight) * w.transmittedOrScattered[band];
  el('lengths').innerHTML = mm('Surface height', (w) => w.surfacePoint[1]) +
    mm('Entry z', (w) => w.surfacePoint[2]) +
    mm('Bed x', (w) => w.bedHit[0]) + mm('Bed z', (w) => w.bedHit[2]) + mm('Bed height', (w) => w.bedHit[1]) +
    mm('Wet path', (w) => w.pathLength);
  el('budget').innerHTML = energy('Reflected', reflect) + energy('From below', transmit) +
    energy('Sum', (w) => reflect(w) + transmit(w)) + energy('Recorded', (_, rgb) => rgb[band]);
}
function diagram(readings) {
  const c = el('rays').getContext('2d');
  c.clearRect(0, 0, 1152, 274);
  const [first, second] = readings.map((r) => r.water);
  const far = Math.max(.04, -first.bedHit[1], -second.bedHit[1]);
  const scale = 155 / far, origin = first.surfacePoint;
  const range = Math.hypot(origin[0], origin[2]);
  const project = (p) => [
    480 + scale * ((p[0] - origin[0]) * origin[0] + (p[2] - origin[2]) * origin[2]) / range,
    96 - scale * p[1],
  ];
  function line(start, end, color, width) {
    c.beginPath();
    c.strokeStyle = color;
    c.lineWidth = width;
    c.moveTo(...start);
    c.lineTo(...end);
    c.stroke();
  }
  for (const [index, w] of [first, second].entries()) {
    const entry = project(w.surfacePoint), hit = project(w.bedHit);
    const slope = range / rig.optics.env.eye;
    const incident = [origin[0], -rig.optics.env.eye, origin[2]];
    const dot = incident.reduce((s, v, i) => s + v * w.normal[i], 0);
    const reflected = incident.map((v, i) => v - 2 * dot * w.normal[i]);
    const reflectedSlope = (reflected[0] * origin[0] + reflected[2] * origin[2]) / (range * reflected[1]);
    c.setLineDash(index ? [] : [9, 6]);
    line([0, entry[1]], [1152, entry[1]], '#708e96', 2);
    const ray = index ? '#163f5c' : '#7093a6';
    line([entry[0] - entry[1] * slope, 0], entry, ray, 3);
    line(entry, hit, ray, 4);
    line(entry, [entry[0] + entry[1] * reflectedSlope, 0], '#a34e34', 3);
    c.fillStyle = ray;
    c.beginPath();
    c.arc(...hit, 6, 0, Math.PI * 2);
    c.fill();
  }
  c.setLineDash([]);
}
function safe(fn) {
  return () => {
    try {
      return fn();
    } catch (error) {
      showError(error);
    }
  };
}
el('level').oninput = el('power').oninput = safe(measure);
el('profile').onchange = safe(changeSeat);
el('band').onchange = safe(table);
if (new URLSearchParams(location.search).has('dev')) {
  globalThis.study = {
    get rig() {
      return rig;
    },
    changeSeat,
    measure,
  };
}
safe(changeSeat)();
