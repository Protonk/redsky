import { GPU } from '../gpu.js';
import { World } from '../world.js';
import { Optics } from '../optics.js';
import { Painter } from '../painter.js';
import { paintOptions } from '../instrument.js';
import { settingsFrom } from '../settings.js';
import { getProfile } from '../profiles.js';
import { obstacle, ridge } from './ridge.js';
import { RidgeLight } from './ridge-light.js';

export const dates = [0, 6, 20, 60];
export const labels = {
  column: 'Gallery',
  open: 'Open sky',
  shade: 'Sun blocked',
  ridge: 'Rock behind us',
  air: 'Wind over rock',
};
export function variation(name, height = 64, distance = 42) {
  if (!Object.hasOwn(labels, name)) throw RangeError('Unknown section');
  return {
    name,
    section: ridge(name === 'column' || name === 'open' ? 0 : height, distance),
    loss: name === 'shade' ? 0 : .8,
    reach: 360,
  };
}

// The fixed-air comparisons actually share one advancing world. The
// obstruction in the second world has been there since before spin-up.
// Each plate has its own meter, brush history and continuing film.
export class RidgeVisit {
  constructor(canvas, choices) {
    const { width, height } = canvas;
    const options = settingsFrom(getProfile('the-ledge'));
    const gpu = this.gpu = new GPU(canvas);
    try {
      const control = new World(options);
      this.air = new RidgeLight(gpu);
      this.optics = new Optics(gpu, control, width, height, { ...options, lowerAir: this.air });
      this.rooms = choices.map((choice) => {
        const world = choice.name === 'air'
          ? new World({ ...options, solid: obstacle(choice.section) })
          : control;
        const optics = choice.name === 'column'
          ? new Optics(gpu, control, width, height, options)
          : this.optics;
        const light = gpu.target(width, height, optics.light.fmt);
        const painter = new Painter(gpu, width, height, paintOptions(options));
        return { choice, world, optics, light, painter };
      });
      this.worlds = [...new Set(this.rooms.map((r) => r.world))];
      for (const world of this.worlds) {
        let stage = 0;
        world.prepare((dt) => this.look(world, dt, stage++));
      }
      this.frame = 0;
    } catch (e) {
      this.dispose();
      throw e;
    }
  }
  render(room) {
    const { world, optics, light, choice } = room;
    if (optics.lowerAir) this.air.set(choice.section, choice.reach, choice.loss);
    optics.light = light;
    optics.render(world);
  }
  look(world, dt, stage = -1) {
    for (const room of this.rooms) {
      if (room.world !== world) continue;
      this.render(room);
      const { painter, light } = room;
      const samples = painter.sample(light, painter.expose(light, dt));
      painter.film.apply(samples, dt, stage);
    }
  }
  step() {
    for (const w of this.worlds) this.look(w, w.exposure());
    this.frame++;
  }
  show(room, light) {
    if (light) room.painter.reference(room.light);
    else room.painter.show();
    if (this.gpu.gl.getError()) throw Error('Could not display the section');
    return this.gpu.gl.canvas;
  }
  dispose() {
    this.gpu.dispose();
  }
}
