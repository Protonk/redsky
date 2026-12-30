// Input consists entirely of the public brush's impressions. A span covers
// two consecutive source intervals [t,t+1), [t+1,t+2), in fifteenths.
import { contactGrid, instrument } from '../instrument.js';
import { openStudio } from '../compare/bench.js';
import { compilePainter, places as countPlaces } from '../compare/program.js';
import { second, Workshop } from './workshop.js';

const shares = ['1/4', '1/2', 'all'];
export const times = [30, 60, 120], places = shares.map((share) => countPlaces(share, 1536));
export const choices = times.flatMap((t) => places.map((k) => [t, k])).concat([[600, 1536]]);
export const [width, height] = contactGrid(640, 420);

// The short sitting supplies only the first impression of each pair. The
// painter still takes one whole look at 15 studio Hz per impression supplied.
export function hoursRule(seconds, capacity) {
  if (!choices.some(([t, k]) => seconds === t && capacity === k)) throw RangeError('Unknown workshop');
  const share = shares[places.indexOf(capacity)], rate = Math.max(1, seconds / 60);
  const rule = compilePainter(`(painter hours plain (stroke committed) (rate ${rate}) (places ${share}))`);
  return { rule, alternate: seconds === 30 };
}
export class Sitting {
  constructor(opening, seconds, capacity) {
    if (instrument.meterMode !== 'instant') throw Error('Expected an instant meter');
    this.schedule = hoursRule(seconds, capacity);
    const { rule } = this.schedule;
    const studio = openStudio(rule, width, height, opening);
    const count = countPlaces(rule.places, studio.surface.heads.length);
    if (count !== capacity) throw Error('Workshop size differs from the recorded study');
    this.workshop = new Workshop(studio, count);
    this.frame = 0;
  }
  span(a, b) {
    const w = this.workshop;
    if (this.frame >= 960) throw RangeError('End of morning');
    if (this.frame === 900) w.reunite();
    const { rule, alternate } = this.schedule;
    const repeat = this.frame < 900 ? rule.rate : 1;
    const pair = this.frame < 900 && alternate ? [a] : [a, b];
    for (const light of pair) for (let j = 0; j < repeat; j++) w.apply(light);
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
