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
