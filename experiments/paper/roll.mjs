// node experiments/paper/roll.mjs TAPE.json [INCH.json] > NEW-ROLL.json
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const opening = [2700, 'wipe', 8, 94, .965, 0];
const looks = [2700, 2715, 2719, 2720, 2760];
const brushes = 48 * 32, wells = 171, sites = 384 * 252;
const sum = (values) => values.reduce((s, v) => s + v, 0);
// The tenth entry tracks free oil already included in linseed oil.
const nl = (mass) => 50 * sum(mass.slice(0, 9));
const digest = (data) => createHash('sha256').update(JSON.stringify(data)).digest('hex');

function validate(tape) {
  assert.deepEqual(tape[0], opening);
  let previous = 2700;
  for (const row of tape) {
    assert.ok(Array.isArray(row) && row.length === 6);
    const [frame, kind, head, id, out, back] = row;
    assert.ok(Number.isInteger(frame) && frame >= previous && frame <= 2760);
    previous = frame;
    assert.ok(['wipe', 'draw', 'contact', 'set', 'card'].includes(kind));
    assert.ok(Number.isFinite(out) && out >= 0 && out <= 1);
    assert.ok(kind === 'contact' ? Number.isFinite(back) && back >= 0 && back <= 1 : back === 0);
    assert.ok(kind !== 'set' || out === 1);
    assert.ok(
      kind === 'set' || kind === 'card' ? head === -1 : Number.isInteger(head) && head >= 0 && head < brushes,
    );
    const limit = kind === 'draw' || kind === 'wipe' ? wells : sites;
    assert.ok(Number.isInteger(id) && id >= 0 && id < limit);
  }
}

// Count only descendants of one part of the split. Fresh stock adds zero.
function forward(initialNL, wiped) {
  const brush = new Float64Array(brushes), well = new Float64Array(wells), mobile = new Float64Array(sites);
  let setNL = 0, cardNL = 0, drawNL = 0, wipeNL = 0, giveNL = 0, takeNL = 0;
  let firstFilm = null;
  if (wiped) well[94] = initialNL;
  else brush[8] = initialNL;
  function apply([frame, kind, head, id, out, back]) {
    if (kind === 'wipe') {
      const returned = brush[head] * out;
      brush[head] -= returned;
      well[id] += returned;
      wipeNL += returned;
    } else if (kind === 'draw') {
      const drawn = well[id] * out;
      well[id] -= drawn;
      brush[head] += drawn;
      drawNL += drawn;
    } else if (kind === 'contact') {
      // Both fractions act on the mixtures present before contact.
      const given = brush[head] * out, taken = mobile[id] * back;
      brush[head] = brush[head] - given + taken;
      mobile[id] = mobile[id] - taken + given;
      giveNL += given;
      takeNL += taken;
      if (given > 0) firstFilm ??= frame;
    } else if (kind === 'set') {
      setNL += mobile[id];
      mobile[id] = 0;
    } else {
      const sample = mobile[id] * out;
      mobile[id] -= sample;
      cardNL += sample;
    }
  }
  function count() {
    const mobileNL = sum(mobile), brushNL = sum(brush), wellNL = sum(well);
    const filmNL = mobileNL + setNL;
    const errorNL = brushNL + wellNL + filmNL + cardNL - initialNL;
    assert.ok(Math.abs(errorNL) < 1e-9);
    return {
      mobileNL,
      setNL,
      filmNL,
      brushNL,
      wellNL,
      cardNL,
      drawNL,
      wipeNL,
      giveNL,
      takeNL,
      errorNL,
      firstFilm,
    };
  }
  return { apply, count };
}

// Value one unit anywhere on the film at the cut. Work back to the instant
// after the opening wipe. Set paint always stays on film. Cards never return.
function backward(tape, end) {
  const hairs = new Float64Array(brushes), box = new Float64Array(wells);
  const site = new Float64Array(sites).fill(1);
  for (let i = tape.length - 1; i > 0; i--) {
    const [frame, kind, head, id, out, back] = tape[i];
    if (frame > end) continue;
    switch (kind) {
      case 'wipe':
        hairs[head] = (1 - out) * hairs[head] + out * box[id];
        break;
      case 'draw':
        box[id] = (1 - out) * box[id] + out * hairs[head];
        break;
      case 'contact': {
        const old = hairs[head];
        hairs[head] = (1 - out) * old + out * site[id];
        site[id] = (1 - back) * site[id] + back * old;
        break;
      }
      case 'set':
        site[id] = 1;
        break;
      case 'card':
        site[id] *= 1 - out;
        break;
      default:
        throw Error(kind);
    }
  }
  return { wiped: box[94], stayed: hairs[8] };
}

