// Input consists entirely of the public brush's impressions. A span covers
// two consecutive source intervals [t,t+1), [t+1,t+2), in fifteenths.
import { contactGrid, instrument } from '../instrument.js';
import { Studio } from '../studio.js';
import { second, Workshop } from './workshop.js';

export const times = [30, 60, 120], places = [384, 768, 1536];
export const choices = times.flatMap((t) => places.map((k) => [t, k])).concat([[600, 1536]]);
export const [width, height] = contactGrid(640, 420);

export function prepare(opening) {
  const { mode, studioTemperature, reach, hand, prime } = instrument;
  if (opening.length !== 5 || instrument.meterMode !== 'instant') {
    throw Error('Expected five opening impressions and an instant meter');
  }
  const studio = new Studio(width, height, mode, undefined, studioTemperature, reach, hand, prime);
  opening.forEach((impression, stage) => studio.apply(impression, 1 / 15, stage));
  return studio;
}
export class Sitting {
  constructor(opening, seconds, capacity) {
    if (!choices.some(([t, k]) => seconds === t && capacity === k)) throw RangeError('Unknown workshop');
    this.seconds = seconds;
    this.workshop = new Workshop(prepare(opening), capacity);
    this.frame = 0;
  }
  span(a, b) {
    const w = this.workshop;
    if (this.frame >= 960) throw RangeError('End of morning');
    if (this.frame === 900) w.reunite();
    const repeat = this.frame < 900 ? this.seconds / 60 : 1;
    // The short sitting sees a at the beginning of a double interval.
    // A long sitting sees each available observation again at 15 studio Hz.
    if (repeat === .5) w.apply(a);
    else for (const light of [a, b]) for (let j = 0; j < repeat; j++) w.apply(light);
    this.frame += 2;
  }
  read() {
    const w = this.workshop, f = w.studio.surface;
    const ledger = w.ledger();
    const account = w.studio.account();
    let free = 0, thickness = 0;
    for (let i = 0; i < f.n; i++) {
      free += f.free[i];
      thickness += f.height[i];
    }
    return {
      ledger,
      rows: account.rows,
      freeOilNL: 50 * free,
      meanMicrons: 50 * thickness / f.n,
      studioSeconds: ledger.elapsed / second,
      morningSeconds: this.frame / 15,
    };
  }
}
