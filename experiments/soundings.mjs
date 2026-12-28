// Use the real column and oil calculations on both sides of each comparison.
import assert from 'node:assert/strict';
import { paintStep, World } from '../site/world.js';
import { Studio } from '../site/studio.js';
import { settingsFrom } from '../site/settings.js';
import { nx, poolStep } from '../site/pool.js';
import { stride } from '../site/paint.js';
import { open } from '../site/soundings/index.js';

function near(a, b, tolerance = 1e-12) {
  assert.ok(Math.abs(a - b) < tolerance, a + ' vs ' + b);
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
  const current = s.watch.face(10, 17, 'z').until((row) => row.step === 5);
  const grain = s.watch.sample((w) => w.pool.pollen.inspect());
  const coast = s.watch.sample((w) => [w.terrain.relief[0], w.pool.topX === w.pool.pollen.field.topX]);
  assert.equal(home.map, undefined);
  const end = await s.advance(1);
  assert.equal(end.hit.step, 5);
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
  }
  assert.equal(base[omit].windKick, actual[omit].windKick);
  normal.close();
  other.close();
  return result;
}

const { last, rows } = pair(10, 17, 'z', 1);
near(last.liveDelta, 1.56358741833e-8, 1e-16);
near(last.replayDelta, 6.61408363014e-8, 1e-16);
assert.ok(rows[3].original.surface < 0 && rows[3].original.travel > 0);
console.log('One missed push in Firline, µm', last.replayDelta * 1e6, last.liveDelta * 1e6);
assert.deepEqual(home.pool.inspect(), checkPoint);
assert.equal(home.ticks, 12);
assert.equal(home.rates.pool, 1);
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
  const world = new World({ profile: 'flor', weatherModel: 'coupled', rates: { weather: 32 } });
  world.prepare();
  world.exposure();
  const s = open(world);
  assert.throws(() => s.watch.face(10, 17, 'z'), /no pool/);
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
  assert.ok(tag.count > 128);
  assert.equal(tag.history().length, 128);
  assert.equal(film.frames, 0);
  assert.equal(film.surface.transfers, undefined);
  console.log('Vermilion, nL', tag.account());
  s.close();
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
