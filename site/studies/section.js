import { LightField } from '../light-field.js';
import { clamp, mix } from '../math.js';
import { ds, nx, nz } from '../pool.js';
import { settingsFrom } from '../settings.js';
import { getProfile } from '../profiles.js';
import { World } from '../world.js';

// A held section across the wet crown of the low stone. Coordinates in m.
export const left = -.65, span = 1.6, z = 5.225;
export const speed = .00125, duration = 50;
// Pope & Fry (1997), table 3, at 650, 550 and 450 nm. The alternative
// removes the production pool's extinction without its fill approximation.
export const losses = { clear: [.340, .0565, .00922], pool: [2.8, 1.68, 1.39] };

export function opening() {
  const world = new World(settingsFrom(getProfile('the-ledge')));
  world.prepare();
  return world;
}

function sample(w, h, x, y, read) {
  const u = clamp(x, 0, w - 1), v = clamp(y, 0, h - 1);
  const i = Math.min(w - 2, Math.floor(u)), j = Math.min(h - 2, Math.floor(v)), k = i + j * w;
  return mix(mix(read(k), read(k + 1), u - i), mix(read(k + w), read(k + w + 1), u - i), v - j);
}

// The in-plane component of the normal used by tide() in gl/water.js.
// Use the signed displacement of the short waves from the actual pool.
function slope(pool, x) {
  const read = (a, xx = x) =>
    sample(nx, nz, (xx - pool.shift[0] + 2.56) / ds - .5, (z - pool.shift[1] - 2) / ds - .5, (i) => a[i]);
  const depth = read(pool.depth);
  const x0 = x - read(pool.driftX), z0 = z - read(pool.driftZ);
  const f = clamp((depth - .025) / .085), taper = f * f * (3 - 2 * f);
  let s = (read(pool.eta, x + .047) - read(pool.eta, x - .047)) / .094;
  const modes = pool.ripples;
  for (let k = 0; k < modes.length; k += 4) {
    s += modes[k] * modes[k + 2] * taper * Math.sin(x0 * modes[k] + z0 * modes[k + 1] + modes[k + 3]);
  }
  return Math.atan(s);
}

// Bilinear read of the painting's own near survey. The regular part
// of the Ledge chart is 31.25 by 25 mm. Studies VI and VII share it.
export function shelfSample({ relief, matter, depthChart, widthChart }, x, z) {
  const row = (z - depthChart[0]) / depthChart[1];
  if (row < 0 || row > depthChart[2] || Math.abs(x) > widthChart[0] || widthChart[1] !== 0) {
    throw RangeError('Section outside the regular shelf');
  }
  const at = (read) => sample(513, 513, 256 + 256 * x / widthChart[0], row, read);
  return [
    at((k) => relief[4 * k]),
    [0, 1, 2].map((b) => at((k) => matter[4 * k + b]) / 255),
  ];
}

export function section(world, width) {
  const bed = [], albedo = [], tilt = [];
  const spacing = span / width;
  for (let i = 0; i < width; i++) {
    const x = left + (i + .5) * spacing;
    const [height, colour] = shelfSample(world.terrain, x, z);
    bed.push(height);
    albedo.push(...colour);
    tilt.push(slope(world.pool, x));
  }
  return { width, height: width / 4, level: width / 8, spacing, bed, albedo, tilt };
}

// Average the measured radiance over each planar projected aperture.
// Integrated incoming energy is independent of spatial and angular pitch.
export function incident(record, bins) {
  const n = record.samples.length / 3;
  if (!Number.isInteger(n / bins) || !n) throw RangeError('Incompatible sky record');
  const source = new Float64Array(3 * bins);
  for (let i = 0; i < n; i++) {
    const a = Math.PI * i / n, b = Math.PI * (i + 1) / n;
    const weight = .5 * (Math.cos(a) - Math.cos(b));
    const j = 3 * Math.floor(i * bins / n);
    for (let k = 0; k < 3; k++) source[j + k] += weight * record.samples[3 * i + k];
  }
  return source;
}

export function sitting(
  world,
  record,
  { width = 128, bins = 16, medium = 'clear', flat = false, grey = false, air = .2 } = {},
) {
  if (record.seed !== world.seed || !Object.hasOwn(losses, medium)) throw Error('Mismatched exposure');
  const cut = section(world, width);
  // A different entrance plane changes travel in air. Keep it
  // aligned with the grid and leave the bottom and waterline fixed.
  const rows = Math.round(air / cut.spacing);
  if (!Number.isFinite(air) || Math.abs(rows * cut.spacing - air) > 1e-10) {
    throw RangeError('Unresolved sky height');
  }
  cut.height = cut.level + rows;
  if (flat) cut.tilt.fill(0);
  if (grey) {
    const a = cut.albedo;
    for (let i = 0; i < 3 * width; i += 3) {
      const value = .27 * a[i] + .62 * a[i + 1] + .11 * a[i + 2];
      a.fill(value, i, i + 3);
    }
  }
  const field = new LightField({ ...cut, bins, index: 1.333, loss: losses[medium] });
  const incoming = incident(record, bins);
  const seconds = field.travel / speed;
  const steps = duration / seconds;
  if (!Number.isInteger(steps)) throw RangeError('Exposure must end at a step boundary');
  const pulse = incoming.map((x) => x / steps);
  function step() {
    field.step(field.ticks < steps ? pulse : null);
  }
  return { field, cut, seconds, step };
}
