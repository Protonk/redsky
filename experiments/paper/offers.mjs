// node experiments/paper/offers.mjs
// Fixed histories let us compare a question without changing the next stroke.
import { readFileSync } from 'node:fs';
import { fraction, run, start } from '../../site/studies/mixing/wells.js';
import { add, sub } from '../../site/studies/mixing/rational.js';

const archive = (name) =>
  JSON.parse(readFileSync(new URL(`../../docs/stills/remember/the-ledge/${name}.json`, import.meta.url)));
const showFraction = (x) => x.toString();

export function sheet(moves, deliver) {
  const read = run(start(), [{ move: moves[0] }, { read: 17 }, { move: moves[1] }], 'paths');
  const slip = read.reading.fraction;
  const completed = run(read, [{ deliver }, { draw: 17, amount: '3/4' }, { order: 17 }], 'paths');
  return {
    moves,
    slip: deliver ? slip : null,
    source: deliver ? 'slip' : 'final well',
    freshBlue: completed.order.fresh,
    freshClear: sub(completed.order.volume, completed.order.fresh),
    carriedBlue: completed.brush.original,
    totalBlue: add(completed.brush.original, completed.brush.fresh),
    finalFraction: fraction(completed.wells[17]),
  };
}

export const firstSheet = [
  { ...sheet([13, 15], true), label: '13 then 15' },
  { ...sheet([15, 13], true), label: '15 then 13' },
  { ...sheet([15, 13], false), label: 'either order' },
];

const record = archive('remember');
const contact = archive('contact');
const previousService = contact.events.findLast((event) => event.paid && event.look < contact.look);
export const fixedHistory = contact.events
  .filter((event) => event.moved === false && event.look < contact.look)
  .map((event) => ({
    look: event.look,
    color: event.aim,
    count: 1,
    flow: record.looks[event.look - 1].flow,
    sweep: record.looks[event.look - 1].sweep,
    contact: event.contact,
    source: event,
  }));
export const afterService = fixedHistory.filter((event) => {
  const eventIndex = contact.events.indexOf(event.source);
  return eventIndex > contact.events.indexOf(previousService);
});

export function request(aim, share, entries, instrument) {
  const weights = entries.map((entry) => entry[instrument]);
  if (weights.some((weight) => !Number.isFinite(weight) || weight < 0)) {
    throw new RangeError('Weights must be finite and nonnegative');
  }
  const weight = weights.reduce((sum, value) => sum + value, 0);
  if (weight === 0) return aim;
  const mean = aim.map((_, channel) =>
    entries.reduce((sum, entry) => sum + entry.color[channel] * entry[instrument], 0) / weight
  );
  return aim.map((u, channel) => u + share * (mean[channel] - u));
}

// The two-look identity from Offers.lean, applied channel by channel.
export function twoLookDifference(share, x, y, A, B, C, D) {
  return share * (x - y) * (A * D - B * C) / ((A + B) * (C + D));
}

function show() {
  console.log('First sheet. Each hand already carries 3/16 from well four.');
  for (const row of firstSheet) {
    console.log(
      `${row.label} ${row.source} ${row.slip === null ? 'lost' : showFraction(row.slip)} fresh blue ${
        showFraction(row.freshBlue)
      } clear ${showFraction(row.freshClear)} carried ${showFraction(row.carriedBlue)}`,
    );
  }
  console.log('\nBrush 618, same three recorded misses, request at look 66');
  const aim = contact.events.find((event) => event.quote === 39890).aim;
  for (const instrument of ['flow', 'sweep']) {
    console.log(instrument, request(aim, 1 / 4, fixedHistory, instrument).map((n) => n.toFixed(2)));
    console.log(
      instrument,
      'cleared at service',
      request(aim, 1 / 4, afterService, instrument).map((n) => n.toFixed(2)),
    );
  }
  console.log('recorded zero, weight one', request([164], 1 / 4, [{ color: [0], count: 1 }], 'count')[0]);
  console.log('zero total weight', request([164], 1 / 4, [{ color: [0], count: 0 }], 'count')[0]);
}

if (import.meta.main) show();
