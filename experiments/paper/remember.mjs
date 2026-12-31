// node experiments/paper/remember.mjs RECORD [RECORD ...]
// Each directory is a 16-second ordinary tape from reunion-record.cjs.
// Only the observer sees the location, the clocks and the other rooms.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { paintStep, World } from '../../site/world.js';
import { makeFilm } from '../../site/studio.js';
import { fork } from '../../site/fork.js';
import { open } from '../../site/soundings/index.js';
import { studioDigest } from '../../site/compare/compare.js';
import { present } from '../../site/instrument.js';
import { Instruments } from '../../site/tools.js';
import { balance, saveFilm, tape } from '../../tools/reunion-tape.mjs';
import { gauge, hand, release, steps } from './windows.mjs';

// Deliberately choose faces with a known reversal. The test is about the
// possibility of a response. The sample says little about its prevalence.
const sites = {
  firline: [10, 17, 'x'],
  'monkeys-birthday': [46, 23, 'x'],
  'the-ledge': [20, 17, 'x'],
};
const stops = ['on-load', 'on-transfer', 'never'];
const dates = [1, 2, 15, 60, 120, 240];
const coast = release(steps);
const opening = [gauge(coast.slice(0, steps)), gauge(coast.slice(steps, 2 * steps))];

function readings(settings, n) {
  const world = new World(settings);
  world.prepare();
  const site = sites[settings.profile], trial = open(world, { limit: n * steps });
  const watch = trial.watch.face(...site);
  const end = trial.advanceSync(n * paintStep);
  const rows = watch.history();
  trial.close();
  assert.equal(end.step, n * steps);
  assert.equal(rows.length, end.step);
  const looks = Array.from({ length: n }, (_, i) => {
    const part = rows.slice(i * steps, (i + 1) * steps);
    assert.ok(part.every((r) => r.frame === i + 1 && r.fifth === 0));
    const reading = gauge(part);
    assert.ok(reading.flow > 0, 'A dry register would change the single-look comparison');
    return reading;
  });
  return { site, looks };
}

// Listen to the *same* gallery contacts and services with three different
// reset rules. Probe the proposed colours at acceptance, before clearing.
// The common aim term drops out of the difference of two quarter offers.
function listen(film) {
  const t = film.tools;
  const listeners = stops.map((forget) => {
    const pair = ['flow', 'sweep'].map((weight) => new Instruments(film, hand(weight, forget)));
    const spans = film.surface.heads.map(() => [0, 0]);
    const result = { forget, used: 0, mixed: 0, maximum: 0, half: 0 };
    function clear(id) {
      spans[id][0] = spans[id][1] = 0;
    }
    return {
      result,
      has(id) {
        return pair[0].slots[0].memory[id * 4 + 3] > 0;
      },
      look(reading) {
        for (const meter of pair) {
          meter.flow = reading.flow;
          meter.sweep = reading.sweep;
          meter.look(film, paintStep);
        }
      },
      contact(i, moved, give, take, mm) {
        const id = t.current;
        if (moved && forget === 'on-transfer') clear(id);
        if (!moved) {
          spans[id][0] ||= t.frame;
          spans[id][1] = t.frame;
        }
        for (const meter of pair) {
          meter.current = id;
          meter.contact(i, moved, give, take, mm);
        }
      },
      load(head) {
        const id = head.number, [first, last] = spans[id];
        if (first) {
          result.used++;
          if (first !== last) result.mixed++;
          const [a, b] = pair.map((meter) => meter.plan(head, 0, 0, 0));
          const gap = Math.max(...a.map((x, i) => Math.abs(x - b[i])));
          if (gap >= .5) result.half++;
          if (gap > result.maximum) {
            result.maximum = gap;
            result.at = [t.frame, id, first, last];
          }
        }
        for (const meter of pair) meter.load(head);
        if (forget === 'on-load') clear(id);
      },
    };
  });
  const { contact, load } = t;
  t.contact = function (...args) {
    for (const l of listeners) l.contact(...args);
    contact.apply(this, args);
  };
  // A reset on transfer can also erase a miss *before* the next service.
  // Count both directions on the unchanged gallery history.
  const resets = { loadOnly: 0, transferOnly: 0, both: 0, neither: 0 };
  t.load = function (head) {
    const a = listeners[0].has(head.number), b = listeners[1].has(head.number);
    if (a) resets[b ? 'both' : 'loadOnly']++;
    else resets[b ? 'transferOnly' : 'neither']++;
    for (const l of listeners) l.load(head);
    load.call(this, head);
  };
  return {
    look(reading) {
      for (const listener of listeners) listener.look(reading);
    },
    finish() {
      delete t.load;
      delete t.contact;
      const results = listeners.map((l) => l.result);
      assert.equal(results[0].used, t.uses);
      assert.equal(resets.loadOnly + resets.both, results[0].used);
      assert.equal(resets.transferOnly + resets.both, results[1].used);
      return { results, resets };
    },
  };
}

const bytes = (v) => Buffer.from(v.buffer, v.byteOffset, v.byteLength);
function different(a, b) {
  let changed = 0, sum = 0;
  for (let j = 0; j < a.length; j += 4) {
    const d = (a[j] - b[j]) ** 2 + (a[j + 1] - b[j + 1]) ** 2 + (a[j + 2] - b[j + 2]) ** 2;
    if (d) changed++;
    sum += d;
  }
  return { changed, rms: Math.sqrt(sum / (3 * a.length / 4)) };
}

