// Paper V. Score one point when only the younger deposit gives up paint.
// Dido gets the lift receipt. The hand sees the colour of the card.
import { deposit } from './afterimage.mjs';
import { testCard } from '../../site/card.js';
import { oil } from '../../site/paint.js';

const older = deposit(60).surface, younger = deposit(0).surface;
const a = older.free[0], b = younger.free[0], k = older.rate[0];
const saturation = .35 * older.mobile[0], cutoff = .05 * younger.mass[oil];
const cardSeconds =
  testCard(deposit(0), { site: 0, pressure: 0, where: 'fork', view: 'blind' }).receipt.seconds;

// Each threshold drops out of consideration once its coat sets.
// With a fixed pressure the older coat stops yielding first. It can
// also stop by setting. Both mechanisms include equality at the opening.
// Adjustable pressure needs distinct thresholds so both ends are excluded.
export function windowFor(pressure) {
  const close = Math.log(b / cutoff) / k;
  if (pressure === undefined) return { open: Math.log(a / saturation) / k, includesOpen: false, close };
  if (!(pressure >= 0 && pressure <= 1) || !Number.isFinite(pressure)) throw RangeError('Invalid pressure');
  if (pressure <= .08) return null;
  const stop = Math.max(cutoff, saturation * (1 - (pressure - .08) / .58));
  return { open: Math.log(a / stop) / k, includesOpen: true, close: Math.log(b / stop) / k };
}

export function press(seconds, pressure) {
  if (!Number.isFinite(seconds) || seconds < 0) throw RangeError('Invalid date');
  return [60, 0].map((age) => {
    const studio = deposit(age);
    studio.surface.rest(seconds);
    const before = studio.account().rows;
    const { reading, receipt } = testCard(studio, { site: 0, pressure, where: 'live', view: 'sighted' });
    const account = studio.account().rows.map((row, j) => ({
      name: row.name,
      lostNL: 50 * (before[j].mobile - row.mobile),
      cardNL: 50 * (row.card ?? 0),
      errorNL: 50 * row.error,
    }));
    return { age, reading, receipt, account };
  });
}

// One card or abstain. Before the sole reading there is nothing to branch
// on. Prefer an interior date when there is money to wait. A fixed
// opening can be the only affordable date. Report the real receipts
// there as even a tiny positive residue is visible on the slip.
export function best(arrival, budget, price = 1, pressure) {
  if (![arrival, budget, price].every((x) => Number.isFinite(x) && x >= 0)) throw RangeError('Invalid bill');
  const interval = windowFor(pressure);
  if (!interval || budget < cardSeconds) return null;
  const { open, includesOpen, close } = interval;
  if (arrival >= close) return null;
  const firstCost = cardSeconds + price * Math.max(0, open - arrival);
  if (budget < firstCost) return null;
  const equality = arrival <= open && price > 0 && budget === firstCost;
  if (equality && !includesOpen) return null;
  let seconds = arrival;
  if (arrival <= open) {
    const last = price ? Math.min(close, arrival + (budget - cardSeconds) / price) : close;
    seconds = equality ? open : (open + last) / 2;
  }
  const boundary = includesOpen && seconds === open;
  if ((!boundary && seconds <= open) || seconds >= close || seconds < arrival) {
    throw RangeError('Check the date at higher precision');
  }
  if (pressure === undefined) {
    const threshold = (free) => .08 + .58 * (1 - Math.min(1, free * Math.exp(-k * seconds) / saturation));
    pressure = (threshold(a) + threshold(b)) / 2;
  }
  const cost = cardSeconds + price * (seconds - arrival);
  const liftNL = press(seconds, pressure).map(({ receipt }) => receipt.liftNL);
  if (cost > budget || (!boundary && liftNL[0]) || !liftNL[1]) {
    throw RangeError('Check the date at higher precision');
  }
  return { seconds, pressure, cost, boundary, liftNL };
}

if (import.meta.main) {
  const [pressure = .1, wait = 60, budget = 60.016] = process.argv.slice(2).map(Number);
  console.log('Dates in seconds', windowFor(pressure), 'with adjustable pressure', windowFor());
  for (const seconds of [0, wait]) {
    for (const { age, receipt, reading, account } of press(seconds, pressure)) {
      console.log(
        { seconds, age, pressure, liftNL: receipt.liftNL, reading },
        account.filter((row) => row.cardNL),
      );
    }
  }
  for (
    const [arrival, price, allowance] of [[0, 0, cardSeconds], [0, 1, cardSeconds], [wait, 1, cardSeconds], [
      0,
      1,
      budget,
    ]]
  ) {
    console.log({ arrival, price, allowance, winningPress: best(arrival, allowance, price, pressure) });
  }
  console.log({ arrival: 0, price: 1, budget, adjustablePressure: best(0, budget) });
}
