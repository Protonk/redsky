# The unseen ridge

[Study X](https://protonk.github.io/redsky/studies/ridge.html) · [The Ledge Below](https://protonk.github.io/redsky/the-ledge/) · [Recordings and measurements](../site/studies/records/ridge/) · [The air between](cut.md)

What can we afford to forget about an island behind the observer?

The sun is behind the left shoulder. Raise a ridge 64 m high, 42 m back. Its foot stops 14 m behind the eye. At the opening a line from the middle of the pool towards the sun passes about 27 m below the crest. None of the rock enters the picture.

| Open behind the seat | Wind over the ridge |
| --- | --- |
| ![Open at twenty seconds](../site/studies/records/ridge/open-oil-20.webp) | ![Same seat with a ridge at twenty seconds](../site/studies/records/ridge/air-oil-20.webp) |

[Trade places in the same frame](https://protonk.github.io/redsky/studies/ridge.html?pair=open-air&t=20&mode=oil&view=first). Tap the painting. I find the lightest seam on the left easier to follow without the ridge. With it I get a more distinct edge where the pool runs up towards the surf. It is surprisingly hard to locate a cast shadow.

## Where the sun went

At 439 wet cell centres, start 10 cm above still water. Take the optical depth of the marine droplets overhead and divide by the sine of the solar elevation. Then follow the sun through those same moving fields. These are median fractions of the direct beam remaining, before high clouds, clear air, solid obstructions or any return from the fog. The sloping readings stop at the stated horizontal distance. They are upper bounds on the fraction that could get through the entire path.

| Age | Overhead estimate | First 98 m | First 240 m | First 360 m |
| --- | ---: | ---: | ---: | ---: |
| Opening | 70.87% | 5.74% | 0.0131% | 0.00127% |
| 60 s | 2.22% | 16.18% | 0.122% | 0.0358% |
| 138 s | 2.97% | 13.12% | 1.63% | 0.481% |

The gallery's column estimate puts the opening sun in a clearing that the beam misses. Even with no ridge, [changing the path](https://protonk.github.io/redsky/studies/ridge.html?pair=column-open&t=0&mode=light&view=first) changes the picture. So the control for raising the ridge already follows the sun. Five rooms give us six paired comparisons.

| Room | Marine light | Coastal weather |
| --- | --- | --- |
| Gallery | Current overhead estimate | Ordinary |
| No ridge | Sloping beam | Same world |
| Solar shadow only | Intercept the beam and its contribution to scattered light | Same world |
| Rock behind us | Also replace part of the diffuse sky with rock | Same world |
| Wind over rock | Same rock and light calculation | Impenetrable ridge from before the opening |

Each room has its own meter, brush history and continuing oil. The five opening exposures and ensuing 900 exposures use the gallery instrument. No hand receives the name of its room or the shape of the ridge.

At the [opening](https://protonk.github.io/redsky/studies/ridge.html?pair=open-shade&t=0&mode=light&view=difference), intercepting the sun changes the metered picture by **0.0066** RGB counts. [Replacing a patch of diffuse sky](https://protonk.github.io/redsky/studies/ridge.html?pair=shade-ridge&t=0&mode=light&view=difference) changes it by **2.393**. At the pool probe (0.537, 0.57) the green component coming up through the water falls from 0.002650 to 0.002362 in linear radiance. Transmission across the air from that point to the eye stays at 99.60%.

Differences here are root mean squares over 640 × 420 × 3 displayed channel values, in counts out of 255. The study's difference view shows the signed change multiplied by eight around middle grey. The [readings](../site/studies/records/ridge/readings.json) also retain linear measurements before exposure. The material differences sum absolute changes of inventory at each site in µL. Moving one drop can register at both ends.

## A small plant tells us about a mountain

[Let the wind meet the rock](https://protonk.github.io/redsky/studies/ridge.html?pair=ridge-air&t=6&mode=light&view=difference). Six seconds in, a metre up and five metres out to sea, the seaward component changes from −0.28 to +0.36 m/s. At a minute the vertical optical depth over the seat changes from 1.478 to 1.023.

Freeze both worlds. Lend the first the second's plant positions, pool state or local droplet field, one at a time. Repeat the whole optical calculation including exposure. Also compare after taking the mean RGB of each 20 × 20 pixel square.

| Borrowed state | 6 s, pixels | 6 s, squares | 60 s, pixels | 60 s, squares |
| --- | ---: | ---: | ---: | ---: |
| Plants | 4.180 | 0.213 | 2.941 | 0.149 |
| Droplets | 0.809 | 0.676 | 1.361 | 1.135 |
| Pool | 0.041 | 0.002 | 0.034 | 0.002 |
| All three together | 4.251 | 0.700 | 3.296 | 1.161 |

The plants win at every recorded instant by pixels. The fog wins at every instant by squares. Borrowing all three reproduces the complete second light image exactly. The rows need not add. Averaging is a diagnostic on the finished light image and has no part in the painter.

## Can we leave out a distant ridge?

With the weather held alike, move the same crest away. Take readings at the opening and 6, 20, 60 and 138 s. The table gives the largest metered difference from open sky at each setback.

| Setback in metres | 42 | 56 | 70 | 84 | 112 | 168 | 224 | 336 | 448 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| RGB counts | 2.426 | 1.363 | 0.847 | 0.626 | 0.370 | 0.177 | 0.086 | 0.032 | 0.007 |

224 m is the first sampled setback below a tenth of a count throughout. This says nothing about a more distant mountain's effect on wind. Even at 448 m the opening oils differ by 2.41 counts. Small differences can change which strokes take place.

In the solar-shadow trial only 417 of 483,840 RGB readings changed across the five preparatory looks. Give those colour readings alone to the control hand, retaining the original bearings, and the opening oil differs from the control by 2.392 counts. Give it just the changed bearings and the difference is 0.011. Identical inputs give zero. At 224 m the bearings alone matter too. The oil records the history of discrete decisions. Its difference from another canvas is a poor estimate of the size of an obstruction.

For a first search over seats I would keep the skyline and the slant through the marine layer, measure changes at several spatial scales, and run the brush on the surviving candidates. Cutting off the beam early can even make a reading worse. At the opening, extending the column at 98 m gives 2.019 counts of difference from the 360 m survey, versus 0.719 for extending the local column. At 240 m the largest difference across all five dates is 0.285. The 360 m survey is itself an approximation.

## What we paid for

- [Light](../site/studies/ridge-light.js) uses two 41 × 41 × 25 half-float RGBA grids, about 657 KiB together. At 6 m horizontal and 8 m vertical spacing we integrate extinction along the sun in 16 m steps and extend the column at the far cut. In the independent 240 m CPU trial, the error bound on relative transmission from using 16 m instead of 25 cm steps stayed under 1.1%. This checks quadrature alone.
- The gallery's [two diffuse streams](../site/gl/streams.js) collect the scattered beam layer by layer. We estimate the obscured fraction of the downward diffuse field with eight bearings, three equal projected elevation bands per bearing and eight fog samples to the slope. We assigned the rock a return of one fifth of what it replaces. Making it black instead costs another 0.776 counts at the opening. We do not solve angular or lateral multiple scattering along the ridge. The local survey fades into the gallery columns between 96 and 120 m on each axis and between 160 and 192 m high.
- [Air](../site/inshore.js) sees the triangular section as solid cells on the 14 × 14 × 8 m grid. Normal velocities vanish at sealed faces. Pressure has a zero normal derivative there. Heat, vapour and liquid cannot cross. The solid displaces some initial stock. Each world balances its own supply against its own opening inventory. No flux of heat from the new wall is modelled. The air steps every half second with substeps as needed. The sides of the 210 m box still wrap. The 960 m marine texture also wraps. The parent weather, swell and distant sea receive no feedback from this ridge.
- In a short WebKit 26.5 timing on an Apple M5, the gallery and three slant variants took about 24 ms per optical render at 640 × 420. The medians ranged from 23.6 to 24.5 ms over nine batches of eight renders, each with a one-pixel readback. The spread within each variant exceeded the difference between medians. This omits world evolution and painting. A fresh pair in the study pays for two views and advances by exposures regardless of refresh.

## Repeat

Use Node 24, Playwright with WebKit and the WebP command-line tools. The last two commands replace the published plates and rebuild the static site.

```sh
node checks/ridge.mjs
node experiments/ridge-sun.mjs
node experiments/studies/ridge-browser.cjs
node experiments/studies/ridge-sweep.cjs --wind
d=$(mktemp -d)
RECORD="$d" node experiments/studies/ridge-browser.cjs
node experiments/studies/ridge-sweep.cjs > "$d/sweep.json"
node experiments/studies/ridge-start.cjs > "$d/start.json"
node experiments/studies/ridge-pack.mjs "$d"
node tools/pages.mjs
```

These are numerical experiments with one morning, seed 137. The ridge adds no Lean theorem. A flat obstacle reproduced the unobstructed coastal fields. In WebKit all three gallery paintings reproduced their [earlier](https://github.com/Protonk/redsky/tree/3af3710) 640 × 420 light and oil PNGs exactly at the opening and six seconds in.
