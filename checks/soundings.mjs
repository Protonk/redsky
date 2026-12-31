// Use the real column and oil calculations on both sides of each comparison.
import assert from 'node:assert/strict';
import { paintStep, World } from '../site/world.js';
import { Studio } from '../site/studio.js';
import { settingsFrom } from '../site/settings.js';
import { nx, poolStep } from '../site/pool.js';
import { stride } from '../site/paint.js';
import { slowMean, surfaceMean } from '../site/vendor/motion.js';
import { face } from '../site/soundings/water.js';
import { measure, travel } from '../site/soundings/crossing.js';
import { open } from '../site/soundings/index.js';

function near(a, b, tolerance = 1e-12) {
  assert.ok(Math.abs(a - b) < tolerance, a + ' vs ' + b);
}

// Equal waves travelling in opposite directions. Column nine is still.
// A constant offset in a bin and a common flash cancel in the residuals.
{
  const rows = Array.from({ length: 450 }, (_, t) =>
    Float64Array.from({ length: 256 }, (_, i) => {
      const x = i % 16, y = Math.floor(i / 16);
      const sign = x === 0 ? 1 : x === 15 ? -1 : 0;
      const wave = sign ? Math.sin((y - sign * t / 9) * Math.PI / 2) : 0;
      return wave + y + (t % 2);
    }));
  const { field, reading } = measure(rows);
  const { columns, columnRms, rms } = reading;
  assert.equal(columns.length, 16);
  assert.ok(columns[0] > 1.99 && columns[15] < -1.99);
  near(columnRms[8], 0);
  near(reading.travel[3], 0);
  near(rms ** 2, columnRms.reduce((sum, x) => sum + x * x, 0) / 16);
  const back = field.toReversed();
  for (const x of [0, 15]) near(travel(back, 9, x), -columns[x]);
  const still = measure(Array(450).fill(new Float64Array(256))).reading;
  assert.ok(still.columns.every((v) => v === 0));
  assert.ok(still.travel.every((v) => v === 0));
}

const home = new World({ ...settingsFrom(), pollen: true });
assert.throws(() => open(home), /Prepare/);
home.prepare();
for (let n = 0; n < 6; n++) home.exposure();
const checkPoint = structuredClone(home.pool.inspect());

{
  const s = open(home, { limit: 3 });
  assert.throws(() => s.watch.face(0, 0, 'x'), /wet/);
  assert.throws(() => s.watch.face(10, 17, 'y'), /x or z/);
  assert.throws(() => s.watch.face(nx - 1, 17, 'x'), /grid/);
  assert.throws(() => s.reply.wind(10, 17, 'z', { seconds: 0 }), /interval/);
  assert.throws(() => s.reply.wind(10, 17, 'z', { seconds: 601 }), /shorter/);
  assert.throws(() => s.watch.ray(.1, .2), /renderer/);
  assert.throws(() => s.watch.deposit(1, 1), /oil/);
  for (const bad of [7, null, { after: 7 }, { seconds: 1, omit: 7, wrong: 0 }]) {
    assert.throws(() => s.reply.wind(10, 17, 'z', bad), /option/);
  }
  const current = s.watch.face(10, 17, 'z').until((row) => row.step === 5);
  const across = s.watch.face(10, 17, 'x').until((r) => r.step === 6);
  const small = s.watch.sample((w) => w.pool.eta.subarray(0, 4));
  const grain = s.watch.sample((w) => w.pool.pollen.inspect());
  const coast = s.watch.sample((w) => [w.terrain.relief[0], w.pool.topX === w.pool.pollen.field.topX]);
  assert.equal(home.map, undefined);
  const end = await s.advance(1);
  assert.equal(end.hit.step, 5);
  assert.deepEqual(end.hits.map((m) => [m.observer, m.row.axis, m.row.step]), [[current.id, 'z', 5], [
    across.id,
    'x',
    6,
  ]]);
  assert.equal(small.latest().value.buffer.byteLength, 32);
  end.hits[0].row.h = 0;
  assert.ok(s.stats().hits[0].row.h > 0);
  assert.equal(end.frame, 2);
  assert.equal(end.tick, 16);
  assert.equal(end.step, 8);
  assert.equal(current.count, 8);
  assert.equal(grain.count, 2);
  assert.ok(Number.isFinite(coast.latest().value[0]));
  assert.equal(coast.latest().value[1], true);
  assert.equal(home.map, undefined);
  assert.deepEqual(current.history().map((r) => r.step), [6, 7, 8]);
  const last = current.latest();
  last.h = 0;
  assert.ok(current.latest().h > 0);
  assert.ok(current.stop());
  assert.throws(() => current.until(() => true), /disconnected/);
  s.controls({ rates: { pool: 0 } });
  assert.throws(() => s.controls({ rates: { pool: 1 }, forcing: { wind: -1 } }), /wind/);
  assert.equal(s.controls().rates.pool, 0);
  assert.equal(s.advanceSync(paintStep).step, 8);
  assert.equal(current.count, 8);
  assert.equal(grain.count, 3);
  assert.ok(s.close());
  assert.equal(s.close(), false);
  await assert.rejects(s.advance(1), /closed/);
  assert.throws(() => s.watch.sample(() => 0), /closed/);
  assert.equal(grain.count, 3);
  assert.equal(grain.stop(), false);
  assert.throws(() => grain.until(Boolean), /disconnected/);
}

