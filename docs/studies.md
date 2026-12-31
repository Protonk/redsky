# Studies for Red Sky

[Red Sky](../README.md) · [Sittings](README.md)

The first three entries in the [illustrated catalogue](https://protonk.github.io/redsky/studies/) are **Swatch**, **Column** and **Dark pool**. Their field notes follow here in order.

[IV · The clearing](sittings/clearing.md), [V · A second sitting](second-sitting.md), [VI · Sluggish light](sluggish.md), [VII · One seam](seam.md), [VIII · A thread of blue](thread.md), [IX · The division of the hours](hours.md), [X · The unseen ridge](ridge.md), [XI · The eighth studio](eighth.md) and [XII · Follow the blue](README.md#follow-the-blue) have their own field notes. The studies use the painting’s modules and leave the visitor’s canvas alone. The interface changes the conditions of a repeatable trial. It never sends object identities to the painter.

## I · [A brush on ochre](https://protonk.github.io/redsky/studies/swatch.html)

Run `node checks/film.mjs`. In the browser the pass selector stops the experiment after any of its three operations. Set the rest interval before the second pass. The graph measures the central tuft. The ledger sums the whole brush. A flat handle imposes the same travel on adjacent tufts with individual charges and a transverse pressure profile. Apart from that shared motion the tufts are independent.

1. The ground is a set mixture of white, ochre and a little Prussian blue. Each tuft gets at most 0.38 µL of blue and travels over the ground. Local tooth varies the amount it leaves behind. The blue runs out before the brush reaches the far end.
2. A clean brush enters the stripe. Each tuft releases 11.5% of its current load per millimetre and takes up mobile paint according to its pressure and the local oil fraction. At zero rest it lifts about 2.104 µL. With 480 s of rest it lifts nothing. The extremely narrow exposed ochre patch is where clean hairs first met the blue.
3. Another 480 s sets the result. A thin madder-rich mixture in extra oil is applied across it. The order of the layers changes the returned light.

### Film shared by the studies and the three paintings

A site is a nominal 1 mm². A volume unit is a 50 µm coat there, or 0.05 µL. The image dimensions and brush pitch therefore determine the virtual canvas size. Eight pigment volumes and total oil travel together. Free oil is part of total oil. In the historical `Film`, it binds with a 140 s exponential time constant. The current `Oil` film varies the rate with pigment mix, temperature, film volume and binder fraction, using 140 s as a reference factor. When 5% or less remains free, the entire local film sets. The diffuse backing records the optical order of set coats. Their cumulative volumes are retained separately. A clean brush can uncover the last set surface. It cannot excavate older dry layers.

Let h be mobile volume and f free oil. Define u = min(1, f/(0.35 h)) and yield pressure y = 0.08 + 0.58(1−u). Pressure p can remove the fraction max(0, (p−y)/(1−y)) (0.18 + 0.82u). Capacity limits pickup. At each contact the brush releases a share of its old load and receives a share of the original mobile film. Material leaving each carries its own composition and free fraction. The brush holds at most 0.4 µL. Its remainder returns to a sealed well at lift-off. Sealed mixtures retain their binding state.

The landscape painter follows a sampled tangent for up to six adjacent sites. A gap, sharp colour change or exhausted travel budget ends the stroke. A new dip takes one recipe for the whole stroke. The painter tolerates a summed RGB change below three counts and never renews paint on a timer. Display reads the angle actually deposited, pigment-derived colour and height. Try erasing the entire optical sampling texture and redrawing the film. The image must be unchanged.

One brush head starts strokes in each 8 × 8 mm territory. Strokes can extend over the boundary. The heads share a palette and work in a fixed order within each exposure, with at most one visit to a site. Each head pays for the distance from its previous endpoint, 25 ms to lift and reload, a millimetre for the initial impression and the full distance between subsequent impressions. Both air and surface travel use a speed of 250 mm/s. These are design choices for an array of applicators. Each has its own clock. A pending stroke can accrue time. A resting head cannot stockpile it. The account reports travel, flight and the longest active time of any head.

The first ground is prepared separately. Its time is reported as `longestPreparation`. A gets this allowance on every fresh canvas. The preparation omits curing while the ground is being laid down. The model charges for flight and service but has no collision test between heads. The manually prepared laboratory swatches control their own intervals and bypass the autonomous schedule.

Painter A starts a fresh ledger for each ground. B draws from tubes. C begins with a fixed stock and oil equal to 0.55 times total pigment volume. The historical `Film` stores recovered paint in 512 bins addressed by the original dip colour. The [current box](../site/lib/hand/box.js) chooses among 171 wells by comparing their swatches with the requested colour. Recovered material can be contaminated. The accounting identity for each of nine constituents is

    initial + added = remaining stock + on brush + in cup + mobile film + set film

### Two greys

The two recipes solve three opaque absorption-to-scattering constraints plus a volume constraint. A unit volume of each gives grey 60 in the opaque model. Adding 0.2 volumes of white gives approximately 74 and 68. Examine the same mixtures on light and dark grounds.

[The layer calculation](../site/lib/oil/palette.js) integrates absorption K and scattering S in each of three bands by summing pigment volumes times their coefficients. A common scale of seven fixes optical thickness per nominal pigment coat. For a diffuse backing B, let a = K + S, d = √(K(K + 2S)), t = tanh(d)/d with t = 1 at zero. The finite two-flux solution is (B + (S − aB)t)/(1 + (a − SB)t). It approaches the opaque limit as thickness increases. The inverse recipe only suggests the starting pigment proportions. Clear oil dilutes a fixed wet thickness. The model neglects interface losses, gloss and spectral variation within a band.

These are computational drawdowns. The coefficients, length scale and accelerated binding time are assumptions. Physical calibration would need weighed films at several thicknesses, reflectance over two grounds, a viewing illuminant and reserved mixtures for validation. See [Kubelka and Munk](https://www.graphics.cornell.edu/~westin/pubs/kubelka.pdf), the [reconstruction of Van Gogh’s palette](https://www.nature.com/articles/s40494-018-0181-6) and [IMPaSTo](https://gamma-web.iacs.umd.edu/IMPASTO/). This model transports paint by contact and has no spontaneous thin-film spreading, evaporation or individual bristle bending.


## II · [An extra cosine](https://protonk.github.io/redsky/studies/column.html)

Run `node checks/column.mjs` for the analytic comparison. Run `node checks/work.mjs --long` for two minutes of wind work at all three seats. With Playwright and its WebKit installed, run `node tools/pages.mjs` then `node checks/studies.cjs`. Use `ENGINE=chromium` for the second browser.

### Initial data and observation

The [release](../site/studies/column.js) starts on the east face of cell (24,22) of the firline basin. The receiving cell is centered at (−0.52, 3.80) m. Both copies start with zero elevation perturbations and zero mean flow everywhere. This face alone has nonzero contrast. The default is 0.12 m/s, half the difference between the two layer averages. This is an experimental initial condition, far larger than most of the ordinary wind-driven currents.

The first solution uses a cos(x) + b cos(3x). The alternative adds q (3 cos(3x) + 5 cos(5x)), with q = −3b/17. Both observe the same averages at release. The identity (b + 3q)² + (5q)² = b² gives the same integrated squared velocity. The surface component changes by 8q.

[Water.Fifth](https://github.com/Protonk/a-pulso/blob/f1e2d3f/examples/Water/Fifth.lean) proves the equal readings and energy and identifies the later evolution. [Face.lean](../lean/RedSky/Water/Face.lean) applies the distinction to one receiving height with all other contributions held fixed. For dimensionless time τ the change in mean velocity relative to the ordinary coast is

    δ = 2q (exp(−25τ) − exp(−9τ)) / π

[Pool.faces](../site/lib/water/pool.js) carries the hidden coordinate hq. It adds hδ to the mean discharge, subtracts (1 + √2)hδ from the contrast discharge and multiplies hq by exp(−25τ). These terms come from [reading.js](../site/vendor/reading.js), a byte-for-byte copy of the A pulso emitter output at [f1e2d3f](https://github.com/Protonk/a-pulso/tree/f1e2d3f), with its [MIT licence](../site/vendor/LICENSE). They use linearity to act on depth-weighted moments. No extra component is injected by the horizontal pressure step or the wind. The ordinary public pools start with q = 0. In the second experimental copy the hidden mode survives the first step and continues to affect the subsequent divergence.

The first observed rise difference is (dt/dx)hδ. With the default release it is approximately 20.141 µm. The surrounding pressure solve soon responds. Lean makes no prediction about the full later water surface, WebGL arithmetic or mark visibility.

### Can one pixel change a deposit?

The optical experiment freezes the atmosphere, sea, illumination, mirrored stand and exposure, comparing two 800 × 500 images without the short wind waves. We inspect a ray through the nominal receiver, then find the deposition site with the largest sum of absolute constituent differences. This site may be elsewhere. The ray and deposit readouts are independent observations.

The **Isolate one pixel** control constructs a stronger test. Replace the differing light samples in scan order. Bisect the list while preserving unequal site inventories at the two endpoints. No monotonicity assumption is necessary. The last two hybrid inputs are rendered again. They differ in exactly one RGB pixel. A fresh painter receives the complete input both times. This establishes a local dependence for this pair of inputs. It does not attribute the entire difference between the original paintings to that pixel. A change can vanish at the texture, brush, or film. If there is no difference in deposits, advance a few steps or try a larger initial contrast.

At the default first step on [the second sitting](https://github.com/Protonk/redsky/commit/f4e99b386086f453317e69e0ec38865d30e5057f), local WebKit resolved 252 changed light pixels and 50 changed pigment inventories. Chromium resolved 248 and 33. In WebKit the single-pixel test at (333, 90) changed one site's flake white from 22.630 to 21.008 nL. These counts are observations from the two local browser engines. Test the exact height prediction and the existence of a material consequence across the sampled intervals. The identity of the most affected site can differ.

### Work

The wind impulse J goes into the mean and contrast equally, producing a body force on the upper half. The velocity used for its work is the upper-half average midway through the impulse. Under the layer energy (m² + s²)/(2h) the change is exactly J(m + s + J)/h. [Work.lean](../lean/RedSky/Water/Work.lean) checks the identity via Water.work, a case where surface and upper-half work have opposite signs, and the pressure remainder on a single face.

[The numerical ledger](../checks/work.mjs) treats the kick as wind followed by a signed pressure impulse P, then column mixing. It measures the change in two-layer kinetic energy on the faces and gη²/2 in the cells weighted by cell area. Summation by parts on the closed wet graph leaves a splitting term P(m + J + P/2 − m′)/h per face plus g(Δη)²/2 per cell. Here m′ is the final mean discharge. Including this term closes the wind and mixing account in the 120 s test to within 10⁻¹⁸ m⁵/s² per unit density. The fitted profile energy and the surface work are separate comparisons. Net wind work valued at the surface is about 1.85 and 1.83 times the upper-half result in the two ordinary profiles. This tests the interpretation of forcing. The short waves, overflow, air and a proof of global stability are outside this ledger.

The pictures now use a signed displacement for wind-wave phase. Each point integrates D′ = U − D / 0.8 s with the [signed surface velocity](coasts.md) U changing throughout the step. The study reports both the instantaneous reading and the last mean. There is no previous interval at release. This is a local approximation to the shift in short waves of limited persistence. It replaces a boost depending on absolute speed. Wind sets the steepness, capped at 0.007 per mode. The short band tapers toward shallow cells. The approximation omits spatial transport of the wave envelope and its reflection at the rocks.


## III · [Light and a measured addition of water](https://protonk.github.io/redsky/studies/light.html)

The [catalogue pictures](https://protonk.github.io/redsky/studies/#light) keep an earlier morning. The live study uses today's light. [Reproduce the original pair](studio.md#which-morning-is-in-the-catalogue) to compare the same addition of water in both.

The experiment uses the production shaders at 800 × 500. It first sets solar irradiance to zero at the source of both direct and diffuse illumination. It reads every RGB component of the full scene before exposure, including the sea. All must vanish. The sky, reflections, shadows, geometry, wave modes and water materials still run. Turning on the single sun restores the direct and scattered components with the same scalar multiplier. The meter is locked to the original full-source reading. The study presents the unpainted image.

The left and right views then use a motionless pool with identical surroundings. [Pool.dose](../site/lib/water/pool.js) adds a specified volume in cubic metres across its wet cells. A separate signed entry in the inventory distinguishes this intervention from the inlet. Raising the water 10 mm takes 62.208 L in firline and 36.032 L on the island. The wet mask stays fixed. This is a controlled level experiment, with no claim to predict shoreline migration.

Three fixed-point iterations intersect the eye ray with the displaced, bilinearly sampled long-wave height field before comparing depth with solid objects. The short waves only affect slope and curvature. Snell refraction gives a unit direction in the water. The shader searches up to 0.54 m along that ray in 45 mm increments and bisects the first sampled crossing nine times. Narrow protrusions and steep faces can defeat the search. Extinction uses the underwater path on return and an estimated downward path for illumination. The diagram projects the measured surface and bed points and the reflected direction into the vertical plane of the incident ray. The probe reports a Fresnel-weighted balance and the final rounded RGB.

At the chosen firline ray a 10 mm addition changed the wet path from about 74 to 99 mm. On the island it changed from about 109 to 137 mm. Different bed footprints explain why the vertical addition and path change differ. Full-scene darkness, half-power response, level changes, Fresnel balance and negative solar elevations are checked by `checks/studies.cjs`.

The offshore reef now reflects incoming skylight and sunlight filtered through the solar column. A local vertical depth estimate sets the attenuation of the bottom and the contribution from water scatter. The shelf beyond the last mesh row continues at a fixed slope. The sea has no constant source of its own. The paintings share [one treatment of unresolved waves](common.md#light). For a below-horizon sun the island's off-camera solar path from the seat is blocked. The direct illumination of each elevated atmospheric sample is still decided at that sample. A zero-light test constrains this approximation but cannot establish general radiometric accuracy.
