# Oil in the workshop

## First measurements

The [Hyperspectral Oil Paint and Painting Dataset](https://doi.org/10.17605/OSF.IO/PGN28) by Ruben Wiersma (2025) includes paintouts made by Wiersma and Mane van Veldhuizen, captured by Wiersma and Matthias Alfeld. The [preparation notes](https://github.com/rubenwiersma/painting_tools#frequently-asked-questions) describe cooked linseed oil, a 200 μm draw bar, two grounds and tints with titanium white. The dataset carries [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). Keep the source measurements separate from the browser application. The numerical summary below is derived from that dataset under the same licence.

Download [the reflectance CSV](https://files.osf.io/v1/resources/pgn28/providers/osfstorage/684a92d0dd46e7ce31a4dc69) locally and run `node checks/paintouts.mjs /path/to/paintouts_reflectance.csv`. The program checks the source digest. It uses the wavelength headings directly.

At each of 92 wavelengths from 420 to 690 nm take the pure paint and titanium white reflectances as opaque limits, converting each to $K/S=(1-R)^2/(2R)$. Use the near-equal mixture to estimate the ratio of the two scattering strengths. Predict the reserved tint at file fraction 0.33. Use the file fractions as paint weights. The two grounds are fitted separately. The test is sensitive to finite opacity and errors in the stated concentrations.

| Dried paint on black | Mean absolute reflectance error with equal scattering | With fitted scattering |
| --- | ---: | ---: |
| Bone black | 0.1698 | 0.0079 |
| French Ochre 40030 | 0.2790 | 0.0541 |
| French Ochre JALS 40060 | 0.2955 | 0.0208 |
| Red lake | 0.3104 | 0.0305 |

Scattering strength has predictive consequences here. The two ochres have quite different residuals. Neither the modern titanium white nor the paint weights in the CSV directly calibrate the lead white and pigment volumes in Red Sky. Cross-ground fits, a measured palette at several thicknesses and a specified viewing illuminant are still needed.

## What travels

[The box](../site/lib/hand/box.js) contains 171 starter mixtures of the eight studio pigments. Each pile is cut with measured portions of flake white before any observation. The initial recipes and number of wells are choices. A hand can choose a nearby pile by its current diffuse colour, return some of a dirty charge, keep a charge or dilute the contamination by dipping again. Incoming fresh paint uses that well's original recipe. Returns stay mixed. No requested RGB value is converted directly to a fresh recipe here.

A head has a capacity of 0.4 μL. A wipe returns 96.5% of its charge to a nearby well, with oil and pigment in their actual proportions. A hand continuing with its old charge pays 8 ms for lift, a dip costs 25 ms and a wipe adds 20 ms. These heads park their unused loads under seal between strokes. Sealed wells and parked loads keep their free oil. Movement between wells is included in service time. A limited stock that cannot provide one constituent cannot replenish that mixture. Each ledger separately balances eight pigments and oil, including all charges still on the heads.

[The canvas](../site/lib/oil/oil.js) uses the historical contact rule and finite layer calculation. A site covers 1 mm². Its height is retained as the sum of the set and mobile volumes in units of a 50 μm coat. The oblique reading uses the centred slope in physical units with a fixed light bearing. No height is inferred from the old display alpha.

For mobile thickness $h$ in coat units, binder volume fraction $b$ and studio temperature $T$ in °C, the time constant in accelerated oil seconds is

$$
140\,2^{(20-T)/12}\,d\,(0.5+0.5\sqrt h)\,(0.64+b).
$$

Here $d$ is the pigment-volume-weighted drying coefficient. Free oil decays exponentially and becomes bound oil. At 5% free the remaining mixture sets in place and becomes the next diffuse backing. Drying, oil demand and temperature coefficients are assumptions. This model transports paint by contact. It omits spontaneous flow, skin cracking and shrinkage. Run `node checks/oil.mjs` to check the two equal greys under white, thin paint over different grounds, height beyond one coat, timing and inventory.

## Looking again

[Try firline](https://protonk.github.io/redsky/firline/?hand=looking) or [try the island](https://protonk.github.io/redsky/monkeys-birthday/?hand=looking). Keep the screen quiet. Add `&dev&paused` for the console, `&rake=6` for oblique display and `&room=14` for a cooler studio. Room temperature is a studio parameter independent of the landscape. `hand=historical` and `hand=transfer` retain the two instruments from the clearing. A, B and C still specify material supply and persistence independently of these policies.

[Attention](../site/lib/hand/attention.js) receives neither a world nor its components. At the easel it can see the current diffuse face in display counts and the signed slope along one bearing. This is a local reading before the display kernel spreads deposits across neighbours. It knows the contents of its own wells. It gets a transfer receipt from contact and has no lookup of the canvas's constituent arrays. The contact mechanics read the local mixture to implement yield and uptake.

A remembered target gives 77% weight to the current brush sample, the rest to light remembered with an 18 s decay. A discrepancy above 13 summed counts can invite work. Ridges increase this cost. A large change on either side can recall the hand early. Consecutive failures increase pressure and the interval before another attempt. A hand can leave a passage alone. There is no requirement to converge on a target and no explicit representation of future subjects.

The nearest wet pile and an optional second pile provide the colour. A projection in observed colour nominates a partner, followed by trial tints using the actual pigment proportions in the box. Cuts of 1/8, 1/4, 1/2 or 3/4 cost another 18 ms if used. The choice is a prediction about the dip. The actual stroke inherits dirt, stock limits and the reactions of the surface. The painter has no complete model of future glazes. A continuing hand can lay a thin veil, lift mobile paint by pressing, or cover a set film. Stroke pressure and the desired mobile thickness respond to the discrepancy. It cannot cut through a set coat.

The [studio](../site/lib/studio/studio.js) builds B and C from five real pre-visitor exposures over the last third of a second. For these studies we let the oil age for an extra 344, 182 and 78 oil seconds between exposures. Each long rest is followed by 1.2 s of application. The first lay-in has a separate measured preparation allowance as in the older painter. There are about 608 seconds on the oil clock at arrival. This is compressed studio work on a few glimpses, with no claim of ten minutes of prior sky observation. A starts fresh on each exposure. Resize discards the working surface. Its replacement at the current light has no earlier exposures.

The instant, locked and slow meters use the same spatial log-average. The locked meter retains the first key. The slow meter adapts the logarithm of exposure toward the new reading with a 480 s time constant on the paint clock. Try `&meter=locked` or `&meter=slow`. The optical buffer is still linear before metering. A tape comparison starts a separate set of canvases at its first recorded light. It never fabricates missing preparatory frames.

With the agent interface open, `redsky.deposit(x,y)` examines a site in brush coordinates from the lower left. The readings include volumes, time of setting, observed colour at last attempt, intended colour, recent light and distinct attempt and transfer times. These diagnostics go to the investigator alone. Use `redsky.painter.film.account()` for charges, elapsed time, service and inventory. The counter for consecutive misses saturates at six.

Run `node checks/attention.mjs` for a controlled defacement. In steady grey light the undamaged canvas received zero further visits in six seconds. The defaced one received six contacts. Its first channel at the damaged site went from 45 to 119. The historical policy never came back. This test asks whether the mark changes subsequent work. Use `node tools/pages.mjs` then `node checks/instruments.cjs --strict` in Playwright WebKit to check replay, the three hands and the oil account. See [the seven views](looking.md) for a longer observation.

## Following light

[The studio brush](../site/lib/hand/following.js) now takes a short look across several exposures before choosing its next stroke. Compare [following](https://protonk.github.io/redsky/firline/?studio) and [looking](https://protonk.github.io/redsky/firline/?studio&hand=looking) at the same sea rate. Both have the same five preparatory exposures, paint and loaded brushes at arrival. A fresh canvas on every exposure (A) has no opportunity to build this memory.

For B and C the hand integrates each metered RGB sample with a 0.45 s exponential time constant before making the usual 18 s comparison. The angle comes directly from the latest sample. Take brightness as 0.27 R + 0.62 G + 0.11 B in display counts. Compare it with its own preceding 0.45 s mean. A neighbour remembers such changes with a 0.22 s decay ending **one exposure earlier**. All three times use the paint clock.

A site already eligible for attention can get first consideration if its change, the change at one of its four neighbours and the correction still needed on the canvas agree in sign. The weakest must exceed two counts. Give this preference only to interior sites left alone for over 0.18 s. Divide its strength by 1 + 0.08 times the Manhattan distance in sites from the head’s last contact. The best available candidate starts the usual scan. Travel, mixing, pressure, resistance and drying still decide what actually happens. The outermost sites remain eligible for ordinary work.

These constants are choices. A broad increase in light can also recruit the hand. Fine glints may go unrecorded. The rule has no knowledge of direction in the landscape or which part of it is moving. Inspect `integratedLight`, `lightChange` and `neighbourPriority` with `redsky.deposit(x,y)` to see the observations leading into the last pass.

### A minute off firline

How often does a large change appear alone? Can a change still be followed toward the shore? The [comparison](https://github.com/Protonk/redsky/blob/14225d4203fbdff8d3b7683ef350bf54a9bf71f1/experiments/sea.cjs) gives two persistent studio brushes the same samples at every exposure, including preparation. Each sea rate gets its own world. This is a test of paint before the display kernel. The rectangle belongs entirely to the measurement.

[Follow one wave](bundle.md#where-the-crossing-fades) through today's hand. The earlier rate comparison used the following measure of change.

In a 960 × 600 view, count changes across sites x = 162–265 and y = 65–79 from the lower left of the 332 × 207 brush grid. These sit between the headland and the right rocks. Take 900 transitions from second 5 to second 65. A large change is at least 12 summed absolute RGB counts. An isolated change has no such change at any of its eight neighbours on the same, preceding or following exposure. Keep a margin for this test on all sides and in time. The threshold is an investigative choice.

For travel, compare how well brightness predicts the adjacent row toward shore with how well it predicts the adjacent row toward the horizon. Wait about 0.2 **sea** seconds, three exposures at 1× or nine at 0.35×. Average groups of four sites horizontally. In each 20 s window remove the time mean of each bin and the change common to its entire column at each exposure. Subtract the two normalised correlations, shoreward minus seaward. A positive value favours travel toward us. Each row gives the three windows in order. This measures one direction at one lag. It cannot measure how fast a particular crest appears to a visitor.

| Seed | Sea | Brush | Large | Isolated | Travel in light | Travel in paint |
|---|---:|---|---:|---:|---|---|
| 61 | 1 | looking | 3,858 | 2,050 | .831, .728, .818 | .005, −.014, −.023 |
| 61 | 1 | following | 1,214 | 594 | .831, .728, .818 | .032, .042, .001 |
| 61 | .35 | looking | 3,706 | 1,998 | .822, .913, .771 | .053, .074, −.025 |
| 61 | .35 | following | 2,346 | 1,297 | .822, .913, .771 | .121, .148, .035 |
| 93 | 1 | looking | 4,747 | 2,376 | .805, .820, .853 | .041, .004, −.011 |
| 93 | 1 | following | 1,782 | 916 | .805, .820, .853 | .000, −.020, .002 |
| 93 | .35 | looking | 6,069 | 2,827 | .791, .846, .855 | .119, .065, .002 |
| 93 | .35 | following | 4,611 | 2,376 | .791, .846, .855 | .136, .147, .070 |

Slowing the sea by itself did little for the isolated changes at seed 61 and increased them at seed 93. At the slower rate the new hand made fewer large changes of **all** kinds. The fraction of large changes that were isolated actually went up a little. The stronger evidence for the choice is that more of the direction of travel survived in paint in all six slower windows. Much of it is still lost. A small glint can vanish during the short look.