{
  const s = open(home);
  s.advanceSync(.4);
  const probe = s.watch.face(10, 17, 'z');
  const cancelled = s.omit.wind(10, 17, 'z', 1000);
  assert.equal(s.stats().pending.step, 1024);
  assert.ok(cancelled.cancel());
  assert.equal(s.stats().pending, null);
  const predicted = s.reply.wind(10, 17, 'z', { omit: 7 });
  assert.equal(predicted.start.step, 24);
  const plan = s.omit.wind(10, 17, 'z', 7);
  assert.equal(plan.step, 31);
  assert.equal(cancelled.cancel(), false);
  s.advanceSync();
  assert.equal(s.stats().pending.step, 31);
  const result = await s.advance();
  assert.equal(result.pending, null);
  assert.equal(plan.cancel(), false);
  const missed = probe.history()[6], twin = predicted.rows[6];
  assert.deepEqual([missed.step, missed.frame, missed.tick], [twin.step, twin.frame, twin.tick]);
  assert.equal(missed.step, 31);
  assert.equal(missed.removedWindKick, twin.original.windKick);
  assert.equal(missed.windKick, 0);
  assert.equal(twin.replay.windKick, 0);
  assert.equal(result.omitted.windKick, missed.removedWindKick);
  assert.equal(probe.latest().removedWindKick, null);
  s.close();
}

// Omit one *accepted* impulse in the explicitly stepped basin and compare
// every step to Reply. The replay holds pressure, the other basin replies.
function pair(x, z, axis, omit, options = {}) {
  const normal = open(home), other = open(home);
  for (const s of [normal, other]) s.controls(options);
  const a = normal.watch.face(x, z, axis), b = other.watch.face(x, z, axis);
  const result = normal.reply.wind(x, z, axis, { omit });
  assert.equal(normal.stats().step, 0);
  other.omit.wind(x, z, axis, omit);
  assert.throws(() => other.reply.wind(x, z, axis), /pending/);
  normal.advanceSync(1);
  other.advanceSync(1);
  const base = a.history(), actual = b.history();
  assert.equal(base.length, result.rows.length);
  assert.equal(base[omit - 1].pressure, actual[omit - 1].pressure);
  assert.equal(actual[omit - 1].windKick, 0);
  assert.notEqual(base[omit - 1].windKick, 0);
  for (const [k, row] of result.rows.entries()) {
    for (const name of Object.keys(row.original)) {
      assert.equal(base[k][name], row.original[name]);
      assert.equal(actual[k][name], row.live[name]);
    }
    if (row.step <= omit) assert.equal(row.reply, 0);
    if (row.step < omit) assert.equal(row.replayDelta, 0);
    for (const coast of [row.original, row.live, row.replay]) {
      near(coast.forward - coast.backward, coast.surfaceMean * poolStep, 1e-18);
    }
  }
  assert.equal(base[omit].windKick, actual[omit].windKick);
  // With the same pressure throughout, the difference evolves freely
  // from a single kick (J,J). Integrate once over the entire interval.
  const { h, clock, windKick } = base[omit - 1];
  const n = base.length - omit + 1, t = n * clock;
  const expected = -windKick / h * n * poolStep * surfaceMean(slowMean(t), slowMean(9 * t), 1, 1);
  near(result.last.replayDelta, expected, 1e-16);
  normal.close();
  other.close();
  return result;
}

