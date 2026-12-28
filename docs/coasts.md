# How far did the surface travel?

[Try the two readings](https://protonk.github.io/redsky/studies/column.html) · [Check the sources](studio.md#lean)

At the end of a viscous step the surface can be moving right even though its net travel was to the left. In the [controlled case](../experiments/pollen.mjs), start with cosine amplitudes $1$ and $-e^{6t}$ for a coast of dimensionless duration $t$. At fraction $r$ of the step the surface speed is $e^{-tr}-e^{6t-9tr}$. The two terms cancel at $r=3/4$. The test checks the signs of the last reading, net travel, ripple drift and actual tracer transfer.

## The public revision

[Changes since 345a532](https://github.com/Protonk/a-pulso/compare/345a532f2d41fb0109f202e8490c39d2c5792111...28cb2144f168d501e00901691b91caf44f3b2d79) leave the original Water, Column and Fifth proofs and the Lean and Toromi pins intact. In [Water](https://github.com/Protonk/a-pulso/tree/28cb2144f168d501e00901691b91caf44f3b2d79/examples/Water), Surface shows how two signed observations identify opposed profiles when their mixing clocks differ. Crossing recovers products from seven unsigned readings along a prescribed path. Face and Arrival distinguish normal and tangential transfers into a resting cell. Sweep gives layer flux identities and a local condition for nonnegative layer depths. Stress measures what squaring the layer averages loses. Collision gives two preparations with identical layer readings, summed profile and combined square that send momentum in opposite directions at equal numerical speeds.

Freeboard uses a horizontal momentum sweep. Red Sky has a [staggered linear wave step](columns.md) on a fixed graph. The new flux functions ship with the generated file. Applying them to this graph would change the discrete equations and require a new energy account. We use the emitter’s bilinear interpolation for wind and fitted mean square for the experimental work account.

## What enters the painting

[Travel.integrated](https://github.com/Protonk/a-pulso/blob/28cb2144f168d501e00901691b91caf44f3b2d79/examples/Water/Travel.lean) integrates the signed surface current on the actual isolated coast. Put $W(x)=(1-e^{-x})/x$, with $W(0)=1$. Let $a,b$ be the two amplitudes reconstructed from the moments **after** wind and pressure. [Travel.lean](../formal/Travel.lean) also checks the [extra cosine](studies.md#initial-data-and-observation) and the conversion from depth-weighted moments. With hidden velocity $q$, zero in the paintings, the mean velocity is

$$
\bar U = aW(t)+(b+3q)W(9t)+5qW(25t).
$$

[Pool](../site/pool.js) stores $h\bar U$ in m²/s at each wet face. The signed travel at the face is $\Delta t\,\bar U$ in metres, with $\Delta t=1/60$ s and $t=0.0026\,\Delta t/h^2$. The height step still uses the final **depth mean** discharge. The study gives the surface reading now and its mean over the preceding interval. The latter is absent at release.

The [optional tracer](pollen.md) divides by face depth. A sign reversal within the step is reduced to one net transfer for this donor scheme.

The short waves have a different use for the very same velocity. Their local displacement $D$ obeys $D'=U-D/T$ with $T=0.8$ s. Late motion has more influence than early motion. For $d=\Delta t/T$ and normalized time $r$,

$$
D_1=e^{-d}D_0+\Delta t\int_0^1 e^{-d(1-r)} U(r)\,dr.
$$

Each modal factor $W(x)$ becomes $e^{-d} W(x-d)$, even when $x=d$ or $x<d$. We integrate each face on its own viscous clock before averaging discharges and dividing by cell depth. This avoids holding either the endpoint or the mean constant. The same generated function evaluates all three weights.

In [Travel.lean](../formal/Travel.lean), `fading_discharge` identifies the integral on a face, `discharge` specializes it to zero fade and `memory_step` checks the displacement law for a solution of the stated equation. [Column tests](../experiments/column.mjs) independently integrate the actual cosines with and without memory and exercise equal decay rates. The memory law, its time scale, spatial reconstruction, particle paths and the light that reaches the brush are modelling choices.

## Two different tests

[Direction](../experiments/direction.mjs) reconstructs both cosine amplitudes independently on each wet face and checks the integral from their losses. Over 120 s the last and mean currents occasionally disagree in sign. The largest net travel on any such step was under 0.29 µm. [Tracers](../experiments/tracers.mjs) holds the water and landings fixed, then follows markers with each reading. The last column includes all steps, even those with matching signs.

| Pool | Opposite signs | Moving face updates | RMS marker separation after 600 s |
| --- | ---: | ---: | ---: |
| Firline | 12,841 | 13,039,200 | 2.64 mm |
| Monkey’s birthday | 11,388 | 7,610,400 | 1.90 mm |
| The Ledge | 5,937 | 5,745,600 | 1.02 mm |

Run both scripts with `--long`. Direction uses the default World and tracers uses its historical weather control. The latter also accepts `--coupled`. The separations measure sensitivity to sampling. They give no error estimate against real particles.

Comparing instruments 5 and 7 in WebKit at 640 × 420, 0.4 s after preparation, the displayed light changed by one byte level at 30 pixels in Firline and 14 on the island. The continuing paintings made 8 and 50 more strokes respectively. Individual marks appeared and disappeared, without a discernible gain or loss of a whole passage. Both images of The Ledge and both of Flor were byte-identical at this observation. Flor has no pool. This short comparison says little about long canvas histories. Instrument 7 keeps the same light, meter and hand across the four views.
