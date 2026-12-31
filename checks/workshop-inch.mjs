// node checks/workshop-inch.mjs [new-reading.json]
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const archive = new URL('../docs/workshop/inch.json', import.meta.url);
const path = process.argv[2];
const { mark, plate, meter, frames, first, components, ...studio } = JSON.parse(
  readFileSync(path ?? archive, 'utf8'),
);
const settings = {
  profile: 'monkeys-birthday',
  seed: 221,
  elevation: 35,
  exchange: false,
  pollen: false,
  rates: { weather: 1, trees: 1, pool: 1, sea: .35, sun: 1, paint: 1 },
  forcing: { wind: 5.1, humidity: -.038 },
  fetch: 7300,
  opacity: 3.3,
  haze: 1,
  gain: 1,
  pitch: null,
  grain: 1,
  speed: 1,
  mode: 'B',
  resolution: 640,
  hand: 'following',
  meterMode: 'instant',
  response: 'partial',
  reach: 'overlap',
  raking: 1,
  prime: 5,
  studioTemperature: 19,
  weatherModel: 'historical',
};
assert.partialDeepStrictEqual(mark, { version: 11, settings, frames: 0, edits: [], width: 640, height: 420 });
assert.equal(mark.edits.length, 0);
assert.partialDeepStrictEqual(studio, {
  pixels: [640, 420],
  grid: [384, 252],
  gain: 1,
  response: 'partial',
  meterMode: 'instant',
});
assert.deepEqual(components, [
  'flake white',
  'ivory black',
  'vermilion',
  'yellow ochre',
  'rose madder',
  'cobalt blue',
  'Prussian blue',
  'viridian',
  'linseed oil',
  'free subset',
]);
assert.equal(plate.ticks, 5400);
function close(actual, expected, label, tolerance = 1e-9) {
  assert.ok(Math.abs(actual - expected) <= tolerance, `${label}: ${actual} vs ${expected}`);
}
for (const [clock, rate] of Object.entries(settings.rates)) close(plate.clocks[clock], 180 * rate, clock);

// Logs in the record start at the top. Split at complete probe rows.
const rows = { ordinary: 14, sham: 14, two: 8, three: 12 };
assert.deepEqual(meter.rows, rows);
const { logs } = meter;
assert.equal(logs.length, 20 * 14);
assert.ok(logs.every(Number.isFinite));
const sum = (a) => a.reduce((s, x) => s + x, 0);
function mean(start, end) {
  const strip = logs.slice(20 * start, 20 * end);
  return Math.exp(sum(strip) / strip.length);
}
const inch = 120 / (mark.height / 14);
const twoMean = mean(0, 2 * inch), threeMean = mean(0, 3 * inch), band = mean(2 * inch, 3 * inch);
close(threeMean ** 3, twoMean ** 2 * band, 'third inch', 1e-15);
console.log('M2, M3, added band', twoMean, threeMean, band);

// One unit is a 50 µm coat over 1 mm². Free oil is included in binder.
const volume = (mass) => 50 * sum(mass.slice(0, 9));
function checkMass(mass) {
  assert.equal(mass.length, 10);
  assert.ok(mass.every((x) => Number.isFinite(x) && x >= 0));
  assert.ok(mass[9] <= mass[8] + 1e-12);
}
checkMass(plate.held);
const cut = frames[0];
const times = [2700, 2715, 2760];
if (first.service) times.push(first.service.frame);
assert.deepEqual(frames.map((f) => f.frame), [...new Set(times)].sort((a, b) => a - b));
let previous;
for (const f of frames) {
  const { frame, two, three, difference } = f;
  assert.equal(f.ticks, 2 * frame);
  assert.deepEqual(f.ordinary, f.sham);
  for (const [arm, count] of Object.entries(rows)) {
    const book = f[arm];
    if (f === cut) {
      const m = mean(0, count);
      close(book.exposure, .20 * (m / .001) ** .25 / m, arm + ' exposure', 1e-11);
    } else {
      assert.equal(book.exposure, f.ordinary.exposure);
      assert.equal(book.proposal, f.ordinary.proposal);
    }
    for (const field of ['proposal', 'mass', 'color']) assert.match(book[field], /^[0-9a-f]{64}$/);
    for (const key of ['quotes', 'services', 'seconds', 'draws', 'volume', 'wipes', 'contacts', 'moved']) {
      assert.ok(Number.isFinite(book[key]) && book[key] >= (previous?.[arm][key] ?? 0), arm + ' ' + key);
    }
    assert.ok(book.services <= book.quotes && book.moved <= book.contacts);
    for (const field of ['draw', 'wipe', 'give', 'take', 'held']) checkMass(book[field]);
    close(volume(book.draw), 50 * book.volume, arm + ' draw nL', 5e-8);
    for (let i = 0; i < 9; i++) {
      const change = book.draw[i] - book.wipe[i] - book.give[i] + book.take[i];
      close(
        50 * (book.held[i] - plate.held[i]),
        50 * change,
        `${frame} ${arm} held ${components[i]} nL`,
        5e-9,
      );
    }
  }
  const delta = (field) => volume(three[field]) - volume(two[field]);
  const film = difference.mass.net.map((x, i) => x + difference.setMass.net[i]);
  assert.equal(film.length, 9);
  for (let i = 0; i < 9; i++) {
    const net = three.give[i] - three.take[i] - two.give[i] + two.take[i];
    close(50 * film[i], 50 * net, `${frame} film ${components[i]} nL`);
  }
  close(50 * difference.mobile.net[0], volume(difference.mass.net), 'mobile nL');
  console.log(
    frame,
    'Δ nL drawn, given, lifted, retained on film',
    ...[delta('draw'), delta('give'), delta('take'), volume(film)].map((x) => x.toFixed(4)),
  );
  previous = f;
}

