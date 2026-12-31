// Build dist with node tools/pages.mjs. Then node experiments/paper/inch.cjs NEW.json [NEW-TAPE.json]
// Fixed before observing the sitting: 120 display pixels/inch, 30 pixels/row.
// The plate masks the meter for impression 2700 only. The hand sees the full view.
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { closeSync, openSync, writeFileSync } = require('node:fs');
const { webkit } = require('playwright');
const { seat } = require('../../tools/minute.cjs');

async function sitting(trace) {
  const { world, painter: p, optics, gpu } = redsky;
  const module = (name) => import(new URL('../' + name + '.js', location.href).href);
  const { fork } = await module('fork');
  const { pigments, stride } = await module('paint');
  const { exposureAt } = await module('instrument');
  const mark = redsky.bookmark();
  function check(ok, what) {
    if (!ok) throw Error(what);
  }
  check(
    mark.version === 11 && p.w === 384 && p.h === 252 && p.film.frames === 5 && world.rates.paint === 1,
    'Instrument or clock',
  );
  check(
    p.hand === 'following' && p.bearing === 'bundle' && p.film.mode === 'B' && p.meterMode === 'instant' &&
      p.response === 'partial' && p.gain === 1,
    'Gallery hand',
  );
  check(p.probes.w === 20 && p.probes.h === 14 && stride === 9, 'Probe or pigment grid');
  const rows = { ordinary: 14, sham: 14, two: 8, three: 12 };
  const vector = () => Array(10).fill(0);
  function portion(a, k, free, share = 1) {
    const v = Array.from(a.subarray(k, k + stride), (x) => x * share);
    v.push(free * share);
    return v;
  }
  function add(sum, v) {
    for (let j = 0; j < v.length; j++) sum[j] += v[j];
  }
  function held(f) {
    const sum = vector();
    for (const head of f.heads) add(sum, portion(head.mass, 0, head.free));
    return sum;
  }
  async function digest(a) {
    const hash = await crypto.subtle.digest('SHA-256', a);
    return Array.from(new Uint8Array(hash), (x) => x.toString(16).padStart(2, '0')).join('');
  }
  function identical(a, b, path = 'studio', seen = new Map()) {
    if (Object.is(a, b)) return;
    if (!a || !b || typeof a !== 'object' || Object.getPrototypeOf(a) !== Object.getPrototypeOf(b)) {
      throw Error(path);
    }
    if (seen.has(a)) return check(seen.get(a) === b, path);
    seen.set(a, b);
    if (ArrayBuffer.isView(a)) {
      check(a.length === b.length && a.every((x, i) => Object.is(x, b[i])), path);
      return;
    }
    check(Object.keys(a).length === Object.keys(b).length, path);
    for (const k of Object.keys(a)) identical(a[k], b[k], path + '.' + k, seen);
  }

  // All receipts are cumulative, but retain event lists only for the current look.
  const nextContact = new WeakMap();
  let currentFrame, recording = false, tape = [];
  function ledger(film, name) {
    const { brush, mind, tools, surface: f } = film;
    const { box } = brush;
    const totals = {
      quotes: 0,
      services: 0,
      seconds: 0,
      draws: 0,
      volume: 0,
      wipes: 0,
      contacts: 0,
      moved: 0,
      draw: vector(),
      wipe: vector(),
      give: vector(),
      take: vector(),
    };
    const events = { quotes: [], services: [], contacts: [] };
    const { service } = mind, { plan } = tools, { begin } = brush, { draw } = box;
    check(!f.transfers && !f.observe, 'Occupied observer');
    let quote, order;
    mind.service = function (head, b, site) {
      if (head.ready) return service.call(this, head, b, site);
      quote = { head: head.number, site, paid: false };
      const seconds = service.call(this, head, b, site);
      quote.recipe = [
        b.returnWell?.id ?? null,
        b.loadWell?.id ?? null,
        b.tint?.id ?? null,
        b.tint ? b.part : 0,
        seconds,
      ];
      events.quotes.push(quote);
      totals.quotes++;
      return seconds;
    };
    tools.plan = function (head, ...aim) {
      const request = plan.call(this, head, ...aim);
      quote.aim = aim;
      quote.request = Array.from(request);
      return request;
    };
    brush.begin = function (head, wanted) {
      check(quote.head === head.number && !quote.paid, 'Unmatched service');
      quote.paid = true;
      order = { ...quote, wanted, before: portion(head.mass, 0, head.free), draws: [], wipe: null };
      begin.call(this, head, wanted);
      order.after = portion(f.load, 0, f.loadFree);
      events.services.push(order);
      totals.services++;
      totals.seconds += order.recipe[4];
    };
    // The box may refill before touching the hairs. Its transfer callback
    // sees the exact mixture then in the well, even for the second dip.
    box.draw = function (well, wanted) {
      const dip = { well: well.id, wanted, volume: 0, mass: vector() };
      order.draws.push(dip);
      draw.call(this, well, wanted);
    };
    const heads = new Map(f.heads.map((head, id) => [head.mass, id]));
    function transfer(kind, id, out, back = 0) {
      if (!trace || name !== 'three') return;
      const brush = kind === 'set' || kind === 'card' ? -1 : heads.get(f.load);
      check(brush !== undefined, 'Unknown brush');
      if (!recording) {
        if (
          currentFrame !== 2700 || order?.head !== 8 || kind === 'contact' || kind === 'set' ||
          kind === 'card'
        ) return;
        check(kind === 'wipe' && brush === 8 && id === 94, 'Initial service');
        recording = true;
      }
      tape.push([currentFrame, kind, brush, id, out, back]);
    }
    f.transfers = {
      draw(id, share) {
        transfer('draw', id, share);
        const well = box.wells[id], dip = order.draws.at(-1);
        check(id === dip.well, 'Wrong well');
        dip.mass = portion(f.tray, well.k, f.reserveFree[id], share);
        dip.volume = well.v * share;
        if (dip.volume > 0) totals.draws++;
        totals.volume += dip.volume;
        add(totals.draw, dip.mass);
      },
      wipe(id, share) {
        transfer('wipe', id, share);
        order.wipe = { well: id, mass: portion(f.load, 0, f.loadFree, share) };
        add(totals.wipe, order.wipe.mass);
        totals.wipes++;
      },
      contact(site, out, back) {
        transfer('contact', site, out, back);
      },
      card(site, share) {
        transfer('card', site, share);
      },
      set(site) {
        transfer('set', site, 1);
      },
    };
    f.observe = (site, give, take, pressure, moved) => {
      const out = f.loaded ? give / f.loaded : 0, back = f.mobile[site] ? take / f.mobile[site] : 0;
      const deposit = portion(f.load, 0, f.loadFree, out);
      const pickup = portion(f.mass, site * stride, f.free[site], back);
      const contact = { head: tools.current, site, moved, pressure, give, take, deposit, pickup };
      events.contacts.push(contact);
      if (order?.head === tools.current && !nextContact.has(order)) nextContact.set(order, contact);
      totals.contacts++;
      if (moved) totals.moved++;
      add(totals.give, deposit);
      add(totals.take, pickup);
    };
    return {
      events,
      totals,
      clear() {
        order = null;
        for (const a of Object.values(events)) a.length = 0;
      },
      detach() {
        delete mind.service;
        delete tools.plan;
        delete brush.begin;
        delete box.draw;
        delete f.observe;
        delete f.transfers;
      },
    };
  }

  // Compare absolute sites on the same support. Distinguish changed
  // destinations from changed mixtures there, and RGB from coat thickness.
  function difference(a, b) {
    const result = {};
    for (
      const [field, width] of [['mass', 9], ['setMass', 9], ['mobile', 1], ['free', 1], ['linear', 3], [
        'color',
        4,
      ]]
    ) {
      const x = a[field], y = b[field], channels = field === 'color' ? 3 : width;
      const net = Array(channels).fill(0);
      let sites = 0, first = null, l1 = 0;
      for (let i = 0; i < a.n; i++) {
        let changed = false;
        for (let j = 0; j < channels; j++) {
          const k = i * width + j, d = y[k] - x[k];
          if (!d) continue;
          net[j] += d;
          l1 += Math.abs(d);
          changed = true;
        }
        if (changed) {
          sites++;
          first ??= {
            site: i,
            two: Array.from(x.subarray(i * width, i * width + channels)),
            three: Array.from(y.subarray(i * width, i * width + channels)),
          };
        }
      }
      result[field] = { sites, net, l1, first };
    }
    return result;
  }

  const first = {};
  // On the masked look, scan paid services in two's order. Match the same
  // brush, service ordinal, destination and incoming charge. Require positive,
  // unequal issues and unequal deposits on the first press at a common site.
  function followDip(frame, head, ordinal, two, three) {
    if (frame !== 2700 || first.dip || !two || !three || two.site !== three.site) return;
    const same = (a, b) => a.every((v, i) => v === b[i]);
    if (!same(two.before, three.before)) return;
    const [a, b] = [two, three].map((order) => nextContact.get(order));
    if (!a || !b || a.site !== b.site || !a.give || !b.give || same(a.deposit, b.deposit)) return;
    const issued = (order) => {
      const mass = vector();
      for (const draw of order.draws) add(mass, draw.mass);
      return mass.slice(0, stride);
    };
    const x = issued(two), y = issued(three);
    if (!x.some(Boolean) || !y.some(Boolean) || same(x, y)) return;
    first.dip = { frame, head, ordinal, two: { ...two, contact: a }, three: { ...three, contact: b } };
  }
  function compare(frame, a, b) {
    // Pair within each head and look. A skipped service cannot shift the
    // apparent match for every subsequent brush.
    for (const kind of ['quotes', 'services', 'contacts']) {
      const left = a[kind], right = b[kind];
      const group = (events) => Map.groupBy(events, (e) => e.head);
      const x = group(left), y = group(right);
      for (const head of new Set([...x.keys(), ...y.keys()])) {
        const u = x.get(head) ?? [], v = y.get(head) ?? [];
        for (let i = 0; i < Math.max(u.length, v.length); i++) {
          const two = u[i] ?? null, three = v[i] ?? null;
          const witness = (name, leftValue, rightValue) => {
            if (!first[name] && JSON.stringify(leftValue) !== JSON.stringify(rightValue)) {
              first[name] = { frame, head, ordinal: i, two, three };
            }
          };
          if (kind === 'quotes') witness('request', two?.request, three?.request);
          if (kind === 'services') {
            followDip(frame, head, i, two, three);
            witness('service', two?.recipe, three?.recipe);
            witness('charge', two?.after, three?.after);
            witness(
              'purchase',
              two?.draws.length ? two.draws : null,
              three?.draws.length ? three.draws : null,
            );
          }
          if (kind === 'contacts') {
            witness('location', two?.site, three?.site);
            witness('exchange', [two?.site, two?.deposit, two?.pickup], [
              three?.site,
              three?.deposit,
              three?.pickup,
            ]);
            if (two?.site === three?.site) witness('sameSite', two.deposit, three.deposit);
          }
        }
      }
    }
  }

  const films = {}, books = {}, frames = [];
  let plate, meter;
  function exposeOnce(light, dt, name) {
    const { read } = gpu;
    let probes, hits = 0;
    if (name !== 'ordinary') {
      gpu.read = function (target, ...args) {
        const data = read.call(this, target, ...args);
        if (target !== p.probes) return data;
        hits++;
        probes = data;
        return data.subarray(4 * 20 * (14 - rows[name]));
      };
    }
    try {
      p.paint(light, dt);
      check(name === 'ordinary' || hits === 1, 'Probe reads');
      return { probes, exposure: p.key * p.gain, samples: gpu.read(p.impressions) };
    } finally {
      delete gpu.read;
    }
  }

  async function step(frame) {
    currentFrame = frame;
    const dt = world.exposure(), light = optics.render(world);
    check(world.ticks === 2 * frame && dt === 1 / 15, 'Paint clock');
    const key = p.key, original = p.film, look = {};
    for (const book of Object.values(books)) book.clear();
    try {
      if (frame === 2700) {
        const incident = gpu.read(light);
        plate = {
          held: held(original.surface),
          ticks: world.ticks,
          clocks: { ...world.clocks },
          light: await digest(incident),
          key,
        };
        for (const name of Object.keys(rows)) films[name] = name === 'ordinary' ? original : fork(original);
        for (const [name, film] of Object.entries(films)) books[name] = ledger(film, name);
        for (const [name, film] of Object.entries(films)) {
          p.film = film;
          p.key = key;
          look[name] = exposeOnce(light, dt, name);
        }
        identical(incident, gpu.read(light), 'Incident field');
        identical(look.sham.probes, look.two.probes, 'Short field');
        identical(look.sham.probes, look.three.probes, 'Long field');
        const probes = look.sham.probes;
        meter = {
          rows,
          probeHash: await digest(probes),
          logs: Array.from({ length: 280 }, (_, i) => probes[4 * (20 * (13 - Math.floor(i / 20)) + i % 20)]),
        };
        for (const [name, count] of Object.entries(rows)) {
          let sum = 0;
          for (let i = 4 * 20 * (14 - count); i < probes.length; i += 4) sum += probes[i];
          check(
            look[name].exposure === p.gain * exposureAt(Math.exp(sum / (20 * count)), p.response),
            'Meter mismatch',
          );
        }
      } else {
        // One ordinary proposal for every hand. Instant exposure overwrites key.
        const exposure = p.expose(light, dt), samples = p.sample(light, exposure);
        for (const [name, film] of Object.entries(films)) {
          film.apply(samples.slice(), dt);
          look[name] = { exposure, samples };
        }
      }
      for (const film of Object.values(films)) check(film.frames === frame + 5, 'Missing look');
      identical(look.ordinary.samples, look.sham.samples, 'Full proposal');
      identical(books.ordinary.events, books.sham.events, 'Full receipts');
      compare(frame, books.two.events, books.three.events);
      if ([2700, 2715, 2760, first.service?.frame].includes(frame)) {
        const record = {
          frame,
          ticks: world.ticks,
          difference: difference(films.two.surface, films.three.surface),
        };
        for (const [name, film] of Object.entries(films)) {
          const { samples, exposure } = look[name];
          record[name] = {
            exposure,
            proposal: await digest(samples),
            ...books[name].totals,
            held: held(film.surface),
            mass: await digest(film.surface.mass),
            color: await digest(film.color),
          };
        }
        frames.push(structuredClone(record));
      }
      if (frame === 2760) {
        for (const book of Object.values(books)) book.detach();
        identical(original, films.sham);
      }
      check(!gpu.gl.isContextLost() && !gpu.gl.getError(), 'WebGL readback');
    } finally {
      p.key = key;
      p.film = original;
    }
  }
  return {
    step,
    drain() {
      check(recording, 'Missing initial wipe');
      const chunk = JSON.stringify(tape);
      tape = [];
      return chunk;
    },
    result() {
      return {
        mark,
        plate,
        meter,
        frames,
        first,
        components: [...Object.keys(pigments), 'linseed oil', 'free subset'],
        grid: p.grid,
        pixels: p.pixels,
        gain: p.gain,
        response: p.response,
        meterMode: p.meterMode,
      };
    },
  };
}

