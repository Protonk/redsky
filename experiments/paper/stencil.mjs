// Paper IV. Entries are amounts, or signed marks. Fractions of a well
// coincide with amounts of blue only in the one-measure example.
import { add, mul, q, sub } from '../../site/studies/mixing/rational.js';
import { run, start } from '../../site/studies/mixing/wells.js';

const zero = q(0), half = q(1, 2);
function index(i, n) {
  if (!Number.isSafeInteger(i) || i < 0 || i >= n) throw new RangeError('Unknown well');
  return i;
}
export function mark(well, size = 24) {
  const question = Array(size).fill(zero);
  question[index(well, size)] = q(1);
  return question;
}

export function pair(question, filling) {
  if (question.length !== filling.length) throw new RangeError('Different rings');
  return question.reduce((sum, f, i) => add(sum, mul(q(f), q(filling[i]))), zero);
}

// The same destinations serve both calculations. Eve divides the contents
// between them. Dido takes the mean of the marks waiting there.
function pass(values, action, backward) {
  const n = values.length;
  if (Object.keys(action).length !== 1) throw new TypeError('One fixed action per step');
  if (Array.isArray(action.exchange) && action.exchange.length === 2) {
    const [a, b] = action.exchange.map((i) => index(i, n));
    const next = values.slice();
    [next[a], next[b]] = [values[b], values[a]];
    return next;
  }
  if (!Number.isSafeInteger(action.move)) throw new TypeError('Expected a fixed move or exchange');
  const shift = (action.move % n + n) % n;
  const next = Array(n).fill(zero);
  values.forEach((value, i) => {
    const ahead = (i + shift) % n;
    if (backward) next[i] = mul(half, add(value, values[ahead]));
    else {
      const portion = mul(half, value);
      next[i] = add(next[i], portion);
      next[ahead] = add(next[ahead], portion);
    }
  });
  return next;
}

export function back(question, actions) {
  return actions.reduceRight((marks, action) => pass(marks, action, true), Array.from(question, (x) => q(x)));
}

export function forward(filling, actions) {
  return actions.reduce((amounts, action) => pass(amounts, action, false), Array.from(filling, (x) => q(x)));
}

// Two secret orders, two moves apiece. Put the halfway sheets side by side.
function moves(order) {
  if (order.length !== 2) throw new RangeError('Expected two moves');
  return order.map((move) => ({ move }));
}
function histories(orders) {
  if (orders.length !== 2) throw new RangeError('Expected two histories');
  return orders.map(moves);
}

// Price each swap by the two terms it changes in the halfway pairing.
export function exchanges(filling, orders, question) {
  const sheets = histories(orders).map(([first, last]) => {
    const paint = forward(filling, [first]);
    const marks = back(question, [last]);
    const before = pair(marks, paint);
    return (i, j) => add(before, mul(sub(marks[i], marks[j]), sub(paint[j], paint[i])));
  });
  let best = zero;
  const choices = [];
  for (let i = 0; i < filling.length; i++) {
    for (let j = i + 1; j < filling.length; j++) {
      const answers = sheets.map((read) => read(i, j));
      const gap = sub(answers[0], answers[1]);
      const distance = gap.n < 0n ? sub(zero, gap) : gap;
      const change = sub(distance, best).n;
      if (change > 0n) {
        choices.length = 0;
        best = distance;
      }
      if (change >= 0n && distance.n) choices.push({ exchange: [i, j], answers });
    }
  }
  return choices;
}

// The desired recipe is fixed by the referent of "same". A permitted look
// may identify the recipe even when the hand has lost Dido's actual slip.
export function purchase(orders, same, observations = []) {
  if (!['slip', 'dip'].includes(same)) throw new TypeError('Choose slip or dip');
  const paths = histories(orders);
  const initial = start();
  const results = paths.map(([first, last]) =>
    run(initial, [
      first,
      { read: 17 },
      last,
      { deliver: same === 'slip' },
      { draw: 17, amount: '3/4' },
      { order: 17 },
    ])
  );
  const recipes = results.map((result) => result.order);
  const common = sub(recipes[0].fresh, recipes[1].fresh).n ? null : recipes[0];
  let cheapest = null;
  for (const { after, question, cost } of observations) {
    if (!Number.isInteger(after) || after < 0 || after > 2 || q(cost).n < 0n) {
      throw new RangeError('Invalid appointment');
    }
    const answers = paths.map((path) => back(question, path.slice(0, after)));
    const readings = answers.map((stencil) => pair(stencil, mark(4)));
    if (!common && sub(...readings).n && (!cheapest || sub(q(cost), cheapest.cost).n < 0n)) {
      cheapest = { after, question, cost: q(cost), answers: readings };
    }
  }
  return { orders: recipes, brushes: results.map((result) => result.brush), common, cheapest };
}

if (import.meta.main) {
  const orders = [[13, 15], [15, 13]];
  const question = mark(17);
  const observations = [{ after: 2, question, cost: 0 }, { after: 1, question, cost: 1 }];
  for (const order of orders) {
    const [first, last] = moves(order);
    console.log(order, 'halfway', back(question, [last]).map(String).join(' '));
    console.log(order, 'start', back(question, [first, last]).map(String).join(' '));
  }
  console.log(
    JSON.stringify(
      {
        exchanges: exchanges(mark(4), orders, question),
        slip: purchase(orders, 'slip', observations),
        dip: purchase(orders, 'dip', observations),
      },
      null,
      2,
    ),
  );
}
