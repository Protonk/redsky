import { attendLater } from '../absence.js';
import { GPU } from '../gpu.js';
import { instrument, paintOptions } from '../instrument.js';
import { Optics } from '../optics.js';
import { Painter } from '../painter.js';
import { getProfile } from '../profiles.js';
import { settingsFrom } from '../settings.js';
import { fork } from '../fork.js';
import { World } from '../world.js';

// Read the first returning impression without changing the hand's choices.
function firstPass(hand, sample, dt) {
  let first, lifted = 0, laid = 0, contacts = 0, transfers = 0;
  hand.surface.observe = (i, give, take, pressure, moved) => {
    first ??= { i, pressure, giveNL: give * 50, takeNL: take * 50 };
    contacts++;
    if (moved) transfers++;
    lifted += take;
    laid += give;
  };
  try {
    hand.apply(sample, dt);
  } finally {
    delete hand.surface.observe;
  }
  return { first, contacts, transfers, liftedUL: lifted * .05, laidUL: laid * .05 };
}

// One exposure for both hands. Nothing in the world depends on the hand
// selected for display. No observations are made during time away.
export class Sitting {
  constructor(canvas, id, saved) {
    const settings = settingsFrom(getProfile(id));
    const { width: w, height: h } = canvas;
    this.id = id;
    this.gpu = new GPU(canvas);
    this.world = new World(settings);
    this.optics = new Optics(this.gpu, this.world, w, h, settings);
    this.version = saved?.version ?? instrument.version;
    const options = paintOptions(settings);
    if (this.version === 7) options.bearing = 'point';
    this.painter = new Painter(this.gpu, w, h, options);
    this.frames = 0;
    if (saved) {
      this.world.prepare();
      this.painter.film = saved.studio;
      this.departure = saved;
    } else {
      let stage = 0;
      this.world.prepare((dt) => this.painter.paint(this.optics.render(this.world), dt, stage++));
    }
    this.show();
  }

  // Only the studio is stored. Rebuild the independent world at its
  // original seed in small batches, without replaying any brush contacts.
  restoreBatch() {
    const end = performance.now() + 14;
    while (this.frames < this.departure.frames) {
      this.world.exposure();
      this.frames++;
      if (performance.now() >= end) return false;
    }
    this.optics.render(this.world);
    return true;
  }

  setAside(leftAt) {
    this.departure = {
      version: this.version,
      id: this.id,
      leftAt,
      frames: this.frames,
      studio: this.painter.film,
    };
    return this.departure;
  }

  returnAfter(seconds, one = 'mobile', two = 'mobile', sealed = true) {
    const { studio, frames } = this.departure;
    // Keep the departure itself untouched through every rewind.
    this.start ??= this.world;
    this.world = fork(this.start);
    this.frames = frames;
    this.hands = [fork(studio), fork(studio)];
    this.receipt = attendLater(this.hands[0], seconds);
    attendLater(this.hands[1], seconds, sealed);
    this.hands[0].brush.relief = one;
    this.hands[1].brush.relief = two;
    this.first = [];
    this.optics.render(this.world);
    this.show();
  }

  step(view) {
    const dt = this.world.exposure();
    const p = this.painter, light = this.optics.render(this.world);
    const sample = p.sample(light, p.expose(light, dt));
    if (!this.hands) {
      p.film.apply(sample, dt);
    } else if (this.frames === this.departure.frames) {
      this.first = this.hands.map((hand) => firstPass(hand, sample, dt));
    } else {
      for (const hand of this.hands) {
        hand.apply(sample, dt);
      }
    }
    this.frames++;
    this.show(view);
  }

  show(view = 'one') {
    const p = this.painter;
    if (view === 'light') {
      p.reference(this.optics.light);
    } else {
      if (this.hands) p.film = view === 'before' ? this.departure.studio : this.hands[view === 'two' ? 1 : 0];
      p.show();
    }
  }
}
