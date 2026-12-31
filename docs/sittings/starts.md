# Can the extra start help?

[The sitting](service.md) · [Firline](../stills/remember/firline/trials.json) · [Monkey’s birthday](../stills/remember/monkeys-birthday/trials.json) · [The Ledge Below](../stills/remember/the-ledge/trials.json)

At a single brush's first quote with a nonempty memory, fork the whole room. Change whether that brush gives a quarter of its next request to the colours it missed. Keep the change until the first accepted service, including any retries, then restore the usual rule for the room. In a gallery history this takes away the quarter. In a Plain history it gives the quarter to a brush which has so far only listened. No other brush gets a change of rule. The wells and canvas remain common to all brushes within each copy.

We tried this 110 times on each history. Here a win means **less squared error with the share**. The first two columns of numbers reverse their order twice over a single second.

| Looks after the first quote | Whole film wins | Losses | Ties |
| ---: | ---: | ---: | ---: |
| 1 | 46 | 50 | 124 |
| 5 | 56 | 51 | 113 |
| 15 | 47 | 61 | 112 |

| Window after 15 looks | Wins | Losses | Ties |
| --- | ---: | ---: | ---: |
| Intended starting site | 23 | 38 | 159 |
| 3 × 3 mm | 34 | 44 | 142 |
| 8 × 8 mm | 52 | 47 | 121 |

Of the 45 cases where the quarter alone could pay for the first start, the whole film won 14 times, lost 24 and tied seven at the last reading. For the 48 cases selected specifically for a difference of recipe at equal cost, the counts were seven, eight and 33. A trial can count as a tie even if its paint differs.

## Selection and readings

