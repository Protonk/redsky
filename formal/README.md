# What reaches the next cell?

[When the brush says zero](../docs/correspondence.md) follows the hypotheses into the numerical clients. [Build both examples](../examples/borrow/README.md) in a separate Lake project.

[Red Sky](../README.md) · [The water study](https://protonk.github.io/redsky/studies/#water)

The [Lean library](../lean/README.md) builds with `lake build`. [Afterimage](../examples/lean/Afterimage.lean) imports the window theorem to calculate when two films can be told apart.

Start with `RedSky.hidden` in [Face.lean](../lean/RedSky/Water/Face.lean). On a single face between wet cells, two initial profiles agree in the two layer averages and in kinetic energy. The theorem gives conditions under which the next receiving heights differ. The example immediately below it is the one on the [front page](https://protonk.github.io/redsky/#lean).

The column motion comes from [A pulso](https://github.com/Protonk/a-pulso/tree/f1e2d3f/examples/Water). The [release experiment](../docs/studies.md#ii--an-extra-cosine) follows the difference into light and paint. Those later observations depend on the numerical model, the renderer and the hand.

## In the basin

In [Face.lean](../lean/RedSky/Water/Face.lean), `detects` concerns a change to the initial contrast at fixed mean. `signal` gives the resulting difference in receiving height without subtracting two nearby heights. `separates` gives a sufficient margin for two approximate readings to remain distinct. You must supply absolute errors for the two readings. These real statements give no error guarantee for JavaScript. The [paired trials](../docs/precision.md) measure how often the two recorded heights agree.

* [Work.lean](../lean/RedSky/Water/Work.lean) accounts for [wind, mixing and pressure](../docs/columns.md) on the closed graph of wet cells.
* [Direction.lean](../lean/RedSky/Water/Direction.lean) asks [which way the water moves](../docs/columns.md#does-the-water-go-the-right-way) when measurements of energy alone are ambiguous.
* [SurfaceTrace.lean](../lean/RedSky/Water/SurfaceTrace.lean) uses `APulso.HeatMoments.unique` to recover the three amplitudes from exact signed surface velocity on any open interval of a single coast.
* [Windows.lean](../lean/RedSky/Water/Windows.lean) proves that [three signed averages suffice](../docs/coasts.md#two-readings-of-still-water) on a single three-mode coast at fixed window width. Any two can miss a moving column.
* [Turn.lean](../lean/RedSky/Water/Turn.lean) integrates both directions for the two profiles in A pulso §2.3. Their initial layer readings and energy agree. Only one travels both ways.
* [Travel.lean](../lean/RedSky/Water/Travel.lean) connects the depth-weighted endpoint to `Freeboard.coast`, factors the velocity for sign tests and integrates the signed surface reading over [one coast](../docs/coasts.md) including the hidden fifth mode. [EmitCoast.lean](EmitCoast.lean) interprets the same arithmetic as JavaScript for the pool and Soundings.
* [Transport.lean](../lean/RedSky/Water/Transport.lean) follows [a passive tracer](../docs/pollen.md) through successive exchanges.

## Across an optical interface

[Refraction.lean](../lean/RedSky/Light/Refraction.lean) uses the same [transport lemma](../lean/RedSky/Water/Transport.lean) as pollen. Count absorption and escape as destinations. `Optics.inventory` accounts for repeated transfers with a changing source. A separate result concerns one flat face. Partition the coordinate $p=n\sin\theta$ on each side. Give each overlapping pair a common nonnegative transmission weight bounded in aggregate by each bin’s width. The reflected fraction stays in its original angular bin. `Interface.balance` conserves flux and `equilibrium` preserves a uniform density per unit $p$. A water bin without overlap returns all its light.

[Sluggish light](../docs/sluggish.md) puts this interface between air and water in a section of The Ledge Below. [The numerical test](../checks/refraction.mjs) checks the weights produced by [the interval calculation](../site/lib/light/refraction.js). The proof assumes their bounds and reciprocity. It does not derive Fresnel transmission, establish reciprocity for tilted faces, or certify floating point.

[Immersion.lean](../lean/RedSky/Light/Immersion.lean) treats one band of light between a diffuse bed and a water surface. Given nonnegative coefficients for light from above and light returned to the bed, together at most one and with some escape, the repeated exchange has a unique fixed point. Its response lies between zero and the rock's reflectance. A white bed and a lossless interface preserve uniform illumination. `Cavity.residual` gives the exact remainder after any number of steps. [The test](../checks/immersion.mjs) checks the numerical angular integrals separately.

[Grain.lean](../lean/RedSky/Light/Grain.lean) starts one step earlier, with the reflectance of the stone itself. In one band of an opaque layer, `inverse` recovers the absorption to scattering ratio. At fixed absorption, `darker` gives a strict drop in reflectance when scattering falls, excluding black and white. `scatter_bounds` checks the range of the [pore model](../site/lib/light/immersion.js). How much scattering belongs to the grain interfaces is an assumption of [One seam](../docs/seam.md#the-calculation).

[PlanarLens.lean](../lean/RedSky/Light/PlanarLens.lean) follows a ray from eye to bed through a flat water surface. `snell` checks the refracted slope. For a horizontal bed, `flat` orders the radial and transverse distances covered per unit of viewing slope. Both are smaller than in air. `varying` includes a change of depth along the mark. The [measured span](../docs/seam.md#what-got-bigger) also depends on the camera and the shape of the rock.

[Lip.lean](../lean/RedSky/Light/Lip.lean) compares two paths in the same vertical section from a point on a bed to an eye. One goes straight. The other obeys Snell's law at a flat surface, with the larger index below. Given the crossing, `Crossing.gain` gives the triangular difference in height between the paths. `Crossing.preserves` says that any intervening height field cleared by the straight path is also cleared by the bent path. Visibility here means geometric clearance. The result says nothing about how much of the light reaches the eye. It assumes a crossing and leaves its numerical construction, the terrain and the moving surface to [Study VII](../docs/seam.md).

[Cut.lean](../lean/RedSky/Light/Cut.lean) composes two-sided boundary relations. `Cut.move` proves associativity, `Cut.insert` the empty interface law and `Cut.interface` uniqueness of the two diffuse streams given a nonzero denominator. `Cut.subdivide` covers a segment with fixed source. [Scattering.lean](../lean/RedSky/Light/Scattering.lean) gives positivity, conservation and bounds for a reciprocal normalised redistribution in equal solid angles. The [coastal light calculation](../docs/cut.md#move-the-cut) tests the choice of discretization separately.

## At the exchange

[Packets.lean](../lean/RedSky/Observation/Packets.lean) treats a scalar reading on finitely many binary choices. Reversing an ignored choice pairs equal readings with opposite weights. In `lower_order` each summand may ignore a different choice. With three choices this covers all sums of pair effects in [the eighth studio](../docs/eighth.md#reading-the-archive). For any number of choices `least` and `attain` give the best uniform error among fits with zero alternating sum. The proof allows signed fits outside the display gamut.

[Waiting.lean](../lean/RedSky/Observation/Waiting.lean) compares [sets of attainable distances](../docs/waiting.md). If a later test can be prefixed by a common wait, `paid` charges for that wait and `free` gives monotonicity at fixed budget when waiting costs nothing. The observer, costs and ability to prefix a test must be justified for each use. `opportunity` intersects a closed waiting allowance with the open [pressure window](../lean/RedSky/Oil/Return.lean). `clock` tests the first permitted tick strictly beyond the left endpoint.

## On the brush

Run `sh formal/check.sh --painters` to check the Hours, Credit and Reading reader examples without rebuilding the water calculation. This mode does not check Offers.lean.

[Reading.lean](../lean/RedSky/Workshop/Reading.lean) models one colour channel between resets. Splitting a reading into two of the same value preserves sum and weight. An empty memory gives the original aim. For bounded values and aim, the new offer has positive denominator and stays in bounds. [Reading the gallery](../checks/reading-lean.mjs) takes actual decisions from each of the three recordings. It checks all three channels at accepted services after zero, one and two unit-length misses. These 27 cases have exact binary representations. The proof concerns natural weights. Diagonal travel, floating-point accumulation, the choice of wells and any judgement of the resulting colour remain outside it.

[Offers.lean](../lean/RedSky/Workshop/Offers.lean) asks what that channel can learn from a positive real weight common to every miss in a look. The factor cancels when the brush remembers just one look. For two looks, `agree_iff` identifies precisely when changing their relative weights changes the request. [The control](https://github.com/Protonk/paddlewheel/blob/main/experiments/paper/windows.mjs) also tries a zero weight, which disables an otherwise empty register. [The replay](https://github.com/Protonk/paddlewheel/blob/main/experiments/paper/remember.mjs) measures which looks meet at a service and follows the numerical requests into oil.

In the same file, `closer_iff` treats squared distance to the brush load as a quadratic along the line from aim to memory. At a quarter share the projection of the load onto that line must lie more than one eighth of the way towards the memory for distance to decrease. This is an identity in the real coefficients of the quadratic. The thresholds, quantity on the brush, choice of wells and time to start are questions for the [service experiment](https://github.com/Protonk/paddlewheel/blob/main/experiments/paper/service.mjs).

[Hours.lean](../lean/RedSky/Workshop/Hours.lean) counts occupied places between changes in the workshop. Time is measured in whole ticks of any fixed size. Given nonnegative counts of brushes in service, flight and contact that fit the available places, `inventory` accounts for all available time, including idle places. `cut` permits a measurement during an unfinished operation. `no_banking` bounds what can still be done after an idle interval. This needs only Lean core. The proof assumes the counts fit. The [executable test](../checks/hours.mjs) independently sums individual durations across exposure boundaries and checks the scheduler's counts.

[Credit.lean](../lean/RedSky/Workshop/Credit.lean) keeps each brush's saved time or debt signed across cuts. `local_funding_bound` bounds an agent's work by fresh time, brought balance and grant, less what it carries out, within a stated tolerance. `overspend_is_debt` says a local overrun larger than two tolerances forces negative carry when idle and outgoing grants remain within their bounds. `aggregate_accounting` sums the accounts. `grants_cancel` says paired time grants change who can spend time without changing the room total. These statements assume the supplied interval accounts. They do not establish that a target is reachable or that the JavaScript chose the correct account entries.

In [Hours.lean](../lean/RedSky/Workshop/Hours.lean), `same_budget` characterizes one family of [painter comparisons](../docs/compare.md). Give a painter `r` times as long and one place per group of `r` brushes, counting the last partial group. For every positive integer `r` the allowance is unchanged exactly when `r` divides the brush count. Otherwise `allowance_bounds` limits the excess to fewer than `r` places at the original rate. The [reader test](../checks/compare-check.mjs) checks the proposal at twice the rate across brush counts from 1 through 2,304. The theorem concerns capacity. The hand can leave it idle.

[Bearing.lean](../lean/RedSky/Water/Bearing.lean) follows a vertical thread in one attained two-mode column. `attained` integrates the horizontal velocity at every depth. `tangent` differentiates that travel with respect to depth, and `stripe` computes the directional derivative of an advected dye profile. For locally parallel gradients with any nonzero signal, `axis` characterizes the directions with zero summed squared change. The [numerical check](../checks/shear.mjs) compares [the section](../site/studies/shear.js) with direct quadrature. The proof ends before sampling, finite brush width, lighting and paint.

[Yield.lean](../lean/RedSky/Oil/Yield.lean) concerns a single contact in [the oil calculation](../site/lib/oil/paint.js). At fixed positive mobile volume and spare brush capacity, `RedSky.Oil.all_pressures` characterizes what can be recovered by measuring pickup across all pressures. The response determines the free oil fraction up to saturation. `distinguish` gives a pressure interval where only one film yields. `pigment` follows one constituent onto the hairs.

[Two vermilion deposits](https://github.com/Protonk/paddlewheel/blob/main/experiments/paper/afterimage.mjs) exercise this difference with the working brush. At [the first touch after a minute away](../docs/reunion.md#the-first-touch), the hand at The Ledge Below chose a pressure inside the interval. The statements use real arithmetic and the current contact law. They make no claims about floating point, drying, the hand's choice of stroke or the colour a visitor sees. This part uses Mathlib in the same pinned environment as the basin proofs and has no dependency on Water.

## What the brush can leave

[Contact.lean](../lean/RedSky/Oil/Contact.lean) starts with a reusable fact about projection onto a real interval. Given two requested changes, their mean projected onto the interval uniquely minimizes the sum of squared misses. Using one request twice gives the ordinary nearest feasible change.

At a single contact let $L$ be the load, $R$ the spare room **before** delivery and $P$ the potential pickup at this pressure. Assume all three are nonnegative. Express them in the same volume units. If the desired net addition is $x$, the brush releases $g=\min(L,\max(0,x+P))$ and takes $\min(P,R+g)$. The extra room created by releasing paint matters.

* `RedSky.Contact.is_projection` gives the net addition as the projection of $x$ onto $[\max(-R,-P),\max(-R,L-P)]$. The interval can collapse. The result applies to any source of the three volumes, including a potential pickup larger than the brush capacity.
* `best_contact` gives the two-goal result for that exchange. It is a local optimum for those specified losses. The choice of goals, the route and the overall picture remain open.
* `sensitive` characterizes when increasing the request changes the net addition. The interval must have positive width and the requests must span some of its interior. `delivery` gives the corresponding test for the outgoing charge.
* `exchange` shows why those readings differ. With full hairs and sufficient pickup, changing the requested reduction can change the quantity exchanged at exactly zero net addition.
* `blocked` gives a sufficient condition for the primer experiment to exclude delivery. Once the set paint above the primer reaches the largest possible target here, the brush can only take. This uses the bound that pickup cannot exceed the whole mobile layer. As long as set paint stays in place, the exclusion persists.

The statements use real arithmetic. They leave the mixture, displayed colour, numerical cutoffs and future contacts to experiment.

## Between sittings

[Binding.lean](../lean/RedSky/Oil/Binding.lean) treats exponential decay followed by immobilization at a cutoff. It can be used independently of the brush. `rest_add` gives the same final free amount for two successive rests as for one combined rest, at a fixed rate with no intervening contact. It says nothing about floating point or the date a sampled calculation first records the layer as set.

[Return.lean](../lean/RedSky/Oil/Return.lean) imports Binding and Yield. For two specimens with initial free amounts $0 < a < b$, fixed positive rate $k$, common positive mobile volume $h$, positive room on the brush and a common cutoff $0 < c < 0.35h$, `RedSky.Oil.window` gives **exactly** the times when some common pressure will lift paint from the second specimen and none from the first.

$$
\frac{\log(a/(0.35h))}{k} < t < \frac{\log(b/c)}{k}.
$$

The earlier endpoint is excluded because both mixtures are still saturated there. At the later endpoint both have set. Use only nonnegative times for a rest. The model takes $c$ to be five percent of the total oil. The theorem allows any cutoff in the stated range.

In particular, `wait_and_test` starts with two saturated films whose pickup **amounts** agree under every immediate pressure test. A common wait can make a single contact distinguish them. The theorem compares independent copies, with no earlier probes. A test can itself disturb the specimen.

Run [the test card experiment](../checks/card.mjs) with `node checks/card.mjs`. Two identical 50 nL rose madder deposits are laid down a minute apart. Their window opens about 41.37 seconds after the second deposit and closes at 903.63 seconds. At 60 seconds, pressure 0.10 carries 1.09 nL from the younger charge to the test card and nothing from the older one. The four controls compare sighted and blind readings on a fork or live parent. This is an example in the working contact model. The constants are studio choices.

The [check script](check.sh) builds the library in the pinned Lake environment and compiles the upstream printer in a temporary directory.

## A question for A pulso

[WorkWindow.lean](../lean/RedSky/Air/WorkWindow.lean) asks [how recently a row did positive work](../docs/work-window.md). The result concerns a hypothetical finite endpoint of the unforced periodic flow. The link to the basin is the choice of what to measure over time.

The [painter comparison check](../checks/compare-hours.mjs) runs a one-brush pulse and a 384-brush passage at two and three looks per exposure. It emits Lean examples from the reported places, ticks and comparison verdicts. The check uses `same_budget` to decide equality by divisibility in those four cases.

For the [second Ledge exposure](../docs/sittings/credit.md) the comparison check rescales actual fractional tick readings by 2⁵². `draws_credit` proves that spending beyond the new allowance by at least the balance tolerance consumes credit. `outside_capacity` excludes a schedule of workshop spans at the reported capacity.

[instrument-lean.mjs](../checks/instrument-lean.mjs) replays the four rose exposures. It reads each brush's spent time and signed credit at every cut, checks the per-brush accounts against the reader's aggregate interval readings, and checks the first stroke's debt and the target grant to its neighbour. The recipient pays for its own journey. No brush receives time from another. The examples scale fractional ticks by 2⁵² and allow the reader's one-tick closure tolerance. They do not prove that a site was physically reachable or certify the JavaScript counter implementation.

[Check the statements and compare the generated JavaScript](../docs/studio.md#lean) with the pinned A pulso sources.
