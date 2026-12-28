# Oil in the workshop

## First measurements

The [Hyperspectral Oil Paint and Painting Dataset](https://doi.org/10.17605/OSF.IO/PGN28) by Ruben Wiersma (2025) includes paintouts made by Wiersma and Mane van Veldhuizen, captured by Wiersma and Matthias Alfeld. The [preparation notes](https://github.com/rubenwiersma/painting_tools#frequently-asked-questions) describe cooked linseed oil, a 200 μm draw bar, two grounds and tints with titanium white. The dataset carries [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). Keep the source measurements separate from the browser application. The numerical summary below is derived from that dataset under the same license.

Download [the reflectance CSV](https://files.osf.io/v1/resources/pgn28/providers/osfstorage/684a92d0dd46e7ce31a4dc69) locally and run `node experiments/paintouts.mjs /path/to/paintouts_reflectance.csv`. The program checks the source digest. It uses the wavelength headings directly.

At each of 92 wavelengths from 420 to 690 nm take the pure paint and titanium white reflectances as opaque limits, converting each to $K/S=(1-R)^2/(2R)$. Use the near-equal mixture to estimate the ratio of the two scattering strengths. Predict the reserved tint at file fraction 0.33. Use the file fractions as paint weights. The two grounds are fitted separately. The test is sensitive to finite opacity and errors in the stated concentrations.

| Dried paint on black | Mean absolute reflectance error with equal scattering | With fitted scattering |
| --- | ---: | ---: |
| Bone black | 0.1698 | 0.0079 |
| French Ochre 40030 | 0.2790 | 0.0541 |
| French Ochre JALS 40060 | 0.2955 | 0.0208 |
| Red lake | 0.3104 | 0.0305 |

Scattering strength has predictive consequences here. The two ochres have quite different residuals. Neither the modern titanium white nor the paint weights in the CSV directly calibrate the lead white and pigment volumes in Red Sky. Cross-ground fits, a measured palette at several thicknesses and a specified viewing illuminant are still needed.

## What travels

[The box](../site/box.js) contains 171 starter mixtures of the eight studio pigments. Each pile is cut with measured portions of flake white before any observation. The initial recipes and number of wells are choices. A hand can choose a nearby pile by its current diffuse colour, return some of a dirty charge, keep a charge or dilute the contamination by dipping again. Incoming fresh paint uses that well's original recipe. Returns stay mixed. No requested RGB value is converted directly to a fresh recipe here.

A head has a capacity of 0.4 μL. A wipe returns 96.5% of its charge to a nearby well, with oil and pigment in their actual proportions. A hand continuing with its old charge pays 8 ms for lift, a dip costs 25 ms and a wipe adds 20 ms. These heads park their unused loads under seal between strokes. Sealed wells and parked loads keep their free oil. Movement between wells is included in service time. A limited stock that cannot provide one constituent cannot replenish that mixture. Each ledger separately balances eight pigments and oil, including all charges still on the heads.

[The canvas](../site/oil.js) uses the historical contact rule and finite layer calculation. A site covers 1 mm². Its height is retained as the sum of the set and mobile volumes in units of a 50 μm coat. The oblique reading uses the centred slope in physical units with a fixed light bearing. No height is inferred from the old display alpha.

For mobile thickness $h$ in coat units, binder volume fraction $b$ and studio temperature $T$ in °C, the time constant in accelerated oil seconds is

$$
140\,2^{(20-T)/12}\,d\,(0.5+0.5\sqrt h)\,(0.64+b).
$$

Here $d$ is the pigment-volume-weighted drying coefficient. Free oil decays exponentially and becomes bound oil. At 5% free the remaining mixture sets in place and becomes the next diffuse backing. Drying, oil demand and temperature coefficients are assumptions. This model transports paint by contact. It omits spontaneous flow, skin cracking and shrinkage. Run `node experiments/oil.mjs` to check the two equal greys under white, thin paint over different grounds, height beyond one coat, timing and inventory.

## Looking again

[Try firline](https://protonk.github.io/redsky/firline/?hand=looking) or [try the island](https://protonk.github.io/redsky/monkeys-birthday/?hand=looking). Keep the screen quiet. Add `&dev&paused` for the console, `&rake=6` for oblique display and `&room=14` for a cooler studio. Room temperature is a studio parameter independent of the landscape. `hand=historical` and `hand=transfer` retain the two instruments from the clearing. A, B and C still specify material supply and persistence independently of these policies.

[Attention](../site/attention.js) receives neither a world nor its components. At the easel it can see the current diffuse face in display counts and the signed slope along one bearing. This is a local reading before the display kernel spreads deposits across neighbours. It knows the contents of its own wells. It gets a transfer receipt from contact and has no lookup of the canvas's constituent arrays. The contact mechanics read the local mixture to implement yield and uptake.

A remembered target gives 77% weight to the current brush sample, the rest to light remembered with an 18 s decay. A discrepancy above 13 summed counts can invite work. Ridges increase this cost. A large change on either side can recall the hand early. Consecutive failures increase pressure and the interval before another attempt. A hand can leave a passage alone. There is no requirement to converge on a target and no explicit representation of future subjects.

The nearest wet pile and an optional second pile provide the colour. A projection in observed colour nominates a partner, followed by trial tints using the actual pigment proportions in the box. Cuts of 1/8, 1/4, 1/2 or 3/4 cost another 18 ms if used. The choice is a prediction about the dip. The actual stroke inherits dirt, stock limits and the reactions of the surface. The painter has no complete model of future glazes. A continuing hand can lay a thin veil, lift mobile paint by pressing, or cover a set film. Stroke pressure and the desired mobile thickness respond to the discrepancy. It cannot cut through a set coat.

The [studio](../site/studio.js) builds B and C from five real pre-visitor exposures over the last third of a second. For these studies we let the oil age for an extra 344, 182 and 78 oil seconds between exposures. Each long rest is followed by 1.2 s of application. The first lay-in has a separate measured preparation allowance as in the older painter. There are about 608 seconds on the oil clock at arrival. This is compressed studio work on a few glimpses, with no claim of ten minutes of prior sky observation. A starts fresh on each exposure. Resize discards the working surface. Its replacement at the current light has no earlier exposures.

The instant, locked and slow meters use the same spatial log-average. The locked meter retains the first key. The slow meter adapts the logarithm of exposure toward the new reading with a 480 s time constant on the paint clock. Try `&meter=locked` or `&meter=slow`. The optical buffer is still linear before metering. A tape comparison starts a separate set of canvases at its first recorded light. It never fabricates missing preparatory frames.

With the agent interface open, `redsky.deposit(x,y)` examines a site in brush coordinates from the lower left. The readings include volumes, time of setting, observed colour at last attempt, intended colour, recent light and distinct attempt and transfer times. These diagnostics go to the investigator alone. Use `redsky.painter.film.account()` for charges, elapsed time, service and inventory. The counter for consecutive misses saturates at six.

Run `node experiments/attention.mjs` for a controlled defacement. In steady grey light the undamaged canvas received zero further visits in six seconds. The defaced one received six contacts. Its first channel at the damaged site went from 45 to 119. The historical policy never came back. This test asks whether the mark changes subsequent work. Run `node experiments/pages.mjs` and `node experiments/sitting.cjs` with Playwright WebKit for a paired replay, ledger and A/B/C check. Set `STILLS` to an output directory and `TIMES=5,120` for longer observation. Use `ENGINE=chromium` for the alternate engine.

## Following light

[The studio brush](../site/following.js) now takes a short look across several exposures before choosing its next stroke. Compare [following](https://protonk.github.io/redsky/firline/?studio) and [looking](https://protonk.github.io/redsky/firline/?studio&hand=looking) at the same sea rate. Both have the same five preparatory exposures, paint and loaded brushes at arrival. A fresh canvas on every exposure (A) has no opportunity to build this memory.

For B and C the hand integrates each metered RGB sample with a 0.45 s exponential time constant before making the usual 18 s comparison. The angle comes directly from the latest sample. Take brightness as 0.27 R + 0.62 G + 0.11 B in display counts. Compare it with its own preceding 0.45 s mean. A neighbour remembers such changes with a 0.22 s decay ending **one exposure earlier**. All three times use the paint clock.

A site already eligible for attention can get first consideration if its change, the change at one of its four neighbours and the correction still needed on the canvas agree in sign. The weakest must exceed two counts. Give this preference only to interior sites left alone for over 0.18 s. Divide its strength by 1 + 0.08 times the Manhattan distance in sites from the head’s last contact. The best available candidate starts the usual scan. Travel, mixing, pressure, resistance and drying still decide what actually happens. The outermost sites remain eligible for ordinary work.

These constants are choices. A broad increase in light can also recruit the hand. Fine glints may go unrecorded. The rule has no knowledge of direction in the landscape or which part of it is moving. Inspect `integratedLight`, `lightChange` and `neighbourPriority` with `redsky.deposit(x,y)` to see the observations leading into the last pass.
