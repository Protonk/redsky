// Independently integrate the two-stream equations by shooting. No
// hyperbolic functions, reflection coefficients or slab composition here.
import { albedo, asymmetry } from '../site/gl/streams.js';

function march(mu, depth, d, u, beam) {
  const same = .5 * (1 + asymmetry), p = .5 * (1 + asymmetry * Math.min(1, 2 * mu));
  function slope(t, x, y) {
    const b = beam * Math.exp(-t / mu);
    return [
      2 * (albedo * (same * x + (1 - same) * y) - x) + albedo * p * b,
      2 * (y - albedo * ((1 - same) * x + same * y)) - albedo * (1 - p) * b,
    ];
  }
  const n = Math.max(1, Math.ceil(depth * 24 / mu)), dt = depth / n;
  for (let i = 0; i < n; i++) {
    const t = i * dt;
    const [a, b] = slope(t, d, u);
    const [c, e] = slope(t + dt / 2, d + dt * a / 2, u + dt * b / 2);
    const [f, g] = slope(t + dt / 2, d + dt * c / 2, u + dt * e / 2);
    const [h, j] = slope(t + dt, d + dt * f, u + dt * g);
    d += dt * (a + 2 * c + 2 * f + h) / 6;
    u += dt * (b + 2 * e + 2 * g + j) / 6;
  }
  return [d, u];
}

export function cases() {
  const out = [];
  for (const mu of [.04, .25, .5, .83, 1]) {
    for (const depth of [0, .015, .5, 2, 6, 12]) {
      const response = march(mu, depth, 0, 1, 0)[1];
      // One channel per source. A unit diffuse sky, floor or collimated sun.
      const initial = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map(([sky, floor, beam]) => {
        const u = (floor - march(mu, depth, sky, 0, beam)[1]) / response;
        return [sky, u, beam];
      });
      const lower = initial.map((v) => march(mu, depth, ...v)[0]);
      const upper = initial.map((v) => v[1]);
      for (const f of [0, .13, .5, .91, 1]) {
        const at = initial.map((v) => march(mu, depth * f, ...v));
        out.push({
          args: [mu, depth, depth * f],
          expected: [at.map((x) => x[0]), at.map((x) => x[1]), lower, upper],
        });
      }
    }
  }
  return out;
}
