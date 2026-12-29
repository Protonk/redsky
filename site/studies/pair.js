import { Painter } from '../painter.js';

// Two separate stocks, heads, memories and films. One meter and one
// original impression. Turning the hand cannot change the colour request.
export class Pair {
  constructor(gpu, width, height, options) {
    this.point = new Painter(gpu, width, height, { ...options, bearing: 'point' });
    this.bundle = new Painter(gpu, width, height, { ...options, bearing: 'bundle' });
    this.bearings = this.bundle.bearings;
  }
  read(light, exposure) {
    const original = this.point.sample(light, exposure);
    this.samples = [original, this.bundle.turn(light, original)];
    this.exposure = exposure;
    this.light = light;
  }
  apply(dt, stage = -1) {
    this.point.film.apply(this.samples[0], dt, stage);
    this.bundle.film.apply(this.samples[1], dt, stage);
  }
  show(view) {
    if (view === 'light') this.point.reference(this.light, this.exposure);
    else if (view === 'point') this.point.show();
    else if (view === 'bundle') this.bundle.show();
    else throw RangeError('Unknown view');
  }
}
