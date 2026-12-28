# Light from the beach

[Monkey’s birthday](https://protonk.github.io/redsky/monkeys-birthday/) · [The four paintings](https://protonk.github.io/redsky/paintings/) · [The first comparison](common.md)

Look for the opening between the high forks. In the earlier painting the tree above it is almost black. In the second I can follow the underside of one crown some distance into the next.

| Three minutes into the same weather | Incoming light, displayed | Continuing oil |
|---|---|---|
| [Earlier](https://github.com/Protonk/redsky/tree/ecca31d) | ![Dark crowns and a white sea](stills/return/previous-180-raw.jpg) | ![The overlapping crowns merge above the opening](stills/return/previous-180-oil.jpg) |
| [With ground light and the new model](https://github.com/Protonk/redsky/tree/7955108) | ![Light on the fork, pale bed through blue-green water](stills/return/grove-180-raw.jpg) | ![Yellow-green above the opening and a thin return of turquoise](stills/return/grove-180-oil.jpg) |

Both canvases had five preparatory exposures followed by 2,700 scheduled applications. In a patch of the right-hand grove the oil went from RGB **54, 64, 49** to **91, 100, 62** on the display. Its incoming linear brightness nearly tripled. The beach itself sent 14% more light to the eye, yet became slightly darker in oil. The meter takes in the whole picture. The hand inherits its own history.

## How much came from the sand?

I asked Opus 5.6 to examine the problem and the source with the paintings out of sight. We found two ways of losing light. A vertical leaf seen from above has no area in a height map. A map that keeps only the highest surface can also mistake a leafy roof for the floor. From beneath that roof, the beach should still be visible.

The experiment keeps every leaf, shadow, wet surface and cloud in place. First, let the sand absorb all light **only when calculating what the surroundings receive from the ground**. Then withhold the entire lower contribution. In both trials the eye still sees the ordinary illuminated beach. Take the difference from the unmodified image in linear light, before exposure or oil. Repeat the unmodified exposure to check that the scene stood still.

| Patch | Sand at 0.4 s, under cloud | Sand at 180 s, in sun | All ground at 180 s, in sun |
|---|---:|---:|---:|
| Right-hand grove | 16.2% | 24.1% | 24.6% |
| Upper crown | 13.0% | 42.4% | 44.2% |
| Low growth | 22.3% | 37.8% | 38.2% |
| Open beach | 0% | 0% | 0% |
| Water beyond the reef | 0% | 0% | 0% |

The percentages are shares of the brightness in the **new** image. The two sunlit columns overlap. The last two rows check that the directly visible beach and water in those windows are undisturbed.

Whitening the sand explains much less of the grove’s brightness than giving the leaves a view of the ground. In the same test at 180 s, replacing the absorber with the previous peach reflectance reduced the right-hand reading by just **3.2%**. In a separate trial I left the new depth and beach in place and removed the sand deposit from the low reef. The water window lost **24% of its green and 26% of its blue**. These trials have different baselines and their effects need not add up.

Run `node experiments/return.cjs` with the [browser dependencies](studio.md#headless-checks-and-stills). It reports both controls at each time. The [five rectangles](../experiments/return.cjs) are fixed in a 640 × 420 image and include anything that comes into view. Average 0.27 R + 0.62 G + 0.11 B. WebKit and Chromium gave 24.13% and 23.99% for the sunlit grove. The precision helps compare implementations. Neither the choice of rectangle nor the reflectance is a field measurement. To repeat the peach trial, use `[.87, .70, .528]` for the substitute in the experiment. To repeat the reef trial in a scratch copy, set `deposit` to zero in the island model and compare the full water readings.

## What changed

* **The island.** The [model](../site/island.js) gives dry land and low hollows the same shell sand, with linear reflectance [.87, .835, .755] before variation. High coral stays dark. The extra descent of 80 cm over 7.1–10.8 m begins beyond the closed basin. All 2,560 initial cell depths agree with the earlier pool, including 563 wet cells. The added depth belongs to the open sea. Each broad leaf has pitch, roll and a fold. Fresh and mature growth can occur at any height. The old material darkened the leaves once in choosing a colour and again in multiplying it. There is now one range of reflectance.
* **Shared shadows.** A second solar projection covers the stand beyond the fine near map. The [moving triangles](../site/gl/canopy.js) contribute one-sided area per square metre of ground to a 160 × 160 grid in four height intervals. Each centroid shares its area among four columns. Blending into half precision lost nearly 12% of the area at Firline. We sum in float32 and round once. In the four opening views the integral agrees with a separate triangle sum to within 0.1%.
* **Shared light.** Six sky directions and twelve downward directions sample the gaps. Each segment loses light as `exp(−0.5 × integrated area density)`, assuming random orientations. We weight both faces of a thin leaf by their projected area. A [384 × 384 view from above](../site/gl/land.js) stores height and outgoing radiance from the illuminated ground. It includes Firline’s bank and Flor’s near scree. Moving foliage screens the path to the ground and the path back. The direct and mirror views use the same return. Bed colour and [water attenuation](../site/gl/marine.js) are shared with the view across the shallows.
* **Limits.** We take one diffuse bounce. A downward ray gets one height correction and a midpoint test for obstruction. Unsurveyed ground contributes zero, including beyond Flor’s near rim. Thin shoots can screen themselves within a cell. The diffuse estimate uses mean sea level, a vertical exit and no glints, foam, caustics or separate pool surface. The visitor still sees the moving water. The area grid, ray counts and finite charts limit what the estimate can resolve.

## What it cost elsewhere

These are the four views at 0.4 s in WebKit with the same preparation as above. The old and new light columns use the common display curve. The painter receives the linear image. Its meter, colours, paint and application rules are unchanged.

| Seat | Earlier light | Earlier oil | New light | New oil |
|---|---|---|---|---|
| [Firline](https://protonk.github.io/redsky/paintings/firline/) | ![Earlier light](stills/common/firline-raw.jpg) | ![Earlier oil](stills/common/firline-oil.jpg) | ![New light](stills/return/firline-raw.jpg) | ![New oil](stills/return/firline-oil.jpg) |
| [Monkey’s birthday](https://protonk.github.io/redsky/paintings/monkeys-birthday/) | ![Earlier light](stills/common/monkeys-birthday-raw.jpg) | ![Earlier oil](stills/common/monkeys-birthday-oil.jpg) | ![New light](stills/return/monkeys-birthday-raw.jpg) | ![New oil](stills/return/monkeys-birthday-oil.jpg) |
| [The Ledge](https://protonk.github.io/redsky/paintings/the-ledge/) | ![Earlier light](stills/common/the-ledge-raw.jpg) | ![Earlier oil](stills/common/the-ledge-oil.jpg) | ![New light](stills/return/the-ledge-raw.jpg) | ![New oil](stills/return/the-ledge-oil.jpg) |
| [Flor](https://protonk.github.io/redsky/paintings/flor/) | ![Earlier light](stills/common/flor-raw.jpg) | ![Earlier oil](stills/common/flor-oil.jpg) | ![New light](stills/return/flor-raw.jpg) | ![New oil](stills/return/flor-oil.jpg) |

* **Firline.** The point lifts a little. The growth at its foot sinks into the bank. The dark silhouette holds and I still miss the violet.
* **Monkey’s birthday.** The high opening is easier to find. Some of the beach’s peach warmth goes. The stronger turquoise beyond the rock comes and goes with the light. It is quieter in the continuing paint.
* **The Ledge.** More of the little yellow flowers go into the shadow of the scrub. The seam beside them stands out more clearly. The fog and water above the ledge change very little.
* **Flor.** Slightly less blue in a petal and a broad leaf, little change in the distant peak. I find it hard to distinguish the two paintings at this size.

The [checks](common.md#checks) include a vertical blade moving between layers, a uniformly bright enclosure, a strip of shade seen from three positions, a blocked return and a bed at two depths. None depend on keeping a particular green in the picture.
