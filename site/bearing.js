// A second reading of the light. One linear RGB sample per square site,
// rows from the bottom. Only the axis of a proposed stroke can change.
// The colours gathered by Painter.sample stay exactly as they were.

// Sum outer products before taking an angle. The two sides of a dark
// stripe then contribute to the same axis. The fourth entry measures the
// local intensity scale so the strength test is independent of exposure.
function gradients(light, w, h, out) {
  for (let y = 0, p = 0; y < h; y++) {
    for (let x = 0; x < w; x++, p += 4) {
      const left = x ? p - 4 : p, right = x + 1 < w ? p + 4 : p;
      const down = y ? p - 4 * w : p, up = y + 1 < h ? p + 4 * w : p;
      let xx = 0, xy = 0, yy = 0, energy = 0;
      for (let c = 0; c < 3; c++) {
        const dx = light[right + c] - light[left + c], dy = light[up + c] - light[down + c];
        xx += dx * dx;
        xy += dx * dy;
        yy += dy * dy;
        energy += light[p + c] ** 2;
      }
      out[p] = xx;
      out[p + 1] = xy;
      out[p + 2] = yy;
      out[p + 3] = energy;
    }
  }
}

// Separable tent, weights 1 2 3 4 3 2 1. Truncate at the canvas edges.
// A common factor in all four sums cancels in both tests.
function gather(from, into, rows, columns, stride, step) {
  for (let i = 0; i < rows; i++) {
    for (let j = 0, p = i * stride; j < columns; j++, p += step) {
      let a = 0, b = 0, c = 0, e = 0;
      const end = Math.min(3, columns - j - 1);
      for (let k = Math.max(-3, -j); k <= end; k++) {
        const q = p + step * k, weight = 4 - Math.abs(k);
        a += weight * from[q];
        b += weight * from[q + 1];
        c += weight * from[q + 2];
        e += weight * from[q + 3];
      }
      into[p] = a;
      into[p + 1] = b;
      into[p + 2] = c;
      into[p + 3] = e;
    }
  }
}

export class Bearings {
  constructor(w, h) {
    this.w = w;
    this.h = h;
    this.tensor = new Float32Array(4 * w * h);
    this.rows = new Float32Array(4 * w * h);
    this.accepted = new Uint8Array(w * h);
  }
  turn(light, samples) {
    const { w, h, tensor, rows, accepted } = this;
    if (light.length !== tensor.length || samples.length !== tensor.length) {
      throw RangeError('Expected one light reading and one impression per site');
    }
    gradients(light, w, h, tensor);
    gather(tensor, rows, h, w, 4 * w, 4);
    gather(rows, tensor, w, h, 4, 4 * w);
    const trial = samples.slice();
    for (let i = 0, p = 0; i < accepted.length; i++, p += 4) {
      const a = tensor[p], b = tensor[p + 1], c = tensor[p + 2];
      const trace = a + c, difference = c - a;
      // Require 2% relative RMS change and at least 3:1 contrast energy
      // across vs along. Otherwise defer to the existing hand.
      const strong = trace > .02 ** 2 * tensor[p + 3];
      accepted[i] = strong && difference ** 2 + 4 * b ** 2 >= .25 * trace ** 2;
      if (!accepted[i]) continue;
      const angle = .5 * Math.atan2(-2 * b, difference);
      trial[p + 3] = Math.round(255 * (.5 + angle / Math.PI));
    }
    return trial;
  }
}
