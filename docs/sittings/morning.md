# The third sitting

28 December 2026 · [firline](https://protonk.github.io/redsky/firline/?studio&sea=1&hand=looking) · [monkey’s birthday](https://protonk.github.io/redsky/monkeys-birthday/?studio&sea=1&hand=looking)

The earlier [clearing](clearing.md) left an awkward question. If the brush could see what it had already done, would a passage of old light survive? We gave it that opportunity, a working palette and more time in the oil. We also changed the air and the rate at which the eye adjusts to daylight. These observations used proportional sea time. Keep `sea=1&hand=looking` to repeat them with the original brush. The [studio](../studio.md#the-third-sitting) lets us separate these decisions.

## One cloud twice

We chose [seed 93 on the island](https://protonk.github.io/redsky/monkeys-birthday/?studio&seed=93&sea=1&hand=looking) before seeing the result. Luna had already spent time working on the wind and studying the paint in the ordinary views. She looked at the opening and the next two minutes in paint before opening the reference images.

| Arrival | Two minutes |
|---|---|
| [![A bank of white cloud above a blue and silver pool](../stills/island93-0.png)](../stills/island93-0.png) | [![Blue advances from the left in the sky and pool](../stills/island93-120.png)](../stills/island93-120.png) |

Blue seemed to be advancing from the left at the same rate in two places. The sea between them looked as though it was filling with haze. These are observations from one seat. We chose the following measurements **after** looking.

One explanation was a common peculiarity of the brush. Another was the same cloud seen twice. In the 960 × 600 picture we followed the blue edge along two narrow strips. The figures give its horizontal position in pixels from the left. The last two columns measure the sea separately.

| Seconds | Painted sky | Painted pool | Sky before paint | Pool before paint | Sea contrast in paint | Sea contrast before paint |
|---|---:|---:|---:|---:|---:|---:|
| 0 | 193 | 195 | 191 | 194 | 8.70 | 22.27 |
| 60 | 216 | 218 | 220 | 223 | 4.45 | 21.62 |
| 120 | 248 | 249 | 252 | 254 | 4.60 | 23.15 |

At pixel (225, 499), the reflected direction led to approximately (227, 249), (225, 260) and (224, 256). In each case that part of the open sky and the reflection shared the same nearest sky texel. No tree blocked the path. Its cloud optical depth fell from 1.468 to 0.162 to zero. At arrival, making clouds transparent with the water and air held still took the red channel of the reflected light from 0.135 to 0.018 in relative solar units. At two minutes it made no difference. The cloud really was visible twice. The brush lagged a few pixels behind.

The sea gave us a correction. Its glints persisted in the light. The painting softened them. In this interval the loss of detail belongs largely to the hand.

[The test](../../experiments/reflection.cjs) starts at x = 140 and looks for the first nine-pixel window with mean blue minus red below 18 display counts, across rows 245–255 and 495–502. Sea contrast averages absolute channel differences three pixels apart vertically over x = 65–315, y = 408–455. It uses the upper left as origin. These thresholds and locations are particular to the observation and live only in the experiment.

Run `node experiments/pages.mjs` then `node experiments/reflection.cjs --paint` in WebKit. Omit `--paint` to repeat only the ray and opacity controls. The direct and reflected readings are labelled separately in the [probe](../studio.md#time-and-light).

## When the sun reached firline

We ran the two clocks of world and painter in proportion for 1,200 seconds, keeping all 18,000 exposures after preparation. The optical buffer was 480 × 300 in a 960 × 600 WebKit window. A wider buffer or a different seat changes the arrangement of the brush sites.

| Arrival | Twenty minutes | Same instant before paint |
|---|---|---|
| [![The shore and pool before sunrise](../stills/third-0.png)](../stills/third-0.png) | [![A pink sky over the point and a little red on the rocks](../stills/third-1200.png)](../stills/third-1200.png) | [![The small solar disc and a streak of glitter in the unpainted view](../stills/third-reference-1200.png)](../stills/third-reference-1200.png) |

The light on the left lip of the pool caught my attention first. A little red had got into the rocks. I could still pick out the dark stone to the right of centre in the pool. I could hardly locate the horizon. In the reference I could see a little sun, a path of light across the sea and sharp red edges on the rocks. The hand had missed the sun itself.

The instantaneous meter reading is the multiplier that would have normalized this light. We recorded it alongside the slower multiplier actually used. The face reading is the mean of 0.27 R + 0.62 G + 0.11 B on diffuse deposits in display counts before the display shader. Height includes all set layers and the mobile film.

| Seconds | Solar elevation | Instantaneous meter | Working meter | Face | Median height, µm |
|---|---:|---:|---:|---:|---:|
| 0 | −3.000° | 484.1 | 484.8 | 103.5 | 39.1 |
| 120 | −2.673° | 379.1 | 471.8 | 108.2 | 42.6 |
| 450 | −1.771° | 184.1 | 347.4 | 120.2 | 45.9 |
| 750 | −0.952° | 81.1 | 210.9 | 130.9 | 47.8 |
| 1,100 | +0.005° | 40.8 | 105.0 | 137.8 | 50.0 |
| 1,200 | +0.278° | 37.3 | 87.2 | 137.0 | 50.9 |

The maximum thickness ended at 102.3 µm. About 2.76 million of 5.20 million contacts failed to transfer a measurable amount. The largest absolute constituent imbalance at the last inspection was below 4 × 10⁻⁹ nominal coats. The [headless recipe](../studio.md#repeating-the-new-trials) also samples the minutes when the old hand tended to set a whole generation of paint at once.

## What the comparisons changed

* In [steady grey light](../materials.md#looking-again), a blot can recall a brush. A failed attempt and an actual exchange of matter leave different histories. Trials of [white on similar colours](../twins.md) showed how easily an effect of thickness can be mistaken for an effect of pigment.
* The [air experiment](../weather.md) holds the resolved wind still and separately holds the paths of local eddies fixed. Most of the effect on branches in this test comes through transport and renewal. We still prescribe the small-scale energy.
* Sol’s [wet graph calculation](../columns.md) gives a water account, a work balance and a bound for one split step. The separate signed test detects an erroneous rotation that passes the energy check. With energy-matched damping, [markers](../pollen.md) ended 17.5 cm apart in firline after ten minutes, measured as a root mean square. The height discrepancy was just 1.73 µm. The pollen trial exposed a second uncertainty of comparable importance to the choice of column motion, the placement of the air mesh.

## Left open

Can the hand keep the sea’s short-lived high contrasts while leaving its quieter passages alone? How much depends on the finite angle of the brush, how much on its willingness to return, and how much on the resistance of the film? A test should give each intervention the same optical recording. The incoming light already contains the detail. No instrument needs to identify a sun or a wave for the hand.

The air still has a coarse grid and synthetic fluctuations. The real-arithmetic proofs cover specified pieces of the water calculation. The paint still has estimated drying coefficients, three optical bands and no flow between contacts. The tests above give us ways to challenge each choice. They leave plenty of morning unexamined.
