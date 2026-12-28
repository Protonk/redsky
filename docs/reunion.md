# A minute away

[Soundings](soundings.md) · [The first minute](minute.md) · [Flor](https://protonk.github.io/redsky/flor/) · [The Ledge](https://protonk.github.io/redsky/the-ledge/)

| [One](stills/reunion/flor/open-1800.png) | [Two](stills/reunion/flor/sealed-1800.png) |
|---|---|
| ![Flor with a warm patch on the pendant petal](stills/reunion/flor/open-1800.png) | ![Flor with a cooler pink in the same petal](stills/reunion/flor/sealed-1800.png) |

Two minutes before these pictures, the two canvases looked exactly alike. We had made a copy of Flor, put the brushes down and stopped the world for a minute. In one room we let the oil bind. In the other we sealed the surface. At the end of the minute the colour, height and direction of every mark still agreed. The two PNGs were byte for byte identical.

We gave both hands the same next 1,800 impressions. Sol and Luna each chose **one**, the canvas left open to the air. Sol saw the colour of the earth in the hanging petal. To Luna the sand seemed to be lighting it from below. In **two** I can keep hold of the pink all the way to the tip.

The first place where the oil answered differently was almost as far from the flower as it could get.

## The first touch

The first brush came down at (2, 2), measured in millimetre sites from the lower left. Same load, same pressure, same volume of mobile paint underneath.

| Flor | Open | Sealed |
|---|---:|---:|
| Mobile paint, nL | 4.965 | 4.965 |
| Free oil within it, nL | 0.499 | 0.988 |
| Pressure needed to start lifting | 0.493 | 0.330 |
| Actual pressure | 0.400 | 0.400 |
| Picked up, nL | 0 | 0.336 |
| Laid down, nL | 0 | 0.285 |

At The Ledge the very first touch also came between the two yield pressures. At (2, 4) the brush moved 0.369 nL each way on the sealed canvas. On the open one nothing moved.

We can account for these contacts. We cannot follow a particular 0.336 nL to the flower. The whole surface had a minute to dry. Different lifts change what the brush can put down, what it carries to the next place, what it returns to a well and where the hand eventually chooses to go.

Both workshop clocks advanced by 60 seconds. Both kits stayed sealed. On the open canvas [binding](../site/oil.js) at 19 °C took 52.33 µL out of the free fraction in Flor and 71.71 µL at The Ledge. The mobile layer set at 1,497 and 1,799 sites respectively. All the oil stayed on the canvas. The seal is an ideal control that suspends binding. The drying times are [studio choices](materials.md). This whole pause is an experiment. The public paintings still pause together when the tab is hidden.

## What could we recognize ten minutes later?

We originally set out to follow two visible differences from [the last sitting](minute.md). We let one hand see the ordinary first minute. The other started with the same five preparation impressions. In its first minute we stopped the motion of the plant in Flor or the sea and wash at The Ledge after preparation. From the next exposure onward, each pair saw exactly the same ten minutes of the ordinary world.

| Flor | Ordinary first minute | Plant held for the first minute |
|---|---|---|
| At the join | [![A dark stroke spills into the petals](stills/reunion/flor/AAA-0.png)](stills/reunion/flor/AAA-0.png) | [![Sharp yellow points inside a dark flower](stills/reunion/flor/BBB-0.png)](stills/reunion/flor/BBB-0.png) |
| Ten minutes together | [![Coral across the lower petals](stills/reunion/flor/AAA-9000.png)](stills/reunion/flor/AAA-9000.png) | [![Smaller notes of coral on pink petals](stills/reunion/flor/BBB-9000.png)](stills/reunion/flor/BBB-9000.png) |

| The Ledge | Ordinary first minute | Sea held for the first minute |
|---|---|---|
| At the join | [![A rock trails into foam](stills/reunion/ledge/AAA-0.png)](stills/reunion/ledge/AAA-0.png) | [![A narrow white strip isolates the rock](stills/reunion/ledge/BBB-0.png)](stills/reunion/ledge/BBB-0.png) |
| Ten minutes together | [![The foot disappears into mist](stills/reunion/ledge/AAA-9000.png)](stills/reunion/ledge/AAA-9000.png) | [![There is hardly a break at the waterline](stills/reunion/ledge/BBB-9000.png)](stills/reunion/ledge/BBB-9000.png) |

Sol and Luna had each worked on one of the experiments. I asked them separately to choose a passage they thought they could find again. Both chose the gold points in the flower's throat and the little white gap under the offshore rock. They disagreed on the gold. Both preferred the rock trailing into the water.

On a second visit I gave them the later pairs in undisclosed order. They could look back at the earlier images. Both noticed the startling coral in Flor. Neither felt able to say which flower had once had the sharp gold points, or which rock had been clear of the sea. Only then did they see the two pictures at the top of this page. Two collaborators looking at stills can suggest where to look again. How it feels to sit through those ten minutes is still open.

## A difference can survive the loss of a mark

Let Δ be the difference between the two arrays of diffuse RGB counts, ordinary minus held. Compare its size (RMS in counts per channel) with how much of it still lies along the original difference, measured by ⟨Δ(t), Δ(0)⟩ / ⟨Δ(0), Δ(0)⟩. This second number is signed. It compares the same channels at the same sites. A moving mark can leave its old position. Opposite changes can cancel.

| Seconds together | Flor RMS | Flor projection | Ledge RMS | Ledge projection |
|---:|---:|---:|---:|---:|
| 0 | 7.68 | 1.000 | 4.11 | 1.000 |
| 60 | 3.12 | 0.075 | 2.55 | 0.123 |
| 120 | 2.83 | 0.042 | 2.14 | 0.081 |
| 600 | 4.05 | 0.002 | 4.11 | −0.00001 |

At The Ledge the final separation was almost exactly as large as the first. It had almost no component along the first. There may be another way to recover which sea each hand saw.

We also [exchanged parts of the two studios](../experiments/exchange.mjs) at the join. For each painting we continued all eight combinations of three choices.

* The **canvas** carries its support, wet paint, set layers, free oil and local history.
* The **kit** carries the paint on the brushes and in the box, including the state of the wells.
* The **hand** brings its past observations, attention, position and travel credit.

For each change we compared the four pairs agreeing on the other two choices. These RMS values pool the squared differences over those four pairs. Interactions can enter several columns. The last column is the separate drying experiment with two copies of the ordinary history.

| Seconds together | Canvas | Kit | Hand | Open vs sealed |
|---|---:|---:|---:|---:|
| Flor, 0 | 7.68 | 0 | 0 | 0 |
| Flor, 1 | 6.04 | 1.60 | 3.21 | 1.60 |
| Flor, 600 | 3.90 | 3.98 | 3.86 | 4.79 |
| Ledge, 0 | 4.11 | 0 | 0 | 0 |
| Ledge, 1 | 3.51 | 0.91 | 1.58 | 1.56 |
| Ledge, 600 | 4.10 | 4.09 | 4.09 | 4.27 |

Changing just the box and brush loads leaves the picture untouched at the join. By ten minutes it can matter as much by this measure as starting with the other painting. All these numbers precede the final lighting and filtering of the film. They give no threshold for recognizing a difference by eye.

The [Flor readings](stills/reunion/flor-results.json) and [Ledge readings](stills/reunion/ledge-results.json) include ten dates and two fixed windows. Each window is 50 × 30 image pixels, 540 site centres. The upper left corners are (358, 213) and (451, 167), measured from the top left. Only the reader gets these windows. The painter gets the whole field of exposed RGB and local orientation at every step.

Every transfer between studios has a signed receipt for each of the eight pigments and the oil. Purchases stay with the studio that made them. The largest discrepancy across the material checks at the saved dates was below 0.000001 nL. We also check an exchange of identical copies, the reverse combination of every hand, kit and canvas, and the absence of shared mutable storage between continuations.

## One number under the paint

Setting and drying both worked during the minute away. To isolate a single cause, [at the bench](../experiments/afterimage.mjs) we laid down 16 nL of vermilion paint at second 1 or second 166, then another 5 nL at second 181 in both cases. At 182 we could check the entire pair of studios for equality. They agreed down to the unrounded reflectance and the last time of transfer. One number differed. A single square millimetre of the older deposit held 2.58 nL of free oil, the younger 5.63.

At pressure 0.36 both brushes released 10 nL of white. One picked up nothing. The other lifted 3.13 nL of the red mixture and laid it down on the next square. At pressure 0.20 neither lifted anything. Waiting a further 1,000 seconds for both to set also extinguished the difference. With the ordinary hand choosing its own first pass across the prepared pair, even the resulting heights agreed, while the colour of the neighbouring square differed.

[Yield.lean](../formal/Yield.lean) gives a limit to this experiment. At fixed positive mobile volume and fixed positive room on the brush after release, the response to all pressures determines exactly the clipped ratio of free oil to 35% of mobile volume. Above saturation, two distinct amounts can give the same pickup at every pressure. Below it a pressure strictly between two different yield points will separate them. This is a statement in real arithmetic about [one contact](../site/paint.js). The measured pressures, subsequent brush decisions and the two flowers are experimental results.

## Repeat the sitting

[Code at the sitting](https://github.com/Protonk/redsky/tree/c28ed99) · [Browser setup](studio.md#headless-checks-and-stills) · [Lean setup](studio.md#lean)

We used instrument 7, 640 × 420 on Apple Silicon, Playwright 1.62.1 WebKit and Node 24.22.1. The hand is the continuing B painter throughout. In file names the three letters refer to the origins of canvas, kit and hand, with A for the ordinary past and B for the held one.

The [recorder](../experiments/reunion-record.cjs) takes the five preparation impressions, two sets of 900 past impressions and one sequence of 9,000 future impressions at 15 Hz. The future comes from the uninterrupted ordinary world. In ten minutes its sea advances 210 seconds. The [reader](../experiments/reunion-tape.mjs) checks lengths and hashes of the 384 × 252 four-byte samples. We keep the receipts and stills here. Allow about 4.4 GB of temporary space per full run. Use a new directory for each recording.

```sh
node experiments/pages.mjs
d=$(mktemp -d)
node experiments/reunion-record.cjs "$d/flor" flor trees
for part in none film kit mind rest; do
  node experiments/reunion.mjs "$d/flor" "$part"
done
node experiments/reunion-report.mjs "$d/flor" 358 213
VERIFY=1 node experiments/reunion-view.cjs "$d/flor"
node experiments/afterimage.mjs
node experiments/exchange.mjs
```

For the bluff use `"$d/ledge" the-ledge sea` at recording, then `"$d/ledge"` throughout and `451 167` for the window. For a quick check set `PAST=1 FUTURE=2` on the recorder. In Firline and Monkey’s birthday we ran only that short check. Set `ALL=1` on the viewer to render all the exchanges.

We [continued each hand](../experiments/reunion.mjs) in Node, [measured](../experiments/reunion-report.mjs) the saved surfaces there and used [WebKit for display](../experiments/reunion-view.cjs). Replaying the ordinary first minute entirely in WebKit reproduced both [archived PNGs](minute.md) byte for byte here. Switching the hand to Node made small differences at the join, with a displayed RGB RMS of 0.067 counts in Flor and 0.034 at The Ledge. We kept the same engine on both sides of every comparison. A different runtime or GPU can give a different morning.

<details>
<summary>Read the first contact on returning to Flor</summary>

Run in the same shell after the full recording above. The observer sees the brush just before transfer. The reader continues to the end to verify the recording.

```sh
node --input-type=module - "$d/flor" <<'JS'
import assert from 'node:assert/strict'
import { tape } from './experiments/reunion-tape.mjs'
import { fork } from './site/soundings/state.js'
import { paintStep } from './site/simulation.js'

const { prepare, play } = tape(process.argv[2])
const [open] = prepare(), sealed = fork(open)
open.surface.rest(60)
sealed.surface.time += 60
const first = []
play('future', (sample, frame) => {
  if (frame !== 1) return
  for (const studio of [open, sealed]) {
    const f = studio.surface
    f.observe = (i, give, take, p) => {
      delete f.observe
      const h = f.mobile[i], free = f.free[i]
      first.push({ i, p, h, load: [...f.load], oil: f.loadFree })
      const threshold = h ? .08 + .58 * (1 - Math.min(1, free / (.35 * h))) : null
      console.log({ i, p, hNL: 50*h, freeNL: 50*free, threshold, giveNL: 50*give, takeNL: 50*take })
    }
    studio.apply(sample.slice(), paintStep)
  }
})
assert.equal(first.length, 2)
assert.deepEqual(first[0], first[1])
JS
```

</details>
