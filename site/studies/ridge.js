// A triangular cross-section extruded along x. Its seaward foot must
// stay behind z = 0, even in the reverse projection used for the pool.
import { coastGrid } from '../inshore.js';

export const halfWidth = 28;
export function ridge(height, distance) {
  if (
    !Number.isFinite(height) || height < 0 || height > 120 ||
    !Number.isFinite(distance) || distance <= halfWidth
  ) throw RangeError('Ridge outside section');
  return { height, distance };
}

export function crest(section, z) {
  return section.height * Math.max(0, 1 - Math.abs(z + section.distance) / halfWidth);
}

// In front of the foot, the crest is the only possible high point
// on the path to a sun above and behind the eye.
export function shadow(section, z, sun) {
  if (sun[2] >= 0) return -Infinity;
  return section.height + (z + section.distance) * sun[1] / sun[2];
}

export function obstacle(section) {
  const { n, h, dx, dy } = coastGrid;
  if (section.distance + halfWidth > n * dx / 2) throw RangeError('Ridge outside coastal air');
  return Uint8Array.from({ length: n * n * h }, (_, i) => {
    const z = (Math.floor(i / n) % n - (n - 1) / 2) * dx;
    const y = (Math.floor(i / (n * n)) + .5) * dy;
    return Number(y < crest(section, z));
  });
}
