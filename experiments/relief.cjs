// Compare contact laws on copies of one finished minute. Run after pages.mjs.
// node experiments/relief.cjs OUT [profile ...] with STEPS=60 or 900.
// WATCH=x,y,width,height adds site receipts. A single site includes every touch.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { webkit } = require('playwright');
const { seat } = require('./minute.cjs');

function setup({ fork, attendLater, rules, watch, atLimit, revisionTarget }) {
  const { painter: p, world, optics, gpu } = redsky;
  const { w, h } = p;
  if (w !== 384 || h !== 252 || p.film.frames !== 5 || p.film.mode !== 'B') {
    throw Error('Unexpected preparation');
  }
  const kits = [], original = p.film;
  const y = (bytes, i) => .27 * bytes[4 * i] + .62 * bytes[4 * i + 1] + .11 * bytes[4 * i + 2];
  // Half-open rectangles in the 640 × 420 picture from top left.
  function sites(x, y, width, height) {
    const a = [];
    for (let i = 0; i < w * h; i++) {
      const u = (i % w + .5) * 640 / w, v = (h - Math.floor(i / w) - .5) * 420 / h;
      if (x <= u && u < x + width && y <= v && v < y + height) a.push(i);
    }
    return a;
  }
  const windows = [175, 225, 275].map((x) => sites(x, 35, 25, 10));
  const locations = watch ? sites(...watch) : [];
  if (watch && (!locations.length || locations.length > 1024)) throw Error('Watch 1 to 1024 sites');
  const rgb = (bytes, i) => [...bytes.slice(4 * i, 4 * i + 3)];
  function contrast(bytes) {
    const [a, b, c] = windows.map((indices) => indices.reduce((v, i) => v + y(bytes, i), 0) / indices.length);
    return (a + c) / 2 - b;
  }
  let sample, frame = 0;
  function observe(s, name) {
    const f = s.surface;
    const movement = { contacts: 0, transfers: 0, empty: 0, full: 0, noGive: 0, laidUL: 0, liftedUL: 0 };
    const patch = new Map(locations.map((i) => [i, { i, laidNL: 0, liftedNL: 0 }]));
    if (patch.size === 1) patch.get(locations[0]).touches = [];
    const first = [];
    f.observe = (i, give, take, pressure, moved) => {
      movement.contacts++;
      if (moved) movement.transfers++;
      if (!give) movement.noGive++;
      if (!f.loaded) movement.empty++;
      else if (give === f.loaded) movement.full++;
      movement.laidUL += give * .05;
      movement.liftedUL += take * .05;
      if (frame === 1) first.push([i, pressure]);
      const spot = patch.get(i);
      if (spot) {
        spot.laidNL += give * 50;
        spot.liftedNL += take * 50;
        spot.touches?.push({
          frame,
          pressure,
          laidNL: give * 50,
          liftedNL: take * 50,
          aim: rgb(s.mind.aim, i),
          before: rgb(s.color, i),
        });
      }
    };
    kits.push({ s, name, movement, first, patch });
  }
  function audit() {
    const ref = kits[0].first;
    for (const { first, movement } of kits) {
      let n = 0;
      while (
        n < Math.min(ref.length, first.length) && first[n][0] === ref[n][0] &&
        first[n][1] === ref[n][1]
      ) n++;
      if (!n) throw Error('First touch or pressure differs');
      movement.commonPrefix = n;
    }
  }
  function compare(a, b, refA, refB) {
    let dot = 0, norm = 0, change = 0;
    for (let i = 0; i < a.length; i++) {
      if (i % 4 === 3) continue;
      const d = a[i] - b[i], r = refA[i] - refB[i];
      dot += d * r;
      norm += r * r;
      change += d * d;
    }
    return { rms: Math.sqrt(change / (w * h * 3)), projection: norm ? dot / norm : null };
  }
  return {
    advance(n) {
      for (let j = 0; j < n; j++) {
        const dt = world.exposure(), light = optics.render(world);
        sample = p.sample(light, p.expose(light, dt));
        if (!kits.length) original.apply(sample, dt);
        else {
          frame++;
          for (const { s, patch } of kits) {
            s.apply(sample, dt);
            // A site can occur at most once during an impression.
            const touch = patch.get(locations[0])?.touches?.at(-1);
            if (touch?.frame === frame) touch.after = rgb(s.color, locations[0]);
          }
          if (frame === 1) audit();
        }
      }
    },
    leave() {
      for (const rule of rules) {
        for (const sealed of [false, true]) {
          const s = fork(original);
          attendLater(s, 28800, sealed);
          s.brush.relief = rule;
          observe(s, rule + (sealed ? '-sealed' : '-open'));
        }
      }
    },
    read() {
      const a = kits[0].s.color, b = kits[1].s.color;
      const row = { frame, lightContrast: contrast(sample), films: {} };
      for (const [k, { s, name, movement, patch }] of kits.entries()) {
        const u = s.color;
        const balanceNL = Math.max(...s.account().rows.map((r) => 50 * Math.abs(r.error)));
        const pair = k % 2 ? null : compare(u, kits[k + 1].s.color, a, b);
        row.films[name] = {
          ...movement,
          atLimit: atLimit(s.surface),
          contrast: contrast(u),
          balanceNL,
          change: compare(u, original.color, k % 2 ? b : a, original.color),
          pair,
        };
        if (patch.size) {
          const f = s.surface;
          row.films[name].sites = Array.from(patch.values(), (spot) => {
            const { i } = spot;
            return {
              ...spot,
              maxAbovePrimerNL: 50 * revisionTarget(1) * f.tooth[i],
              aim: rgb(s.mind.aim, i),
              mobileNL: 50 * f.mobile[i],
              setNL: 50 * f.dry[i],
              face: rgb(u, i),
              sample: rgb(sample, i),
              backing: [...f.base.slice(3 * i, 3 * i + 3)].map((v) => Math.round(255 * v ** (1 / 2.1))),
            };
          });
        }
      }
      return row;
    },
    picture(index) {
      if (index < 0) p.reference(optics.light);
      else {
        p.film = kits[index]?.s ?? original;
        p.show();
      }
      if (gpu.gl.getError() || gpu.gl.isContextLost()) throw Error('Bad WebGL readback');
      return gpu.gl.canvas.toDataURL();
    },
  };
}

