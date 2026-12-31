# One more step at a wet face

[Soundings](soundings.md) · [Lean](../lean/RedSky/Water/Face.lean) · [Sampler](../experiments/soundings/face-trials.mjs) · [Run the comparison](../experiments/soundings/precision.mjs)

Take the Firline face (10, 17, z) just after 0.4 seconds. On the next pool step change the initial contrast discharge by 44,261 representable numbers towards positive infinity. In Node, both receiving cells finish at exactly the same height. Go one number farther and the two heights are neighbours.

| Steps from the original contrast | Real change in height, approximately, m | Difference of stored heights in Node, m |
|---:|---:|---:|
| 44,261 | 2.74136 × 10⁻²¹ | 0 |
| 44,262 | 2.74143 × 10⁻²¹ | 3.38813 × 10⁻²¹ |

The input here is the **depth times the half-difference of layer velocities** in m²/s. The step between representable numbers depends on that input. This pair illustrates a crossing on one run. It would be a poor constant to put into a regression test.

For a different observation, [two readings of still water](coasts.md#two-readings-of-still-water) compares exact signed surface averages with the distances lost to cancellation in JavaScript.

## What can the receiver distinguish?

For a single two-mode column, [A pulso](https://github.com/Protonk/a-pulso/blob/f1e2d3f00cea4cfe21f1516064a7610ccad00d84/examples/Water.lean) gives the viscous step and proves that any positive duration lets the later mean distinguish two contrasts at fixed initial mean. The [emitter](https://github.com/Protonk/a-pulso/blob/f1e2d3f00cea4cfe21f1516064a7610ccad00d84/examples/EmitWater.lean) supplies scalar operations to [the pool](../site/lib/water/pool.js). Run `sh formal/check.sh /path/to/a-pulso` at the [pin](../formal/a-pulso.rev) to rebuild the library, check the generated files byte for byte and check the local Lean statements.

Hold the mean discharge, depth, stress, pressure, original elevation and other three incoming or outgoing discharges fixed. Change the contrast from $s$ to $r$. With $t$ the dimensionless viscous clock and $k=Δt/Δx$ in seconds per metre, [`RedSky.signal`](../lean/RedSky/Water/Face.lean) gives the receiving-height difference in metres.

$$
H(r)-H(s) = k \frac{\sqrt{2}}{4} (e^{-t}-e^{-9t})(r-s).
$$

`RedSky.detects` gives the distinction over the reals. `RedSky.separates` gives a sufficient condition for two approximate readings to stay distinct. The magnitude above must exceed the **sum** of the two absolute error bounds. We check that margin after observing each pair. A failed margin leaves the question open. The machine can still give two distinct answers.

## How we asked

* Prepare each of the three wet basins with public settings. Alternate face directions, start with shallow and deep faces, then draw from wet connections. Leave one to five pool steps between trials. The seed sets the trial choices. Each painting retains its own weather seed.
* At the start of the selected pool step, copy the basin and change one contrast in the copy. Try positive and negative powers of two in representable steps, reversals, and changes in contrast velocity of ±2⁻⁸ through ±2⁻⁴² m/s. Run both whole pools through that step. The untouched run supplies the next trial. No inlet or fifth mode participates.
* Use [Watch](../site/soundings/watch.js) before and after each step. Verify common inputs and neighbours and reproduce the discharges, contrasts, surface readings and receiver elevations in their actual arithmetic order. Keep the first equality along the route from the kicked contrast through its weighted contribution, mean discharge, divergence, increment and height. Reject nonfinite readings. Each equality test is exact. The replay checks the wiring of shared code. Only discharge and elevation receive independent numerical references.
* Supply the **measured binary64 inputs** to a [decimal calculation](../experiments/soundings/face_reference.py). That includes the clock, pressure, stress, grid ratio and other three discharges. A modal expansion and the two by two matrix must agree to 60 relative decimal places, increasing precision when needed. Also check the signal by subtraction.
* Independently [enclose the real values](../experiments/soundings/face_bounds.py) with rational intervals. Bound the exponentials by alternating series on this depth range ($0<9t<1$) and $\sqrt{2}$ by integer square root. Require both endpoints of each enclosure to round to the same binary64 number as the decimal calculation. Do this for two flows, two heights and their two differences. Apply the Lean margin with the largest possible errors in those intervals and the smallest possible signal.

This checks a translation of a real calculation on sampled inputs. The mathematical library does not prove Python, JavaScript, the enclosures, the upstream calculation of the inputs, or a later pool step in which the neighbours answer. A tie here is far below a visible change in the painting.

## What changed with the air?

In [the original trial](https://github.com/Protonk/redsky/blob/a916e88/docs/precision.md), 9,003 steps tied in Node and 9,004 separated the heights. With the inshore air both changes now disappear here. The table above uses a new pair. The once-rounded heights tie for both offsets in Node. On the second offset it is the intermediate rounding that lets the receiver distinguish the currents.

## The first 1,536 pairs

On 30 December 2026 with instrument 11 on Apple Silicon, Node 24.22.1, Playwright 1.62.1, seed 20967, 512 trials per wet seat. The two extra Firline examples above are excluded. “Once” rounds each full reference **height** once, then compares. Rounding the **difference** answers a different question.

| Engine | Both methods tie | Only JS ties | Only once ties | Both distinguish | Strict margin |
|---|---:|---:|---:|---:|---:|
| Node | 145 | 18 | 10 | 1,363 | 1,356 |
| WebKit | 138 | 25 | 5 | 1,368 | 1,352 |
| Chromium | 142 | 20 | 8 | 1,366 | 1,358 |

The last column overlaps the others. No step reversed the signal. The largest distance from a once-rounded height was 6.78 × 10⁻²¹ m. These are deliberately difficult perturbations. The counts say little about the prevalence of ties in ordinary water.

In Node the first equality fell at the wind kick four times, the weighted contribution twice, the discharge 112 times, the divergence 18 times, the increment once and the final addition 26 times. In Firline trial 88 the stored heights tied although rounding each real height only once would distinguish the pair. In trial 170 the real heights round together, yet the stored heights differ.

**The browser starts with slightly different water.** WebKit and Chromium distinguished both extra pairs. Replaying the exact face inputs from each browser in Node reproduced those decisions. Across the other 1,536 pairs per browser the replay changed at least one height in ten WebKit pairs and seven Chromium pairs. It changed one tie decision per browser.

## How did the water get there?

For the two Firline offsets we [replayed the preparation](../experiments/soundings/prehistory.mjs) as well. Every engine had the same depths. We recorded the two stress arrays used by the pool itself, including the response of inshore air, on each of 143 weather ticks, from the first tick of preparation up to and including the stress for step 25. Each of the 286 arrays differed somewhere from its Node counterpart in both browsers. We also recorded the two exponential decay factors at every active face. Of 3,622 distinct arguments, WebKit gave a different last value from Node at 53, Chromium at 44.

In the table each entry describes offsets 44,261 and 44,262 in that order. A **step** is a difference of one representable height. Each run starts from rest and uses the same Node basin code. The offset is relative to the contrast reached in that run.

| Browser supplying the history | Both inputs from Node | Substitute browser stress | Substitute browser decays | Substitute both |
|---|---|---|---|---|
| WebKit | tie, step | step, step | step, step | step, step |
| Chromium | tie, step | step, step | step, step | step, step |

Either substitution sufficed on this pair. In the [earlier Chromium run](https://github.com/Protonk/redsky/blob/a916e88/docs/precision.md#how-did-the-water-get-there) either substitution alone made both changes distinguishable and combining them lost both distinctions. A single comparison at the end could easily lead us to blame the wrong operation.

The replay reads the stored wind fields in place of new forcing. During the synchronous Node replay only, it answers the generated calls to `Math.exp` from the table of measured arguments and restores the function on exit. Unrecorded arguments fail the run. With both inputs replaced we recovered the browser's entering mean and contrast, the old height and the three stored heights exactly. That check covers the observed face on this step. It does not establish equality of every field or explain why the two upstream histories differ.

## Repeat

Use Node 24 and Python 3.9 or newer with its standard library. The browser runs additionally use the [studio Playwright setup](studio.md).

```sh
node experiments/soundings/precision.mjs
node experiments/soundings/precision.mjs --long
node experiments/soundings/precision.mjs --long --rows > /tmp/faces.jsonl
node tools/pages.mjs
node experiments/soundings/precision.mjs --browser --long --history
ENGINE=chromium node experiments/soundings/precision.mjs --browser --long --history
```

The short check on each build takes the first 48 trials per seat plus the two offsets. It replays the recorded Node preparation and checks the entering currents and receiving heights against the whole pools. Pass `--offset=9003` to try the earlier pair with today’s forcing. Pass `--seed=1228` for another draw. With `--rows` each line retains the full pair and inputs. In Node, `shrink(row)` from the sampler bisects just the contrast distance, preserving the first collision by default. A reduced witness need not be minimal. Use the originating engine for a collision that depends on its arithmetic.

A pressure sign reversal is a negative control. Failed replays, inconsistent references, unresolved rounding, reversed signals and departures larger than 32 machine epsilons times an absolute input scale fail the run. That last limit is a numerical alarm before cancellation. It plays no role in deciding a tie or computing the sufficient margin. The tests allow counts and crossing offsets to change.
