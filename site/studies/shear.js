import { clock, fastMean, slowMean, surfaceMean } from '../vendor/motion.js';
import { amplitudes } from '../vendor/reading.js';
import { columnRate } from '../pool.js';

// One quarter-period. Depth z increases DOWN, the canvas ordinate increases
// up. The two equal halves initially carry +35 and -35 mm/s. No further kicks.
export const depth = .16;
const k = Math.PI / (2 * depth);

export function coast(seconds, reverse = false) {
  const m = 0, s = reverse ? -.035 : .035;
  const t = clock(columnRate, seconds, depth);
  const first = slowMean(t), third = fastMean(t);
  const { a, b } = amplitudes(m, s);
  return {
    travel(z) {
      // Same generated reconstruction as the surface, with the two
      // integrated modes evaluated at depth. See Bearing.attained.
      return seconds * surfaceMean(first * Math.cos(k * z), third * Math.cos(3 * k * z), m, s);
    },
    slope(z) {
      return -seconds * k * (a * first * Math.sin(k * z) + 3 * b * third * Math.sin(3 * k * z));
    },
  };
}

// A thin section against a uniform warm lamp. A dark, narrow central
// thread and two weaker washes of the same dye. No diffusion or scattering.
// Only horizontal offsets enter this calculation. The observer keeps slope.
export function transmit(light, width, height, flow) {
  const pitch = depth / height;
  const bell = (r) => Math.exp(-.5 * r * r);
  for (let j = 0; j < height; j++) {
    const shift = flow.travel((height - j - .5) * pitch);
    for (let i = 0, p = 4 * j * width; i < width; i++, p += 4) {
      const x = 1000 * ((i + .5 - width / 2) * pitch - shift);
      const dye = 3.7 * bell(x / 2) + .55 * bell((x + 12) / 5) + .24 * bell((x - 11) / .8);
      light[p] = .004 * Math.exp(-1.6 * dye);
      light[p + 1] = .0035 * Math.exp(-.78 * dye);
      light[p + 2] = .0027 * Math.exp(-.34 * dye);
      light[p + 3] = 1;
    }
  }
  return light;
}
