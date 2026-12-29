import { Painter } from '../painter.js';
import { Bearings } from '../bearing.js';
import { header } from '../gl/screen.js';

// Two separate stocks, heads, memories and films. One meter and one
// original impression. Turning the hand cannot change the colour request.
export class Pair {
  constructor(gpu, width, height, options) {
    this.point = new Painter(gpu, width, height, options);
    this.bundle = new Painter(gpu, width, height, options);
    const { w, h } = this.point;
    this.bearings = new Bearings(w, h);
    this.sites = gpu.target(w, h);
    this.program = gpu.program(
      header + `
      uniform sampler2D light;
      void main(){frag=texture(light,uv);}
    `,
    );
  }
  read(light, exposure) {
    const { point, bearings, program, sites } = this;
    const { gpu } = point;
    const original = point.sample(light, exposure);
    gpu.draw(program, sites, { light });
    this.samples = [original, bearings.turn(gpu.read(sites), original)];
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
