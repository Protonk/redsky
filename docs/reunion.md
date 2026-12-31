# A minute away

[Soundings](soundings.md) · [At the foot of the rock](minute.md) · [Study V](https://protonk.github.io/redsky/studies/sitting.html)

Two identical pictures can leave different possibilities for the next stroke. Conversely, two pictures can remain visibly different while losing almost every trace of the difference we started with. Here are two ways we tested this at The Ledge Below. The landscape observations below come from [an earlier sitting](https://github.com/Protonk/redsky/blob/13713a47876b8eeec84f505fe189aba436d3afec/docs/reunion.md) with instrument 7.

In [The eighth studio](eighth.md) we return with instrument 11, repeat the sea intervention at all three seats and change the first impression after the exchange. [Try the prediction](https://protonk.github.io/redsky/studies/eighth.html) before opening the eighth film.

## The first touch

After the first minute, we made two copies of the studio and stopped the world for sixty seconds. Both kits stayed sealed. On one canvas the oil continued to bind. On the other, an ideal seal suspended binding. The visible surfaces still matched. In the open room 71.71 µL of oil had bound and 1,799 sites had set. All the oil stayed on the canvas.

At site (2, 4) the pressure on the first touch lay between the two yield pressures. The brush moved 0.369 nL each way on the sealed canvas. On the open one nothing moved. The brush can carry the consequence to another square or back to a well. We can test this with [two deposits on a small support](#one-number-under-the-paint).

## What could we recognise ten minutes later?

For a separate comparison both hands received the same five preparation impressions. One saw the ordinary first minute. For the other we held the sea and wash still during that minute. Both then received exactly the same 9,000 impressions from the uninterrupted morning.

| The Ledge Below | Ordinary first minute | Sea held for the first minute |
|---|---|---|
| At the join | [![A rock trails into foam](stills/reunion/ledge/AAA-0.png)](stills/reunion/ledge/AAA-0.png) | [![A narrow white strip isolates the rock](stills/reunion/ledge/BBB-0.png)](stills/reunion/ledge/BBB-0.png) |
| Ten minutes together | [![The foot disappears into mist](stills/reunion/ledge/AAA-9000.png)](stills/reunion/ledge/AAA-9000.png) | [![There is hardly a break at the waterline](stills/reunion/ledge/BBB-9000.png)](stills/reunion/ledge/BBB-9000.png) |

## A difference can survive the loss of a mark

Let Δ be the difference between the two arrays of diffuse RGB counts, ordinary minus held. Compare its size (RMS in counts per channel) with how much of it still lies along the original difference, measured by ⟨Δ(t), Δ(0)⟩ / ⟨Δ(0), Δ(0)⟩. This second number is signed. It compares the same channels at the same sites. A moving mark can leave its old position. Opposite changes can cancel.

| Seconds together | RMS | Projection |
|---:|---:|---:|
| 0 | 4.11 | 1.000 |
| 60 | 2.55 | 0.123 |
| 120 | 2.14 | 0.081 |
| 600 | 4.11 | −0.00001 |

At The Ledge Below the final separation was almost exactly as large as the first. It had almost no component along the first. There may be another way to recover which sea each hand saw.

We also [exchanged parts of the two studios](https://github.com/Protonk/paddlewheel/blob/main/experiments/paper/exchange.mjs) at the join. We continued all eight combinations of three choices.

* The **canvas** carries its support, wet paint, set layers, free oil and local history.
* The **kit** carries the paint on the brushes and in the box, including the state of the wells.
* The **hand** brings its past observations, attention, position and travel credit. With instrument 10 it also brings each brush’s memory of missed strokes.

For each change we compared the four pairs agreeing on the other two choices. These RMS values pool the squared differences over those four pairs. Interactions can enter several columns. The last column is the separate drying experiment with two copies of the ordinary history.

| Seconds together | Canvas | Kit | Hand | Open vs sealed |
|---|---:|---:|---:|---:|
| 0 | 4.11 | 0 | 0 | 0 |
| 1 | 3.51 | 0.91 | 1.58 | 1.56 |
| 600 | 4.10 | 4.09 | 4.09 | 4.27 |

Changing just the box and brush loads leaves the picture untouched at the join. By ten minutes it can matter as much by this measure as starting with the other painting. All these numbers precede the final lighting and filtering of the film. They give no threshold for recognising a difference by eye.

The [readings](stills/reunion/ledge-results.json) include ten dates, the whole field and a 50 × 30 image window at (451, 167) measured from the top left, covering 540 site centres. Only the reader gets this window. The painter gets the whole field of exposed RGB and local orientation at every step.

Every transfer between studios has a signed receipt for each of the eight pigments and the oil. Purchases stay with the studio that made them. The largest discrepancy across the material checks at the saved dates was below 0.000001 nL. We also check an exchange of identical copies, the reverse combination of every hand, kit and canvas, and the absence of shared mutable storage between continuations.

## Two packets

Reading the instrument 7 records later, a visitor asked how well we could supply the eighth picture given the other seven. A question about [a shuffle](https://adampunk.com/documents/it-hath-no-bottom-coda.pdf#page=4) gives us another way to see the error.

Write A for the ordinary first minute and B for the minute with the sea held still. Put the letters in the order canvas, kit, hand. Sort the eight studios by the number of Bs.

| Packet | Studios |
| --- | --- |
| Even | AAA · ABB · BAB · BBA |
| Odd | BBB · BAA · ABA · AAB |

Draw one studio uniformly from a packet. You can inspect the origins of any two parts. Whatever pair you choose, each of the four possible answers occurs exactly once in each packet.

Now put the letters away and look at the opening pictures alone. Each packet contains two copies of the ordinary canvas and two copies of the held canvas. The word *alone* matters. If you knew where the kit and hand came from, recognising the canvas would give you the third letter.

Give all eight studios one more look at the sea. **The mean pictures of the two packets already differ.**

The table gives the mean of the even packet minus the mean of the odd packet, projected along the opening difference as above. Each column uses its own opening difference as the unit.

| Seconds together | Foot of the rock | Whole film |
| ---: | ---: | ---: |
| 0 | 0 | 0 |
| 1/15 | −0.000938 | +0.000088 |
| 1 | −0.012536 | −0.002213 |
| 60 | +0.015175 | +0.002973 |
| 600 | +0.002202 | +0.001974 |

How can we know this without the eight films? Take the signed projections in the [saved report](stills/reunion/ledge-results.json). From the ordinary AAA minus BBB reading subtract the three mean changes for canvas, kit and hand. Each change is the average of four A minus B comparisons. Expanding the subtraction gives weight +¼ to each even studio and −¼ to each odd one. The [reporting code](https://github.com/Protonk/paddlewheel/blob/main/experiments/paper/reunion-report.mjs) also gives RMS distances, which lose the signs.

Any sum of readings that each use at most two origins gives equal packet means. To predict AAA on those terms, fill its place so the two totals agree. The error in that prediction is four times the packet difference. At sixty seconds, relative to BBB at the foot of the rock, the prediction was **−0.044082** and the reading **+0.016616**. Over the whole film both signs were positive.

From the Paddlewheel checkout root, run `node experiments/paper/reunion-report.mjs --saved --omit ABA`. The comparison is always against the studio with all three letters reversed. Changing the omitted studio changes the two readings. Their signed error depends only on which packet contains that studio. The [derivation](https://github.com/Protonk/paddlewheel/blob/main/history/MIXING-PLAN.md#check-the-historical-arithmetic) explains how much the historical projections allow us to reconstruct.

The visitor picked that minute after seeing all ten dates. This is arithmetic on recorded RGB bytes. Rounding and a succession of ordinary contacts could both contribute. We cannot tell from these sums whether someone looking at the paintings could detect the difference. [Repeat the arithmetic](https://github.com/Protonk/paddlewheel/blob/main/history/MIXING-PLAN.md#check-the-historical-arithmetic) for every saved date.

## One number under the paint

Setting and drying both worked during the minute away. To isolate a single cause, [at the bench](https://github.com/Protonk/paddlewheel/blob/main/experiments/paper/afterimage.mjs) we laid down 16 nL of vermilion paint at second 1 or second 166, then another 5 nL at second 181 in both cases. At 182 we could check the entire pair of studios for equality. They agreed down to the unrounded reflectance and the last time of transfer. One number differed. A single square millimetre of the older deposit held 2.58 nL of free oil, the younger 5.63.

At pressure 0.36 both brushes released 10 nL of white. One picked up nothing. The other lifted 3.13 nL of the red mixture and laid it down on the next square. At pressure 0.20 neither lifted anything. Waiting a further 1,000 seconds for both to set also extinguished the difference. With the ordinary hand choosing its own first pass across the prepared pair, even the resulting heights agreed, while the colour of the neighbouring square differed.

[Yield.lean](../lean/RedSky/Oil/Yield.lean) gives a limit to this experiment. At fixed positive mobile volume and fixed positive room on the brush after release, the response to all pressures determines exactly the clipped ratio of free oil to 35% of mobile volume. Above saturation, two distinct amounts can give the same pickup at every pressure. Below it a pressure strictly between two different yield points will separate them. This is a statement in real arithmetic about [one contact](../site/lib/oil/paint.js). The pressures, later brush decisions and displayed colours are experimental results.

For a test that starts with **equal** responses, run `node experiments/paper/afterimage.mjs --wait` from the Paddlewheel checkout root. On fresh copies of two deposits of rose madder, sixty seconds apart in age, use pressure 0.10. The first readings agree. Wait sixty seconds and just one deposit gives up paint. After 1,000 seconds both hold fast. Supply your own dates in seconds after `--wait`. [The card check](../checks/card.mjs) uses the same deposits to test the two ends of the [pressure window](../lean/RedSky/Oil/Return.lean).

## Repeat the sitting

For each subshell command, replace `/path/to/paddlewheel` with your local Paddlewheel checkout path.

[Code at the sitting](https://github.com/Protonk/redsky/tree/c28ed99) · [Browser setup](studio.md#headless-checks-and-stills) · [Lean setup](studio.md#lean)

We used instrument 7, 640 × 420 on Apple Silicon, Playwright 1.62.1 WebKit and Node 24.22.1. The hand is the continuing B painter throughout. In file names the three letters refer to the origins of canvas, kit and hand, with A for the ordinary past and B for the held one.

The [recorder](../tools/reunion-record.cjs) takes the five preparation impressions, two sets of 900 past impressions and one sequence of 9,000 future impressions at 15 Hz. The future comes from the uninterrupted ordinary world. In ten minutes its sea advances 210 seconds. The [reader](../tools/reunion-tape.mjs) checks lengths and hashes of the 384 × 252 four-byte samples. We keep the receipts and stills here. Allow about 4.4 GB of temporary space per full run. Use a new directory for each recording.

```sh
node tools/pages.mjs
d=$(mktemp -d)
node tools/reunion-record.cjs "$d/ledge" the-ledge sea
for part in none film kit mind rest; do
  (cd /path/to/paddlewheel && node experiments/paper/reunion.mjs "$d/ledge" "$part")
done
(cd /path/to/paddlewheel && node experiments/paper/reunion-report.mjs "$d/ledge" 451 167)
(cd /path/to/paddlewheel && node experiments/paper/reunion-report.mjs "$d/ledge" 451 167 --omit AAA)
VERIFY=1 node tools/reunion-view.cjs "$d/ledge"
(cd /path/to/paddlewheel && node experiments/paper/afterimage.mjs)
(cd /path/to/paddlewheel && node experiments/paper/exchange.mjs)
```

These paths use today’s checkout. The first report gives the ordinary and exchanged pairs. With `--omit` the reader predicts every colour channel from seven films, opens the eighth and checks its result against the signed projections. The opening pictures supply the common axis. An axis of length zero gives a null projection. The RGB error remains available.

For a quick check set `PAST=1 FUTURE=2` on the recorder. With instrument 9 we ran this short check on the bluff through the exchanges and rendered sixteen saved surfaces in WebKit. The ten-minute observations above are from instrument 7. In the earlier sitting we also ran the short check on Firline and Monkey’s birthday. Set `ALL=1` on the viewer to render all the exchanges.

We [continued each hand](https://github.com/Protonk/paddlewheel/blob/main/experiments/paper/reunion.mjs) in Node, [measured](https://github.com/Protonk/paddlewheel/blob/main/experiments/paper/reunion-report.mjs) the saved surfaces there and used [WebKit for display](../tools/reunion-view.cjs). With instrument 7, switching the hand to Node made small differences at the join, with a displayed RGB RMS of 0.034 counts at The Ledge Below. We kept the same engine on both sides of every comparison. A different runtime or GPU can give a different morning.
