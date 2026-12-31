# A second sitting

[Study V](https://protonk.github.io/redsky/studies/sitting.html) · [A minute away](reunion.md) · [The pressure experiment](../formal/README.md#between-sittings)

Put a painting aside, close the tab and come back. The first picture you see is the one you left. There are two ways to go on from there.

Choose any of the three paintings. **Set aside** saves one moment in this browser. When you come back, choose the actual elapsed time or borrow a minute or eight hours. **Return** leaves the brush poised. **Continue** starts it. I and II can run together while you watch either of them. You can stop, change canvases without losing your place, take one impression or rewind all the way to the return. **Light** shows the shared view before oil. **Before** pauses the sitting and shows the last picture before you went away.

[Repeat the first minute of Firline](https://protonk.github.io/redsky/studies/sitting.html?visit=firline). The browser paints as fast as it can, waits eight hours of studio time and stops before the next stroke. This link leaves your own sitting alone.

## A return to Firline

[![Firline at departure, with the tide pool in shadow](../site/studies/plates/return.png)](https://protonk.github.io/redsky/studies/sitting.html?visit=firline)

With instrument 9 in WebKit the pictures still matched exactly after the eight-hour wait. By then 102.47 µL of oil had bound on the open canvas. On the sealed canvas none had. Four seconds after we put the brushes back, **1,038** of the 3,744 sites in our patch of the pool had given or received material in the open room, **725** in the sealed room. We checked the departure, both paintings and the light at four seconds against an independent recording. The PNGs agreed byte for byte.

### What the visitors followed

These pictures and observations come from [the earlier sitting](https://github.com/Protonk/redsky/blob/13713a47876b8eeec84f505fe189aba436d3afec/docs/second-sitting.md) with instrument 7. We have kept the same two measuring windows. Both the light and the painter have changed since this visit.

[Before leaving](stills/return/firline-past900.png)

| [I, four seconds](stills/return/firline-open60.png) | [I, three minutes](stills/return/firline-open2700.png) |
|---|---|
| ![Cool water in the cove beneath the wooded point](stills/return/firline-open60.png) | ![Rose light has reached the foreground pool](stills/return/firline-open2700.png) |

Sol was waiting for a little blue to come back under the wooded point. By the end the eye had gone elsewhere, to a pink dash beside a small dark stone in the pool. Opus had asked the painter to leave the sky to itself and go down to the pool. In the later pictures both visitors ended up looking there.

Another Sol followed the water in the calculation. In a strip under the point, displayed blue minus red fell from +15.0 counts to +9.7 in four seconds on I. **Blue itself went up.** Red rose faster. At three minutes that difference was −15.4. It never recovered its four-second value in the later one-second samples.

At four seconds 1,204 of 3,744 sites in a patch of the pool had already given or received paint on I, and 813 on II. The pool could look untouched after a good deal of work. By three minutes the counts were 3,711 and 3,706. A transfer can leave the displayed colour unchanged.

The strip is 37 × 10 pixels from (214, 289). The pool window is 261 × 40 from (146, 351). We count distinct site centres that registered at least one transfer since the return. These are fixed rectangles across a changing picture.

## The two rooms

At departure we keep the studio intact. I is left open at 19 °C. In II an ideal seal suspends binding. The hand rests in both rooms, the brushes and wells stay sealed, and the morning waits. The hand's deadlines can expire. It earns no travel credit for time away and receives no extra light. The same next sample goes to both hands.

In I the [binding calculation](../site/lib/oil/oil.js) runs once for the whole absence. When the free share falls to five percent of the oil, the top layer sets. It becomes part of the backing at its current colour. All the constituents stay on the support. The colour, thickness and direction sent to the display still agree with II. In the eight-hour trials every mobile layer had set in I. The drying coefficients describe our studio model. Eight hours here says little about an actual tube of oil paint.

### Why so much happens at once

The account under the picture sums transfers during the first fifteenth of a second back at work. These measurements are from the earlier visit with instrument 7.

| First impression | I laid down | I lifted | II laid down | II lifted |
|---|---:|---:|---:|---:|
| Firline | 14.37 µL | 0.00 µL | 1.18 µL | 1.24 µL |

Zero pickup was easy to anticipate. The size of the fresh delivery surprised us.

In [the brush](../site/lib/hand/box.js), the target thickness refers to **mobile paint**. When the hand decides to touch a site, the brush offers enough to fill the gap between that target and what will remain mobile after lifting, limited by its load. Where the whole top layer has set, the brush can offer a full charge over the old mark. The mark still contributes to the colour and relief the hand sees. It no longer counts towards the mobile target.

That choice matters to the look of a return. It leaves a question for another sitting. How much of the sudden freshness would survive if the hand cared more about the total thickness it was leaving behind?

We tried this in [What the brush leaves](relief.md). The comparisons are available under **What happened in the studio?** after you return.

The branches can then acquire different loads, histories and movements. Each is free to prefer a different next mark. The painter receives no cues about any of the places the visitors mentioned.

At The Ledge Below the open return brought out rusty bands across the bluff at some cost to the even grey of the stone. In Monkey’s birthday a little more light came through under the high crown. I found it harder to hold on to the broad cool shadow there. These observations concern the four-second pictures. The public paintings have the same clocks as before.

## Keeping a sitting

[The shelf](../site/studies/shelf.js) stores one departure using IndexedDB. Only **Set aside** writes the work. A second sitting can be repeated from that point. **Start a new canvas** clears the save after confirmation. A private window, storage eviction or clearing site data can lose the work. If storage is unavailable keep the tab open.

The save contains the studio including its pigment, loaded brushes and attention, the painting, the count of world exposures and the device time. The wall clock measures the interval to **Return**. The browser reconstructs the independent world from the original seed and that count while the saved film is visible. A long sitting can take time to recover. No canvas is uploaded. The shelf checks the painting, instrument and storage versions. If a saved canvas cannot be read, the study leaves it untouched and runs in memory. Use the same browser and device. A changed graphics stack can affect display or the next light sample.

Instrument 10 also stores each brush’s memory of missed strokes. On return we check the stored policy against the [gallery declaration](../site/lib/observation/instrument.js) and reconnect each memory to its own brush and observations. Saves from instruments 7, 8 and 9 keep the plain hand that made them. They acquire no invented history of misses.

The study uses a fixed 640 × 420 view and the common 384 × 252 support, even on a phone. The world takes two steps per impression. The sea runs at 0.35 and the other clocks at 1. Slow devices can take longer to show a second. No strokes are skipped to catch up.

## Repeat the measurements

Use the [browser setup](studio.md#headless-checks-and-stills) from the repository root. For the new reading we used instrument 9 with Playwright WebKit on Apple Silicon.

```sh
node tools/pages.mjs
node checks/absence.mjs
node checks/shelf.mjs
node checks/card.mjs
d=$(mktemp -d)
STEPS=60 node experiments/studies/return-visit.cjs "$d" firline
REFERENCE="$d" PRIVATE=1 node checks/sitting-return.cjs firline
```

[The headless visit](../experiments/studies/return-visit.cjs) runs the public instrument, saving PNGs and readings. Suffixes count exposures after the return. The catalogue plate comes from `$d/firline/past900.png`. Omit `STEPS` to follow the return for three minutes. [The browser check](../checks/sitting-return.cjs) exercises closing the tab, reopening, switching at a fixed date, rewinding and waiting zero seconds. With the reference directory it also compares the public visit with the study at departure and in both films and light four seconds later. The default browser check runs all three seats. `LIVE=1` uses GitHub Pages. `PRIVATE=1` adds a trial with storage disabled.

[Binding and Return](../formal/README.md#between-sittings) prove a subdivision property and the exact time window for a pressure test on a pair of fixed mixtures. The proofs stop at a single contact. Where the hand will touch next and what a visitor will see there remain experimental questions.

The [test card](../checks/card.mjs) repeats the pressure test and then separates the cost of disturbing paint from the effect of seeing what came away. On the one-site `pulse` passage at pressure 0.5 the sampler lifts 0.61 nL. A live test changes the relief on the first look, even blind. Sampling a copy leaves the relief alone. In both rooms, giving the colour of the card to the hand changes the painted RGB on the second look. The separate sampler spends 16 ms in each case.
