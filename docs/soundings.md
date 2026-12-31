# Soundings

[Studio](studio.md) · [Source](../site/soundings/) · [Node checks](../checks/soundings.mjs) · [Browser checks](../checks/soundings.cjs)

[Follow a wave](https://protonk.github.io/redsky/soundings/crossing.html) in the browser. Pick a strip of water before the hand starts. Read the direction in the light, the last attempted mark and the oil beside the same readings for the whole rectangle. [How the strips work](bundle.md#how-to-read-the-numbers).

For the other soundings, open a painting and use its JavaScript console. These links pause the morning at the first prepared canvas. For the 640 × 420 measurements below, add `&viewport&resolution=640` and use a 640 × 420 browser window at device pixel ratio one. [The frame changes the number of brushes](common.md#which-canvas).

[Firline](https://protonk.github.io/redsky/firline/?dev&paused) · [Monkey’s birthday](https://protonk.github.io/redsky/monkeys-birthday/?dev&paused) · [The Ledge Below](https://protonk.github.io/redsky/the-ledge/?dev&paused)

Opening a sounding parks the painting. Calling a sounding method such as `watch.ray` or `advance` opens one automatically. The tab title adds “Sounding” while the copy is visible. Checking `redsky.soundings.current`, `stats()`, `controls()`, `account()` or `png()` returns `null` while closed. The canvas you see now belongs to a private continuation with its own weather, water, exposure key, brushes and paint. **Escape** with page focus, or `redsky.soundings.close()` in the console, returns you to the parked painting, including its original play or pause state. The readings stay with you. No part of an experiment goes into the painting’s bookmark.

[At the foot of a rock](minute.md) we asked what the visitors could tell us before we offered readings, and where we had put our instruments. In [A minute away](reunion.md) two studios receive the same next 9,000 impressions. How much of their earlier difference can we still identify?

## Where did the water go?

Start with Firline. The face between cells (10, 17) and (10, 18) is in about five centimetres of water. Listen to it for one second, starting four tenths of a second into the morning.

```js
const s = redsky.soundings
await s.advance(.4)
const flow = s.watch.face(10, 17, 'z')
const other = s.watch.face(13, 20, 'z')
const reply = s.reply.wind(10, 17, 'z')
await s.advance(1)
console.table(flow.history().slice(0, 4))
console.table(other.history().slice(15, 18))
console.table(reply.last)
s.close()
```

In instrument 8 the first face showed a reversal on the fourth step. With the new coastal wind, the two signs agree there. At the second face, on step 17 of this interval, the surface is going **−2.25 µm/s**. Its signed travel since the start of the interval was **+0.938 µm**. Replacing the integral by the last velocity would even get the direction wrong. This is a reading at a fixed face. A grain that moves into another column would have another history.

`reply.wind` asks what would happen if the wind missed the first face on the next pool step. It runs offscreen from the instant of the call and leaves the visible continuation where it was. In `reply.rows` each row contains three readings.

| Reading | What is allowed to change | Difference in signed travel after one second |
|---|---|---|
| `original` | The unedited basin evolves | Reference |
| `replay` | The column misses the impulse and receives the original sequence of pressure kicks | `replayDelta` ≈ +3.596 µm |
| `live` | The basin misses the same impulse and computes its own pressure gradients and inlet exchange | `liveDelta` ≈ +0.850 µm |

`reply.last.reply` is `liveDelta` minus `replayDelta`, about −2.746 µm. The neighbouring water has answered. These are numerical differences in the model. The [generated column motion](coasts.md) and the [surrounding equations](model.md) have different mathematical status.

`reply.start` gives the exact starting date. `row.step` counts accepted steps since the sounding opened, matching Watch. `row.offset` counts from this particular question, starting at one. `row.replay.windKick` and `row.live.windKick` record the applied impulses, including zero on the missing step.

Reply builds its table synchronously, with limits of 9,000 exposures and 36,000 pool steps. Set `{ seconds: 2, omit: 7 }` as the fourth argument to omit the seventh **accepted pool step** in a two-second run. To let the optics and brushes encounter the responding basin, call `s.omit.wind(10, 17, 'z', 7)` on the same starting state, then `await s.advance(2)`. The displayed omission takes a step number relative to the call. Save the returned handle and call its `cancel()` to withdraw it before it happens. `s.stats().pending` shows any scheduled omission, and `s.stats().omitted` gives the last one that actually fired, including the signed impulse removed. The face reading has `removedWindKick` on that step, otherwise null. Only one omission may be pending. The scales above are small enough to disappear completely in paint.

On the same face on step 25, try changing the initial layer contrast by one more representable step. The [paired trials](precision.md) compare the result in a whole pool with the real signal in Lean.

## Did it turn between two readings?

At the opening of [paused Firline](https://protonk.github.io/redsky/firline/?dev&paused), try the other axis. This face turns during step 221. The watch records all steps needed to finish the exposure, so take the triggering row.

```js
const water = redsky.soundings
const xFace = water.watch.face(10, 17, 'x').until(r => r.step === 221)
await water.advance(4)
const { forward, backward } = water.stats().hit
console.table({ forward, backward, net: forward - backward, total: forward + backward })
water.close()
```

In instrument 11 I get **39.23 nm forward and 36.09 nm back** in 1/60 s. The net is 3.13 nm. The total is 75.32 nm. These are integrals of one normal velocity component at a fixed point. They tell us neither how far a particular particle went nor the volume passing the face. [How the two legs are measured](coasts.md#finding-a-turn) includes the controls and the precision limits.

## Can the pool keep time for a brush?

In paused Firline, let each brush remember its intended colours across many looks. Give the colours more weight on looks when the water travels farther. At the next mix let this memory supply a quarter of the aim.

```js
const trial = redsky.soundings
const face = [13, 20, 'z']
trial.equip(`(instrument tide (at contact)
  (remember aim (weighted-by flow) (scope brush))
  (offer mean-colour (at next-mix) (share 1/4))
  (forget never))
(painter mine plain (tools tide))`, { face })
const gauge = trial.watch.face(...face)
await trial.advance(2)
console.table(gauge.history().slice(0, 4))
console.table(trial.account().tools.instruments)
trial.close()
```

For this sounding we let **one extra number** cross into the studio. With `flow`, sum the signed surface displacement at the selected face over the accepted pool steps in one exposure, then take its absolute value in metres. A reversal can cancel much of the motion. A stopped pool contributes zero. Each contact on that exposure receives the same weight, wherever it falls. The instrument ledger sums weights over contacts. The face coordinates and the direction of travel stay outside.

Try `(weighted-by sweep)` with the same face. It adds the forward and backward legs of every accepted step, including any reversal within the step. A single painter may declare both instruments. Each receives its own scalar in metres, reset for each look. The gallery requests neither.

Try `(weighted-by count)` in place of `(weighted-by flow)` and omit the `{ face }` argument. Leaving the memory in place across looks matters here. A common factor cancels out of a mean taken over a single look.

In [the sixteen-second experiment](remember.md), each brush remembered only misses. Try `(when miss)` after `(at contact)` and compare `(forget on-load)` with `(forget on-transfer)`. Every service we observed under the first rule drew its remembered colours from at most one look. With the second rule, a brush can use several looks and then erase them by lifting paint elsewhere.

`equip` accepts [painter declarations](compare.md) before the first advance. It keeps the canvas, loads, clocks and the hand’s optical history, and starts fresh instrument memories. Use the continuing B studio with the following hand, exposure strokes and the existing reach, room and ground. A rejected program leaves the copy unchanged. Only a sounding can supply a wet face. Recorded light alone cannot run a flow instrument.

## What did the painter have to work with?

On any of the paused pages, compare two continuations of the same prepared morning. Run each example by itself. Try changing the direction of the comparison or looking through a gap between branches.

```js
async function look(opacity) {
  const run = redsky.soundings.open()
  try {
    run.controls({ opacity })
    const u = .52, v = .81
    const [w, h] = run.stats().grid
    const ray = run.watch.ray(u, v)
    const coat = run.watch.deposit(Math.floor(u*w), Math.floor((1-v)*h))
    if (!await run.advance(1)) throw Error('Comparison interrupted')
    const deposits = coat.history()
    return ray.history().map((r, i) => ({
      tick: r.tick, red: r.radiance[0], green: r.radiance[1], blue: r.radiance[2],
      height: deposits[i].heightMicrons
    }))
  } finally {
    run.close()
  }
}
const a = await look(redsky.controls().opacity)
const b = await look(1)
console.table(a.map((row, i) => ({
  tick: row.tick, changeInBlue: b[i].blue - row.blue,
  changeInHeight: b[i].height - row.height
})))
```

Ray coordinates run from the **upper left** in fractions of the image. The [optical reading](studio.md) includes linear radiance, the candidate cloud path and, where applicable, reflection and transmission. Each probe incurs GPU readback. Deposit coordinates count integer brush sites from the **lower left**. This is the site under the ray before jitter. Several sites can colour one display pixel and the brush itself samples a neighbourhood. There is no one-to-one correspondence.

At 640 × 420 in WebKit, the comparison above changed blue radiance at this ray in all three paintings. At the corresponding site in each painting the thickness histories were identical for that second. Two other questions are available in the same deposit reading. Did the mixture change at the same thickness? Did the painter remember a change in light without making a stroke? Compare `mobileNL` and `rememberedLight`.

## How far can one charge go?

Catch the first flake white that a brush picks up off the canvas. Follow **only the portion it lifts** until some of it touches down again. The brush can carry it with other pigment, wipe it into a well or keep it.

```js
const run = redsky.soundings.open()
const lifted = run.follow.pickup('flake white')
lifted.until(e => e.kind === 'contact' && e.outNL > 0)
const result = await run.advance(2)
console.table(lifted.history().slice(0, 10))
console.log(result.hit, lifted.account(), lifted.where())
run.close()
```

A pickup means the first positive lift at a single site, however small. Paint may land again on the same stroke. To ask about a later stroke, save the first contact’s `stroke` in the predicate and compare against it. In the 640 × 420 WebKit run, Firline’s first lifted white was still on its brush after two seconds.

Before the first qualifying pickup the account says `pending: true` and contains no volume. A pickup without a pigment name tracks all the lifted mixture. To see what happens to paint left behind at a particular site as well, start there instead.

```js
const oil = redsky.soundings
const { x, y } = oil.follow.richest('flake white')
const white = oil.follow.pigment(x, y, 'flake white')
white.until(e => e.kind === 'contact' && e.backNL > 0)
const pickup = await oil.advance(1)
console.log(pickup.hit)
console.table(white.where())
console.table(white.history().slice(0, 12))
console.table([white.account()])
oil.close()
```

The stop condition asks for the first pickup by a brush. The row in `hit` describes the contact. The material account includes everything through the end of that exposure. A null hit means the interval passed without a pickup. Change the condition to `e => e.kind === 'contact' && e.outNL > 0` to catch a subsequent deposit.

The label covers the mobile flake white already at that site. It never colours the picture. `follow.mixture(x, y)` tags the whole wet mixture, including binder. `follow.well(id, name)` starts at a zero-based well, with the whole mixture if you omit the name. Use a [palette name](../site/lib/oil/palette.js) or `'linseed oil'`. `richest` returns `null` when no such mobile material exists. A pile with a great deal of white can sit untouched for the entire experiment. The public hand keeps the canvas. Follow works with continuing studio painters B and C.

Each transfer has a `from` and `to` location with zero-based IDs. At a site the ID is `x + width * y` and both coordinates are included. `outNL` moves from the first location to the second. `backNL` moves the other way in the same contact. The fractions come directly from the brush, including dilution when a well is refilled. The label counts volume even as oil binds. A `set` event fixes the whole remaining mobile share at that site. `oilSeconds` includes preparation.

`where()` gives the distribution over brush heads, wells, mobile sites, set sites and test cards in nL. The tag’s `account()` compares their sum with the original charge. Read the date on these results to see when a stopped observer last checked the inventory. For the whole painting, `run.account()` returns a copy of the painter’s ledger in 50 nL units.

In a studio with a [test card](../site/lib/observation/card.js), a live sample carries a share of the tagged mixture away from the canvas. A `card` event gives the source site and the volume deposited on the card. All used cards share one inventory, at ID 0. The independent sampler never triggers a brush’s `follow.pickup()`. Testing a disposable copy leaves the parent’s label untouched.

- `errorNL` checks conservation of the label. A transfer to the wrong place can still balance.
- `maxExcessNL` checks at each completed exposure whether any location claims more tagged material than it actually holds of that constituent. `worst` locates the largest positive excess, including round-off. If a well has plenty of untagged white it could conceal misplaced white. This is a necessary check, with that limitation.
- The independent [limited painter test](../checks/soundings.mjs) gives one well all 3.84 nL of vermilion in the room and checks the label against actual pigment at each destination over 60 exposures. A negative control deliberately drops a draw from the label history. Its total still balances and the check catches all 3.84 nL at the emptied well.

## Time and history

- `s.open({ limit: 2048 })` explicitly opens a continuation and sets the number of recent rows kept **per instrument**. `s.current` gives the open run or `null`. Save the handle when taking several readings. A stopped or closed reading still has `.history()`, `.latest()` and a lifetime `.count`. `latest()` is `null` until the first new observation. Editing a returned row leaves the record alone.
- `await s.advance(seconds)` rounds to the nearest 1/15 s exposure and yields between batches so Escape still works. Both forms take a single exposure when called without an interval. `advanceSync` blocks until done. Cancelling an asynchronous advance returns `false`. A hidden tab can take much longer. `stats()` reports relative exposure `frame`, absolute solver `tick`, relative accepted pool `step`, `poolSeconds` and the individual clocks. `s.controls()` and `s.controls(change)` inspect and edit the continuation using the [usual validation](studio.md). `s.raw()` shows light, `s.raw(false)` shows paint, and `s.png()` returns a data URL.
- A face has an integer cell and a positive `'x'` or `'z'` neighbour. Both must be wet. A face records each 1/60 s pool step. `h` and `rise` are face depth and positive neighbour’s elevation above rest in metres. `pressure` and `windKick` are discharge increments in m²/s. `leftBefore` and `rightBefore` give both elevations used for the pressure kick, before either cell was updated. `rise` is measured after the step. `clock` is the dimensionless column decay exponent. `mean`, `contrast`, `fifth`, `surface` and `surfaceMean` are in m/s. `forward` and `backward` are the two nonnegative normal distances for this step in metres. Their difference is `surfaceMean / 60` up to rounding. `travel` starts at installation and integrates the signed surface velocity in metres.
- Ray and deposit watches record once per exposure. `s.watch.sample(w => w.local.wind(0, 3, .5))` records a custom value. Use a synchronous reader and treat the private world as read-only. `flow.until(r => r.surface < 0)` ends an advance at the first matching exposure. `stats().hit` retains the triggering row even if more pool steps were needed to finish the exposure. `stats().hits` lists every match in the final exposure, including simultaneous ones. Match each entry’s `observer` to the instrument’s `id` and inspect `row`. Each condition disarms after a match. `flow.stop()` disconnects just that observer.
- Exceptions in a reader or condition, including results that cannot be cloned, end the run. Keep custom readings small. A resize that changes backing dimensions, loss of context or disposal closes a sounding. Usual resize rules still apply to the original. The browser needs a second WebGL 2 context and enough memory for a second morning. Compare runs in the same browser at the same dimensions. A different GPU can send a brush elsewhere.

## Node

Run `node --input-type=module` from the repository root with this input.

```js
import { World } from './site/world.js'
import { settingsFrom } from './site/settings.js'
import { open } from './site/soundings/index.js'

const morning = new World(settingsFrom())
morning.prepare()
const run = open(morning)
run.advanceSync(.4)
console.log(run.reply.wind(10, 17, 'z').last)
run.close()
```

The same clocks, controls and numerical steps work without a display. To follow paint in Node, pass `open(morning, { film, samples })` with a `Studio` and a function of relative frame (one-based), width and height returning the next RGBA brush sample grid. A fresh studio starts at its first application. Bring the prepared studio to continue from a particular canvas. A recorded grid is independent of any changes to the water in that run. To see light respond to the intervention, use the browser.

Run `node checks/soundings.mjs` for the numerical checks. With Playwright installed, run `node tools/pages.mjs` and `node checks/soundings.cjs` for all three paintings. Set `ENGINE=chromium` to switch from WebKit, or `LIVE=1` to use Pages.