async function main() {
  const [out, tapePath, ...extra] = process.argv.slice(2);
  assert.ok(
    out && !extra.length && tapePath !== '' && !process.env.LIVE,
    'Supply fresh JSON paths and unset LIVE',
  );
  const tape = tapePath && openSync(tapePath, 'wx');
  let browser;
  try {
    browser = await webkit.launch();
    const { page, finish } = await seat(browser, 'monkeys-birthday');
    const machine = await page.evaluateHandle(sitting, !!tapePath);
    const stats = await page.evaluate(() => redsky.advance(2699 / 15));
    assert.deepEqual([stats.frames, stats.ticks, stats.paused], [2699, 5398, true]);
    if (tapePath) writeFileSync(tape, '[');
    let separator = '';
    for (let frame = 2700; frame <= 2760; frame++) {
      if (!tapePath) {
        await machine.evaluate((m, k) => m.step(k), frame);
        continue;
      }
      const chunk = await machine.evaluate(async (m, k) => {
        await m.step(k);
        return m.drain();
      }, frame);
      if (chunk === '[]') continue;
      writeFileSync(tape, separator + chunk.slice(1, -1));
      separator = ',';
    }
    if (tapePath) writeFileSync(tape, ']\n');
    const record = await machine.evaluate((m) => m.result());
    await finish();
    record.runtime = {
      node: process.version,
      webkit: browser.version(),
      playwright: require('playwright/package.json').version,
      platform: process.platform,
      arch: process.arch,
    };
    record.revision = execFileSync('git', ['rev-parse', 'HEAD:site'], { encoding: 'utf8' }).trim();
    writeFileSync(out, JSON.stringify(record, null, 2) + '\n', { flag: 'wx' });
  } finally {
    if (tapePath) closeSync(tape);
    await browser?.close();
  }
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
