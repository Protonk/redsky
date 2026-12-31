# When does the brush forget?

[Working paper](../MIXING.md) · [The water calculation](coasts.md) · [The painter language](compare.md) · [Soundings](soundings.md#can-the-pool-keep-time-for-a-brush)

## The plates

From a checkout, open [the comparison](stills/remember/index.html) directly in a browser. Switch between **Service** and **Transfer** without moving the image. Both hands weight their misses by millimetres travelled in contact. Only the event that clears the brush's memory changes. **Light** is the displayed unpainted reference at the same date. These plates are stills.

| After 240 looks | Clear at service | Clear at transfer | Common light | Record |
| --- | --- | --- | --- | --- |
| Firline | [I](stills/remember/firline/gallery.png) | [II](stills/remember/firline/until-transfer.png) | [View](stills/remember/firline/ordinary-light.png) | [JSON](stills/remember/firline/remember.json) |
| Monkey’s birthday | [I](stills/remember/monkeys-birthday/gallery.png) | [II](stills/remember/monkeys-birthday/until-transfer.png) | [View](stills/remember/monkeys-birthday/ordinary-light.png) | [JSON](stills/remember/monkeys-birthday/remember.json) |
| The Ledge Below | [I](stills/remember/the-ledge/gallery.png) | [II](stills/remember/the-ledge/until-transfer.png) | [View](stills/remember/the-ledge/ordinary-light.png) | [JSON](stills/remember/the-ledge/remember.json) |

Here are the nine [passages chosen in the plan](../MIXING-PLAN.md#fix-the-readings-before-running). In each group read down from light to service to transfer. Each block shows 50 × 30 display pixels at 4×, without smoothing. The coordinates below start at the upper left of the 640 × 420 display.

![Three groups of details showing the same passage in light and in each hand](stills/remember/passages.png)

| Seat | First column | Second | Third | RMS change I to II, per column |
| --- | --- | --- | --- | --- |
| Firline | Opening (158, 106) | Cloud (230, 113) | Sea (388, 259) | 5.09 · 0.51 · 2.35 |
| Monkey’s birthday | Crown (441, 81) | Sea (129, 287) | Sand (421, 338) | 8.00 · 0.93 · 0.16 |
| The Ledge Below | Rock (451, 167) | Surf (502, 184) | Fold (159, 277) | 4.25 · 2.59 · 0.98 |

RMS here uses all 4,500 displayed RGB components in a rectangle. The pale opening between the island trunks changes more than the sand. Its right edge takes a different shape. In Firline I can still follow the crooked opening in both hands. On the ledge little dark and gold marks change places along the foot of the rock. I could name no passage lost in its entirety, or won. One date gives little evidence about motion.

## Run a private copy

Open paused [Firline](https://protonk.github.io/redsky/firline/?dev&paused&resolution=640), [Monkey’s birthday](https://protonk.github.io/redsky/monkeys-birthday/?dev&paused&resolution=640) or [The Ledge Below](https://protonk.github.io/redsky/the-ledge/?dev&paused&resolution=640). The plate proportions require a 640 × 420 viewport. Other sizes give a different sitting. In the console run

```js
const s = redsky.soundings
s.equip(`(instrument missed (at contact) (when miss)
  (remember aim (weighted-by distance) (scope brush))
  (offer mean-colour (at next-mix) (share 1/4))
  (forget on-transfer))
(painter trial plain (tools missed))`)
await s.advance(16)
```

This leaves the transfer hand on screen. Take another look with `await s.advance(1/15)` or save the current data URL with `s.png()`. When finished, `s.close()` restores the original canvas at its opening. For the gallery comparison from that point run `await s.advance(16)` without equipping anything. [Soundings](soundings.md) advances the clocks by the specified intervals. The time taken to compute them depends on the device.

## What is being compared

We recorded the five preparatory looks and sixteen ordinary seconds of instrument 11 at each seat in Playwright 1.62.1 WebKit. The recorder compared the prepared colour, direction and relief with the live preparation. We ran the studio on Node 24.22.1, macOS arm64. All nineteen studios per seat began with the same prepared state and received identical byte arrays on the 384 × 252 brush grid. Each received 1/15 second per look. The ordinary WebKit display pass rendered the saved films.

The extra water weights come from a Node [sounding](../site/soundings/index.js) of a second world prepared with the recorded settings. We aligned by exposure and checked every group of four steps. These probes are separate from the WebKit production of light. We chose east faces (10,17), (46,23), (20,17) in table order because they turn. The question concerns the possibility of an effect. Sampling such faces cannot establish how typical it is. The three pools carry zero fifth amplitude throughout.

### Listen first

On the gallery's actual sequence of contacts and accepted services, six silent instruments pair the weights `flow` and `sweep` under three clearing rules. The common present aim drops out of the difference, so the observer plans both offers with aim zero. A miss means neither delivery nor pickup exceeded the [hand's resolution](../site/paint.js) of $10^{-10}$ coats. The material calculation keeps the smaller quantities. We count an accepted service even if the existing brush load suffices. Abandoned plans do not count.

| Seat | Clear at service, used | Clear at transfer, used | Of those, multiple looks | Largest channel gap at transfer | At least 0.5 | At least 0.5, never clear |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Firline | 42,534 | 41,381 | 16,304 | 6.928 | 107 | 5 |
| Monkey’s birthday | 26,206 | 25,065 | 6,436 | 3.730 | 35 | 16 |
| The Ledge Below | 58,826 | 57,547 | 21,280 | 9.209 | 188 | 21 |

At service the maximum gap was below $2\times10^{-14}$ counts at every seat. The transfer rule eliminated 3,573 nonempty offers on this fixed history and added zero. It can erase a miss later in the same stroke. It can also retain earlier misses across several services. The sets of colours in the surviving offers can differ.

### Then allow the offers to matter

In the active replays, compare `on-load`, `on-transfer` and `never` separately. Each combines with count, absolute net (`flow`), sum of absolute step nets (`folded`) and total distance (`sweep`). The intermediate reading is supplied through the flow input for this replay. It has no separate public command. Each brush remembers its own missed aims and offers a quarter. The temperatures, budget and contact rules stay fixed.

Here are the first exposures with unequal mobile pigment or oil in the transfer runs. The last two columns distinguish cancellation **between** steps from cancellation **within** a step. The order of the effects can change with the seat.

| Seat | Net vs total | Net vs sum of step nets | Sum of step nets vs total |
| --- | ---: | ---: | ---: |
| Firline | 51 | 51 | 58 |
| Monkey’s birthday | 14 | 15 | 14 |
| The Ledge Below | 17 | 17 | 18 |

We also changed only the reset rule of the gallery hand, keeping brush travel as its weight. An extra control (`either`) clears the register on both events. Gallery versus either isolates the extra erasure during a stroke. Either versus transfer isolates keeping a memory across service. Here are the numbers of sites with different diffuse RGB after 16 seconds. After the first different choice, the histories can diverge. These counts cannot be added as contributions.

| Seat | Gallery vs either | Either vs transfer | Gallery vs transfer |
| --- | ---: | ---: | ---: |
| Firline | 16,771 | 16,723 | 16,373 |
| Monkey’s birthday | 26,359 | 26,537 | 26,505 |
| The Ledge Below | 41,895 | 41,166 | 43,138 |

Three further hands received just the first two weights from the [isolated release](../experiments/windows.mjs) tuned to a painter's clock, then ones. These arms clear at service. The exact zeros (`zero`) were supplied by construction, without a numerical cutoff. The absolute computed net (`residue`) and total travel (`legs`) both agreed with unit weights in the four arrays checked at all 240 dates. Exact zeros first changed the film at look two. At that look the RGB differences occupied 13, 13 and 90 sites respectively. A water reading arbitrarily close to zero can be the whole weight of a register. This trial supplies no physical resolution for a water gauge.

### Where did the brush move paint?

Here the distance-weighted transfer hand made its own choices. At each transfer by a brush with a nonempty register, check its location against **every** miss still held by that brush. Near includes the same site and its eight immediate neighbours. A pickup alone means a registered pickup with no registered delivery. Open registers at the end have yet to encounter a clearing transfer.

| Seat | Clears | Same site | Near | Pickup alone | Pickup alone outside neighbourhood | Open at end |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Firline | 23,958 | 418 | 5,009 | 12,868 | 9,885 | 524 |
| Monkey’s birthday | 18,927 | 89 | 3,246 | 6,632 | 5,327 | 296 |
| The Ledge Below | 35,235 | 8 | 4,993 | 14,352 | 12,286 | 303 |

Travel, the distribution of sites among brushes and the wait before attempting a site again all affect these counts. A brush might return later, and another brush can have worked there in the meantime. The question here is what triggered erasure.

## Check the deal from the archived readings

Run at the repository root with Node. This uses the three missed colours in the paper and the unrounded water readings. It also checks the single-look result at every seat. The contact trace below lets you check the colour inputs independently.

```sh
node <<'JS'
const assert = require('node:assert/strict');
const rooms = ['firline', 'monkeys-birthday', 'the-ledge'].map(id =>
  require('./docs/stills/remember/' + id + '/remember.json'));
for (const room of rooms) {
  const [service] = room.listening.results;
  assert.equal(service.mixed, 0);
  assert.ok(room.looks.every(r => r.flow > 0));
  for (const c of room.comparisons) {
    if (c.left.startsWith('on-load-') && c.right.startsWith('on-load-')) {
      assert.deepEqual(c.first, {});
    }
  }
}
const ledge = rooms[2];
const [early, late] = ledge.looks.slice(62, 64);
function red(weight) {
  const a = 2 * early[weight], b = late[weight];
  return (3 * 164 + (170 * a + 51 * b) / (a + b)) / 4;
}
const service = (3 * 164 + 51) / 4;
const delta = red('sweep') - red('flow');
assert.deepEqual(ledge.listening.results[1].at, [66, 618, 63, 64]);
assert.ok(Math.abs(ledge.listening.results[1].maximum - delta) < 1e-12);
console.log([service, service], [red('flow'), red('sweep')], delta / 2);
JS
```

## Repeat the sitting

Use the [experiment revision](https://github.com/Protonk/redsky/tree/060a5a24e6dbd4b39826d6e7dfdb5ecdb84514a7) and [local dependencies](studio.md#headless-checks-and-stills). The first command needs only Node 24. The rest also need Playwright WebKit. Allow about 750 MB for the three recordings and films. The existing reunion recorder generates a held past and short future as well. The experiment consumes only `prep` and `ordinary`.

```sh
node experiments/windows.mjs
node experiments/pages.mjs
d=$(mktemp -d)
echo "$d"
for id in firline monkeys-birthday the-ledge; do
  PAST=16 FUTURE=1 node experiments/reunion-record.cjs "$d/$id" "$id" sea
  node experiments/remember.mjs "$d/$id"
  ALL=1 VERIFY=1 node experiments/reunion-view.cjs "$d/$id"
done
```

Each record keeps the settings, input digests, weights per look, passive results, first differences, diffuse RGB counts at looks 1, 2, 15, 60, 120 and 240 and a material check per hand. The saved film hash covers colour, direction and height in that order. In `first`, `mass` compares all nine constituents of the mobile coat. A missing key means no difference through the last exposure. The `listening` witness gives the service look, brush number and first and last represented looks. No raw tapes are committed.

The duplicate gallery matched all four observed arrays at every exposure and the complete [studio digest](../site/compare/compare.js) at closing after disconnecting the listeners. The largest absolute ledger residual was under $6\times10^{-7}$ nL. A second Node replay reproduced the common arms and their receipts.

### Check the public continuation

We ran the private copy above on GitHub Pages in WebKit at each 640 × 420 seat. After 240 looks, closing the sounding restored the original opening PNG each time. We then advanced the ordinary gallery by the same interval. Each result matched a separate WebKit replay of the ordinary tape byte for byte.

The Node-painted plates and the corresponding browser continuations differ slightly. We counted locations with any changed RGB byte on a 640 × 420 display. Both engines agreed on the number of services using memory in the transfer hand.

| Seat | Gallery pixels changed | Transfer pixels changed | Largest transfer channel gap | Transfer uses |
| --- | ---: | ---: | ---: | ---: |
| Firline | 44 | 105 | 2 | 41,353 |
| Monkey’s birthday | 41 | 65 | 16 | 24,988 |
| The Ledge Below | 66 | 53 | 6 | 57,550 |

We did not isolate the source of the cross-engine differences. Keep the arms of a comparison on one engine.

### Inspect the service in the paper

This replays the gallery hand. It prints the contacts and services of brush 618 around the largest passive gap on the ledge. For each contact it gives the look, site, detectable transfer and intended RGB. A colour proposed at the well can be abandoned. Print it only at an accepted service.

```sh
node --input-type=module - "$d/the-ledge" <<'JS'
import { tape } from './experiments/reunion-tape.mjs';
import { makeFilm } from './site/studio.js';
import { paintStep } from './site/simulation.js';

const { info, play } = tape(process.argv[2]);
const { grid, mark: { settings: s } } = info;
const f = makeFilm(...grid, s.mode, s.budget, s.hand, s.studioTemperature, s.reach, s.prime);
play('prep', (v, i) => f.apply(v, paintStep, i - 1));
const t = f.tools, { contact, plan, load } = t;
let latest;
const watching = id => id === 618 && t.frame >= 62 && t.frame <= 67;
t.plan = function (head, ...aim) {
  const request = plan.call(this, head, ...aim);
  if (watching(head.number)) latest = [aim, Array.from(request)];
  return request;
};
t.load = function (head) {
  if (watching(head.number)) console.log('service', t.frame, ...latest);
  load.call(this, head);
};
t.contact = function (i, moved, ...rest) {
  if (watching(t.current)) {
    console.log(t.frame, i % grid[0], Math.floor(i / grid[0]), moved, ...t.aim.slice(i*4, i*4 + 3));
  }
  contact.call(this, i, moved, ...rest);
};
play('ordinary', (v, i) => { if (i <= 67) f.apply(v, paintStep); });
JS
```

In the archived run, service at look 66 gave the two earlier colours **zero** influence under the gallery rule. With a transfer reset on those same contacts and brush distance still in use, the three misses would have had equal weight. The red request would have been 155.58. The water proposals in the paper change the measure too.

### Repeat the location count

Run this from the root in the same shell after recording. This observer verifies its list of pending sites against the real register after every contact, and the displayed film arrays against the unobserved run at closing.

```sh
node --input-type=module - "$d/firline" "$d/monkeys-birthday" "$d/the-ledge" <<'JS'
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { tape, balance } from './experiments/reunion-tape.mjs';
import { hand } from './experiments/windows.mjs';
import { makeFilm } from './site/studio.js';
import { paintStep } from './site/simulation.js';

for (const dir of process.argv.slice(2)) {
  const { info, play } = tape(dir);
  const { grid, mark: { settings: s } } = info;
  const { books } = JSON.parse(readFileSync(join(dir, 'remember.json')));
  const f = makeFilm(...grid, s.mode, s.budget, s.hand, s.studioTemperature, s.reach, s.prime);
  play('prep', (v, i) => f.apply(v, paintStep, i - 1));
  f.equip(hand('distance', 'on-transfer'));
  const t = f.tools, { contact } = t, [w] = grid;
  const missed = f.surface.heads.map(() => new Set());
  let clears = 0, here = 0, near = 0, lifts = 0, awayLift = 0;
  t.contact = function (i, moved, give, take, mm) {
    const sites = missed[t.current];
    if (moved && sites.size) {
      clears++;
      if (sites.has(i)) here++;
      const close = [...sites].some(j => Math.abs(j % w - i % w) <= 1 &&
        Math.abs(Math.floor(j / w) - Math.floor(i / w)) <= 1);
      if (close) near++;
      if (!give && take) {
        lifts++;
        if (!close) awayLift++;
      }
      sites.clear();
    }
    if (!moved) sites.add(i);
    contact.call(this, i, moved, give, take, mm);
    assert.equal(t.slots[0].memory[t.current * 4 + 3] > 0, sites.size > 0);
  };
  play('ordinary', v => f.apply(v, paintStep));
  const hash = createHash('sha256');
  for (const a of [f.color, f.direction, f.height]) hash.update(a);
  assert.equal(hash.digest('hex'), books['until-transfer'].sha256);
  assert.equal(balance(f).contacts, books['until-transfer'].contacts);
  console.log(s.profile, { clears, here, near, lifts, awayLift, open: missed.filter(m => m.size).length });
}
JS
```
