import { passage } from './refraction.js';

export const waterIndex = 1.333;

// Approximate the change in scattering as the pores of a granular
// material fill. A fraction of the scattering is attributed to grain
// interfaces and scales with their normal-incidence Fresnel power.
// The remaining scattering and the absorption are held fixed.
export function scatteringRatio(saturation, grain = 1.55, fraction = .55) {
  if (
    !(saturation >= 0 && saturation <= 1 && grain > waterIndex && Number.isFinite(grain) &&
      fraction >= 0 && fraction <= 1)
  ) throw RangeError('Invalid pore medium');
  const power = (n) => ((grain - n) / (grain + n)) ** 2;
  return 1 - fraction * saturation * (1 - power(waterIndex) / power(1));
}

// Invert the opaque Kubelka–Munk relation with the changed S.
// Use the rationalised root, including the black and white limits.
export function soaked(dry, ratio) {
  if (!(dry >= 0 && dry <= 1 && ratio > 0 && ratio <= 1)) throw RangeError('Invalid rock');
  if (dry === 0 || ratio === 1) return dry;
  const x = (1 - dry) ** 2 / (2 * dry * ratio);
  return 1 / (1 + x + Math.sqrt(x * (x + 2)));
}

// A pair of horizontal planes, a Lambertian bed and uniform sky.
// Integrate over the water hemisphere. Its projected measure in 3D
// is d(sin² theta). Reciprocal transmission includes the solid angle
// change between air and water. Split exactly at the critical angle.
export function hemisphere(count = 128, n = waterIndex) {
  if (!Number.isInteger(count) || count < 1 || !(n >= 1 && Number.isFinite(n))) {
    throw RangeError('Invalid angular rule');
  }
  const critical = 1 / (n * n), terms = [];
  for (const [lo, hi] of [[0, critical], [critical, 1]]) {
    if (lo === hi) continue;
    const width = (hi - lo) / count;
    for (let i = 0; i < count; i++) {
      const s = lo + (i + .5) * width;
      const t = passage(n, 1, n * Math.sqrt(s));
      terms.push({ inward: width * t, turn: width * (1 - t), secant: 1 / Math.sqrt(1 - s) });
    }
  }
  return (depth, extinction) => {
    if (!(depth >= 0 && extinction >= 0 && Number.isFinite(depth + extinction))) {
      throw RangeError('Invalid path');
    }
    let sky = 0, back = 0;
    for (const { inward, turn, secant } of terms) {
      const a = Math.exp(-depth * extinction * secant);
      sky += inward * a;
      back += turn * a * a;
    }
    return { sky, back };
  };
}

// Response at the bed in radiance divided by n², relative to the sky.
// A final directional transmission is still required to reach the eye.
export function bedReturn(r, { sky, back }) {
  if (!(r >= 0 && r <= 1 && sky >= 0 && back >= 0 && back < 1 && sky + back <= 1 + 1e-12)) {
    throw RangeError('Invalid return');
  }
  return r * sky / (1 - r * back);
}
