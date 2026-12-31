# When does the brush forget?

[Working paper](https://github.com/Protonk/paddlewheel/blob/main/MIXING.md) · [Design sitting](sittings/service.md) · [The water calculation](coasts.md) · [The painter language](compare.md) · [Soundings](soundings.md#can-the-pool-keep-time-for-a-brush)

## The plates

From a checkout, open [the comparison](stills/remember/index.html) directly in a browser. Switch between **Service** and **Transfer** without moving the image. Both hands weight their misses by millimetres travelled in contact. Only the event that clears the brush's memory changes. **Light** is the displayed unpainted reference at the same date. These plates are stills.

The [second sitting](sittings/service.md#one-request) adds **Plain**, which leaves out the quarter share, and a second pair. **Net** and **Travel** substitute one request measured by water. Start with Service and Transfer for the experiment below.

| After 240 looks | Clear at service | Clear at transfer | Common light | Record |
| --- | --- | --- | --- | --- |
| Firline | [I](stills/remember/firline/gallery.png) | [II](stills/remember/firline/until-transfer.png) | [View](stills/remember/firline/ordinary-light.png) | [JSON](stills/remember/firline/remember.json) |
| Monkey’s birthday | [I](stills/remember/monkeys-birthday/gallery.png) | [II](stills/remember/monkeys-birthday/until-transfer.png) | [View](stills/remember/monkeys-birthday/ordinary-light.png) | [JSON](stills/remember/monkeys-birthday/remember.json) |
| The Ledge Below | [I](stills/remember/the-ledge/gallery.png) | [II](stills/remember/the-ledge/until-transfer.png) | [View](stills/remember/the-ledge/ordinary-light.png) | [JSON](stills/remember/the-ledge/remember.json) |

Here are the nine [passages chosen in the plan](https://github.com/Protonk/paddlewheel/blob/main/history/MIXING-PLAN.md#fix-the-readings-before-running). In each group read down from light to service to transfer. Each block shows 50 × 30 display pixels at 4×, without smoothing. The coordinates below start at the upper left of the 640 × 420 display.

![Three groups of details showing the same passage in light and in each hand](stills/remember/passages.png)

| Seat | First column | Second | Third | RMS change I to II, per column |
| --- | --- | --- | --- | --- |
| Firline | Opening (158, 106) | Cloud (230, 113) | Sea (388, 259) | 5.09 · 0.51 · 2.35 |
| Monkey’s birthday | Crown (441, 81) | Sea (129, 287) | Sand (421, 338) | 8.00 · 0.93 · 0.16 |
| The Ledge Below | Rock (451, 167) | Surf (502, 184) | Fold (159, 277) | 4.25 · 2.59 · 0.98 |

RMS here uses all 4,500 displayed RGB components in a rectangle. The pale opening between the island trunks changes more than the sand. Its right edge takes a different shape. In Firline I can still follow the crooked opening in both hands. On the ledge little dark and gold marks change places along the foot of the rock. I could name no passage lost in its entirety, or won. One date gives little evidence about motion.

## Run a private copy

Open paused [Firline](https://protonk.github.io/redsky/firline/?dev&paused&viewport&resolution=640), [Monkey’s birthday](https://protonk.github.io/redsky/monkeys-birthday/?dev&paused&viewport&resolution=640) or [The Ledge Below](https://protonk.github.io/redsky/the-ledge/?dev&paused&viewport&resolution=640). The plate proportions require a 640 × 420 viewport. Other sizes give a different sitting. In the console run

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

On the gallery's actual sequence of contacts and accepted services, six silent instruments pair the weights `flow` and `sweep` under three clearing rules. The common present aim drops out of the difference, so the observer plans both offers with aim zero. A miss means neither delivery nor pickup exceeded the [hand's resolution](../site/lib/oil/paint.js) of $10^{-10}$ coats. The material calculation keeps the smaller quantities. We count an accepted service even if the existing brush load suffices. Abandoned plans do not count.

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

Three further hands received just the first two weights from the [isolated release](https://github.com/Protonk/paddlewheel/blob/main/experiments/paper/windows.mjs) tuned to a painter's clock, then ones. These arms clear at service. The exact zeros (`zero`) were supplied by construction, without a numerical cutoff. The absolute computed net (`residue`) and total travel (`legs`) both agreed with unit weights in the four arrays checked at all 240 dates. Exact zeros first changed the film at look two. At that look the RGB differences occupied 13, 13 and 90 sites respectively. A water reading arbitrarily close to zero can be the whole weight of a register. This trial supplies no physical resolution for a water gauge.

### Where did the brush move paint?

Here the distance-weighted transfer hand made its own choices. At each transfer by a brush with a nonempty register, check its location against **every** miss still held by that brush. Near includes the same site and its eight immediate neighbours. A pickup alone means a registered pickup with no registered delivery. Open registers at the end have yet to encounter a clearing transfer.

| Seat | Clears | Could consider returning | Same site | Near | Pickup alone | Pickup alone outside neighbourhood | Open at end |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Firline | 23,958 | 1,165 | 418 | 5,009 | 12,868 | 9,885 | 524 |
| Monkey’s birthday | 18,927 | 246 | 89 | 3,246 | 6,632 | 5,327 | 296 |
| The Ledge Below | 35,235 | 52 | 8 | 4,993 | 14,352 | 12,286 | 303 |

The second count is an **upper bound** on opportunities. At the beginning of this brush's work on some later look through the clearing look, at least one site still in memory must have positive score and be unvisited on that look. Scores are fixed for the look and visited sites stay visited. In particular a brush cannot return during the look in which it missed. We ignore reach, flight, order of starts and the budget. Every observed same-site return passed the test. Another brush may have worked there in the meantime.

## Check the deal from the archived readings

From the Paddlewheel checkout root, run

```sh
node experiments/paper/read.mjs
```

The [reader](https://github.com/Protonk/paddlewheel/blob/main/experiments/paper/read.mjs) needs only Node 24 and the tracked files. It checks the instrument, light receipts and shared gallery film, recomputes the deal from unrounded values and compares the contact, weight, request, service and closing tables in the [paper](https://github.com/Protonk/paddlewheel/blob/main/MIXING.md) and the two [trial tables](sittings/starts.md) with the records. It prints intermediate readings for checking the prose. The slow replay below independently repeats the interventions.

### Where to find a reading

The [records](stills/remember/) are grouped by painting. Each `remember.json` gives the runtime and the instrument, grid, clocks, preparation and optical receipts under `info`. All look numbers start at one. Only the contact trace is specific to The Ledge Below.

| In the paper | Read in the records | What to compare |
| --- | --- | --- |
| [Brush 618](https://github.com/Protonk/paddlewheel/blob/main/MIXING.md#when-does-the-brush-forget) | [contact.json](stills/remember/the-ledge/contact.json) · `events` | Follow the three misses. Which quotes actually drew on the memory? |
| [The four requests](https://github.com/Protonk/paddlewheel/blob/main/MIXING.md#deal-the-four-requests) | [remember.json](stills/remember/the-ledge/remember.json) · `looks` and [service.json](stills/remember/the-ledge/service.json) · `gallery.water.largest` | Weight each miss by `flow`, `folded` or `sweep`. Clear at the last paid service or the last transfer. Check the offers against the box. |
| [Every accepted service](https://github.com/Protonk/paddlewheel/blob/main/MIXING.md#what-can-a-reading-change) | `remember.listening.results` and `service.gallery.water.gaps` | Sum over seats by clearing rule. Split the 330 gaps by recipe and price. |
| [One actual purchase](https://github.com/Protonk/paddlewheel/blob/main/MIXING.md#what-did-the-brush-buy) | `service.single` and `contact.following` | Check the site of the first mass difference, the first colour difference and the colour one millimetre away. |
| [The extra start](https://github.com/Protonk/paddlewheel/blob/main/MIXING.md#the-price-of-a-colour) | `service.gallery` and `service.plain` · `starts`, `saving` and [the trial rows](sittings/starts.md#selection-and-readings) | Count affordable starts on a fixed history separately from the effect of intervening. |
| [Zero](https://github.com/Protonk/paddlewheel/blob/main/MIXING.md#a-difficulty-at-zero) | `remember.opening` and `remember.comparisons` | The records hold the first two computed weights. From the Paddlewheel checkout root, run `node experiments/paper/windows.mjs` for both isolated profiles and the third window. [Windows.lean](../lean/RedSky/Water/Windows.lean) gives the exact result. |
| [The closing films](https://github.com/Protonk/paddlewheel/blob/main/MIXING.md#let-the-request-choose-the-next-contact) | `remember.comparisons` · `first.mass` and `dates[240].changed`, then `service.returns` | Compare the two measures under each rule. Restore brush distance for returns to the missed sites. |

## Repeat the sitting

For each subshell command, replace `/path/to/paddlewheel` with your local Paddlewheel checkout path.

Use the [local dependencies](studio.md#headless-checks-and-stills). [Revision 09c0b6a](https://github.com/Protonk/redsky/tree/09c0b6a874913d6fec89da7a1627e62a9c0fef05) contains the recorder, both readers and the original observations together. Use [the commands there](https://github.com/Protonk/redsky/blob/09c0b6a/docs/remember.md#repeat-the-sitting) in that checkout. The paths below are for this one. The first two commands need only Node 24. Recording and rendering need Playwright WebKit. Run the whole sequence in one shell from the root. Allow about 750 MB for the three recordings and films. The existing reunion recorder generates a held past and short future as well. The experiment consumes only `prep` and `ordinary`.

```sh
set -e
(cd /path/to/paddlewheel && node experiments/paper/windows.mjs)
node tools/pages.mjs
d=$(mktemp -d)
echo "$d"
for id in firline monkeys-birthday the-ledge; do
  PAST=16 FUTURE=1 node tools/reunion-record.cjs "$d/$id" "$id" sea
  (cd /path/to/paddlewheel && node experiments/paper/remember.mjs "$d/$id")
  (cd /path/to/paddlewheel && node experiments/paper/service.mjs "$d/$id")
  ALL=1 VERIFY=1 node tools/reunion-view.cjs "$d/$id"
  (cd /path/to/paddlewheel && node experiments/paper/replay.mjs "$d/$id")
done
```

The recorder writes to a new directory for each painting. The last command checks the chosen 220 [interventions](sittings/starts.md) across the three seats. It requires the archived input digests. A mismatch can come from the browser, the instrument or the settings. Keep fresh results alongside the original observation. To compare bytes on the recorded runtime, run

```sh
for id in firline monkeys-birthday the-ledge; do
  for f in remember.json service.json ordinary-light.png gallery.png until-transfer.png plain.png single-flow.png single-sweep.png; do
    cmp "docs/stills/remember/$id/$f" "$d/$id/$f"
  done
done
```

Each `remember.json` keeps the settings, input digests, weights per look, passive results, first differences, diffuse RGB counts at looks 1, 2, 15, 60, 120 and 240 and a material check per hand. The saved film hash covers colour, direction and height in that order. In `first`, `mass` compares all nine constituents of the mobile coat. A missing key means no difference through the last exposure. The `listening` witness gives the service look, brush number and first and last represented looks. The [second sitting](sittings/service.md) explains the additional `service.json` and three new films per seat. No raw tapes are committed.

The duplicate gallery matched all four observed arrays at every exposure and the complete [studio digest](../site/compare/compare.js) at closing after disconnecting the listeners. The largest absolute ledger residual was under $6\times10^{-7}$ nL. A second Node replay reproduced the common arms and their receipts.

### Check the public continuation

We ran the private copy above on GitHub Pages in WebKit at each 640 × 420 seat. The links request this experimental frame explicitly. The ordinary [gallery frame](common.md#which-canvas) has a different field of view and brush count. After 240 looks, closing the sounding restored the original opening PNG each time. We then advanced the ordinary gallery by the same interval. Each result matched a separate WebKit replay of the ordinary tape byte for byte.

The Node-painted plates and the corresponding browser continuations differ slightly. We counted locations with any changed RGB byte on a 640 × 420 display. Both engines agreed on the number of services using memory in the transfer hand.

| Seat | Gallery pixels changed | Transfer pixels changed | Largest transfer channel gap | Transfer uses |
| --- | ---: | ---: | ---: | ---: |
| Firline | 44 | 105 | 2 | 41,353 |
| Monkey’s birthday | 41 | 65 | 16 | 24,988 |
| The Ledge Below | 66 | 53 | 6 | 57,550 |

We did not isolate the source of the cross-engine differences. Keep the arms of a comparison on one engine.

### Inspect the service in the paper

Inspect the [saved trace](stills/remember/the-ledge/contact.json) or reconstruct it from the Ledge recording in the same shell.

```sh
(cd /path/to/paddlewheel && node experiments/paper/replay.mjs --trace "$d/the-ledge")
```

Each `quote` or `contact` gives the site as $x + 384 y$ from the lower left. `paid` records whether the brush accepted service. At the site numbered 39890 the request stays the same on looks 64, 65 and 66. Only the third quote is paid. `following` shows look 67 after the two single substitutions. The ordinary replay above also checks this trace against the saved one.

All three missed places are assigned to brush 618 as potential starts after the initial exchange of sites. At look 66 their waits have 4.606, 1.312 and 4.477 seconds left. Each has zero score and a difference between current aim and face large enough to warrant work if awake. A sufficient change of face or aim can end the wait early.

In the archived run, service at look 66 gave the two earlier colours **zero** influence under the gallery rule. With a transfer reset on those same contacts and brush distance still in use, the three misses would have had equal weight. The red request would have been 155.58. The water proposals in the paper change the measure too.

### Weigh the charge

Use the same recording. Copy the gallery just before look 66 and let one request through in each copy. At the service of brush 618 read the volume before the wipe, the amount wiped, the amount drawn, the volume on leaving and the rose madder in that volume. All five entries are nanolitres.

| Request | Arrived | Wiped | Drew | Left | Rose madder on leaving |
| --- | ---: | ---: | ---: | ---: | ---: |
| Gallery | 13.867059 | 13.381712 | 11.032888 | 11.518235 | 0.034171 |
| Absolute net | 13.867059 | 13.381712 | 11.032888 | 11.518235 | 0.041537 |
| Both directions | 13.867059 | 13.381712 | 11.032888 | 11.518235 | 0.034805 |

We repeated this service on 31 December 2026. The [box](../site/lib/hand/box.js) wipes 96.5 per cent into well 121. The [material account](../site/lib/oil/paint.js) uses a coat of 50 nL as its unit. Let the replay finish to check both input receipts.

```sh
(
cd /path/to/paddlewheel || exit 1
node --input-type=module - "$d/the-ledge" <<'JS'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { tape } from './redsky/tools/reunion-tape.mjs'
import { oneOffer } from './experiments/paper/service.mjs'
import { makeFilm } from './redsky/site/studio.js'
import { paintStep } from './redsky/site/simulation.js'
import { fork } from './redsky/site/fork.js'

const read = name => JSON.parse(readFileSync('redsky/docs/stills/remember/the-ledge/' + name + '.json'))
const { info, play } = tape(process.argv[2]), s = info.mark.settings
const service = read('service'), target = service.gallery.water.largest
assert.deepEqual(info, read('remember').info)
assert.deepEqual(service.inputs, info.receipts.ordinary)
assert.deepEqual([target.look, target.brush], [66, 618])
const start = makeFilm(...info.grid, s.mode, s.budget, s.hand, s.studioTemperature, s.reach, s.prime)
play('prep', (v, k) => start.apply(v, paintStep, k - 1))
const gallery = fork(start)
function watch(room, key) {
  const b = room.brush, begin = b.begin
  b.begin = function (h, volume) {
    const before = h.volume, wiped = this.returnWell ? .965 * before : 0
    begin.call(this, h, volume)
    if (h.number === target.brush) {
      const after = this.f.loaded
      console.log(key, ...[before, wiped, after - (before - wiped), after, this.f.load[4]].map(x => 50 * x))
    }
  }
}
play('ordinary', (v, k) => {
  if (k < target.look) return gallery.apply(v, paintStep)
  if (k !== target.look) return
  for (const key of ['flow', 'sweep']) {
    const room = fork(gallery)
    watch(room, key)
    assert.deepEqual(oneOffer(room, v, target, key), service.single[key])
  }
  watch(gallery, 'gallery')
  gallery.apply(v, paintStep)
})
JS
)
```

### Repeat the location count

The [service replay](https://github.com/Protonk/paddlewheel/blob/main/experiments/paper/service.mjs) above now performs the location count. It checks the list of pending sites against the actual register after every contact, verifies every same-site return met the eligibility condition and checks the gallery and transfer films against the original run. The [reader](#check-the-deal-from-the-archived-readings) prints `returns` for all three seats. For the passage in the paper compare `clears` with `same`, `awayPickup` and `possible` at The Ledge Below.
