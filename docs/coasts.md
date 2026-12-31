# How far did the surface travel?

[Try the two readings](https://protonk.github.io/redsky/studies/column.html) · [Check the sources](studio.md#lean)

At the end of a viscous step the surface can be moving right even though its net travel was to the left. In the [controlled case](../checks/pollen.mjs), start with cosine amplitudes $1$ and $-e^{6t}$ for a coast of dimensionless duration $t$. At fraction $r$ of the step the surface speed is $e^{-tr}-e^{6t-9tr}$. The two terms cancel at $r=3/4$. The test checks the signs of the last reading, net travel, ripple drift and actual tracer transfer.

## Reading the current pin

[Revision f1e2d3f](https://github.com/Protonk/a-pulso/compare/28cb2144f168d501e00901691b91caf44f3b2d79...f1e2d3f00cea4cfe21f1516064a7610ccad00d84) keeps the toolchain, Toromi and the two earlier arithmetic exports. The paper now extends to §1.42. Three changes bear directly on the readings here.

* [Freeboard](https://github.com/Protonk/a-pulso/blob/f1e2d3f00cea4cfe21f1516064a7610ccad00d84/examples/Freeboard.lean) exposes the isolated station. Its `coast` takes a pair of velocities, one depth, a rate and seconds. It identifies the attained endpoint, both measured moments and the signed surface reading. [Our endpoint](../lean/RedSky/Water/Travel.lean) starts instead with discharges.
* [The pair in §2.3](https://github.com/Protonk/a-pulso/blob/f1e2d3f00cea4cfe21f1516064a7610ccad00d84/examples/Water/Fifth.lean) has equal layer readings and kinetic energy at release. [Turn](../lean/RedSky/Water/Turn.lean) integrates both legs of the reversal. [SurfaceTrace](../lean/RedSky/Water/SurfaceTrace.lean) uses [HeatMoments](https://github.com/Protonk/a-pulso/blob/f1e2d3f00cea4cfe21f1516064a7610ccad00d84/APulso/HeatMoments.lean) to answer the converse question. Exact signed readings throughout any open interval on the same local clock identify all three coefficients of this isolated profile. Distinct rates matter. Contributions at equal rates are summed before testing and can cancel. A finite, rounded tape of a forced basin is outside the result.
* [How recently did this row do work?](work-window.md) now uses A pulso’s stronger earlier-date estimate and final-interval guarantee. These results concern the unforced periodic flow. A choice of observation time carries over to our problem. A stop hypothesis and estimates for a Fourier lattice do not carry over to the wet graph.

[Red Sky’s exporter](../formal/EmitCoast.lean) compiles the upstream Lean printer and gives it our own arithmetic for depth conversion, three weighted cosines and the sign polynomial. [The check](studio.md#lean) regenerates all three browser modules directly from the pinned sources. The location of a zero in binary64 and the choice to average two velocities are still our responsibility.

Two further results have useful limits here. [RateAverage.isolate](https://github.com/Protonk/a-pulso/blob/f1e2d3f00cea4cfe21f1516064a7610ccad00d84/APulso/RateAverage.lean) bounds the error of recovering one rate when we can bound both leakage from other rates and the sum of coefficient norms. We would have to establish those bounds for a particular sampler. [HeatOverlap.square](https://github.com/Protonk/a-pulso/blob/f1e2d3f00cea4cfe21f1516064a7610ccad00d84/APulso/HeatOverlap.lean) bounds the time integral of the squared sum of normalized exponential responses. It assumes continuous nonnegative inputs and zero initial responses. Opposed currents and a prepared ripple history violate those assumptions.

## The earlier pin

[Changes since 345a532](https://github.com/Protonk/a-pulso/compare/345a532f2d41fb0109f202e8490c39d2c5792111...28cb2144f168d501e00901691b91caf44f3b2d79) leave the original Water, Column and Fifth proofs and the Lean and Toromi pins intact. In [Water](https://github.com/Protonk/a-pulso/tree/28cb2144f168d501e00901691b91caf44f3b2d79/examples/Water), Surface shows how two signed observations identify opposed profiles when their mixing clocks differ. Crossing recovers products from seven unsigned readings along a prescribed path. Face and Arrival distinguish normal and tangential transfers into a resting cell. Sweep gives layer flux identities and a local condition for nonnegative layer depths. Stress measures what squaring the layer averages loses. Collision gives two preparations with identical layer readings, summed profile and combined square that send momentum in opposite directions at equal numerical speeds.

Freeboard uses a horizontal momentum sweep. Red Sky has a [staggered linear wave step](columns.md) on a fixed graph. The flux functions ship with the generated file. Applying them to this graph would change the discrete equations and require a new energy account. We use the emitter’s bilinear interpolation for wind and fitted mean square for the experimental work account.

## What enters the painting

[Travel.integrated](https://github.com/Protonk/a-pulso/blob/f1e2d3f00cea4cfe21f1516064a7610ccad00d84/examples/Water/Travel.lean) integrates the signed surface current on the actual isolated coast. Put $W(x)=(1-e^{-x})/x$, with $W(0)=1$. Let $a,b$ be the two amplitudes reconstructed from the moments **after** wind and pressure. [Travel.lean](../lean/RedSky/Water/Travel.lean) also checks the [extra cosine](studies.md#initial-data-and-observation) and the conversion from depth-weighted moments. With hidden velocity $q$, zero in the paintings, the mean velocity is

$$
\bar U = aW(t)+(b+3q)W(9t)+5qW(25t).
$$

[Pool](../site/lib/water/pool.js) stores $h\bar U$ in m²/s at each wet face. The signed travel at the face is $\Delta t\,\bar U$ in metres, with $\Delta t=1/60$ s and $t=0.0026\,\Delta t/h^2$. The height step still uses the final **depth mean** discharge. The study gives the surface reading now and its mean over the preceding interval. The latter is absent at release.

The [optional tracer](pollen.md) divides by face depth. A sign reversal within the step is reduced to one net transfer for this donor scheme.

The short waves have a different use for the very same velocity. Their local displacement $D$ obeys $D'=U-D/T$ with $T=0.8$ s. Late motion has more influence than early motion. For $d=\Delta t/T$ and normalized time $r$,

$$
D_1=e^{-d}D_0+\Delta t\int_0^1 e^{-d(1-r)} U(r)\,dr.
$$

Each modal factor $W(x)$ becomes $e^{-d} W(x-d)$, even when $x=d$ or $x<d$. We integrate each face on its own viscous clock, divide by its own resting depth, then average the two velocities. A wall counts as zero normal velocity. Earlier instruments averaged the two discharges and divided by the central cell depth. On a slope this could introduce a change of speed even for two equal velocities. The same generated function evaluates all three weights.

In [Travel.lean](../lean/RedSky/Water/Travel.lean), `fading_discharge` identifies the integral on a face, `discharge` specializes it to zero fade and `memory_step` checks the displacement law for a solution of the stated equation. [Column tests](../checks/column.mjs) independently integrate the actual cosines with and without memory and exercise equal decay rates. The memory law, its time scale, spatial reconstruction, particle paths and the light that reaches the brush are modelling choices.

## Finding a turn

For a signed surface component at a fixed face consider

$$
v(z)=a e^{-z}+(b+3q)e^{-9z}+5q e^{-25z},\qquad 0\le z\le t.
$$

At launch the two columns in §2.3 have $(a,b)=(1/2,-1)$ and $q=0$ or $3/17$. Both half-layer means are positive. With $q=0$ the top runs backward until $z=(\log 2)/8$, then forward. With $q=3/17$ it runs forward throughout. [Turn](../lean/RedSky/Water/Turn.lean) proves that on a window spanning the turn the first column has strictly more total than absolute net travel. For the second these two readings agree.

In a general coast the [exported polynomial](../site/vendor/coast.js) evaluates $e^z v(z) = a+(b+3q)y+5qy^3$ at $y=e^{-8z}$. The slow factor never changes the sign. For $q=0$ we can locate the turn directly. Otherwise, unless constant, this polynomial has at most one extremum on the positive axis. [The Sounding](../site/soundings/turn.js) splits there, bisects any sign changes and integrates each leg with the three exponential means, starting each mode at its value at the cut. A step can include **two** reversals even with both endpoint readings positive. Only controlled releases use the extra mode here.

[The numerical test](../checks/turn.mjs) compares both distances with separate quadratures of the positive and negative parts, including a double root and a two-turn coast. Root isolation and summation use floating point. Near a zero we can lose a very short leg. The [two brush weights](soundings.md#can-the-pool-keep-time-for-a-brush) give a way to ask if cancellation matters. The optional tracer still takes one signed transfer per step. Moving material twice would require choosing donors in time order and checking the outgoing inventory again.

## Two readings of still water

How many signed **averages** of one isolated coast suffice? Fix its clock and the width of the reading. You can choose the starts. The windows can overlap. At width zero read the instantaneous velocity.

[Windows.lean](../lean/RedSky/Water/Windows.lean) gives a sharp answer for our three cosines.

* `two_can_miss` constructs a moving column that agrees with rest at any two proposed starts. The column depends on those dates.
* `identifies` proves that three distinct starts identify $a,b,q$ exactly. This assumes exact signed surface readings from the same component, with no intervening impulses. A brush given only magnitudes loses the sign. Even a complete unsigned record cannot separate a profile from its negative.

For a start $s$ and width $w$, [`Travel.segment`](../lean/RedSky/Water/Travel.lean) gives the average on the attained flow. Divide out $e^{-s}$ and put $y=e^{-8s}$. What remains is

$$
a W(w) + (b+3q) W(9w)y + 5q W(25w)y^3 .
$$

All three weights are positive. A nonzero difference of these polynomials cannot have three distinct positive roots. Its quadratic term is missing. But for any two positive choices $x,y$, the cubic $(z-x)(z-y)(z+x+y)$ has exactly that missing term. Dividing its coefficients by the weights gives the construction.

### Try the two zeros

Use the depth of Firline’s face (10, 17, x) and supply a new profile. Coast it alone for three 1/60 s steps. This is a controlled release. The gallery starts with $q=0$ and neither wind nor pressure injects $q$.

Run from the root with Node 24. Each line shows the step, net travel, total travel and the two legs in metres.

```sh
node --input-type=module <<'JS'
import { coastFace, columnRate, poolStep } from './site/pool.js'
import { clock, slowMean as W } from './site/vendor/motion.js'
import { travelParts } from './site/soundings/turn.js'

const h = .044594112373982156, w = clock(columnRate, poolStep, h)
const y = Math.exp(-8*w), q = .001, c = 5*q*W(25*w)
const a = c*y*(1+y)/W(w)
const b = -c*(1+y+y*y)/W(9*w) - 3*q
const m = 2/Math.PI*(a-b/3), s = (Math.SQRT2-1)*m + 8*b/(3*Math.PI*Math.SQRT2)
const M = [h*m], S = [h*s], Q = [h*q], top = [], fading = []
for (let j = 1; j <= 3; j++) {
  const { forward, backward } = travelParts(M[0]/h, S[0]/h, Q[0]/h, w, poolStep)
  coastFace(M, S, Q, top, fading, 0, h, 0, 0)
  console.log(j, top[0]*poolStep/h, forward+backward, forward, backward)
}
JS
```

| Step | Signed net, µm | Both directions, µm |
| --- | ---: | ---: |
| 1 | ≈ 0 | 1.2791 |
| 2 | ≈ 0 | 1.0265 |
| 3 | +6.1941 | 6.1941 |

The first two residuals were below $3\times10^{-20}$ m on Node 24.22.1, macOS arm64. The proof uses reals. It gives no minimum gap for rounded observations. For example, late windows lose the fifth contribution as $e^{-25s}$, and three closely spaced readings can be nearly redundant. [The receiver trials](precision.md) study finite precision separately.

[Repeat this on the painter’s clock](https://github.com/Protonk/paddlewheel/blob/main/MIXING.md#a-difficulty-at-zero). One look takes four steps. A second release cancels over two whole looks. Its very small numerical remainder has a measurable effect on a brush.

## Two different tests

[Direction](../checks/direction.mjs) reconstructs both amplitudes independently from the layer integrals at each wet face. It checks the signed mean from the losses of those amplitudes. An endpoint can disagree with the mean. Counting every turn gives a second, larger number. We counted opposite launch and end signs with both speeds above $10^{-10}$ m/s and checked both legs and their signed difference for each such coast. The last column is the largest loss to cancellation $2\min(\text{forward},\text{backward})$ on one of those steps.

| Pool, 120 s | Moving face updates | End and mean disagree | Turn within step | Largest cancellation |
| --- | ---: | ---: | ---: | ---: |
| Firline | 13,039,200 | 13,444 | 26,923 | 72.64 nm |
| Monkey’s birthday | 7,610,400 | 12,574 | 25,309 | 80.31 nm |
| The Ledge Below | 5,745,600 | 6,389 | 12,580 | 34.47 nm |

[The paired marker check](../checks/pollen.mjs) holds the water and landings fixed, then follows markers with each reading. After 600 s the RMS separations on instrument 11 were 0.93, 0.80 and 0.46 mm respectively in the table’s order. This comparison includes all steps, even those with matching signs. [Older measurements](https://github.com/Protonk/redsky/blob/abaae68/docs/coasts.md) used an earlier world. The depth correction alone cannot explain a difference in tracer positions, since tracers already used face depth.

Run both scripts with `--long`. Direction uses the default World and the marker check uses its historical weather control. The latter also accepts `--coupled`. The separations measure sensitivity to sampling. They give no error estimate against real particles.

Comparing instruments 5 and 7 in WebKit at 640 × 420, 0.4 s after preparation, the displayed light changed by one byte level at 30 pixels in Firline and 14 on the island. The continuing paintings made 8 and 50 more strokes respectively. Individual marks appeared and disappeared, without a discernible gain or loss of a whole passage. Both images of The Ledge Below were byte-identical at this observation. This short comparison says little about long canvas histories. Instrument 7 keeps the same light, meter and hand across the three views.

## The depth correction in the paintings

I compared instruments 10 and 11 with [the sitting script](https://github.com/Protonk/redsky/blob/7af4641669ae10897c651d5faf9552a689bd503d/experiments/sitting.cjs) in WebKit at 960 × 600. I took the opening, 0.4, 4 and 15 seconds at each seat, with every exposure in between. A second local run and a run against GitHub Pages reproduced all 24 instrument 11 PNGs byte for byte. The table counts displayed pixels with at least one changed channel at 15 seconds. RMS uses all RGB bytes on the painted canvas.

| Seat | Changed in unpainted view | Changed in oil | RMS in oil, 0–255 |
| --- | ---: | ---: | ---: |
| Firline | 379 | 224,500 | 1.76 |
| Monkey’s birthday | 71 | 346,893 | 2.15 |
| The Ledge Below | 6 | 433,214 | 1.93 |

All changes in the displayed unpainted frames were confined to the pools, at most one byte level per channel. The hand samples a separate optical grid and works through preparation. Six changed display pixels at one date cannot measure its whole input. The paint differences extended outside the pools. At The Ledge Below a few pale dabs on the dark foreground scrub disappeared and others appeared nearby. I could still follow the submerged stripes. The blue at the left of Firline’s pool and the cloud returning in the island pool also survived. I could identify no whole passage gained or lost at this scale.
