import { add, div, q, sub } from './rational.js';
import { blue, run, start } from './wells.js';

function studio(id, moves, reads) {
  const [first, second] = id[0] === 'A' ? moves : [moves[1], moves[0]];
  const state = run(start(), [
    { move: first },
    { read: id[3] === 'B' ? reads[1] : reads[0] },
    { move: second },
    { deliver: id[1] === 'A' },
    { draw: 17, amount: '3/4' },
    { order: 17 },
    { card: id[2] === 'A' },
  ]);
  return {
    id,
    even: id.replaceAll('A', '').length % 2 === 0,
    reading: state.reading.fraction,
    original: state.card.original,
    fresh: state.card.fresh,
    all: blue(state.card),
  };
}

function account(rows, missing, field) {
  let evenSum = q(0), oddSum = q(0), prediction = q(0);
  for (const row of rows) {
    const amount = row[field];
    if (row.even) evenSum = add(evenSum, amount);
    else oddSum = add(oddSum, amount);
    // A table omitting any letter cancels in the alternating sum.
    // Solve for the covered term using only the other cards.
    if (row !== missing) {
      prediction = row.even === missing.even ? sub(prediction, amount) : add(prediction, amount);
    }
  }
  const count = q(rows.length / 2);
  const sum = sub(evenSum, oddSum);
  return {
    even: div(evenSum, count),
    odd: div(oddSum, count),
    gap: div(sum, count),
    sum,
    prediction,
    actual: missing[field],
  };
}

// The fourth letter changes only the reading. The draw always comes from seventeen.
// Repeat a well in both slots to keep the fourth letter as a control.
export function deal({ moves = [13, 15], reads = [17], withheld } = {}) {
  if (!Array.isArray(moves) || moves.length !== 2) throw new RangeError('Choose two moves');
  if (!Array.isArray(reads) || ![1, 2].includes(reads.length)) {
    throw new RangeError('Choose one or two readings');
  }
  const letters = 2 + reads.length;
  if (withheld === undefined) withheld = 'A'.repeat(letters);
  let ids = [''];
  for (let i = 0; i < letters; i++) {
    ids = ids.flatMap((prefix) => [prefix + 'A', prefix + 'B']);
  }
  if (!ids.includes(withheld)) throw new RangeError('Unknown withheld card');
  const rows = ids.map((id) => studio(id, moves, reads));
  const missing = rows.find((row) => row.id === withheld);
  return {
    rows,
    withheld,
    original: account(rows, missing, 'original'),
    fresh: account(rows, missing, 'fresh'),
    all: account(rows, missing, 'all'),
  };
}
