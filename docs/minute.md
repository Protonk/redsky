# What held the gap open?

[Six visits](sittings/soundings.md) · [Soundings](soundings.md) · [Paintings](https://protonk.github.io/redsky/paintings/)

How close are The Ledge and Flor to becoming the same painting? In both, a strip of pale water meets an indistinct sky. Both have a little colour close to the eye. The [visitors](sittings/soundings.md) found something more specific to put beside one another. In both paintings they kept trying to see daylight through a gap.

## The foot of the rock

| [The Ledge, ten seconds](stills/minute/the-ledge/4.png) | [Forty seconds](stills/minute/the-ledge/6.png) |
|---|---|
| ![Surf broken by a broad foot](stills/minute/the-ledge/4.png) | ![The bright notch beneath the offshore rock returns](stills/minute/the-ledge/6.png) |

Three Opus accounts described much the same sequence. A small notch at the foot of the rock seemed to fill in at ten seconds, open again at forty and fill in at sixty. From the grid we offered, they could have read a point on the right shoulder. It caught rock at all seven exposures. The nearest deposit's last recorded transfer stayed at its preparation date through twenty seconds.

We ran [a second sounding](../experiments/notch.cjs) at the foot. We asked which surface was in front at 126 places on the seven dates. A spot of white on the sea could come from foam, reflected light, mist or the brush. We used the renderer's ray trace to distinguish solid from water before paint. The painter has no access to that answer.

| Seconds | 1/15 | 1 | 4 | 10 | 20 | 40 | 60 |
|---|---:|---:|---:|---:|---:|---:|---:|
| Rays reaching rock first | 57 | 47 | 67 | 95 | 98 | 69 | 112 |
| Same count with the sea held still | 59 | 59 | 59 | 59 | 59 | 59 | 59 |
| Sum of the foam weights in the moving sea | 51.2 | 56.6 | 44.2 | 21.0 | 20.1 | 41.2 | 9.4 |

The rock really does occupy more of this little field at ten and sixty seconds than at forty. The moving surface covers and uncovers it. The summed optical weight of foam falls as more rock shows. It says nothing directly about the volume of foam. A visitor who thought the white was climbing the rock had reason to hesitate. A brightening shoulder and a wider exposed foot can occur together.

The grid starts at image pixel (432, 178), measured from the upper left. It has 18 columns and seven rows three pixels apart. We chose it **after** hearing what the visitors saw. The counts cannot establish a literal arch, or which cue led anyone to report one.

## The bud

| [Flor, four seconds](stills/minute/flor/3.png) | [Sixty seconds](stills/minute/flor/7.png) |
|---|---|
| ![A dark bud just right of the spent spike](stills/minute/flor/3.png) | ![The pale gap is still visible by the brown edge](stills/minute/flor/7.png) |

All three Sol visits came back to the dark bud left of the flower. One visitor reconsidered whether the paint had spread across the little pale interval. Something dark had come in front of the ray between the last two pictures.

We [watched the same place](../experiments/sliver.cjs) on all 900 exposures. At the reading marked (224, 175), forward depth switched from about 279.5 m to 46 cm on **13 separate occasions**, beginning on the tenth exposure. The nearer band occupied 95 exposures. Stop the vegetation clock just after preparation and it never enters. The two runs differ in incoming light there on exactly those 95 exposures.

On this row the projected interval between the two depth bands ranged from eight to eighteen pixels. There was other fine structure in it. Seven neighbouring pixels, 214 through 220, saw ground more than 250 m away the entire time. The bud reached the ray. There was still daylight between the bud and the spike.

| One position | Incoming linear red | Brush RGB | RGB of the nearby film site | Displayed RGB |
|---|---:|---|---|---|
| 40 s | .05365 | 186 153 132 | 169 130 113 | 170 131 112 |
| 40 s, vegetation held | .05365 | 186 153 132 | 188 157 131 | 198 168 143 |
| 60 s | .00462 | 106 67 54 | 165 125 108 | 169 131 113 |
| 60 s, vegetation held | .03940 | 177 149 134 | 188 157 131 | 196 166 142 |

At forty seconds, the two rays and brush colours agree. The painted pixels differ by 37 counts in green. Twenty seconds later the moving bud has cut the red light to less than a tenth of its earlier value. The red on the screen has gone from 170 to 169.

Each of the 13 arrivals changed the local brush RGB. On the very frame of arrival, none changed the nearby film RGB or the displayed pixel. The last recorded material transfer there was at 49.87 seconds. These histories can diverge because the hand has a finite supply on the brush, works elsewhere too, and returns to a surface it has already changed. The display blends several sites. Holding the vegetation clock affects the whole plant and all the intervening decisions of the hand. We cannot assign 37 counts of green to one bud.

## Similar amounts of change

It would have been easy to decide these passages were converging on the evidence of how much the oil changed. In the second half of the first minute the foot and the bell are close on that measure. Holding the sea in one and the plant in the other makes their respective dependencies easier to see.

| Passage, 30–60 s | At the brush | In oil | At the brush with one clock held | In oil with one clock held | In oil with a fixed impression |
|---|---:|---:|---:|---:|---:|
| The Ledge, foot | 24.77 | 6.27 | 1.01 | 0.68 | 0.20 |
| Adjacent wash | 11.17 | 1.31 | 0.79 | 0.51 | 0.10 |
| Pool | 0.90 | 0.60 | 0.91 | 0.61 | 0.10 |
| Flor, bell | 37.40 | 5.63 | 0.61 | 1.20 | 0.77 |
| Gap beside the bud | 37.27 | 7.30 | 0.49 | 0.94 | 0.40 |
| Far beach | 1.50 | 0.43 | 1.49 | 0.42 | 0.04 |

[Passages](../experiments/passages.cjs) takes the root mean square of one-second differences at the same sites and RGB channels. Counts are on a 0–255 scale. The brush column is the exposed, spatially sampled RGB entering the painter. The oil column is the diffuse colour of the film before the display renders texture and relief. These numbers measure change in recorded colour. A fast small displacement and a slow change in illumination might give the same number.

For the clock test we held sea time on The Ledge, including the evolution of the wash, and vegetation time on Flor. For the last column we forked the prepared painter, kept the entire opening brush impression constant, including orientation, and continued the ordinary work of the hand. Oil can still change under that condition. The columns cannot be subtracted to assign independent shares to the wind, waves and painter.

In the same thirty seconds the sea in Firline gave 21.43 at the brush and 0.84 in oil. Its crown gave 23.58 and 4.34. In Monkey’s birthday the sea gave 11.13 and 0.21, its crown 36.31 and 9.17. The same hand leaves very different amounts of activity visible in similar subjects.

## After five minutes

We repeated the comparison with a longer run of 4,500 exposures for each painter, with the ordinary and fixed impressions side by side. Between 150 and 300 seconds the one-second changes in oil were **4.45 at the foot and 6.50 at the flower**. With the brush impression fixed the corresponding figures were **0.26 and 1.46**. The activity of the hand on the stationary flower was larger in this interval than in seconds 30–60. It would be a mistake to read every trembling edge as evidence of a breeze.

I would keep these passages together when we next change the common hand. At the rock I want to be able to change my mind about whether the base is filling or opening. At the bud I want to know whether, having looked away, I can find where it was. More prompt repainting might follow the newly exposed rock beautifully and cost Flor the second brown edge. A longer memory might leave the rock stranded at one width. Neither effect needs its own rule in the painter.

## Repeat

Use Node 24 with [Playwright WebKit](studio.md#headless-checks-and-stills). These commands read from the packaged application. The archived readings serve as optional checks on the exact rays and, in Flor, the deposit. Omit `MASTER` when comparing a new revision, renderer or machine.

```sh
node experiments/pages.mjs
MASTER=docs/stills/minute/the-ledge.json node experiments/notch.cjs
MASTER=docs/stills/minute/flor.json node experiments/sliver.cjs
DURATION=60 node experiments/passages.cjs
HOLD=sea SEAT=the-ledge DURATION=60 node experiments/passages.cjs
HOLD=trees SEAT=flor DURATION=60 node experiments/passages.cjs
SEAT=the-ledge,flor DURATION=300 node experiments/passages.cjs
```

`LIVE=1` selects the deployed site. `DETAIL=1` gives per-ray or per-frame data in the notch or sliver scripts. In the notch report, `#` marks solid, `~` marks a sea sample with foam weight above one half, and `.` marks the remaining sea samples.

The measurements here used instrument 7 at 640 × 420, Apple Silicon, Playwright 1.62.1 WebKit. After preparation the sea advances 21 seconds in a minute of sitting. Other clocks advance sixty. Each 50 × 30 pixel rectangle includes 540 centres of the 384 × 252 contact grid. We read those sites five times a second while applying all fifteen exposures. The windows stay fixed even when the subject moves out. The foot and gap were chosen from the visits. We added a second beach window when the first caught a moving stem.

The report splits each run in half. The one-second comparisons include every sample pair a second apart within that half. The other fields give changes at different intervals, change left after removing each channel's mean shift, the fraction of site and channel pairs with changes of at least three counts in both directions, and alignment of oil changes with brush changes a second before, at the same time and a second after. These are overlapping observations of one morning. No observer supplied geometry, depth, masks or advice to either brush.
