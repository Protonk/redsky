# How far did the surface travel?

[Try the two readings](https://protonk.github.io/redsky/studies/column.html) · [Check the sources](studio.md#lean)

At the end of a viscous step the surface can be moving right even though its net travel was to the left. In the [controlled case](../experiments/pollen.mjs), start with cosine amplitudes $1$ and $-e^{6t}$ for a coast of dimensionless duration $t$. At fraction $r$ of the step the surface speed is $e^{-tr}-e^{6t-9tr}$. The two terms cancel at $r=3/4$. The test checks the signs of the last reading, net travel, ripple drift and actual tracer transfer.

## Reading the current pin

[Revision f1e2d3f](https://github.com/Protonk/a-pulso/compare/28cb2144f168d501e00901691b91caf44f3b2d79...f1e2d3f00cea4cfe21f1516064a7610ccad00d84) keeps the toolchain, Toromi and the two earlier arithmetic exports. The paper now extends to §1.42. Three changes bear directly on the readings here.

* [Freeboard](https://github.com/Protonk/a-pulso/blob/f1e2d3f00cea4cfe21f1516064a7610ccad00d84/examples/Freeboard.lean) exposes the isolated station. Its `coast` takes a pair of velocities, one depth, a rate and seconds. It identifies the attained endpoint, both measured moments and the signed surface reading. [Our endpoint](../formal/Travel.lean) starts instead with discharges.
* [The pair in §2.3](https://github.com/Protonk/a-pulso/blob/f1e2d3f00cea4cfe21f1516064a7610ccad00d84/examples/Water/Fifth.lean) has equal layer readings and kinetic energy at release. [Turn](../formal/Turn.lean) integrates both legs of the reversal. [SurfaceTrace](../formal/SurfaceTrace.lean) uses [HeatMoments](https://github.com/Protonk/a-pulso/blob/f1e2d3f00cea4cfe21f1516064a7610ccad00d84/APulso/HeatMoments.lean) to answer the converse question. Exact signed readings throughout any open interval on the same local clock identify all three coefficients of this isolated profile. Distinct rates matter. Contributions at equal rates are summed before testing and can cancel. A finite, rounded tape of a forced basin is outside the result.
* [How recently did this row do work?](work-window.md) now uses A pulso’s stronger earlier-date estimate and final-interval guarantee. These results concern the unforced periodic flow. A choice of observation time carries over to our problem. A stop hypothesis and estimates for a Fourier lattice do not carry over to the wet graph.

[Red Sky’s exporter](../formal/EmitCoast.lean) compiles the upstream Lean printer and gives it our own arithmetic for depth conversion, three weighted cosines and the sign polynomial. [The check](studio.md#lean) regenerates all three browser modules directly from the pinned sources. The location of a zero in binary64 and the choice to average two velocities are still our responsibility.

## The earlier pin


[Changes since 345a532](https://github.com/Protonk/a-pulso/compare/345a532f2d41fb0109f202e8490c39d2c5792111...28cb2144f168d501e00901691b91caf44f3b2d79) leave the original Water, Column and Fifth proofs and the Lean and Toromi pins intact. In [Water](https://github.com/Protonk/a-pulso/tree/28cb2144f168d501e00901691b91caf44f3b2d79/examples/Water), Surface shows how two signed observations identify opposed profiles when their mixing clocks differ. Crossing recovers products from seven unsigned readings along a prescribed path. Face and Arrival distinguish normal and tangential transfers into a resting cell. Sweep gives layer flux identities and a local condition for nonnegative layer depths. Stress measures what squaring the layer averages loses. Collision gives two preparations with identical layer readings, summed profile and combined square that send momentum in opposite directions at equal numerical speeds.

Freeboard uses a horizontal momentum sweep. Red Sky has a [staggered linear wave step](columns.md) on a fixed graph. The new flux functions ship with the generated file. Applying them to this graph would change the discrete equations and require a new energy account. We use the emitter’s bilinear interpolation for wind and fitted mean square for the experimental work account.

## What enters the painting

[Travel.integrated](https://github.com/Protonk/a-pulso/blob/f1e2d3f00cea4cfe21f1516064a7610ccad00d84/examples/Water/Travel.lean) integrates the signed surface current on the actual isolated coast. Put $W(x)=(1-e^{-x})/x$, with $W(0)=1$. Let $a,b$ be the two amplitudes reconstructed from the moments **after** wind and pressure. [Travel.lean](../formal/Travel.lean) also checks the [extra cosine](studies.md#initial-data-and-observation) and the conversion from depth-weighted moments. With hidden velocity $q$, zero in the paintings, the mean velocity is

$$
\bar U = aW(t)+(b+3q)W(9t)+5qW(25t).
$$

[Pool](../site/pool.js) stores $h\bar U$ in m²/s at each wet face. The signed travel at the face is $\Delta t\,\bar U$ in metres, with $\Delta t=1/60$ s and $t=0.0026\,\Delta t/h^2$. The height step still uses the final **depth mean** discharge. The study gives the surface reading now and its mean over the preceding interval. The latter is absent at release.

The [optional tracer](pollen.md) divides by face depth. A sign reversal within the step is reduced to one net transfer for this donor scheme.

The short waves have a different use for the very same velocity. Their local displacement $D$ obeys $D'=U-D/T$ with $T=0.8$ s. Late motion has more influence than early motion. For $d=\Delta t/T$ and normalized time $r$,

$$
D_1=e^{-d}D_0+\Delta t\int_0^1 e^{-d(1-r)} U(r)\,dr.
$$

Each modal factor $W(x)$ becomes $e^{-d} W(x-d)$, even when $x=d$ or $x<d$. We integrate each face on its own viscous clock, divide by its own resting depth, then average the two velocities. A wall counts as zero normal velocity. Earlier instruments averaged the two discharges and divided by the central cell depth. On a slope this could introduce a change of speed even for two equal velocities. This avoids holding either the endpoint or the mean constant. The same generated function evaluates all three weights.

In [Travel.lean](../formal/Travel.lean), `fading_discharge` identifies the integral on a face, `discharge` specializes it to zero fade and `memory_step` checks the displacement law for a solution of the stated equation. [Column tests](../experiments/column.mjs) independently integrate the actual cosines with and without memory and exercise equal decay rates. The memory law, its time scale, spatial reconstruction, particle paths and the light that reaches the brush are modelling choices.

## Two different tests

[Direction](../experiments/direction.mjs) reconstructs both cosine amplitudes independently on each wet face and checks the integral from their losses. Over 120 s the last and mean currents occasionally disagree in sign. The largest net travel on any such step was under 0.29 µm. [Tracers](../experiments/tracers.mjs) holds the water and landings fixed, then follows markers with each reading. The last column includes all steps, even those with matching signs.

| Pool | Opposite signs | Moving face updates | RMS marker separation after 600 s |
| --- | ---: | ---: | ---: |
| Firline | 12,841 | 13,039,200 | 2.64 mm |
| Monkey’s birthday | 11,388 | 7,610,400 | 1.90 mm |
| The Ledge Below | 5,937 | 5,745,600 | 1.02 mm |

Run both scripts with `--long`. Direction uses the default World and tracers uses its historical weather control. The latter also accepts `--coupled`. The separations measure sensitivity to sampling. They give no error estimate against real particles.

Comparing instruments 5 and 7 in WebKit at 640 × 420, 0.4 s after preparation, the displayed light changed by one byte level at 30 pixels in Firline and 14 on the island. The continuing paintings made 8 and 50 more strokes respectively. Individual marks appeared and disappeared, without a discernible gain or loss of a whole passage. Both images of The Ledge Below were byte-identical at this observation. This short comparison says little about long canvas histories. Instrument 7 keeps the same light, meter and hand across the three views.

## The depth correction in the paintings

I compared instruments 10 and 11 with [the sitting script](../experiments/sitting.cjs) in WebKit at 960 × 600. I took the opening, 0.4, 4 and 15 seconds at each seat, with every exposure in between. A second run of 11 reproduced all 24 PNGs byte for byte. The table counts displayed pixels with at least one changed channel at 15 seconds. RMS uses all RGB bytes on the painted canvas.

| Seat | Changed in unpainted view | Changed in oil | RMS in oil, 0–255 |
| --- | ---: | ---: | ---: |
| Firline | 379 | 224,500 | 1.76 |
| Monkey’s birthday | 71 | 346,893 | 2.15 |
| The Ledge Below | 6 | 433,214 | 1.93 |

All changes in the displayed unpainted frames were confined to the pools, at most one byte level per channel. The hand samples a separate optical grid and works through preparation. Six changed display pixels at one date cannot measure its whole input. The paint differences extended outside the pools. At The Ledge Below a few pale dabs on the dark foreground scrub disappeared and others appeared nearby. I could still follow the submerged stripes. The blue at the left of Firline’s pool and the cloud returning in the island pool also survived. I could identify no whole passage gained or lost at this scale.
