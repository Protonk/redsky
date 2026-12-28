# Soundings

[Studio](studio.md) · [Source](../site/soundings/) · [Node checks](../experiments/soundings.mjs) · [Browser checks](../experiments/soundings.cjs)

Open a painting and use its JavaScript console. These links pause the morning at the first prepared canvas.

[Firline](https://protonk.github.io/redsky/firline/?dev&paused) · [Monkey’s birthday](https://protonk.github.io/redsky/monkeys-birthday/?dev&paused) · [The Ledge](https://protonk.github.io/redsky/the-ledge/?dev&paused) · [Flor](https://protonk.github.io/redsky/flor/?dev&paused)

Opening a sounding parks the painting. Calling a sounding method such as `watch.ray` or `advance` opens one automatically. Check `s.current` without opening one. The canvas you see now belongs to a private continuation with its own weather, water, exposure key, brushes and paint. **Escape** or `redsky.soundings.close()` returns you to the parked painting, including its original play or pause state. The readings stay with you. No part of an experiment goes into the painting’s bookmark.

## Where did the water go?

Start with Firline. The face between cells (10, 17) and (10, 18) is in about five centimetres of water. Listen to it for one second, starting four tenths of a second into the morning.

```js
const s = redsky.soundings
await s.advance(.4)
const flow = s.watch.face(10, 17, 'z')
const reply = s.reply.wind(10, 17, 'z')
await s.advance(1)
console.table(flow.history().slice(0, 4))
console.table(reply.last)
s.close()
```

At the fourth step the surface is going **−6.60 µm/s**. Its signed travel over those four steps was **+0.346 µm**. Replacing the integral by the last velocity would even get the direction wrong. This is a reading at a fixed face. A grain that moves into another column would have another history.

`reply.wind` asks what would happen if the wind missed this face on the next pool step. It runs offscreen from the instant of the call and leaves the visible continuation where it was. In `reply.rows` each row contains three readings.

| Reading | What is allowed to change | Difference in signed travel after one second |
|---|---|---|
| `original` | The unedited basin evolves | Reference |
| `replay` | The column misses the impulse and receives the original sequence of pressure kicks | `replayDelta` ≈ +0.0661 µm |
| `live` | The basin misses the same impulse and computes its own pressure gradients and inlet exchange | `liveDelta` ≈ +0.0156 µm |

`reply.last.reply` is `liveDelta` minus `replayDelta`, about −0.0505 µm. The neighbouring water has answered. These are numerical differences in the model. The [generated column motion](coasts.md) and the [surrounding equations](model.md) have different mathematical status.

Reply builds its table synchronously, with limits of 9,000 exposures and 36,000 pool steps. Set `{ seconds: 2, omit: 7 }` as the fourth argument to omit the seventh **accepted pool step** in a two-second run. To let the optics and brushes encounter the responding basin, call `s.omit.wind(10, 17, 'z', 7)` on the same starting state, then `await s.advance(2)`. Only one omission may be pending. The scales above are small enough to disappear completely in paint.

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
    await run.advance(1)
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

The label covers the mobile flake white already at that site. It never colours the picture. `follow.mixture(x, y)` tags the whole wet mixture, including binder. `follow.well(id, name)` starts at a zero-based well, with the whole mixture if you omit the name. Use a [palette name](../site/palette.js) or `'linseed oil'`. `richest` returns `null` when no such mobile material exists. A pile with a great deal of white can sit untouched for the entire experiment. The public hand keeps the canvas. Follow works with continuing studio painters B and C.

Each transfer has a `from` and `to` location with zero-based IDs. At a site the ID is `x + width * y` and both coordinates are included. `outNL` moves from the first location to the second. `backNL` moves the other way in the same contact. The fractions come directly from the brush, including dilution when a well is refilled. The label counts volume even as oil binds. A `set` event fixes the whole remaining mobile share at that site. `oilSeconds` includes preparation.

`where()` gives the distribution over brush heads, wells, mobile sites and set sites in nL. `account()` compares their sum with the original charge. The independent [limited painter test](../experiments/soundings.mjs) gives one well all 3.84 nL of vermilion in the room and checks the label against actual pigment at each destination over 60 exposures.

## Time and history

- `s.open({ limit: 2048 })` explicitly opens a continuation and sets the number of recent rows kept **per instrument**. `s.current` gives the open run or `null`. Save the handle when taking several readings. A stopped or closed reading still has `.history()`, `.latest()` and a lifetime `.count`. Editing a returned row leaves the record alone.
- `await s.advance(seconds)` rounds to the nearest 1/15 s exposure and yields between batches so Escape still works. `advanceSync` blocks until done. `stats()` reports relative exposure `frame`, absolute solver `tick`, relative accepted pool `step`, `poolSeconds` and the individual clocks. `s.controls()` and `s.controls(change)` inspect and edit the continuation using the [usual validation](studio.md). `s.raw()` shows light, `s.raw(false)` shows paint, and `s.png()` returns a data URL.
- A face has an integer cell and a positive `'x'` or `'z'` neighbour. Both must be wet. Flor has no pool. A face records each 1/60 s pool step. `h` and `rise` are face depth and positive neighbour’s elevation above rest in metres. `pressure` and `windKick` are discharge increments in m²/s. `clock` is the dimensionless column decay exponent. `mean`, `contrast`, `fifth`, `surface` and `surfaceMean` are in m/s. `travel` starts at installation and integrates the signed surface velocity in metres.
- Ray and deposit watches record once per exposure. `s.watch.sample(w => w.weather.wind(0, 3, .5))` records a custom value. Use a synchronous reader and treat the private world as read-only. `flow.until(r => r.surface < 0)` ends an advance at the first matching exposure. `stats().hit` retains the triggering row even if more pool steps were needed to finish the exposure. `flow.stop()` disconnects one observer.
- A resize, loss of context or disposal closes a sounding. Usual resize rules still apply to the original. The browser needs a second WebGL 2 context and enough memory for a second morning. Compare runs in the same browser at the same dimensions. A different GPU can send a brush elsewhere.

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

The same clocks, controls and numerical steps work without a display. To follow paint in Node, pass `open(morning, { film, samples })` with a prepared `Studio` and a function of relative frame, width and height returning the next RGBA brush sample grid. A recorded grid is independent of any changes to the water in that run. To see light respond to the intervention, use the browser.

Run `node experiments/soundings.mjs` for the numerical checks. With Playwright installed, run `node experiments/pages.mjs` and `node experiments/soundings.cjs` for all four paintings. Set `ENGINE=chromium` to switch from WebKit, or `LIVE=1` to use Pages.
