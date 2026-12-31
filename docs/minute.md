# What the readings can miss

[The Ledge Below](https://protonk.github.io/redsky/the-ledge/) · [Soundings](soundings.md) · [A minute away](reunion.md)

An observer can notice something between our instruments. In [six visits](https://github.com/Protonk/redsky/blob/13713a47876b8eeec84f505fe189aba436d3afec/docs/sittings/soundings.md) we offered sequences of seven stills, with readings available immediately, after an initial account or never. One visitor who had readings available opened none. Another, returning after a first account, picked out a dimming and recovery over the bluff and wondered whether the numbers had suggested it. We cannot infer the effect of the readings from six accounts.

Keep the initial report before offering a measurement. Record what the visitor actually opened. In [the recorder](../experiments/soundings/visits.cjs), the pictures, the key and a 10 × 6 grid of optional readings are separate. Only the pictures need to enter the room. An image point measures a direction and the deposit near it measures a place in the paint. Neither tells us what a visitor followed between pictures.

The [original measurements](https://github.com/Protonk/redsky/blob/13713a47876b8eeec84f505fe189aba436d3afec/docs/minute.md) use instrument 7. The view has since changed.

## The foot of the rock

| [The Ledge Below, ten seconds](stills/minute/the-ledge/4.png) | [Forty seconds](stills/minute/the-ledge/6.png) |
|---|---|
| ![Surf broken by a broad foot](stills/minute/the-ledge/4.png) | ![The bright notch beneath the offshore rock returns](stills/minute/the-ledge/6.png) |

Three Opus accounts described much the same [sequence](stills/minute/the-ledge/) in the [recording](stills/minute/the-ledge.json). A small notch at the foot of the rock seemed to fill in at ten seconds, open again at forty and fill in at sixty. From the grid we offered, they could have read a point on the right shoulder. It caught rock at all seven exposures. The nearest deposit's last recorded transfer stayed at its preparation date through twenty seconds.

We ran [a second sounding](https://github.com/Protonk/redsky/blob/c0c1d35d6b38dacad1efddf8007142d2d8d47100/experiments/notch.cjs) at the foot. We asked which surface was in front at 126 places on the seven dates. A spot of white on the sea could come from foam, reflected light, mist or the brush. We used the renderer's ray trace to distinguish solid from water before paint. The painter has no access to that answer.

| Seconds | [1/15](stills/minute/the-ledge/1.png) | [1](stills/minute/the-ledge/2.png) | [4](stills/minute/the-ledge/3.png) | [10](stills/minute/the-ledge/4.png) | [20](stills/minute/the-ledge/5.png) | [40](stills/minute/the-ledge/6.png) | [60](stills/minute/the-ledge/7.png) |
|---|---:|---:|---:|---:|---:|---:|---:|
| Rays reaching rock first | 57 | 47 | 67 | 95 | 98 | 69 | 112 |
| Same count with the sea held still | 59 | 59 | 59 | 59 | 59 | 59 | 59 |
| Sum of the foam weights in the moving sea | 51.2 | 56.6 | 44.2 | 21.0 | 20.1 | 41.2 | 9.4 |

We repeated the grid measurement with [instrument 9](https://github.com/Protonk/redsky/tree/556fcee) in WebKit. All fourteen counts agreed exactly and the foam weights agreed to the precision shown. At the shoulder the light matched a separate recording made with the same instrument on all seven dates. Repeating the calculation leaves open what a visitor today would say.

The rock really does occupy more of this little field at ten and sixty seconds than at forty. The moving surface covers and uncovers it. The summed optical weight of foam falls as more rock shows. It says nothing directly about the volume of foam. A visitor who thought the white was climbing the rock had reason to hesitate. A brightening shoulder and a wider exposed foot can occur together.

The grid starts at image pixel (432, 178), measured from the upper left. It has 18 columns and seven rows three pixels apart. We chose it **after** hearing what the visitors saw. The counts cannot establish a literal arch, or which cue led anyone to report one.

## Compare causes as well as amounts

Two details can change by about the same amount for different reasons. Try holding a single clock still. Then let the hand keep working on the same light. Here we kept the sea and its wash still for the clock comparison at the bluff.

| Passage, 30–60 s | At the brush | In oil | At the brush with one clock held | In oil with one clock held | In oil with a fixed impression |
|---|---:|---:|---:|---:|---:|
| The Ledge Below, foot | 24.77 | 6.27 | 1.01 | 0.68 | 0.20 |
| Adjacent wash | 11.17 | 1.31 | 0.79 | 0.51 | 0.10 |
| Pool | 0.90 | 0.60 | 0.91 | 0.61 | 0.10 |

[Passages](../experiments/soundings/passages.cjs) takes the root mean square of one-second differences at the same sites and RGB channels. Counts are on a 0–255 scale. The brush column is the exposed, spatially sampled RGB entering the painter. The oil column is the diffuse colour of the film before the display renders texture and relief. These numbers measure change in recorded colour. A fast small displacement and a slow change in illumination might give the same number.

For the last column we forked the prepared painter, kept the entire opening brush impression constant, including orientation, and continued the ordinary work of the hand. Oil can still change under that condition. The columns cannot be subtracted to assign independent shares to the wind, waves and painter.

In the same thirty seconds the sea in Firline gave 21.43 at the brush and 0.84 in oil. Its crown gave 23.58 and 4.34. In Monkey’s birthday the sea gave 11.13 and 0.21, its crown 36.31 and 9.17. The same hand leaves very different amounts of activity visible in similar subjects.

## Repeat

Use Node 24 with [Playwright WebKit](studio.md#headless-checks-and-stills). The commands read from the packaged application. Use a fresh output directory for the seven exposures. The second visit command separates readings from the keys. Keep both away from the pictures during a blind sitting.

```sh
node tools/pages.mjs
d=$(mktemp -d)
node experiments/soundings/visits.cjs "$d/views"
node experiments/soundings/visits.cjs "$d/views" --readings
DURATION=60 node experiments/soundings/passages.cjs
HOLD=sea SEAT=the-ledge DURATION=60 node experiments/soundings/passages.cjs
```

`LIVE=1` selects the deployed site. In the original report at the foot of the rock, `#` marks solid, `~` marks a sea sample with foam weight above one half, and `.` marks the remaining sea samples.

Both runs used a 640 × 420 buffer on Apple Silicon with Playwright 1.62.1 WebKit. The passage comparisons use instrument 7. After preparation the sea advances 21 seconds in a minute of sitting. Other clocks advance sixty. Each 50 × 30 pixel rectangle includes 540 centres of the 384 × 252 contact grid. We read those sites five times a second while applying all fifteen exposures. The windows stay fixed even when the subject moves out. We chose the foot of the rock after the visits.

The report splits each run in half. The one-second comparisons include every sample pair a second apart within that half. The other fields give changes at different intervals, change left after removing each channel's mean shift, the fraction of site and channel pairs with changes of at least three counts in both directions, and alignment of oil changes with brush changes a second before, at the same time and a second after. These are overlapping observations of one morning. No observer supplied geometry, depth, masks or advice to either brush.