const { last } = pair(10, 17, 'z', 1);
near(last.liveDelta, 8.50006652202e-7, 1e-13);
near(last.replayDelta, 3.59558731283e-6, 1e-13);
// With the local wind the old face no longer reverses within this second.
// The instantaneous and integrated signs still disagree on this neighbour.
const { rows } = pair(13, 20, 'z', 1);
assert.ok(rows[16].original.surface < 0 && rows[16].original.travel > 0);
console.log('One missed push in Firline, µm', last.replayDelta * 1e6, last.liveDelta * 1e6);
assert.deepEqual(home.pool.inspect(), checkPoint);
assert.equal(home.ticks, 12);
assert.equal(home.rates.pool, 1);

// Compare |∫v| with ∫|v|. The latter also counts a turn inside one step.
{
  const text = `(instrument tide (at contact)
    (remember aim (weighted-by flow) (scope brush))
    (offer mean-colour (at next-mix)))
  (instrument both (at contact) (remember aim (weighted-by sweep)))
  (painter mine plain (tools tide both))`;
  const site = [13, 20, 'z'];
  const film = new Studio(16, 12, 'B', undefined, 19, 'overlap', 'following', 5);
  const samples = (i) => new Uint8Array(16 * 12 * 4).fill(i % 2 ? 220 : 50);
  for (let i = 0; i < 5; i++) film.apply(samples(i), paintStep, i);
  const initial = film.account();
  const s = open(home, { film, samples });
  assert.throws(() => s.equip('(painter mine proposed)'), /exposure/);
  for (const spec of ['reach square', 'room 20', 'ground 4']) {
    assert.throws(() => s.equip('(painter mine plain (' + spec + '))'), /reach, room and ground/);
  }
  assert.throws(() => s.equip('(painter mine plain)', { face: site }), /flow/);
  assert.throws(() => s.equip(text), /face/);
  assert.throws(() => s.equip(text, { face: [0, 0, 'x'] }), /wet/);
  assert.deepEqual(s.account(), initial);
  assert.equal(s.equip(text, { face: site }), 'mine');
  const watch = s.watch.face(...site);
  let previous = s.account(), travel = 0, reversed = false, within = false;
  // An invalid replacement leaves the first tool and its clock connected.
  assert.throws(() => s.equip(text, { face: [10, 17, 'y'] }), /x or z/);
  for (let i = 1; i <= 8; i++) {
    s.advanceSync();
    const next = s.account(), current = watch.latest().travel;
    const n = next.contacts - previous.contacts;
    const delta = next.tools.instruments[0].weight - previous.tools.instruments[0].weight;
    near(delta, n * Math.abs(current - travel), 1e-16);
    const steps = watch.history().slice(-4);
    const sweep = steps.reduce((sum, r) => sum + r.forward + r.backward, 0);
    const gross = next.tools.instruments[1].weight - previous.tools.instruments[1].weight;
    near(gross, n * sweep, 1e-16);
    if (n && steps.some((r) => r.surfaceMean * (current - travel) < 0)) reversed = true;
    if (n && steps.some((r) => r.forward > 0 && r.backward > 0)) {
      const wholeSteps = steps.reduce((sum, r) => sum + Math.abs(r.surfaceMean) * poolStep, 0);
      assert.ok(gross > n * wholeSteps && gross > delta);
      within = true;
    }
    previous = next;
    travel = current;
  }
  assert.ok(reversed && within && previous.tools.uses > 0);
  // A parked pool supplies zero weight even when the hand keeps moving.
  s.controls({ rates: { pool: 0 } });
  s.advanceSync();
  assert.ok(s.account().contacts > previous.contacts);
  assert.equal(s.account().tools.samples, previous.tools.samples);
  assert.throws(() => s.equip('(painter mine plain)'), /first exposure/);
  s.close();
  assert.deepEqual(film.account(), initial);
  assert.deepEqual(home.pool.inspect(), checkPoint);
}

