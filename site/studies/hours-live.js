// A fresh calculation. Keep just the last source observation and the new
// pair in memory. No storage, readback from the page or advance on demand
// from any of the individual hands.
import { GPU } from '../gpu.js';
import { World } from '../world.js';
import { Optics } from '../optics.js';
import { Painter } from '../painter.js';
import { paintOptions } from '../instrument.js';
import { getProfile } from '../profiles.js';
import { settingsFrom } from '../settings.js';
import { Sitting } from './hours-clock.js';

export class Morning {
  constructor(canvas, id, workshops) {
    const { width, height } = canvas;
    if (width !== 640 || height !== 420) throw Error('Use the recorded format');
    const options = settingsFrom(getProfile(id));
    this.gpu = new GPU(canvas);
    try {
      this.world = new World(options);
      this.optics = new Optics(this.gpu, this.world, width, height, options);
      const p = this.painter = new Painter(this.gpu, width, height, paintOptions(options));
      this.publicFilm = p.film;
      const opening = [];
      this.world.prepare((dt) => opening.push(this.observe(dt, opening.length)));
      this.films = workshops.map(([t, k]) => new Sitting(opening, t, k));
      this.frame = 0;
      this.last = opening.at(-1);
    } catch (e) {
      this.dispose();
      throw e;
    }
  }
  observe(dt, stage = -1) {
    const p = this.painter, light = this.optics.render(this.world);
    const impression = p.sample(light, p.expose(light, dt));
    this.publicFilm.apply(impression, dt, stage);
    return impression;
  }
  step() {
    if (this.frame === 960) return;
    const middle = this.observe(this.world.exposure());
    for (const film of this.films) film.span(this.last, middle);
    this.last = this.observe(this.world.exposure());
    this.frame += 2;
    if (this.frame === 900) this.departure = this.films.map((f) => f.workshop.ledger());
  }
  show(index, ctx) {
    const p = this.painter;
    if (index === 3) p.reference(this.optics.light);
    else {
      p.film = index === 4 ? this.publicFilm : this.films[index].workshop.studio;
      p.show();
    }
    ctx.drawImage(this.gpu.gl.canvas, 0, 0);
    if (this.gpu.gl.getError()) throw Error('The graphics context is unavailable');
  }
  dispose() {
    this.gpu.dispose();
  }
}
