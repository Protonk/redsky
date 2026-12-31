# One seam

[Study VII](https://protonk.github.io/redsky/studies/seam.html) · [The Ledge Below](https://protonk.github.io/redsky/the-ledge/) · [Studies](studies.md)

At first I thought most of the turn in the line would go away when I drained the pool. Almost all of it belongs to the rock.

![A dark seam in ochre shale bends to the left underwater and returns towards the right.](../site/studies/plates/seam.png)

Try **Drained**, then **Still**. Leave the eye centred and lower it to 27 cm. At this height I can just make out the far end of the seam under water. Take the water away and the near lip hides it.

Open **Measure three places** and the section beneath it. The straight path to the centre of C passes 20 mm inside the lip. The path through still water clears it by 37 mm. The nearer mark B is hidden either way. Removing the conjectural fractures and grains gives the same result to the nearest millimetre.

| Drained | Still | Still in oil |
| --- | --- | --- |
| ![Wet stone. A distant stripe seems to continue the stripe on the near lip.](stills/seam/low-air.jpg) | ![Still water. Beyond the lip a faint darker mark appears through the reflected sky.](stills/seam/low-still.jpg) | ![The low view in oil. A trace of violet in the grey.](stills/seam/low-oil.jpg) |

This is a close view from a new seat. The paintings keep their shared optics, meter and hand.

## Where the survey lost a line

Leave the eye at 73 cm, the clock at zero and the surface on **Ripples**. Under **Change the rock or the water** compare the two versions of **Original beds**. Neither has the added fractures or mineral flecks.

| Colour every 5 mm | Colour from the painting's survey |
| --- | --- |
| ![A continuous winding dark bed, seen through the surface.](stills/seam/beds.jpg) | ![The bed breaks into separated dark patches and disappears in the distance.](stills/seam/coarse.jpg) |

The same triangular mesh, water, sky, eye and exposure produced these two pictures. In the right one we read the actual colour chart under the painting's pool, with its 31.25 × 25 mm spacing and bilinear reconstruction. This isolates spatial sampling and colour quantisation from changes in relief. The painting also uses coarser heights, a more distant seat and different near optics.

| Cut | Continuous rock | Painting's chart | Arriving light, fine colour | Arriving light, coarse colour |
| --- | ---: | ---: | ---: | ---: |
| A | 90% | 70% | 91% | 70% |
| B | 89% | 36% | 62% | 29% |
| C | 84% | −1% | 50% | −1% |

The first two columns measure the contrast of the dry reflectance itself on the ground, before illumination, water or projection. The last two measure the incident light projected into the close view, using the two sources of colour. At C the coarse samples miss the dark centre well enough to reverse the sign. A brush could connect the broken line by inference. We would be asking it to supply evidence the survey threw away.

## What got bigger

The middle cut at the upper seat in WebKit, with the same exposure throughout. These readings use the opening survey with the finer grains. The last three columns measure contrast at the same places on the stone.

| Condition | Span of 70 mm | Area relative to air | Incident light | Screen | Oil |
| --- | ---: | ---: | ---: | ---: | ---: |
| Dry | 46.8 px | 1.00 | 94% | 60% | 64% |
| Drained | 46.8 px | 1.00 | 95% | 66% | 70% |
| Still | 48.2 px | 1.08 | 69% | 32% | 30% |
| Ripples | 48.2 px | 1.08 | 69% | 32% | 31% |

Filling the pool makes this patch larger while the line loses over half its contrast on the screen. At the low seat the far cut has **no dry comparison**. In still water its contrast is 18% in the light and about 5% in both depictions. The water makes a piece of the world visible which the brush can very nearly lose.

The cuts are fixed in [world coordinates](../site/studies/marks.js). The two flanks are 35 mm either side of the middle in plan. Each reading averages a disc of radius 5 mm in plan. Span joins the two image centroids. Area counts pixels looking at a 25 mm square about the middle with a 5 mm linear taper centred on each edge. This includes foreshortening and occlusion. Only compare areas at the same seat. A missing mark costs the whole reading. Losing a mark in the air view costs the area comparison.

Contrast is $(F-C)/(F+C)$ with $F$ the mean of the two flanks and $C$ the centre. We use the brush's grey weights on linear light first, then separately on the displayed RGB codes. The latter is sensitive to the meter and the display curve. The readings describe this instrument. They cannot tell us whether someone sees through the water.

## Moving the water and moving the eye

In the still pool the centre of C appeared about 16 pixels higher than in the drained pool. Moving the eye from −32.5 to +32.5 mm at 73 cm shifted A left 12.5 pixels and C right 8 pixels. Those directions are relative to a fixed point on the water plane. Much of the separation is ordinary parallax. With the pool drained C moved right 9.6 pixels.

I then left the eye centred and followed the same three discs at each of 150 exposures. During those ten seconds of ripples C ranged over 1.2 pixels horizontally and 0.7 vertically. The changes at B were a tenth of a pixel or less, and A stayed put. These are ranges of sampled image centroids, subject to pixel counting error. The small movement around B is hard to see. The moment of fog held in the sky gives the eye very little to follow in reflection.

![After ten seconds of the moving water and continuing oil the dark seam survives, with much of the loose grain gone.](stills/seam/ten.jpg)

This gives us two different questions for a viewing. Can someone continue the dark line through the pool? Can they tell where the surface is when the stone gives them so much to follow? Neither requires identifying the marks.

## The calculation

* **Rock.** [The Ledge Below](../site/ledge.js) supplies one height and material function. The [close survey](../site/studies/lens.js) covers 2.4 m on a side with 481 × 481 samples. The opening [additional grain](../site/studies/shale.js) is a seeded hypothesis across the entire outcrop. Heights, joints and oxides follow the dipping beds before water is introduced. A finer repeat texture modulates reflectance below the mesh pitch and fades with the pixel footprint. It adds no relief. The two unweathered trials remove both additions.
* **Pores.** The drained stone retains full saturation to 15 mm above still water with an exponential tail of scale 23 mm. We hold this state when filling. The change of refractive contrast in wet grain is motivated by [Twomey, Bohren and Mergenthaler](https://opg.optica.org/ao/abstract.cfm?uri=ao-25-3-431). For this trial we assign 55% of scattering to grain interfaces with grain index 1.55. We scale that share by the change in normal reflected power as water replaces air. At saturation this leaves about 52% of the original total scattering. Hold absorption fixed and invert the opaque [Kubelka–Munk function](https://goldbook.iupac.org/terms/view/08631/plain) in each band. These are choices for the trial. We have no measurements of wet shale here.
* **Water.** [The closed pool](../site/lib/water/pool.js) evolves on its ordinary 8 cm grid at 60 steps per second, with the world at 30 and exposure at 15. After 4⅓ seconds of prehistory we hold the light from [the same recorded sky as Study VI](sluggish.md). The physical basin keeps its inventory. Draining and filling are optical comparisons with the simulation paused. Neither pumps water through the numerical boundary. Play resumes the moving pool. [A pulso's generated column motion](https://github.com/Protonk/a-pulso/tree/f1e2d3f/examples/Water) enters the face step and the accumulated signed displacement of the short waves. The [surface reconstruction](../site/gl/surface.js) is shared with the paintings. The short waves change normals only. The finer rock can change the optical waterline but cannot change this flow.
* **Light.** Estimate the visible upper hemisphere from eight horizons around each vertex. Approximate incident diffuse light by an angular mean of the recorded sky. For the bed, use the steady local exchange below. At the final crossing combine the transmitted bed with unpolarised Fresnel reflection of the recorded sky or the mirrored bank. We keep only one angular dimension of the sky, approximate the mirror by a reflected camera with one parallax correction and omit the direct solar beam. The fog is held, the air path to the eye is treated as clear and the water has no volume scattering. The two choices of attenuation use [the same three coefficients per medium as Study VI](sluggish.md). All three bands have index 1.333.
* **View.** Project the bed triangles forward. For each submerged vertex four iterations update the exit position from Snell's law and the local normal. Use the projected exit for position and an approximate apparent depth for ordering. This can fail at folds, steep wave fronts and occlusion edges. The eye follows an arc at about 85 cm radius, aimed at the same point on still water. The field narrows at lower angles to hold the far edge on the water plane. The lateral adjustment shifts the projection off axis. Span alone across different heights therefore confounds angle and framing.
* **Oil.** The [ordinary brush](../site/painter.js) gets a 960 × 540 radiance image, a reading taken once on the initial dry view and its own clock. It works on a 384 × 216 grid. A new condition or a new paused eye position starts five preparation passes of the same instant. During play the oil persists and works at every exposure, even when showing light. Switching between light and oil leaves it alone. A slow browser takes longer to show a trial. The [measurements](../site/studies/seam.js) read a separate coordinate pass after depiction. The brush gets none of the coordinates, marks or section.

### Two changes we can separate

Drain the pool and leave the pores wet. In a single band let $r$ be the dry reflectance and $s$ the fraction of scattering left. At fixed absorption the ratio $(1-r)^2/(2r)$ becomes $(1-r)^2/(2rs)$. [Grain.lean](../lean/RedSky/Light/Grain.lean) shows that for $0<r<1$ and $0<s<1$ the new reflectance is strictly lower. This part of the darkening needs no water above the rock.

Now fill the pool over a horizontal bed. Let $t$ be the tangent of the angle from vertical in air and put $q=\sqrt{n^2+(n^2-1)t^2}$ for water to air index ratio $n>1$. From an eye at height $h$ a ray reaches horizontal distance $ht+dt/q$ at depth $d$. A small change of viewing slope covers less ground than in air, so the same small mark takes up more of the view. [PlanarLens.lean](../lean/RedSky/Light/PlanarLens.lean) proves this in both directions for positive height and depth. Even still water can magnify. Along a sloping seam the change of depth contributes another term. The [span at B](#what-got-bigger) includes the actual terrain and projection.

### Light turned back down

[Sluggish light](sluggish.md) follows individual transfers over time. Here we take a steady limit for a horizontal diffuse patch, a locally parallel surface and uniform diffuse illumination. Write $r$ for the reflectance in one band, $d$ for depth, $k$ for the attenuation per metre and $T$ for Fresnel power transmission. Over the **water** hemisphere use $s=\sin^2\theta$, $\mu=\sqrt{1-s}$. The normalised projected measure is $ds$. Tabulate

$$
A=\int_0^1 T(s)e^{-kd/\mu}\,ds,\qquad
B=\int_0^1 (1-T(s))e^{-2kd/\mu}\,ds.
$$

In radiance divided by index squared, relative to the sky, the diffuse response solves $X=r(A+BX)$. Use $X=rA/(1-rB)$ and apply the final upward attenuation and directional transmission separately. [The integral](../site/lib/light/immersion.js) splits at the critical angle, uses 128 midpoints on each side and tabulates every millimetre to 400 mm. This accounts for repeated exchanges with a local bed. It loses lateral travel, focusing and returns to a different stone. The horizon factor is applied once to the local result.

[Immersion.lean](../lean/RedSky/Light/Immersion.lean) assumes nonnegative coefficients, $A+B\le 1$, $B<1$ and $0\le r\le 1$. The response is unique and bounded by $r$. A white bed with no losses gives back a uniform sky. After $m$ iterations from darkness the exact remainder is $(rB)^m X$. Separate numerical checks exercise the quadrature and the rendered view.

### The lip

Let $a$ and $b$ be the horizontal runs in water and air, $d$ depth below the surface and $h$ height of the eye. All four lengths are positive. In a vertical plane Snell's law at a flat surface gives

$$
\frac{na}{\sqrt{a^2+d^2}}=\frac{b}{\sqrt{b^2+h^2}}.
$$

For $n>1$ it follows that $bd>ah$. At the crossing the bent path is above the straight chord by $(bd-ah)/(a+b)$. The difference tapers linearly to zero at either endpoint. [Lip.lean](../lean/RedSky/Light/Lip.lean) proves this gain and preservation of a clear path over an arbitrary height field, given such a crossing. It says nothing about contrast, overhangs or a curved surface.

The [independent section](../site/studies/lip.js) solves the scalar equation by bisection. It checks both paths against the piecewise linear profile at every mesh edge, including diagonals, the crossing and waterline intersections. It can inspect the centre of C even when one of its flanks is hidden. The centred eye at 31 cm loses the direct path to that point. At 32 cm it has it again. These heights refer to this model and seat.

## Repeating the checks

* Run `node checks/immersion.mjs` for quadrature refinement, reciprocity, changes of scattering and explicit repeated returns.
* Run `node checks/lip.mjs` for the material comparison and independent section. It samples both surfaces at each centimetre of eye height and three lateral offsets, and compares the flat four-step solve with bisection at C.
* After `node tools/pages.mjs` run `node checks/seam.cjs` with Playwright. Set `ENGINE=chromium` for the other engine, `LIVE=1` for Pages or `STILLS=/tmp/seam` for the pages with measurements. `--plate` regenerates the catalogue image from source. The stills above are WebKit canvas captures. The measurements precede JPEG compression. Expect small differences in pixel coverage and oil between browsers.
* Run [the Lean check](../formal/check.sh) with a clean checkout of [the pinned A pulso revision](../formal/a-pulso.rev). It also compares the emitted water modules with the vendored copies.

The shader extraction left the public water program byte for byte unchanged. WebKit opening captures at 1120 × 700 for Firline, Monkey’s birthday and The Ledge Below in light and in oil each matched the corresponding earlier PNG. None of the measurements above depend on giving the three paintings different rules.