home.pool.qx[10 + 17 * nx] = 1e-6;
pair(10, 17, 'x', 7, { rates: { pool: 1.375 }, exchange: true });

{
  const s = open(home);
  s.watch.sample(() => Promise.resolve(0));
  await assert.rejects(s.advance(.1), /synchronous/);
  assert.equal(s.active, false);
  const branch = open(home);
  const pending = branch.advance(1000);
  assert.throws(() => branch.advanceSync(1), /Already/);
  branch.close();
  assert.equal(await pending, false);
  const stopped = open(home);
  const probe = stopped.watch.face(10, 17, 'z').until(() => stopped.close());
  assert.equal(stopped.advanceSync(.1), false);
  assert.equal(probe.count, 1);
  assert.equal(stopped.stats().frame, 1);
  assert.equal(probe.stop(), false);
  assert.throws(() => stopped.watch.sample(() => 0), /closed/);
}

// Renewal of a coupled eddy consumes a private random stream. Compare
// against the original *after* the branch has spent those random numbers.
{
  const world = new World({ weatherModel: 'coupled', rates: { weather: 32 } });
  world.prepare();
  world.exposure();
  const s = open(world);
  assert.throws(() => face(undefined, 10, 17, 'z'), /no pool/);
  const read = (w) => w.weather.wind(0, 3, .5);
  const wind = s.watch.sample(read);
  s.advanceSync(.4);
  for (const row of wind.history()) {
    world.exposure();
    assert.deepEqual(row.value, read(world));
  }
  s.close();
}

