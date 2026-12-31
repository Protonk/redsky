import { Oil } from '../oil/oil.js';
import { stride } from '../oil/paint.js';
import { speed } from '../hand/attention.js';

// A clean sampler starts over one site. It touches down, flies 1 mm to a
// fresh card primed with 5 µm of set white, empties its hairs and returns.
// This occupies a separate instrument for two 1 mm contacts and two flights.
// Both contacts see the oil at the cut, with no intervening drying step.
export function testCard({ surface: f }, { site, pressure, where, view }) {
  if (!Number.isInteger(site) || site < 0 || site >= f.n) throw RangeError('Test site outside the canvas');
  if (!Number.isFinite(pressure) || pressure < 0 || pressure > 1) throw RangeError('Invalid test pressure');
  if (where !== 'fork' && where !== 'live') throw Error('Choose a live or forked test');
  if (view !== 'sighted' && view !== 'blind') throw Error('Choose a sighted or blind test');

  // The pickup law needs just this mobile mixture, volume and free binder.
  // Make the same two-site copy for both tests. Only the live one commits
  // the spent specimen. The original brushes and wells remain undisturbed.
  const pair = new Oil(2, 1, 'B', undefined, f.temperature, 5);
  const k = site * stride;
  pair.mobile[0] = f.mobile[site];
  pair.free[0] = f.free[site];
  for (let j = 0; j < stride; j++) {
    pair.mass[j] = f.mass[k + j];
    pair.supplied[j] += pair.mass[j];
  }
  let share = 0;
  pair.transfers = {
    contact: (_i, _out, back) => {
      share = back;
    },
  };
  const moved = pair.contact(0, 128, pressure, 0);
  delete pair.transfers;
  pair.contact(1, 128, pressure, pair.loaded);
  if (pair.loaded !== 0 || !pair.account().rows.every((r) => Math.abs(r.error) < 1e-10)) {
    throw Error('Unbalanced test card');
  }
  if (where === 'live' && share) {
    f.transfers?.card(site, share);
    f.card ??= new Float64Array(stride);
    for (let j = 0; j < stride; j++) {
      f.mass[k + j] = pair.mass[j];
      f.card[j] += pair.mass[stride + j];
    }
    f.mobile[site] = pair.mobile[0];
    f.free[site] = pair.free[0];
    if (!f.mobile[site]) f.direction[site] = f.under[site];
    if (moved) f.lastMove[site] = f.time;
    f.read(site);
  }

  // The receipt is for the experimenter. Only the reading can reach a hand.
  const rgb = Array.from(pair.color.subarray(4, 7));
  const receipt = {
    site,
    pressure,
    where,
    view,
    rgb,
    liftNL: 50 * pair.mobile[1],
    massNL: Array.from(pair.mass.subarray(stride), (x) => 50 * x),
    freeOilNL: 50 * pair.free[1],
    seconds: (pair.distance + 2) / speed,
  };
  return { reading: view === 'sighted' ? rgb.slice() : null, receipt };
}