async function visit(browser, out, id, steps) {
  const dir = path.join(out, id);
  fs.mkdirSync(dir);
  const { page, finish } = await seat(browser, id);
  const watch = process.env.WATCH?.split(',').map(Number);
  if (watch) assert.ok(watch.length === 4 && watch.every(Number.isFinite));
  const algorithms = await page.evaluateHandle(async (watch) => {
    const { fork } = await import(new URL('../fork.js', location.href).href);
    const { atLimit, revisionTarget } = await import(new URL('../relief.js', location.href).href);
    const { attendLater } = await import(new URL('../absence.js', location.href).href);
    return {
      fork,
      attendLater,
      rules: ['mobile', 'ground', 'level', 'half'],
      watch,
      atLimit,
      revisionTarget,
    };
  }, watch);
  const runner = await page.evaluateHandle(setup, algorithms);
  async function advance(n) {
    for (let i = 0; i < n; i += 60) await runner.evaluate((r, k) => r.advance(k), Math.min(n - i, 60));
  }
  async function png(name, k) {
    const data = await runner.evaluate((r, i) => r.picture(i), k);
    fs.writeFileSync(path.join(dir, name + '.png'), Buffer.from(data.split(',')[1], 'base64'));
  }
  await advance(900);
  await png('departure', 0);
  await runner.evaluate((r) => r.leave());
  const rows = [];
  let past = 0;
  for (const frame of [0, 1, 15, 60, 240, 900]) {
    if (frame > steps) break;
    await advance(frame - past);
    past = frame;
    const row = await runner.evaluate((r) => r.read());
    for (const reading of Object.values(row.films)) {
      assert.ok(reading.balanceNL < .00001);
      if (!frame) assert.equal(reading.change.rms, 0);
    }
    rows.push(row);
    if (frame === 60 || frame === steps) {
      await png('light' + frame, -1);
      for (const [k, name] of Object.keys(row.films).entries()) await png(name + frame, k);
    }
    console.log(id, frame);
    fs.writeFileSync(path.join(dir, 'readings.json'), JSON.stringify(rows, null, 2) + '\n');
  }
  await finish();
}
async function main() {
  const [out, ...ids] = process.argv.slice(2);
  const names = ['flor', 'firline', 'the-ledge', 'monkeys-birthday'];
  const steps = Number(process.env.STEPS ?? 60);
  assert.ok(out && ids.every((id) => names.includes(id)) && [60, 900].includes(steps));
  fs.mkdirSync(out, { recursive: true });
  const browser = await webkit.launch();
  try {
    for (const id of ids.length ? ids : names) await visit(browser, out, id, steps);
  } finally {
    await browser.close();
  }
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
