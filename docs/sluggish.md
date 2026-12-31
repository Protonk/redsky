# Sluggish light

[Study VI](https://protonk.github.io/redsky/studies/sluggish.html) · [The Ledge Below](https://protonk.github.io/redsky/the-ledge/) · [Studies](studies.md)

I wanted to know whether we could read the shape of a stone in the time it takes the light to come back.

Take one vertical section through the pool at The Ledge Below. Hold the morning still. Admit fifty seconds of the same fog light along the upper edge, then close it to incoming light. Slow travel to 1.25 mm per second in air. At that speed it takes a little under three minutes to reach the water straight down.

| Five minutes in section | Twenty minutes at the waterline |
| --- | --- |
| ![A section through the pool five minutes after opening. A nearly submerged ridge separates two hollows.](../site/studies/plates/sluggish.png) | ![In a plot of twenty minutes at the same waterline a blue band runs above a warm double hollow at near vertical. Near grazing, the warm crest appears before the broad blue band. The faintest return sits low beneath the deeper hollow.](stills/sluggish.png) |

In the study, rewind and press Play. At five minutes switch between **Before stone** and **After stone**. There is light coming up from the ridge while the other side of the hollow is still receiving the exposure. Try **Reflected from below** later. Everything in that selection has already been turned down by the underside of the surface at least once.

## Looking through two openings

Read **down** for time. Each column stays at one place on the waterline. The small profile above each panel shows the depth there. The first two panels collect both reflection on the air side and transmission out of the water. The last takes only the part that went back down before getting out, in all upward directions. Each sample records the transfer in one step. The three panels share one compressed scale.

Over the ridge, the order changes when we narrow our attention to a different set of directions. Measure when half of each signal observed over twenty minutes has arrived. This gives a timing less sensitive to numerical spreading than the first faint trace. Sum the three bands equally. Take two strips 10 cm wide, centred on the crown at x = 0 and on the deeper hollow at x = 32.5 cm.

| Place | Outgoing angle from vertical | Reflected on the air side | Came up through water |
|---|---|---:|---:|
| Ridge | 0–22.5° | 3 min 08 s | 4 min 16 s |
| Ridge | 67.5–90° | 8 min 58 s | 4 min 23 s |
| Hollow | 0–22.5° | 3 min 08 s | 9 min 29 s |
| Hollow | 67.5–90° | 8 min 45 s | 9 min 10 s |

A diffuse stone can receive light from nearly overhead and send some of it back out at a grazing angle. The reflected sky travelling that way has crossed the air at a long slant. In the middle panel the warm mark over the stone arrives before much of the blue.

The entrance plane matters. Lower it from 20 to 15 cm above the pool and the grazing medians over the ridge move to 431 and 219 seconds. Raise it to 25 cm and they move to 644 and 313 seconds. Over the **hollow** the order of those two medians changes when we raise the entrance. The sides are open. A grazing arrival that would require light from beyond an edge can be missing altogether.

Across the wet width in the first ten minutes, 72.5% of the near-vertical output came through the water. At grazing it was 37.8%. These are fluxes in a two-dimensional section. The observer’s line of sight in the painting runs out of this plane.

## What came back

The fog supplies more blue than red. At ten minutes the water has also removed a larger share of the red. More red still gets back out. Keep the shape, slopes and sky fixed, and give each stone its own grey value, 0.27 R + 0.62 G + 0.11 B, in every band. The ordering reverses.

| At ten minutes, relative energy | Red | Green | Blue |
|---|---:|---:|---:|
| Admitted from above | 0.056915 | 0.060274 | 0.066951 |
| Came out of water over shale | 0.003108 | 0.002060 | 0.001106 |
| Came out over grey shale | 0.002089 | 0.002307 | 0.002574 |

The last two rows count upward crossings of the waterline. They exclude sky reflected at the top of the pool. The control changes all the stone in the section, including the exposed edges. The weights are a choice of grey for this test. None of these numbers predicts a displayed colour.

By ten minutes **86.6%** of the red that will emerge in the plotted twenty minutes has come through. Only **39.4%** of the red that took the extra turn has arrived. The extra turn accounts for 1.02% of the red return during the first ten minutes and 10.08% during the next ten. The second interval is much dimmer. Energy still in flight at the end amounts to 0.39% of the red we put in.

## What was held and what was invented

* The [section](../site/studies/section.js) runs from x = −0.65 to 0.95 m at z = 5.225 m. The public opening is seed 137 after 130 world ticks. We sample the [bluff](../site/ledge.js) survey by bilinear interpolation, including its RGB material values. The regular survey pitch here is 31.25 by 25 mm. The stone comes within about 6.5 mm of the mean surface. On the working grid one water cell covers the crown.
* The [pool](../site/lib/water/pool.js) supplies the elevation gradient and the displacement of the eight short waves used for the in-plane normal in [the shared water shader](../site/gl/water.js). [A pulso](https://github.com/Protonk/a-pulso/tree/f1e2d3f00cea4cfe21f1516064a7610ccad00d84/examples/Water) supplies the [column evolution and readings](coasts.md) used in that displacement. The tilt is small, at most 0.0052 rad here. Flattening it changes the integrated ten-minute return by about 0.005%. The integral is much less sensitive to that motion than to the resolution of the bed. We keep the face at the mean waterline. There is no draining, newly wetted stone or evolving wave in this exposure.
* The [record](../site/studies/records/section-sky.json) comes from the 320 by 168 fogged sky texture before metering or paint, at the public opening on a 1120 by 700 view. [The recorder](../checks/section-sky.cjs) collapses that forward window to 64 planar intervals. Each is an average weighted by solid angle and incidence cosine. We reuse those averages over the whole top edge with planar weights Δsin(θ)/2. This supplies a directional boundary condition from a limited view. It omits the rest of the hemisphere and nearby occluders. The largest sampled direct beam at that height was below 0.00000007 in the simulation’s units, against a minimum sky sample of 0.0265. We omitted the separate beam.
* The slowed clock, the initially dark section and the length of the exposure are experimental choices. The 50-second dose is normalised to the same integrated input at each resolution. We display energy per area with an inverse hyperbolic sine response to the band mean. The wedge areas are relative within a single cell. Play interpolates adjacent energies before display. Stepping and seeking use the same numerical evolution.

## The calculation

[LightField](../site/lib/light/light-field.js) stores energy per square, travel direction and band. The section is 128 by 32 cells, pitch 12.5 mm. Each half circle has 16 equal angular bins. On each 6.25 s step let d = 0.625 times the cell pitch divided by refractive index n. A heading (u, v) sends fractions |u| d / pitch and |v| d / pitch across the two forward faces. The rest stays. Even on a diagonal the sum is at most 0.625 √2 in air. The section never searches for intersections along a path. The existing renderer still supplies the recorded sky. This first-order update spreads a pulse numerically. Arrival times above are rounded to seconds for reading, with a full step between samples.

In water a band retains a fraction exp(−k d) before transfer. We treat the three RGB channels as proxies at 650, 550 and 450 nm. The default k values are 0.340, 0.0565 and 0.00922 per metre from [Pope and Fry, table 3](https://indico.nikhef.nl/event/5120/contributions/20059/attachments/7839/10911/PopeFry_AppOpt_1997.pdf#page=9). The second control takes the painting’s coefficients 2.8, 1.68 and 1.39 per metre. We debit extinction in full. The painting’s approximation to light scattered back into view is absent. There is no bulk scattering or dispersion in this study. All three bands use water index 1.333.

At an [interface](../site/lib/light/refraction.js), measure angle from the local normal and partition the incoming flux in p = n sin θ. Reflection and transmission preserve this tangential component. Split an interval wherever an outgoing bin changes or transmission becomes impossible. Use two-point Gauss quadrature for unpolarised Fresnel power in each piece. Return the complement. A piece past the critical angle returns in full. A small tilt changes the redistribution within the two fixed half circles. We clip grazing spill to the end bins and retain the horizontal face area. Only the flat construction has the reciprocal balance below. See [Jin and Wen on partial transmission in phase space](https://edanya.uma.es/NSPDE/images/shi%20jin/JW.pdf) and [the Fresnel equations in PBRT](https://pbr-book.org/4ed/Reflection_Models/Specular_Reflection_and_Transmission).

Stone takes its absorbed share and returns the rest diffusely with cosine weights relative to the struck face. The bed is stair-stepped, including vertical faces. Three disjoint accounts move under the same rules. Light starts in the first, changes account on reaching stone, and changes once more on reflecting from below the surface. That last account persists through subsequent contacts. With illumination only from above and no volume scattering, a downward turn inside the water needs another encounter with stone before it can emerge.

For each band, **input = in flight + kept by stone + removed in water + escaped through top + escaped through sides**. Separate counters for crossings and contacts can count the same energy more than once. They are excluded from this sum.

[Refraction.lean](../lean/RedSky/Light/Refraction.lean) proves nonnegative output, total flux balance and uniform-density equilibrium for a flat interface given admissible common transmission weights. A water bin with zero overlap reflects in full. The inventory theorem reuses [Transport](../lean/RedSky/Water/Transport.lean) with absorption and escape included among the destinations. The bounds on the numerical weights, the actual transfers, tilted faces and rounding remain separate testing obligations. A pulso’s results concern the pool motion. They do not certify this optical model.

## Checks and limits

| Cells | Directions | Red out of water by 10 min, % of red input | After a turn, % of that red output |
|---|---:|---:|---:|
| 64 × 16 | 32 | 5.101 | 1.000 |
| 128 × 32 | 16 | 5.402 | 0.997 |
| 128 × 32 | 32 | 5.460 | 1.016 |
| 128 × 32 | 64 | 5.481 | 1.015 |
| 256 × 64 | 32 | 5.518 | 0.936 |

Spatial refinement changes the stair faces, the travel step and the numerical spreading together. The late return is more sensitive than the first. There is no claim of convergence from this table. All three paintings still use their common optics and paint. The section supplies no colours or masks to them.

From the repository root with Node 24, run

```sh
node checks/refraction.mjs
node checks/light-field.mjs
node experiments/studies/aperture.mjs
node experiments/studies/aperture.mjs --air=.15
node experiments/studies/aperture.mjs --air=.25
```

[The aperture calculation](../experiments/studies/aperture.mjs) reconstructs the outgoing flux from the two rows next to the interface using the same angular rule as the solver. It checks the water totals and the delayed component against the stepper. Half-arrivals use the first step at or beyond half of the measured twenty-minute dose in each direction group.

With Playwright and WebKit available, `node checks/section-sky.cjs` compares a fresh opening to the record. Add `--write` only to replace the record. Use `node experiments/studies/aperture.mjs --write` for the time plot and `node checks/sluggish.cjs --plate` for the catalogue plate. Run `node tools/pages.mjs` then `node checks/sluggish.cjs` to check the packaged replay. Set `LIVE=1` on that last command to visit Pages.
