import { clamp, mix } from './math.js';

// Model-side materials, linear diffuse reflectance with a translucency
// fraction for thin plant tissue. No light, camera or paint enters here.
export function tint(colour, amount, thin = 0) {
  return [colour[0] * amount, colour[1] * amount, colour[2] * amount, thin];
}
export function blend(a, b, t) {
  const f = clamp(t);
  return [mix(a[0], b[0], f), mix(a[1], b[1], f), mix(a[2], b[2], f), 0];
}
export function edge(a, b, x) {
  const f = clamp((x - a) / (b - a));
  return f * f * (3 - 2 * f);
}

// Regular samples in near metres, then quadratic spacing. The half width
// grows with depth and/or the excess over linear spacing. Both charts
// have the same forward and inverse maps, including their Jacobian.
export const shelf = Object.freeze([0, .025, 320, 36 / 192 ** 2, 8, 0, 40 / 36]);
export const coastRange = Object.freeze([90, .625, 0, 2470 / 512 ** 2, 144, 1.6, 0]);

export function section(chart, j) {
  const [start, step, knee, accel, base, growth, flare] = chart;
  const extra = accel * Math.max(0, j - knee) ** 2;
  const depth = step * j + extra;
  return [start + depth, base + growth * depth + flare * extra];
}
// Model the basin by its signed boundary, or explicitly give an empty
// domain. Publish the surveyed depth interval before allocating any grid.
export function mapped(chart, sample, material, datum) {
  return {
    datum,
    range: [section(chart, 0)[0], section(chart, 512)[0]],
    survey: () => survey(chart, sample, material),
  };
}

export function survey(chart, sample, colour) {
  const relief = new Float32Array(513 * 513 * 4);
  const matter = new Uint8Array(relief.length);
  const rows = Array.from({ length: 513 }, (_, j) => section(chart, j));
  for (let j = 0; j <= 512; j++) {
    const [z, half] = rows[j];
    for (let i = 0; i <= 512; i++) {
      const k = (i + 513 * j) * 4;
      const [altitude, rock] = sample((i - 256) * half / 256, z);
      relief[k] = altitude;
      for (let band = 0; band < 3; band++) {
        matter[k + band] = Math.round(255 * clamp(rock[band]));
      }
    }
  }
  for (let j = 0; j <= 512; j++) {
    const low = Math.max(0, j - 1), high = Math.min(512, j + 1);
    const dz = rows[high][0] - rows[low][0];
    const spread = rows[high][1] - rows[low][1];
    for (let i = 0; i <= 512; i++) {
      const left = Math.max(0, i - 1), right = Math.min(512, i + 1);
      const k = 4 * (i + 513 * j);
      const dx = (right - left) * rows[j][1] / 256;
      const nx = (relief[4 * (left + 513 * j)] - relief[4 * (right + 513 * j)]) / dx;
      const dzHeight = relief[4 * (i + 513 * low)] - relief[4 * (i + 513 * high)];
      relief[k + 1] = nx;
      relief[k + 2] = (dzHeight - nx * (i - 256) * spread / 256) / dz;
    }
  }
  // Model coordinates on the mesh reference a sampled strip of materials.
  const samples = 2048;
  const finishes = new Float32Array(samples * 4);
  for (let i = 0; i < samples; i++) {
    const value = colour((i + .5) * 16 / samples - 4);
    for (let k = 0; k < 4; k++) {
      finishes[i * 4 + k] = clamp(value[k]);
    }
  }
  return { relief, matter, finishes, depthChart: chart.slice(0, 4), widthChart: chart.slice(4) };
}

// A distant strip of solid terrain. It participates in both depth passes.
export function ridge(point, depth, height, finish) {
  let last;
  for (let i = -480; i <= 480; i++) {
    const slope = i / 300;
    const h = height(slope);
    const top = [slope * depth, h, depth, finish, 0, 0];
    const bottom = [slope * depth, -3, depth, finish, 0, 0];
    if (last) {
      point(...last.top);
      point(...last.bottom);
      point(...top);
      point(...last.bottom);
      point(...bottom);
      point(...top);
    }
    last = { top, bottom };
  }
}