export function follow(tape, wipedNL, stayedNL) {
  validate(tape);
  const wiped = forward(wipedNL, true), stayed = forward(stayedNL, false);
  const readings = [], changes = [];
  let leader, cursor = 1;
  for (let frame = 2700; frame <= 2760; frame++) {
    while (cursor < tape.length && tape[cursor][0] === frame) {
      const row = tape[cursor++];
      wiped.apply(row);
      stayed.apply(row);
    }
    const a = wiped.count(), b = stayed.count();
    const ahead = Math.sign(a.filmNL - b.filmNL);
    if (ahead && leader && ahead !== leader) changes.push(frame);
    if (ahead) leader = ahead;
    if (!looks.includes(frame)) continue;
    const shares = backward(tape, frame);
    assert.ok(Math.abs(a.filmNL - shares.wiped * wipedNL) < 1e-9);
    assert.ok(Math.abs(b.filmNL - shares.stayed * stayedNL) < 1e-9);
    readings.push({ frame, wiped: a, stayed: b, shares });
  }
  return { changes, readings };
}

export function roll(path, source = new URL('../../docs/workshop/inch.json', import.meta.url)) {
  const inch = JSON.parse(readFileSync(source, 'utf8'));
  const tape = JSON.parse(readFileSync(path, 'utf8'));
  const { frame, head, two, three } = inch.first.dip;
  assert.deepEqual([frame, head, three.wipe.well], [2700, 8, 94]);
  assert.deepEqual(two.before, three.before);
  assert.deepEqual(two.wipe, three.wipe);
  const incomingNL = nl(three.before);
  const wipedNL = incomingNL * opening[4], stayedNL = incomingNL - wipedNL;
  assert.ok(Math.abs(nl(three.wipe.mass) - wipedNL) < 1e-10);
  function service(order) {
    const drawnNL = sum(order.draws.map((d) => nl(d.mass)));
    const loadNL = nl(order.after);
    assert.ok(Math.abs(loadNL - drawnNL - stayedNL) < 1e-10);
    return { drawnNL, loadNL };
  }
  const serviceNL = { two: service(two), three: service(three) };
  assert.deepEqual(tape.slice(1, 4).map((r) => r.slice(0, 4)), [
    ...three.draws.map((d) => [frame, 'draw', head, d.well]),
    [frame, 'contact', head, three.contact.site],
  ]);
  assert.ok(Math.abs(tape[3][4] * serviceNL.three.loadNL - nl(three.contact.deposit)) < 1e-10);
  const events = { wipe: 0, draw: 0, contact: 0, set: 0, card: 0 };
  const result = follow(tape, wipedNL, stayedNL);
  // Begin a third account one transfer earlier. A single mark on the
  // arriving brush must recover both portions, including any later reunions.
  const whole = forward(incomingNL, false);
  let cursor = 0;
  for (const { frame, wiped, stayed } of result.readings) {
    while (cursor < tape.length && tape[cursor][0] <= frame) {
      const row = tape[cursor++];
      events[row[1]]++;
      whole.apply(row);
    }
    const total = whole.count();
    for (const key of ['filmNL', 'brushNL', 'wellNL', 'cardNL']) {
      assert.ok(Math.abs(total[key] - wiped[key] - stayed[key]) < 1e-9);
    }
  }
  assert.equal(inch.components[1], 'ivory black');
  const black = (mass) => 50 * mass[1];
  const ivoryBlackNL = {
    incoming: black(three.before),
    wiped: black(three.wipe.mass),
    stayed: black(three.before) - black(three.wipe.mass),
    draws: three.draws.map((d) => ({ well: d.well, amount: black(d.mass) })),
    load: black(three.after),
    deposit: black(three.contact.deposit),
  };
  const threeLessTwoNL = inch.frames.map(({ frame, three, two }) => {
    const delta = (key) => nl(three[key]) - nl(two[key]);
    return {
      frame,
      draw: delta('draw'),
      wipe: delta('wipe'),
      give: delta('give'),
      take: delta('take'),
      held: delta('held'),
      film: delta('give') - delta('take'),
    };
  });
  return {
    revision: inch.revision,
    inchSHA256: digest(inch),
    tapeSHA256: digest(tape),
    events,
    opening,
    incomingNL,
    wipedNL,
    stayedNL,
    serviceNL,
    ivoryBlackNL,
    threeLessTwoNL,
    ...result,
  };
}
if (import.meta.main) {
  assert.ok(process.argv.length === 3 || process.argv.length === 4, 'Supply a tape and optionally a sitting');
  console.log(JSON.stringify(roll(...process.argv.slice(2)), null, 2));
}
