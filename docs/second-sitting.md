# A second sitting

[Study V](https://protonk.github.io/redsky/studies/sitting.html) · [A minute away](reunion.md) · [The pressure experiment](../formal/README.md#between-sittings)

Put a painting aside, close the tab and come back. The first picture you see is the one you left. There are two ways to go on from there.

Choose any of the four paintings. **Set aside** saves one moment in this browser. When you come back, choose the actual elapsed time or borrow a minute or eight hours. **Return** leaves the brush poised. **Continue** starts it. I and II can run together while you watch either of them. You can stop, change canvases without losing your place, take one impression or rewind all the way to the return. **Light** shows the shared view before oil. **Before** pauses the sitting and shows the last picture before you went away.

For another way in, [repeat our visit to Flor](https://protonk.github.io/redsky/studies/sitting.html?visit=flor) or [to Firline](https://protonk.github.io/redsky/studies/sitting.html?visit=firline). The browser paints the first minute as fast as it can, waits eight hours of studio time and stops before the next stroke. These links leave your own sitting alone.

## Two visits

Opus 5.6 and Sol each visited twice at medium effort. They saw sequences of stills from Flor and Firline, with the two histories in opposite orders in the two paintings. In each room the first visit started with the last picture before leaving, then pictures four, sixteen and sixty seconds into each return. We asked which felt like coming back to a painting, which they would stay with, and what they would want to see next. We withheld the cause of the difference. They had no readings or source code.

Both picked the canvas left to dry as the one that felt like a return in each pair. Sol wanted to stay with that painting in both cases. Opus was drawn to the other one. These are two readings of a handful of pictures. We gave the visitors the idea of returning in the question.

We brought back the same visitors with moments from inside the first four seconds and then the second and third minutes. Each reconsidered something. Sol wanted to change canvases at precisely the same instant. Opus wanted to watch a whole return, then go back to the beginning and take the other path. Both asked us to leave them the choice of where to look.

<details>
<summary>What happened in Flor?</summary>

[Before leaving](stills/minute/flor/7.png)

| [I, four seconds](stills/return/flor-open60.png) | [II, four seconds](stills/return/flor-sealed60.png) |
|---|---|
| ![Flor after four seconds on the dried canvas](stills/return/flor-open60.png) | ![The same interval on the sealed canvas](stills/return/flor-sealed60.png) |

Opus saw the island come forward and sink again. With the early frames available it had appeared within a second. Sol first thought the dark had closed over the little gold marks in the flower. They were still there at three minutes.

Luna checked the island. On the drying canvas much of the change was **beside** the peak. In four seconds the peak lightened by 1.72 counts and its neighbours by 4.14. A smaller contrast in the light reaching the brush became a larger one in the oil.

| Seconds since return | Brush input | Film I | Film II |
|---:|---:|---:|---:|
| 0 | 11.78 | 8.37 | 8.37 |
| 1 | 11.53 | 10.78 | 8.47 |
| 4 | 11.00 | 10.79 | 8.38 |
| 16 | 9.65 | 9.08 | 7.48 |
| 60 | 8.36 | 8.80 | 7.28 |
| 140.6 | 11.14 | 7.69 | 6.24 |
| 180 | 9.06 | 7.64 | 6.19 |

When a contrast of eleven counts came round again in the brush input, neither film repeated the remark.

We measured three 25 × 10 pixel windows starting at x = 175, 225 and 275, y = 35 from the upper left. Each includes 90 contact centres. The reading is the mean of the two outer windows less the centre, in .27R + .62G + .11B byte counts. These are exposed brush samples and diffuse film colours before display lighting. The patches were chosen after hearing from the visitors.

</details>

<details>
<summary>What happened in Firline?</summary>

[Before leaving](stills/return/firline-past900.png)

| [I, four seconds](stills/return/firline-open60.png) | [I, three minutes](stills/return/firline-open2700.png) |
|---|---|
| ![Cool water in the cove beneath the wooded point](stills/return/firline-open60.png) | ![Rose light has reached the foreground pool](stills/return/firline-open2700.png) |

Sol was waiting for a little blue to come back under the wooded point. By the end the eye had gone elsewhere, to a pink dash beside a small dark stone in the pool. Opus had asked the painter to leave the sky to itself and go down to the pool. In the later pictures both visitors ended up looking there.

Another Sol followed the water in the calculation. In a strip under the point, displayed blue minus red fell from +15.0 counts to +9.7 in four seconds on I. **Blue itself went up.** Red rose faster. At three minutes that difference was −15.4. It never recovered its four-second value in the later one-second samples.

At four seconds 1,204 of 3,744 sites in a patch of the pool had already given or received paint on I, and 813 on II. The pool could look untouched after a good deal of work. By three minutes the counts were 3,711 and 3,706. A transfer can leave the displayed colour unchanged.

The strip is 37 × 10 pixels from (214, 289). The pool window is 261 × 40 from (146, 351). We count distinct site centres that registered at least one transfer since the return. These are fixed rectangles across a changing picture.

</details>

## The two rooms

At departure we keep the studio intact. I is left open at 19 °C. In II an ideal seal suspends binding. The hand rests in both rooms, the brushes and wells stay sealed, and the morning waits. The hand's deadlines can expire. It earns no travel credit for time away and receives no extra light. The same next sample goes to both hands.

In I the [binding calculation](../site/oil.js) runs once for the whole absence. When the free share falls to five percent of the oil, the top layer sets. It becomes part of the backing at its current colour. All the constituents stay on the support. The colour, thickness and direction sent to the display still agree with II. In the eight-hour trials every mobile layer had set in I. The drying coefficients describe our studio model. Eight hours here says little about an actual tube of oil paint.

### Why so much happens at once

We saved the full minute on the device, closed the tab, reopened it and took the eight-hour interval. In WebKit the recovered departure and the three four-second views matched the separate recordings byte for byte. The account under the picture supplies another reading, the sum of all transfers during the first fifteenth of a second.

| First impression | I laid down | I lifted | II laid down | II lifted |
|---|---:|---:|---:|---:|
| Flor | 22.05 µL | 0.00 µL | 4.07 µL | 1.69 µL |
| Firline | 14.37 µL | 0.00 µL | 1.18 µL | 1.24 µL |

Zero pickup was easy to anticipate. The size of the fresh delivery surprised us.

In [the brush](../site/box.js), the target thickness refers to **mobile paint**. When the hand decides to touch a site, the brush offers enough to fill the gap between that target and what will remain mobile after lifting, limited by its load. Where the whole top layer has set, the brush can offer a full charge over the old mark. The mark still contributes to the colour and relief the hand sees. It no longer counts towards the mobile target.

That choice matters to the look of a return. It leaves a question for another sitting. How much of the sudden freshness would survive if the hand cared more about the total thickness it was leaving behind?

We tried this in [What the brush leaves](relief.md). The comparisons are available under **What happened in the studio?** after you return.

The branches can then acquire different loads, histories and movements. Each is free to prefer a different next mark. The painter receives no cues about any of the places the visitors mentioned.

At The Ledge the open return brought out rusty bands across the bluff at some cost to the even grey of the stone. In Monkey’s birthday a little more light came through under the high crown. I found it harder to hold on to the broad cool shadow there. These observations concern the four-second pictures. The public paintings have the same clocks as before.

## Keeping a sitting

[The shelf](../site/studies/shelf.js) stores one departure using IndexedDB. Only **Set aside** writes the work. A second sitting can be repeated from that point. **Start a new canvas** clears the save after confirmation. A private window, storage eviction or clearing site data can lose the work. If storage is unavailable keep the tab open.

The save contains the studio including its pigment, loaded brushes and attention, the painting, the count of world exposures and the device time. The wall clock measures the interval to **Return**. The browser reconstructs the independent world from the original seed and that count while the saved film is visible. A long sitting can take time to recover. No canvas is uploaded. The shelf checks the instrument and storage versions. Use the same browser and device. A changed graphics stack can affect display or the next light sample.

The study uses a fixed 640 × 420 view and the common 384 × 252 support, even on a phone. The world takes two steps per impression. The sea runs at 0.35 and the other clocks at 1. Slow devices can take longer to show a second. No strokes are skipped to catch up.

## Repeat the measurements

Use the [browser setup](studio.md#headless-checks-and-stills) from the repository root. We used instrument 7 with WebKit in Playwright 1.62.1 on Apple Silicon.

```sh
node experiments/pages.mjs
node experiments/absence.mjs
node experiments/shelf.mjs
node experiments/yield-window.mjs
d=$(mktemp -d)
node experiments/return-visit.cjs "$d" flor firline
REFERENCE="$d" PRIVATE=1 node experiments/sitting-return.cjs flor firline
```

[The headless visit](../experiments/return-visit.cjs) runs the public instrument, saving PNGs and readings. Suffixes count exposures after the return. [The browser check](../experiments/sitting-return.cjs) exercises closing the tab, reopening, switching at a fixed date, rewinding and waiting zero seconds. With the reference directory it also compares the public visit with the study at departure and in both films and light four seconds later. The default browser check runs all four seats. `LIVE=1` uses GitHub Pages. `PRIVATE=1` adds a trial with storage disabled.

[Binding and Return](../formal/README.md#between-sittings) prove a subdivision property and the exact time window for a pressure test on a pair of fixed mixtures. The proofs stop at a single contact. Neither the island nor the movement of attention is a consequence of those theorems alone.
