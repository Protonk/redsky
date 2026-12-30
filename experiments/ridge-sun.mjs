// CPU comparison of the lower-air multiplier in gl/marine.js (before GPU
// texture rounding). There are no solids, high clouds, clear air, diffuse
// terms, waves, exposure or paint in these readings. The sampling points
// are 10 cm above the undisturbed water at every wet cell centre.
import { World } from '../site/world.js';
import { settingsFrom } from '../site/settings.js';
import { getProfile } from '../site/profiles.js';
import { clamp, mix } from '../site/math.js';
import { coastGrid } from '../site/inshore.js';
import { dz, levels, side, spacing } from '../site/marine.js';
import { ds, nx } from '../site/pool.js';

// Sample a cell-centred field at physical coordinates. The offshore
// texture wraps horizontally. Only query the local field within 98 m.
// The first component is extinction. Use the second (integrated depth)
// only for the gallery estimate in the lowest half cell.
function grid(data, n, depth, dx, dy, tail) {
  return (x, y, z, channel = 0) => {
    const u = x / dx + (n - 1) / 2,
      v = z / dx + (n - 1) / 2,
      t = clamp(y / dy - .5, 0, depth - 1);
    const i = Math.floor(u), j = Math.floor(v), k = Math.floor(t);
    function get(a, b, c) {
      const at = (a + n) % n + n * ((b + n) % n + n * Math.min(depth - 1, c));
      return data[2 * at + channel];
    }
    function plane(l) {
      return mix(
        mix(get(i, j, l), get(i + 1, j, l), u - i),
        mix(get(i, j + 1, l), get(i + 1, j + 1, l), u - i),
        v - j,
      );
    }
    return mix(plane(k), plane(k + 1), t - k) *
      Math.exp(-Math.max(0, y - dy * (depth - .5)) / tail);
  };
}
const world = new World(settingsFrom(getProfile('the-ledge')));
world.prepare();
const [shiftX, shiftZ] = world.pool.shift;
const points = world.pool.wet.map(
  (i) => [
    shiftX + ((i % nx) + .5) * ds - 2.56,
    .1,
    shiftZ + 2 + (Math.floor(i / nx) + .5) * ds,
  ],
);

function measure() {
  const { n, h, dx, dy } = coastGrid;
  const near = grid(world.local.volume(), n, h, dx, dy, dy * .5);
  const far = grid(world.fog.volume(), side, levels, spacing, dz, 54);
  const [sx, mu, sz] = world.sun.vector;
  function fog(x, y, z) {
    const f = clamp((Math.hypot(x, z) - 48) / 50);
    if (f === 1) return far(x, y, z);
    if (f === 0) return near(x, y, z);
    return mix(near(x, y, z), far(x, y, z), f * f * (3 - 2 * f));
  }
  const rows = points.map(([x, y, z]) => {
    const overhead = (near(x, y, z, 1) + near(x, y, z) * (dy * .5 - y)) / mu;
    // Integrate only as far as the specified horizontal distance.
    // This gives an upper bound on direct transmission if extended.
    // In the control the ray climbs through copies of the column here.
    function depth(range, step, control = false) {
      const length = range / Math.hypot(sx, sz);
      let tau = 0;
      for (let r = 0; r < length; r += step) {
        const width = Math.min(step, length - r);
        const s = r + .5 * width;
        tau += width *
          fog(
            x + (control ? 0 : sx * s),
            y + mu * s,
            z + (control ? 0 : sz * s),
          );
      }
      return tau;
    }
    const reference = depth(240, .25);
    return {
      overhead: Math.exp(-overhead),
      to98: Math.exp(-depth(98, .25)),
      to240: Math.exp(-reference),
      to360: Math.exp(-depth(360, .25)),
      columnControl: Math.abs(overhead - depth(480, .5, true)),
      halfMetre: Math.abs(reference - depth(240, .5)),
      sixteenMetres: Math.abs(reference - depth(240, 16)),
    };
  });
  const sorted = (key) => rows.map((r) => r[key]).sort((a, b) => a - b);
  const median = (key) => sorted(key)[Math.floor(rows.length / 2)];
  const max = (key) => sorted(key).at(-1);
  console.log({
    seconds: world.ticks / 30,
    wetCells: points.length,
    sunDegrees: world.sun.angle,
    medianTransmission: {
      column: median('overhead'),
      sun98m: median('to98'),
      sun240m: median('to240'),
      sun360m: median('to360'),
    },
    samples16m: Math.ceil(240 / Math.hypot(sx, sz) / 16),
    maxAbsOpticalDepthError: {
      columnControl: max('columnControl'),
      halfMetre: max('halfMetre'),
      sixteenMetres: max('sixteenMetres'),
    },
    maxRelativeTransmissionErrorBound: Math.expm1(max('sixteenMetres')),
  });
}
for (const time of [0, 60, 138]) {
  while (world.ticks < time * 30) world.exposure();
  measure();
}
