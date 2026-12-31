import { clamp, mix } from '../base/math.js';

// x right, z seaward, y up. Cubic cells with periodic sides and rigid lids.
// Velocities in m/s, temperature perturbation in K, both water fields in g/kg.
export const N = 44, H = 20, dx = 450, interval = 4;
export const plane = N * N, size = H * plane;
export const field = () => new Float32Array(size);
export const saturation = (y, temp, surface = 14) => {
  const T = surface - 0.0064 * y + temp;
  return 380160 / (101325 * Math.exp(-y / 8190)) * Math.exp(17.67 * T / (T + 243.5));
};
// Far-field total-water target as a fraction of saturation. Height in metres.
// The same column initializes both air experiments and feeds their open boundaries.
export function sounding(height) {
  const layer = (centre, width) => Math.exp(-(((height - centre) / width) ** 2));
  return .66 + .36 * layer(990, 517.5) + .36 * layer(3015, 1080) + .42 * layer(7425, 652.5);
}
export function phase(y, temp, vapor, water, dt, surface = 14) {
  const qs = saturation(y, temp, surface);
  // Approximate thermal feedback during saturation adjustment.
  return Math.max(-water, (vapor - qs) * (1 - Math.exp(-dt / 11)) / (1 + 0.17 * qs));
}

// Backtrace the first 'count' fields with the same trilinear stencil.
// Both instruments use it for velocity. The earlier one also uses it for scalars.
export function backtrace(a, b, i, x, z, j, count) {
  const f = interval / dx;
  const X = (x - f * a[0][i] + N) % N,
    Z = (z - f * a[1][i] + N) % N,
    Y = clamp(j - f * a[2][i], 0, H - 1.00001);
  const l = X | 0, m = Z | 0, n = Y | 0, h = X - l, k = Z - m, g = Y - n;
  const i0 = l + N * m + n * plane, i1 = i0 + (l === N - 1 ? 1 - N : 1);
  const iz = m === N - 1 ? N - plane : N, i2 = i0 + iz, i3 = i1 + iz;
  for (let q = 0; q < count; q++) {
    const s = a[q];
    b[q][i] = mix(
      mix(mix(s[i0], s[i1], h), mix(s[i2], s[i3], h), k),
      mix(mix(s[i0 + plane], s[i1 + plane], h), mix(s[i2 + plane], s[i3 + plane], h), k),
      g,
    );
  }
}