async function run(dir) {
  const { info, play } = tape(dir), { mark: { settings: s }, grid, receipts } = info;
  assert.deepEqual([info.mark.frames, info.mark.edits, s.rates.pool, grid], [0, [], 1, [384, 252]]);
  assert.equal(receipts.ordinary.count, dates.at(-1));
  assert.deepEqual([s.hand, s.reach, s.prime, s.studioTemperature, s.budget], [
    'following',
    present.reach,
    present.ground,
    present.room,
    undefined,
  ]);
  const { site, looks } = readings(s, receipts.ordinary.count);
  const gallery = makeFilm(...grid, s.mode, s.budget, s.hand, s.studioTemperature, s.reach, s.prime);
  play('prep', (v, i) => gallery.apply(v, paintStep, i - 1));
  const arms = { gallery, control: fork(gallery) }, comparisons = [];
  const add = (name, weight, forget) => {
    arms[name] = fork(gallery);
    arms[name].equip(hand(weight, forget));
  };
  function compare(left, right) {
    comparisons.push({ left, right, first: {}, dates: {} });
  }
  compare('gallery', 'control');
  for (const stop of stops) {
    const id = (weight) => stop + '-' + weight;
    for (const weight of ['flow', 'sweep', 'count', 'folded']) {
      // Feed sum |step net| through the same scalar socket as |sum step net|.
      add(id(weight), weight === 'folded' ? 'flow' : weight, stop);
    }
    compare(id('flow'), id('sweep'));
    compare(id('count'), id('flow'));
    compare(id('flow'), id('folded'));
    compare(id('folded'), id('sweep'));
  }
  compare('gallery', 'on-load-count');
  // The only prospective gallery change here keeps the gallery's own
  // distance and replaces exactly one clause about forgetting.
  add('until-transfer', 'distance', 'on-transfer');
  compare('gallery', 'until-transfer');
  // Diagnostic intersection of the two policies. This extra erasure
  // after service is local to the replay. Both comparisons use distance.
  add('either', 'distance', 'on-transfer');
  const tool = arms.either.tools, accept = tool.load;
  tool.load = function (head) {
    accept.call(this, head);
    const offset = 4 * head.number;
    this.slots[0].memory.fill(0, offset, offset + 4);
  };
  compare('gallery', 'either');
  compare('either', 'until-transfer');
  // Two looks from the synthetic, isolated column. Every later weight is one.
  for (const name of ['zero', 'residue', 'legs']) {
    add(name, 'flow', 'on-load');
    compare('on-load-count', name);
  }
  const observer = listen(gallery);
  const copy = new Uint8Array(info.bytes);
  play('ordinary', (v, i) => {
    const water = looks[i - 1];
    observer.look(water);
    copy.set(v);
    for (const [name, film] of Object.entries(arms)) {
      const t = film.tools;
      switch (name) {
        case 'gallery':
        case 'control':
        case 'until-transfer':
        case 'either':
          break;
        case 'zero':
          t.flow = i <= 2 ? 0 : 1;
          break;
        case 'residue':
          t.flow = opening[i - 1]?.flow ?? 1;
          break;
        case 'legs':
          t.flow = opening[i - 1]?.sweep ?? 1;
          break;
        default:
          if (name.endsWith('-sweep')) t.sweep = water.sweep;
          if (name.endsWith('-folded')) t.flow = water.folded;
          if (name.endsWith('-flow')) t.flow = water.flow;
      }
      film.apply(v, paintStep);
      assert.deepEqual(v, copy);
    }
    for (const { left, right, first, dates: cuts } of comparisons) {
      const a = arms[left], b = arms[right];
      for (const k of ['mass', 'color', 'direction', 'height']) {
        if (!first[k] && !bytes(a.surface[k]).equals(bytes(b.surface[k]))) first[k] = i;
      }
      if (dates.includes(i)) cuts[i] = different(a.color, b.color);
    }
    if (i === dates.at(-1)) {
      for (const [id, film] of Object.entries(arms)) saveFilm(dir, id, film);
    }
  });
  const listening = observer.finish();
  assert.deepEqual(comparisons[0].first, {});
  const closing = await studioDigest(gallery);
  assert.equal(closing, await studioDigest(arms.control));
  const books = {};
  for (const [name, film] of Object.entries(arms)) {
    assert.equal(film.frames, info.prep + receipts.ordinary.count);
    const sums = balance(film);
    assert.equal(sums.time, arms.gallery.surface.time);
    const hash = createHash('sha256');
    for (const v of [film.color, film.direction, film.height]) hash.update(bytes(v));
    books[name] = { ...sums, uses: film.tools.uses, sha256: hash.digest('hex') };
  }
  const report = {
    runtime: [process.version, process.platform, process.arch],
    info,
    site,
    looks,
    opening,
    listening,
    comparisons,
    closing,
    books,
  };
  writeFileSync(join(dir, 'remember.json'), JSON.stringify(report, null, 2) + '\n');
  console.log(s.profile, listening);
  for (const { left, right, first, dates: cuts } of comparisons) console.log(left, right, first, cuts[240]);
}
assert.ok(process.argv.length > 2, 'Supply at least one directory from reunion-record.cjs');
for (const dir of process.argv.slice(2)) await run(dir);
