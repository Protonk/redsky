import { Film } from '../paint.js';
import { layer, reflectance } from '../palette.js';

const buff = [.84, 0, 0, .15, 0, 0, .01, 0];
const slate = [.28, 0, 0, 0, .08, .42, .22, 0];
const lake = [.12, 0, .03, 0, .85, 0, 0, 0];

// Horizontal sections through a charged flat brush. Each tuft has its own
// load. The handle sets their common motion and transverse pressure profile.
export function swatch(wait = 0, stage = 3) {
  const w = 96, h = 23, f = new Film(w, h);
  const paint = (mix, amount, ratio) => {
    for (let i = 0; i < f.n; i++) {
      if (i % 6 === 0) f.dip(mix, amount * 6, ratio);
      f.contact(i, 128, 0, amount);
    }
    f.lift();
  };
  paint(buff, .42, .55);
  f.rest(480);
  const charge = [], middle = Math.floor(h / 2);
  for (let y = 1; y < h - 1; y++) {
    const profile = Math.sqrt(1 - ((y - middle) / middle) ** 2);
    const row = y * w;
    f.dip(slate, 7.6 * profile, .65);
    for (let x = 5; x < w - 2; x++) {
      if (y === middle) charge.push(f.loaded);
      f.contact(row + x, 128, .6, .145 * f.tooth[row + x]);
    }
    f.lift();
  }
  f.rest(wait);
  const before = f.picked;
  if (stage >= 2) {
    for (let y = 6; y <= 16; y++) {
      const p = 1 - ((y - middle) / 6) ** 2;
      f.dip(slate, 0);
      for (let x = 18; x < w - 2; x++) f.contact(y * w + x, 128, p, .115 * f.loaded);
      f.lift();
    }
  }
  if (stage >= 3) {
    f.rest(480);
    // A transparent pass runs across both the bare undercoat and the blue.
    for (let x = 31; x < 76; x++) {
      f.dip(lake, 1.15, 3.8);
      for (let y = 0; y < h; y++) f.contact(y * w + x, 255, .35, .05);
      f.lift();
    }
  }
  const section = Array.from({ length: w }, (_, x) => {
    const i = middle * w + x;
    return { mm: x, set: f.dry[i] * 50, wet: f.mobile[i] * 50, brush: (charge[x - 5] ?? 0) * .05 };
  });
  return { film: f, section, pickup: (f.picked - before) * .05 };
}

// Equal-volume solutions of the three K/S constraints for grey 60
// plus the volume constraint. Pigment order is the order of the palette.
const greys = [
  [.0334596627443008, 0, 0, .39807906175415314, .30243240626718004, 0, .2660288692343661, 0],
  [.22134815333194036, 0, .32794505698331483, 0, 0, .45052846072666225, 0, .00017832895808246558],
];
export function drawdowns(white = 0) {
  const rgb = (r) => Array.from(r, (x) => Math.round(255 * x ** (1 / 2.1)));
  return greys.map((m) => {
    const mixture = m.slice();
    mixture[0] += white;
    const over = (bg, um) =>
      rgb(layer(mixture.map((x) => x * um / (50 * 1.55 * (1 + white))), 0, [bg, bg, bg], 0, []));
    return {
      mixture,
      opaque: rgb(reflectance(mixture)),
      black: over(.012, 5),
      white: over(.86, 5),
      thickBlack: over(.012, 40),
      thickWhite: over(.86, 40),
    };
  });
}