// A dip can be requested even when the head is already full.
for (const receipt of [first.service, first.charge, first.purchase, first.dip]) {
  if (!receipt) continue;
  for (const order of [receipt.two, receipt.three]) {
    if (!order) continue;
    assert.equal(order.paid, true);
    checkMass(order.before);
    checkMass(order.after);
    if (order.wipe) checkMass(order.wipe.mass);
    for (const dip of order.draws) {
      checkMass(dip.mass);
      close(volume(dip.mass), 50 * dip.volume, 'dip nL');
    }
    for (let i = 0; i < 10; i++) {
      const received = sum(order.draws.map((d) => d.mass[i]));
      close(
        order.after[i],
        order.before[i] + received - (order.wipe?.mass[i] ?? 0),
        components[i] + ' receipt',
      );
    }
  }
}

if (first.dip) {
  const { frame, head, two, three } = first.dip;
  assert.equal(frame, 2700);
  assert.equal(two.site, three.site);
  assert.deepEqual(two.before, three.before);
  assert.equal(two.contact.site, three.contact.site);
  assert.notDeepEqual(two.contact.deposit, three.contact.deposit);
  const issued = (order) => components.slice(0, 9).map((_, i) => sum(order.draws.map((d) => d.mass[i])));
  assert.notDeepEqual(issued(two), issued(three));
  for (const order of [two, three]) {
    assert.equal(order.head, head);
    assert.ok(volume(issued(order)) > 0);
    const { contact } = order;
    assert.equal(contact.head, head);
    assert.ok(contact.give > 0);
    checkMass(contact.deposit);
    checkMass(contact.pickup);
    close(volume(contact.deposit), 50 * contact.give, 'deposit nL');
    close(volume(contact.pickup), 50 * contact.take, 'pickup nL');
    const share = 50 * contact.give / volume(order.after);
    for (const [i, amount] of order.after.entries()) {
      close(contact.deposit[i], amount * share, components[i] + ' on first press');
    }
  }
}

// Compare only this sitting to the printed observations.
if (!path) {
  assert.partialDeepStrictEqual(first.dip, {
    head: 8,
    ordinal: 0,
    two: { site: 63, aim: [104, 88, 62], recipe: [94, 123, null, 0, .045] },
    three: { site: 63, aim: [103, 88, 61], recipe: [94, 123, 121, .125, .063] },
  });
  for (
    const [order, draws, give, take] of [[first.dip.two, [[123, 12.7572]], .9195, .4454], [
      first.dip.three,
      [[123, 10.7889], [121, 1.5413]],
      .5489,
      .4163,
    ]]
  ) {
    assert.deepEqual(order.aim, order.request);
    assert.equal(order.wipe.well, 94);
    close(volume(order.wipe.mass), 18.8249, 'returned nL', .00005);
    assert.deepEqual(order.draws.map((d) => [d.well, +(50 * d.volume).toFixed(4)]), draws);
    assert.equal(order.contact.site, 63);
    close(volume(order.contact.deposit), give, 'given nL', .00005);
    close(volume(order.contact.pickup), take, 'lifted nL', .00005);
  }
  assert.notEqual(cut.two.proposal, cut.three.proposal);
  assert.deepEqual(
    frames.map(({ two, three, difference }) => [
      +(50 * (three.volume - two.volume)).toFixed(4),
      difference.color.sites,
      difference.mass.sites,
    ]),
    [[-301.7327, 693, 1356], [486.3393, 6474, 18949], [-181.3278, 18210, 55687]],
  );
  close(50 * (cut.three.draw[5] - cut.two.draw[5]), 5.587077, components[5], 1e-6);
  close(50 * (cut.three.draw[6] - cut.two.draw[6]), 2.939146, components[6], 1e-6);
  assert.partialDeepStrictEqual(first.request, {
    frame: 2700,
    head: 0,
    ordinal: 0,
    two: { site: 776, request: [113.25, 95.75, 69] },
    three: { site: 776, request: [112.5, 95.75, 69] },
  });
  assert.deepEqual(first.service, first.charge);
  assert.deepEqual(first.purchase, first.charge);
  assert.partialDeepStrictEqual(first.charge, {
    frame: 2700,
    head: 2,
    ordinal: 2,
    two: { site: 1558, paid: true, recipe: [null, 94, null, 0, .025] },
    three: { site: 1558, paid: true, recipe: [null, null, null, 0, .008] },
  });
  const { two, three } = first.charge;
  assert.equal(two.draws.length, 1);
  assert.deepEqual(two.draws[0], { well: 94, wanted: 0, volume: 0, mass: Array(10).fill(0) });
  assert.deepEqual(three.draws, []);
  assert.notDeepEqual(two.after, three.after);
  for (const order of [two, three]) {
    assert.equal(order.wipe, null);
    assert.deepEqual(order.before, order.after);
  }
}
