# What reaches the next cell?

[Red Sky](../README.md) · [The water study](https://protonk.github.io/redsky/studies/#water)

Start with `RedSky.hidden` in [Face.lean](Face.lean). On a single face between wet cells, two initial profiles agree in the two layer averages and in kinetic energy. The theorem gives conditions under which the next receiving heights differ. The example immediately below it is the one on the [front page](https://protonk.github.io/redsky/#lean).

The column motion comes from [A pulso](https://github.com/Protonk/a-pulso/tree/28cb214/examples/Water). The [release experiment](../docs/studies.md#ii--an-extra-cosine) follows the difference into light and paint. Those later observations depend on the numerical model, the renderer and the hand.

## In the basin

In [Face.lean](Face.lean), `detects` concerns a change to the initial contrast at fixed mean. `signal` gives the resulting difference in receiving height without subtracting two nearby heights. `separates` gives a sufficient margin for two approximate readings to remain distinct. You must supply absolute errors for the two readings. These real statements give no error guarantee for JavaScript. The [paired trials](../docs/precision.md) measure how often the two recorded heights agree.

* [Work.lean](Work.lean) accounts for [wind, mixing and pressure](../docs/columns.md) on the closed graph of wet cells.
* [Direction.lean](Direction.lean) asks [which way the water moves](../docs/columns.md#does-the-water-go-the-right-way) when measurements of energy alone are ambiguous.
* [Travel.lean](Travel.lean) integrates the signed surface reading over [one coast](../docs/coasts.md) including the hidden fifth mode.
* [Transport.lean](Transport.lean) follows [a passive tracer](../docs/pollen.md) through successive exchanges.

## On the brush

[Yield.lean](Yield.lean) concerns a single contact in [the oil calculation](../site/paint.js). At fixed positive mobile volume and spare brush capacity, `RedSky.Oil.all_pressures` characterizes what can be recovered by measuring pickup across all pressures. The response determines the free oil fraction up to saturation. `distinguish` gives a pressure interval where only one film yields. `pigment` follows one constituent onto the hairs.

[Two vermilion deposits](../experiments/afterimage.mjs) exercise this difference with the working brush. At [the first touch after a minute away](../docs/reunion.md#the-first-touch), the hand in Flor chose a pressure inside the interval. The statements use real arithmetic and the current contact law. They make no claims about floating point, drying, the hand's choice of stroke or the colour a visitor sees. This part uses Mathlib in the same pinned environment as the basin proofs and has no dependency on Water.

## A question for A pulso

[WorkWindow.lean](WorkWindow.lean) asks [how recently a row did positive work](../docs/work-window.md). The result concerns a hypothetical finite endpoint of the unforced periodic flow. The link to the basin is the choice of what to measure over time.

[Check the statements and compare the generated JavaScript](../docs/studio.md#lean) with an A pulso checkout.
