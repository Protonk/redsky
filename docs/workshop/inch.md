# Did the extra inch buy any blue?

*Monkey’s birthday · 31 December 2026 · [Paper IV](../../MIXING.md#iv--send-the-colour-back) · [Where we put the slip](inch-plan.md) · [Readings](inch.json)*

Yes. On the one impression for which we moved the slip, the brushes drew **5.59 nL more cobalt blue and 2.94 nL more Prussian blue**. They drew **301.73 nL less paint** altogether. Count every difference here as three inches less two.

### One look at three minutes

The stone in [the earlier oil](inch-plan.md) gave us our measure. We took a fresh sitting at the ordinary 640 × 420 seat. Just before impression 2,700 we copied the studio. We rendered the light once, sand and all. Every hand could work across the whole plate.

At 120 pixels to the inch, each inch down gives us four rows of twenty probes. Each probe takes a four by four array of samples in a 32 × 30 pixel patch. The [meter](../../site/painter.js) weights red, green and blue by 0.27, 0.62 and 0.11, adds a millionth and takes the natural logarithm at each sample. Average the sixteen logs. Average the returned probe values over the selected rows and exponentiate.

| Field from the top | Probes | Geometric mean | Exposure multiplier |
| --- | ---: | ---: | ---: |
| Two inches | 160 | 0.023102 | 18.97983 |
| Third inch alone | 80 | 0.044135 | |
| Three inches | 240 | 0.028666 | 16.14395 |
| Whole plate | 280 | 0.032030 | 14.85476 |

We gave the third inch a third of the weight in the longer reading. The [ordinary response](../../site/instrument.js) lets a quarter of the change in stops through. The brighter inch lowered the exposure across the plate. The two proposed paintings differed. We also put all fourteen rows through the strip selector. That copy agreed with the ordinary whole view in every recorded field at each check.

### The price of nothing

Pair each brush’s quoted requests in order across the two studios, starting afresh on each look. Pair paid services and contacts separately in the same way. We count brushes and sites from zero.

Brush 0 went to site 776. Its aim went from (110, 92, 68) to (109, 92, 68). The brush gave a quarter of the vote to its memory. It asked for (113.25, 95.75, 69) and (112.5, 95.75, 69). Both times it paid 8 milliseconds to keep its load. On the first press there it gave 0.8491 and 0.6233 nL respectively and lifted 0.4500 and 0.4237 nL. The pressure changed too.

The first change of service came on brush 2’s third paid visit, at site 1558. With two inches it paid 25 milliseconds to dip in well 94. It carried 23.80 nL and wanted 19.63 nL on the hairs. The brush asked for zero and received zero. With three inches it paid 8 milliseconds to go on. Each kept exactly what it brought. The two incoming loads already differed.

### Follow a full dip to the film

After seeing the accounts we went back for a pair of positive withdrawals. Take the paid visits in the order of the two-inch studio. Match the brush, visit number within that brush, destination and incoming load. Ask for different withdrawals with paint drawn on both sides and different positive deposits at the same first contact. Brush 8 on its first visit met all these conditions first.

At site 63 the brush asked for its aim both times. Both visits returned 18.8249 nL to well 94.

| Brush 8 | Two inches | Three inches |
| --- | ---: | ---: |
| Aim and request | (104, 88, 62) | (103, 88, 61) |
| Service, ms | 45 | 63 |
| Arrived on the hairs, nL | 19.5077 | 19.5077 |
| Draw from 123, nL | 12.7572 | 10.7889 |
| Draw from 121, nL | 0 | 1.5413 |
| On the hairs after service, nL | 13.4400 | 13.0129 |
| Deposit at 63, nL | 0.9195 | 0.5489 |
| Pickup at 63, nL | 0.4454 | 0.4163 |

The second order gave an eighth of the dip to well 121. The pressure and the amount wanted changed along with the recipe. This pair lets us follow an order to the film. To find what the inch bought we still have to add up all the brushes.

### What left the box

Count a withdrawal when paint passes from a well to the hairs. Count a wipe when the hairs give paint back to a well. The clock charges for the service. We add those charges across the brushes working in parallel.

| Impression 2,700 | Two inches | Three inches | Whole plate |
| --- | ---: | ---: | ---: |
| Requests priced | 2,903 | 2,864 | 2,834 |
| Services paid | 1,671 | 1,650 | 1,620 |
| Seconds paid | 47.473 | 47.646 | 47.426 |
| Positive withdrawals | 707 | 705 | 714 |
| Drawn, nL | 7,732.80 | 7,431.07 | 7,506.84 |
| Returned by wiping, nL | 7,782.01 | 7,515.58 | 7,632.54 |
| Given to film, nL | 1,024.76 | 837.38 | 861.30 |
| Lifted from film, nL | 948.75 | 923.65 | 923.79 |
| Gain on film, nL | 76.01 | −86.26 | −62.50 |

The brushes came to the cut carrying paint. They could return more than they drew. After allowing for the wipes, three inches cost the wells 35.30 nL less on balance.

| In the withdrawals | Change in nL |
| --- | ---: |
| Flake white | −45.94 |
| Ivory black | +9.11 |
| Vermilion | +0.94 |
| Yellow ochre | −158.19 |
| Rose madder | −3.88 |
| Cobalt blue | +5.59 |
| Prussian blue | +2.94 |
| Viridian | −3.76 |
| Linseed oil | −108.53 |

One studio unit covers a square millimetre to a depth of 50 µm, or 50 nL. Add the eight pigments and the oil. The tenth entry tracks free oil already counted in the ninth. For each component the change on the hairs equals draws less wipes less deposits plus pickups. The film keeps deposits less pickups, counting mobile and set paint together.

### Take the slip away

From impression 2,701 every studio had the ordinary exposure and the same proposal on each look. Each hand went on with its own brushes, wells and film. Count from the beginning of impression 2,700 throughout. The last two columns count differing sites at that instant on the 384 × 252 film.

| Time after the cut | Drawn, nL | Given, nL | Lifted, nL | Gain on film, nL | Mobile mixture | Diffuse RGB |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| At the cut | −301.73 | −187.37 | −25.10 | −162.27 | 1,356 | 693 |
| One second | +486.34 | −218.40 | +25.86 | −244.26 | 18,949 | 6,474 |
| Four seconds | −181.33 | −365.58 | −173.38 | −192.20 | 55,687 | 18,210 |

By one second the longer view had drawn more and lifted more. By four seconds both differences had changed sign again. The film held less at all three counts.

We used one seed, 221, one band at one instant and one scale of paper. We measured what happened when the meter took in the whole band. The stone shares it with everything else across the plate. To measure how much of the oil we owe to light returned by the sand we would have to vary that return itself. A count of changed RGB values leaves open how much of the difference an eye can find.

The editors asked us to follow what brush 8 left in well 94. [Who got there first?](roll.md#who-got-there-first)

### Repeat the sitting

We ran instrument 11 from `cf6c23d` at 15 impressions per second on local WebKit 26.5. Two records agreed byte for byte. On the third run we added the visit of brush 8 under `first.dip`. Every earlier entry agreed again. The [record](inch.json) includes the settings, runtime and site tree. Use Node 24 with the project dependencies and Playwright WebKit installed. From the repository root run the following commands with a fresh output path and LIVE unset.

```sh
node checks/workshop-inch.mjs
node tools/pages.mjs
node experiments/paper/inch.cjs /tmp/inch-new.json
node checks/workshop-inch.mjs /tmp/inch-new.json
```

The [check](../../checks/workshop-inch.mjs) reads the archived figures by default. With a path it checks the sitting, meter arithmetic, controls and material accounts on the supplied record. The [experiment](../../experiments/paper/inch.cjs) saves the logs from the top down and the running accounts from the cut. Compare the readings directly when repeating on another machine.