At looks 15, 45, …, 225 in each history and seat, take the first quote in brush order in each of the four [affordability groups](service.md#the-first-price) present. Only consider the first quote for a memory, as in the census. Also take the first affordable pair with equal price and different recipe. Record it as `recipe` and count it once if it is already the first in `both`. In the records `share` and `plain` mean only the indicated start is possible. The outer key names the history. The three files give the exact look, brush, site and group, and when the altered service was finally paid. The longest wait in that arm was nine looks.

Each hand has the same aim at every site. Decode its three bytes with the studio exponent 2.1 and subtract them from the linear diffuse film. For the whole film sum squared errors over all sites and channels. For a patch, average the signed error in each channel **before** squaring and summing. Use offsets −1 through 1 or −3 through 4 in each axis around the first intended start and clip at the edges. Keep that centre even if the brush goes elsewhere. Each row holds the cost with the share minus the cost without it at three dates, in the order whole, site, small patch, large patch. We call absolute differences up to $10^{-12}$ ties.

The sample favours early brushes, overrepresents changes of affordability and reuses histories. The windows can miss the place that supplied the colour. Counts ignore the size of the effect. These observations give no estimate of a visitor's preference or the frequency of improvements in the gallery.

## Count from the saved trials

Run from the repository root. Each triple gives wins, losses and ties.

```sh
node <<'JS'
const rooms = ['firline', 'monkeys-birthday', 'the-ledge'].map(id =>
  require('./docs/stills/remember/' + id + '/trials.json'));
const rows = rooms.flatMap(r => [...r.gallery, ...r.plain]);
function scores(records, cut, channel) {
  const counts = [0, 0, 0];
  for (const r of records) {
    const gap = r[cut][channel];
    counts[gap < -1e-12 ? 0 : gap > 1e-12 ? 1 : 2]++;
  }
  return counts;
}
for (const cut of [1, 5, 15]) {
  console.log(cut, [0, 1, 2, 3].map(j => scores(rows, cut, j)));
}
for (const g of ['share', 'plain', 'neither', 'both', 'recipe']) {
  console.log(g, scores(rows.filter(r => r.group === g), 15, 0));
}
JS
```

## Repeat the interventions

This check uses the original [recordings](../remember.md#repeat-the-sitting) and exact recorded sample. Run it from the checkout containing these trial files in the same shell after recording. It checks the inputs before replay, so another capture with different light will stop there. The archived counts above need no tapes.

```sh
node --input-type=module - "$d/firline" "$d/monkeys-birthday" "$d/the-ledge" <<'JS'
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { tape, balance } from './experiments/reunion-tape.mjs';
import { makeFilm } from './site/studio.js';
import { paintStep } from './site/simulation.js';
import { fork } from './site/fork.js';
import { present } from './site/instrument.js';
import { compilePainter } from './site/compare/program.js';
import { Instruments } from './site/tools.js';

const silent = compilePainter(`(instrument heard (at contact) (when miss)
  (remember aim (weighted-by distance)) (offer none) (forget on-load))
  (painter mute plain (tools heard))`);

function change(f, row, live) {
  const { tools: t, mind: m } = f, { plan, load } = t, { service } = m;
  const share = new Instruments(f, present);
  share.slots[0].memory = t.slots[0].memory;
  let armed = false;
  m.service = function(h, b, i) {
    if (t.frame === row.look && h.number === row.brush && i === row.site) {
      assert.ok(m.score[i] && t.slots[0].memory[4 * h.number + 3]);
      armed = true;
    }
    return service.call(this, h, b, i);
  };
  t.plan = function(h, ...aim) {
    if (!armed || h.number !== row.brush) return plan.call(this, h, ...aim);
    return live ? aim : share.plan(h, ...aim);
  };
  t.load = function(h) {
    if (armed && h.number === row.brush) {
      assert.equal(t.frame, row.accepted);
      delete t.plan;
      delete t.load;
      delete m.service;
    }
    load.call(this, h);
  };
}

const decode = Array.from({ length: 256 }, (_, i) => (i / 255) ** 2.1);
function cost(a, b, site) {
  assert.deepEqual(a.mind.aim, b.mind.aim);
  const { w, h } = a, A = a.surface.linear, B = b.surface.linear;
  const aim = (i, c) => decode[a.mind.aim[4 * i + c]];
  let all = 0;
  for (let j = 0; j < A.length; j++) {
    if (A[j] === B[j]) continue;
    all += (A[j] - B[j]) * (A[j] + B[j] - 2 * aim(Math.floor(j / 3), j % 3));
  }
  function patch(lo, hi) {
    let value = 0;
    for (let c = 0; c < 3; c++) {
      let x = 0, y = 0, n = 0;
      for (let r = lo; r <= hi; r++) for (let s = lo; s <= hi; s++) {
        const u = site % w + r, v = Math.floor(site / w) + s;
        if (u < 0 || u >= w || v < 0 || v >= h) continue;
        const i = u + w * v;
        x += A[3 * i + c] - aim(i, c);
        y += B[3 * i + c] - aim(i, c);
        n++;
      }
      value += (x * x - y * y) / (n * n);
    }
    return value;
  }
  return [all, patch(0, 0), patch(-1, 1), patch(-3, 4)];
}

for (const dir of process.argv.slice(2)) {
  const { info, play } = tape(dir), { grid, mark: { settings: s } } = info;
  const read = name => JSON.parse(readFileSync('docs/stills/remember/' + s.profile + '/' + name + '.json'));
  assert.deepEqual(info, read('remember').info);
  const start = makeFilm(...grid, s.mode, s.budget, s.hand, s.studioTemperature, s.reach, s.prime);
  play('prep', (v, k) => start.apply(v, paintStep, k - 1));
  for (const [history, rows] of Object.entries(read('trials'))) {
    const live = history === 'gallery', f = fork(start);
    f.equip(live ? present : silent);
    let trials = [];
    play('ordinary', (v, k) => {
      for (const row of rows.filter(r => r.look === k)) {
        const other = fork(f);
        change(other, row, live);
        trials.push({ row, other });
      }
      f.apply(v, paintStep);
      for (const { row, other } of trials) {
        other.apply(v, paintStep);
        const dt = k - row.look;
        if (![1, 5, 15].includes(dt)) continue;
        const result = live ? cost(f, other, row.site) : cost(other, f, row.site);
        result.forEach((v, i) => assert.ok(Math.abs(v - row[dt][i]) < 1e-12));
        if (dt === 15) {
          assert.ok(!Object.hasOwn(other.tools, 'load'));
          balance(other);
        }
      }
      trials = trials.filter(({ row }) => k < row.look + 15);
    });
    assert.equal(trials.length, 0);
    console.log(s.profile, history, rows.length, 'replayed');
  }
}
JS
```
