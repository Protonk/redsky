import { waterIndex } from '../immersion.js';

// For a flat interface, both segments lie in the vertical section
// through the eye and the mark. The two sines vary in opposite
// directions. Solve for the horizontal distance from mark to exit.
export function crossing(distance, depth, height, n = waterIndex) {
  if (!(distance > 0 && depth > 0 && height > 0 && n > 0)) throw RangeError('Invalid water section');
  let a = 0, b = distance;
  for (let i = 0; i < 48; i++) {
    const s = (a + b) / 2, t = distance - s;
    if (n * s / Math.hypot(s, depth) > t / Math.hypot(t, height)) b = s;
    else a = s;
  }
  return (a + b) / 2;
}

// Cut the triangulated survey at every grid edge, including the
// diagonals. Between cuts both ground and paths are piecewise linear.
// This is a check on the image, independent of its projection shader.
export function section(terrain, eye, [x, z]) {
  const { origin, pitch, count, at } = terrain;
  const [east, height, north] = eye;
  const dx = east - x, dz = north - z, distance = Math.hypot(dx, dz);
  const u = (x - origin[0]) / pitch, v = (z - origin[1]) / pitch;
  const du = dx / pitch, dv = dz / pitch;
  const edges = [0, 1];
  for (const [a, b] of [[u, du], [v, dv], [u + v, du + dv]]) {
    for (let j = Math.floor(Math.min(a, a + b)) + 1; j < Math.max(a, a + b); j++) {
      edges.push((j - a) / b);
    }
  }
  function bed(f) {
    const a = u + du * f, b = v + dv * f;
    const i = Math.floor(a), j = Math.floor(b);
    if (i < 0 || j < 0 || i >= count - 1 || j >= count - 1) throw RangeError('Outside the rock survey');
    const p = a - i, q = b - j;
    if (p + q <= 1) return (1 - p - q) * at(i, j) + p * at(i + 1, j) + q * at(i, j + 1);
    return (p + q - 1) * at(i + 1, j + 1) + (1 - p) * at(i, j + 1) + (1 - q) * at(i + 1, j);
  }
  const depth = -bed(0);
  const exit = crossing(distance, depth, height);
  edges.push(exit / distance);
  const profile = [];
  for (const f of edges.sort((a, b) => a - b)) {
    const s = distance * f, y = bed(f);
    const prev = profile.at(-1);
    if (prev && s - prev[0] < 1e-10) continue;
    if (prev && prev[1] * y < 0) {
      profile.push([prev[0] + (s - prev[0]) * prev[1] / (prev[1] - y), 0]);
    }
    profile.push([s, y]);
  }
  function check(bend) {
    let margin = Infinity, visible = true;
    for (const [s, y] of profile) {
      if (s === 0) continue;
      const through = bend
        ? (s < exit ? depth * (s / exit - 1) : height * (s - exit) / (distance - exit))
        : (height + depth) * s / distance - depth;
      if (through <= y) visible = false;
      if (y >= 0) margin = Math.min(margin, through - y);
    }
    return { margin, visible };
  }
  return { profile, height, distance, depth, exit, dry: check(false), still: check(true) };
}
