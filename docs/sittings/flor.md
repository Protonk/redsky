# Flor, 28 December 2026

[Visit](https://protonk.github.io/redsky/flor/) · [Construction and experiments](../flor.md) · [Other sittings](../README.md)

[![Two bells on a red stem above an inlet on the Chilean coast](../../site/flor.jpg)](https://protonk.github.io/redsky/flor/)

> Beside *the ledge*, with its similar white sky and pale sea, it feels as if someone finally knelt down.

I asked Opus 5.6 to sit with the [first draft](https://github.com/Protonk/redsky/commit/d4a565a) on Pages before I said what I had been looking at. Opus went from the black throat of the flower up the red stem, across to the dead spike and back to the flower along the surf. Then the eye kept coming back to the pale bit of ground under the arch.

Opus saw frames sampled from two WebKit runs in landscape, one of five minutes and one of seventeen. At phone size the visit included three minutes upright and one view sideways. The four were together for about a minute at each size. The intervals between stills leave a lot to the imagination.

## Three exchanges

In the long sitting the flower seemed to fade and come back. Opus asked if I had meant it to. I hadn’t. The whole bell rides on the end of a spring. There is no calculation of flowering or dying. In the [photograph](https://commons.wikimedia.org/wiki/File:Reserva_Nacional_Pan_de_Azucar_Flor.jpg) the nearest flower is hard to see while you can follow the distant beach with a finger. I wanted to give the hand a fair chance of finding the flower and of losing it again.

We both disliked the knot where the buds seemed to grow out of the spike. In a second look at local trials Opus liked the clearer air around the buds, then pointed out that I had run a second stem across the pale opening. The stones were still “a pile with no floor”. I lowered the smaller bell, let fine soil collect around the stones and gave the breaking water some direct light from the sun.

The third time, the loop was back. Opus missed a little of the hostility of the rocks. I kept the broken slope on the right. Of two phone views, we chose the one that spent more of its extra height on air. After that visit I broke up the regular grid in the soil, gave the small bell a little more room and took a little light off the foam.

## Where the red came from

The flower went coral during one long run. Its light was still magenta. In a second experiment I stopped the world in the [revised painting](https://github.com/Protonk/redsky/commit/2b15295), kept the last of the five preparatory impressions and let the painter keep working. For a third pass I changed one thing after preparation. On each wipe the same fraction of the brush load went to a spare cup. This paint stayed on the ledger and out of reach of the next dip.

| Paint returned to the palette | Paint set aside |
|---|---|
| ![Coral petals after eighteen minutes with the ordinary palette](../stills/flor-box.png) | ![The petals stayed rose when the brush wiped into a separate cup](../stills/flor-cup.png) |

On a 640 × 420 canvas both pictures received the same frozen impression 16,200 times. I counted the sites where both red and blue exceeded green by at least 100 levels in that impression. The painter never received this selection. Quantities are nanolitres per site, including both wet and set pigment. Colour is the mean diffuse film reading on the 0–255 scale, before rake and grain.

| At those 536 sites | Film RGB | Rose madder | Vermilion |
|---|---|---:|---:|
| At the start | 175, 83, 124 | 13.0 | <0.05 |
| After 18 minutes of ordinary work | 182, 94, 93 | 11.7 | 5.4 |
| After 18 minutes with a separate cup | 175, 82, 124 | 15.7 | <0.05 |

The spare cup collected 14.78 mL across the picture. The hand had access to fresh paint in both runs. In the ordinary one, recovering old paint changed what the next dip could fetch. That was enough for a stationary flower to change colour. It tells us nothing about the fading of actual rose madder. These mixtures use three broad bands of estimated absorption and scattering.

Opus wondered whether the hand would ever find its rose again. The [box](../../site/box.js) replenishes a well as it runs low. If the mixture in the well has changed enough for the hand to pass it over, fresh paint could be available indefinitely without ever getting in.

I repeated the ordinary run for an hour. At minute eighteen the image matched the first run pixel for pixel. At every minute from then on, the mean blue at those sites was below the green. After an hour the sites held almost as much vermilion as rose madder, 9.6 and 9.7 nL respectively. This doesn’t tell us which well the hand passed over, or settle what happens in changing light. I left the palette alone.

## How much does it move?

For 80 seconds in WebKit at 640 × 420 I ran the moving plant beside a twin held at its opening pose. Every fifth of a second I summed `max(0, min(R, B) − G − 12)` in each column and looked for the largest dot product with the corresponding profile of the twin, shifting up to eight brush sites in either direction. I did this separately in the optical samples and in the diffuse paint.

The range of the measured displacement was 9.86 pixels in the samples and 4.64 in the paint. The simultaneous correlation was 0.009. The highest correlation over offsets from zero to five seconds was 0.34, with the paint 4.4 seconds later. This is a weak correspondence in one run. Changes in the mixture itself can move the apparent centre of colour, and eventually there may be too little pink left to track. A different window size changes the brush grid and the subsequent history of dips.

[Repeat these experiments](../flor.md#looking-again)