// A single small charge of vermilion, with no other source of this pigment.
// Independently run the uninstrumented studio. Compare the entire distribution,
// including material stranded on a brush and the final dry underpainting.
{
  const make = () => new Studio(16, 12, 'C', [0, 0, .0004, 0, 0, 0, 0, 0], 40, 'overlap', 'following');
  const film = make(), reference = make();
  const samples = (i) => new Uint8Array(16 * 12 * 4).fill(i % 2 ? 220 : 50);
  const s = open(home, { film, samples, limit: 128 });
  assert.throws(() => s.equip('(painter mine plain)'), /continuing B/);
  const tag = s.follow.well(11, 'vermilion');
  const lifted = s.follow.pickup('vermilion');
  const absent = s.follow.pickup('flake white');
  assert.ok(lifted.account().pending);
  let firstPickup;
  near(tag.account().initialNL, 3.84);
  s.controls({ rates: { pool: 0, sea: 0, trees: 0, weather: 0 } });
  for (let n = 1; n <= 60; n++) {
    if (n === 10) s.controls({ rates: { paint: 32 } });
    s.advanceSync(paintStep);
    reference.apply(samples(n), paintStep * (n < 10 ? 1 : 32));
    const f = reference.surface;
    firstPickup ??= tag.history().find((e) => e.backNL > 0);
    if (firstPickup) {
      near(lifted.account().initialNL, firstPickup.backNL);
      assert.equal(lifted.account().pending, false);
      near(lifted.account().errorNL, 0);
    }
    const rows = tag.where();
    let total = 0;
    for (const row of rows) {
      const { place, x, y, id, nL } = row;
      const site = x + y * f.w;
      const expected = place === 'brush'
        ? f.heads[id].mass[2]
        : place === 'well'
        ? f.tray[id * stride + 2]
        : (place === 'mobile' ? f.mass : f.setMass)[site * stride + 2];
      near(nL, 50 * expected);
      total += nL;
    }
    near(total, 3.84);
    near(tag.account().errorNL, 0);
  }
  assert.ok(firstPickup);
  assert.ok(absent.account().pending);
  assert.equal(absent.count, 0);
  near(lifted.account().setNL, firstPickup.backNL);
  near(tag.account().setNL, 3.84);
  near(tag.account().maxExcessNL, 0);
  near(lifted.account().maxExcessNL, 0);
  assert.deepEqual(s.account(), reference.account());
  assert.ok(tag.count > 128);
  assert.equal(tag.history().length, 128);
  assert.equal(film.frames, 0);
  assert.equal(film.surface.transfers, undefined);
  console.log('Vermilion, nL', tag.account());
  s.close();

  // Negative control. Skip the label's first draw without changing the
  // physical draw. Total label volume still balances in the wrong place.
  const lost = open(home, {
    film: make(),
    display: (_, studio) => ({
      expose(dt) {
        studio.surface.transfers.draw = () => {};
        studio.apply(samples(1), dt);
      },
      close() {},
    }),
  });
  const wrong = lost.follow.well(11, 'vermilion');
  lost.advanceSync();
  near(wrong.account().errorNL, 0);
  near(wrong.account().maxExcessNL, 3.84);
  assert.equal(wrong.account().worst.place, 'well');
  lost.close();
}

{
  const film = new Studio(48, 32, 'B', undefined, 19, 'overlap', 'following', 5);
  const samples = (i) => new Uint8Array(48 * 32 * 4).fill(i % 3 === 0 ? 230 : 30);
  film.apply(samples(1), paintStep);
  const s = open(home, { film, samples, limit: 10000 });
  const { x, y, nL } = s.follow.richest('flake white');
  const white = s.follow.pigment(x, y, 'flake white'), all = s.follow.mixture(x, y);
  const site = s.watch.deposit(x, y);
  near(white.account().initialNL, nL);
  assert.throws(() => s.follow.pigment(x, y, 'blue'), /name/);
  white.until((row) => row.kind === 'contact' && row.backNL > 0);
  const { hit, frame: matched } = s.advanceSync(5);
  assert.equal(hit.x, x);
  assert.equal(hit.y, y);
  assert.equal(hit.to, 'mobile');
  assert.equal(hit.frame, matched);
  assert.deepEqual(hit, white.history().find((row) => row.backNL > 0));
  assert.ok(white.stop());
  const saved = white.account();
  s.advanceSync((75 - matched) * paintStep);
  assert.deepEqual(white.account(), saved);
  near(all.account().maxExcessNL, 0);
  assert.equal(white.where()[0].frame, matched);
  assert.deepEqual(new Set(all.history().map((e) => e.kind)), new Set(['draw', 'contact', 'wipe']));
  assert.ok(all.account().wellNL > 0);
  near(white.account().errorNL, 0);
  near(all.account().errorNL, 0);
  const moved = all.where();
  moved[0].nL = Infinity;
  assert.ok(all.where().every((r) => Number.isFinite(r.nL)));
  const wipe = all.history().find((r) => r.kind === 'wipe');
  assert.ok(wipe.from === 'brush' && wipe.to === 'well' && wipe.outNL > 0);
  assert.equal(film.frames, 1);
  for (let i = 1; i <= 75; i++) film.apply(samples(i), paintStep);
  const { frame, tick, step, poolSeconds, ...value } = site.latest();
  assert.deepEqual(value, film.inspect(x + 48 * y));
  assert.deepEqual([frame, tick, step, poolSeconds], [75, home.ticks + 150, 300, 300 * poolStep]);
  s.close();
}
console.log('Soundings checked.');
