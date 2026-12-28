import { blend, edge as grade, mapped, shelf, tint } from './survey.js';
import { clamp, mix, noise } from './math.js';

// Heights relative to the pool. One relief for the solver, refraction and the visible rim.
export function coast(seed) {
  const n = noise(seed + 731);
  const stones = [
    [-0.32, 3.15, 0.32, 0.21, 0.24],
    [0.02, 3.11, 0.12, 0.13, 0.17],
    [0.58, 2.75, 0.36, 0.19, 0.23],
    [0.92, 2.98, 0.15, 0.12, 0.18],
    [1.34, 3.48, 0.39, 0.3, 0.36],
    [-0.92, 3.8, 0.44, 0.22, 0.24],
    [-0.98, 3.41, 0.15, 0.19, 0.18],
    [0.2, 3.8, 0.23, 0.16, 0.16],
  ];
  function edge(x, z) {
    const r = (x - 0.08) / 1.96, s = (z - 3.49 - 0.14 * x) / 1.09;
    return r * r + s * s - 1 + 0.27 * n(3 * x, 3.8 * z) + 0.14 * n(x * 8, z * 9) + 0.05 * n(x * 20, z * 23);
  }
  function height(x, z) {
    const a = x + 0.46 * z, b = z - 0.22 * x;
    const d = edge(x, z);
    const rock = 0.55 * n(a * 1.4, b * 2.3) + 0.27 * n(a * 2.6, b * 4.6) + 0.14 * n(7 * a, 10 * b) +
      0.06 * n(19 * a, 24 * b);
    const shelf = 0.105 + 0.14 * n(x * 0.8, z) + 0.33 * rock;
    const ledge = shelf + 0.062 * Math.abs(x) * clamp((d - 0.65) * 1.3) -
      0.74 * clamp((z - 4.8 - 0.08 * x) / 1.7);
    const outcrops = -0.77 + 0.61 * n(x * 0.39, z * 0.67) + 0.43 * rock + 0.11 * n(x * 0.72, z * 2.83);
    const beach = Math.max(ledge - 0.35 * clamp(z - 6), outcrops);
    const surround = beach - 0.24 * Math.max(0, z - 9.1);
    if (d < 1.2) {
      let floor = -0.24 + 0.08 * rock + 0.09 * n(x * 1.1, z * 1.7);
      for (const [cx, cz, rx, rz, h] of stones) {
        const r = ((x - cx) / rx) ** 2 + ((z - cz) / rz) ** 2;
        if (r < 1) floor += h * Math.sqrt(1 - r);
      }
      const basin = Math.max(floor, Math.min(Math.max(shelf, 0.056 + 0.043 * rock), 0.42 * d));
      const t = clamp((d - .16) / 1.04);
      return mix(basin, surround, t * t * (3 - 2 * t));
    }
    return surround;
  }
  function sample(x, z) {
    const y = height(x, z);
    const seam = n(x * 1.7 + z * .46, y * 7 - x * 1.6 + z * 3.7);
    const grain = n(x * 2, z * 3) + .5 * n(x * 8, z * 9) + .27 * n(x * 19, z * 27);
    const stone = blend([.064, .058, .079], [.31, .22, .151], grade(-.74, .92, grain));
    return [y, tint(stone, .88 + .2 * seam + .65 * grade(.73, .96, seam))];
  }
  function material(m) {
    if (m < 0) return tint([.107, .074, .062], -m);
    if (m > 1.94) return tint([.12, .1, .088], m - 1.8);
    return tint([.067, .114, .089], m, .26);
  }
  return { height, edge, n, ...mapped(shelf, sample, material, height(0, .5)) };
}
