# How much does white reveal?

The [two grey drawdowns](../site/studies/swatch.js) begin at RGB 60. Give each a 50 µm coat on the ground, then stir in 10 µm of flake white. One goes to about 73.6, the other to 68.1. Their difference is 16.46 counts summed over the three channels. Do the hands actually make such mixtures?

A [later experiment](reunion.md#one-number-under-the-paint) holds even the unrounded colour and the pigment masses fixed. What can the brush learn from a difference in free oil alone?

[Run the comparison](../experiments/twins.cjs) with Node, Playwright and its WebKit browser. It serves the checkout to itself. The result is one JSON line per seat, hand and time. The optional stills directory must already exist.

```sh
node experiments/twins.cjs > twins.jsonl
node experiments/twins.cjs --coupled --times=0,120 --stills /tmp > coupled.jsonl
```

Both persistent hands receive the **same array of samples** on every exposure from a single 960 × 600 world per seat, including the five preparatory exposures. The meter is instantaneous in both runs. The studio includes extra drying rests during preparation. The default uses historical weather at 0, 60 and 120 seconds. `--coupled` changes only the air. This is a headless study of the unmodified hands and their different working histories.

## The probe

Take a copy of each mobile mixture, including its oil. Leave the canvas alone. Read its diffuse colour over its backing. Mix in 10 µm of white at the original test's 0.55 volumes of oil per volume of pigment. Read it again through [the ordinary layer calculation](../site/palette.js). This hypothetical dose is identical everywhere. It bypasses pickup, brush capacity, yield and the studio's own 0.44 oil ratio for fresh white. A film only a few microns thick may receive more than its own volume.

Group sites by their three **pre-dose** counts, each rounded to a tenth after applying 255 × reflectance^(1/2.1). Keep groups with at least two sites. This comparison precedes byte quantization, raking light and the mixing of neighbouring marks on screen.

* `actual` tests the wet layer in place.
* `sameSites` keeps the original groups and scales every wet mixture to 50 µm on its own backing. Some twins now differ *before* white. `level` regroups them after levelling.
* `ground` also gives each sample the same unpainted backing, then regroups.
* `pigments` also fixes oil at 0.55 per volume of pigment, still at 50 µm total. Only the ratios among the eight pigments can vary. Regroup again.
* `both` requires a match in the painting and a match in the standardized pigment samples. `wholeCount` and `bothWholeCount` repeat the last two tests with one-count bins. A pair can now differ by nearly three counts in total before the white.

`spread` preserves the visitor's statistic, the sum of the three post-dose channel ranges per group. `initial` does the same before dosing. Each site gets its group's score. The extrema can belong to different pairs. `diameter` measures the widest actual pair in each group by taking the largest range of R ± G ± B over the four sign choices. `withPartnerAtLeast3` counts only sites with a partner three or more counts away in summed absolute differences after white. Three is a reporting threshold, with no claim about perception. `pair` records the widest pair's original mobile volumes in palette order followed by oil, coordinates from the bottom left, and readings both in place and under the test.

## What happened at two minutes

These observations use the hands at [68146b5](https://github.com/Protonk/redsky/tree/68146b5), WebKit, historical weather and the default seeds. The historical hand reproduces the visiting experiment. Here are the site-weighted **median spreads** in counts.

| Seat and hand | Wet sites | Twins in place | In place | Same sites, levelled | Regrouped, levelled | Standard pigment samples |
|---|---:|---:|---:|---:|---:|---:|
| Firline, historical | 68,724 | 16,640 | 6.14 | 0.07 | 0.07 | 0.07 |
| Firline, looking | 54,173 | 3,883 | 15.81 | 0.07 | 0.03 | 0.02 |
| Monkey's birthday, historical | 96,040 | 39,951 | 2.63 | 0.09 | 0.10 | 0.10 |
| Monkey's birthday, looking | 90,943 | 9,854 | 0.82 | 0.99 | 0.15 | 0.15 |

In Firline the largest studio split in place was 214.69. One deposit was 39.83 µm deep and the other 2.75 µm. Both were largely ivory black and Prussian blue. On the island levelling even **increased** the median of the original groups. Before dosing, their median spread had already gone from 0.15 to 1.09. The maximum after white in those groups was 35.63. Requiring the levelled samples to match before dosing brought that maximum to 0.81. The result depends on measuring the starting colour again.

The studio does sometimes make two different recipes that look alike. In Firline, 32 of 5,019 sites matched after levelling had a partner at least three counts away after white. The common ground left 32 of 5,037. Fixing the oil ratio too left 18 of 5,037, with a maximum of 5.71. Requiring an additional match in the painting left **two sites out of 3,475**, compared with zero for the historical hand. The island studio's maximum at fixed pigment volume was 0.66. No pair crossed three.

### The order can reverse

The strict Firline pair at (5, 143) and (21, 192) agreed to a tenth both in place and in the standardized samples. The first contained 4.51 µm of wet paint, the second 6.99 µm. White in place made the first lighter in every channel. At equal pigment and oil volumes the second came out lighter in every channel, by 3.89 counts in total. One was rich in cobalt and the other in Prussian blue.

With one-count bins a stronger near-grey pair at (50, 124) and (80, 89) also matched both ways. The first contained about 21% white, 19% vermilion and 26% cobalt by pigment volume. The second contained 3% white, 37% ochre, 33% madder and 25% Prussian blue. The standardized samples began 0.92 counts apart and ended 12.31 apart. In place the thinner first mixture went much lighter. This is close to the laboratory effect under a looser matching criterion. Most strictly matched samples show very little separation once the inherited quantities are controlled.

These are selected extremes in two paintings. Rounding can split very close neighbours, repeated mixtures dominate some groups and many sites have no match. Changing the controls also changes which sites qualify. The numbers describe this palette and its three-band optical approximation. They cannot estimate the prevalence of spectral metamerism or predict a real painter's next stroke.

Changing the light changes the result. At the **opening** with coupled weather the island studio already has a pair that agrees in both tests and comes out 6.08 counts apart at fixed pigment volume. Firline's maximum in that test is then 1.37.

## A visible boundary

A separate `seams` reading asks whether the original 8 × 8 starting territories show through. Keep only adjacent pairs whose current optical samples differ by at most three counts in total. For each direction record the mean summed absolute gap in the incoming bytes and in the diffuse painted bytes by grid position modulo eight. Phase zero crosses a territory boundary in the original layout. The diagnostic includes set paint. It can also test alternative layouts against that same grid.

At 120 seconds in Firline, y-neighbours at the boundary differ by 1.85 counts in the input against 1.79 inside. The historical film gives 6.18 against 5.75. The looking hand gives **11.31 against 6.72**. In x the looking hand gives 8.03 against 5.80. The island studio gives 10.87 against 7.53 in y and 6.98 against 5.64 in x. This is evidence of the grid in the film before the display shader. Matching current incident samples cannot equalize their pasts.

### Sharing the edges

Keep the wells, persistent charges, travel costs, assignment counts and all the incoming samples. Before the first stroke, exchange nearby starts in a single seeded pass. A brush still has to reach the beginning of every stroke from its last contact. It can encounter small pieces of its neighbours’ passages and take paint from them. The display does no additional blending.

Repeat with `node experiments/twins.cjs --overlap --times=120`. At 120 seconds, with the same historical air and instantaneous meter as above, we found the following mean gaps. Each entry gives the gap **across the old grid / inside it**.

| Seat | Horizontal neighbours | Vertical neighbours |
|---|---:|---:|
| firline | 7.83 / 7.47 | 9.50 / 8.26 |
| monkey’s birthday | 7.11 / 6.92 | 9.58 / 8.69 |

The boundary is less conspicuous. Other neighbours disagree more. Some regularity survives, particularly in the vertical direction. The strict double match still yielded two sites with a partner at least three counts away in firline and none on the island. The maximum spread in those groups was 3.69 and 0.25 counts respectively. The locations and the recipes of exceptional pairs depend on how the work is divided.

We chose this arrangement for `?studio`. Use `?studio&hand=looking&reach=square&sea=1` for the earlier division of labour with the original studio brush and clocks. The separate `?hand=looking` experiment retains the original squares. Use `?hand=looking&reach=overlap` to isolate the arrangement in the historical atmosphere.
