# What the water carries

We [recorded these conditions](https://github.com/Protonk/redsky/blob/1c68ad8/docs/pollen.md) before looking at the two ordinary runs. A negative result, including no pollen reaching the water at all, counts as an observation.

## Comparisons

Use both default seeds and profiles. At the end of prehistory, copy one closed wet graph for all controls. Give each the same wind stress sequence. Pressure and surface height evolve independently. Exclude the extra fifth mode, the inlet and any intervention in the weather.

1. Use the emitted A pulso step on the ordinary mean and contrast discharges.
2. Use independent damping on those coordinates, multiplying the mean by exp(−τ) and the contrast by exp(−9τ). This has the same two decay rates as the real step but different directions.
3. Keep the input direction and reduce the magnitude to that of the A pulso output for this input. It has exactly the same layer kinetic energy loss on that single step. This comparison isolates direction by construction.
4. Rotate the A pulso output through τ radians after the viscous step and before taking the divergence. The rotation preserves the layer energy of every output. It has no physical justification here.
5. Use the unchanged A pulso calculation with an initial perturbation of ±10⁻¹² m/s in the contrast on every wet face. These two controls test sensitivity to a specified small perturbation. They do not sample all possible numerical noise.

Compare root mean square changes in height and in signed horizontal surface currents. Follow the position of passive numerical markers initially placed at each wet cell centre, using the reconstructed velocity and the fixed edges. Measure their displacement from their corresponding A pulso positions at 60, 210 and 600 seconds. Compare the distribution of floating pollen in area units at those times. Keep these tests independent of the 0.8 s memory of short wave phase, auto-exposure and brush scheduling.

## Initial material assumptions

The optional experiment counts projected area in square metres. Every forest member begins with an available area of grains equal to 1.5% of its assigned frontal area. The fraction remaining decays exponentially with the distance the member moves relative to its support. The e-fold distance is 20 m. There is no independent shedding clock or replacement of the initial stock.

Transport airborne area on a 2 m mesh from −24 to +24 m across the view, −6 to +36 m seaward and 0 to 16 m high. Every quarter second use the actual wind at cell centres for horizontal transport, a settling speed of 0.04 m/s and vertical diffusion of 0.5 m²/s. Material beyond the horizontal domain escapes. A coarse ground cell supplies the wet cells beneath it according to their area. Deposits outside the pool are counted separately.

At the surface, follow the signed reconstructed surface current without extra windage, feedback or an independent swell correction. Assume immediate flotation. Retain grains that have settled against the wet boundary with a 300 s exponential residence time before stranding. Represent overlapping grains by fractional area 1 − exp(−projected area / cell area). Treat their light as diffuse reflection with RGB reflectance (0.55, 0.42, 0.09).

These are choices for an idealized material. They are uncalibrated. Fixing them in advance allows the transport trial to fail without inviting further changes to the source, optical density or motion for the sake of visibility.

## Measurement

Run `node checks/pollen.mjs` for the small controlled cases, including a surface current opposing the upper half of the water column. The same check follows matched markers with two readings of the velocity. Use `node checks/pollen.mjs --long` for 60, 210 and 600 seconds. Without `--long` the readings are at 1 and 10 seconds.

[The trial](https://github.com/Protonk/redsky/blob/16040cc6ce4f6ece94c183821cbc166bd25abca5/experiments/tracers.mjs) starts with fresh stock and empty air after the world's prehistory. It shares one sequence of landings across all six pools. These comparisons use the final current on every step. A seventh tracer shares the first pool and the same landings, using the [integrated surface current](coasts.md) now used in the application. The artificial rotations define only an endpoint. For the matched control, if the input pair is $d$ and the [A pulso step](columns.md) is $T$, we use $d\,\|T(d)\|/\|d\|$, with zero mapped to zero. We check agreement in kinetic energy on each individual input. Once the height fields diverge, the two pools generally present different inputs and their cumulative energy losses can differ.

[The tracer](../site/lib/water/pollen.js) remaps airborne area horizontally with bilinear weights, settles and diffuses it vertically, and assigns each wet cell to the air column over its centre. On each wet face it divides the surface discharge averaged over the coast by resting face depth. It moves floating area by conservative upwind fluxes, substepping to keep the largest face Courant number at or below 0.2. This bounds the sum of the outgoing fractions of any one cell by 0.8. Wall faces carry no flux. Grains can strand in any wet cell adjacent to rock.

The markers independently interpolate each velocity component between opposing faces of a cell and take explicit Euler steps on the same clock. A step ending in dry rock is rejected and counted. No such rejections occurred. Markers follow surface flow in this discretization. They omit short waves and vertical excursions.

## Do the trajectories part?

All distances in this table are root mean squares in millimetres. The first distance is the net displacement from launch for the ordinary pool. Each other distance compares corresponding marker positions against that pool. The last column takes the larger of the two small perturbations.

| Profile | Seconds | From launch | Separate | Matched | Rotation | Perturbed |
|---|---:|---:|---:|---:|---:|---:|
| firline | 60 | 48.33 | 19.05 | 20.96 | 0.433 | 7.27 × 10⁻⁹ |
| firline | 210 | 152.12 | 63.52 | 73.70 | 1.652 | 7.75 × 10⁻⁹ |
| firline | 600 | 380.16 | 153.59 | 175.09 | 5.362 | 1.06 × 10⁻⁸ |
| monkey’s birthday | 60 | 17.52 | 7.13 | 7.83 | 0.096 | 3.30 × 10⁻⁹ |
| monkey’s birthday | 210 | 60.86 | 25.91 | 29.79 | 0.689 | 3.40 × 10⁻⁹ |
| monkey’s birthday | 600 | 183.23 | 76.24 | 85.23 | 2.373 | 3.98 × 10⁻⁹ |

At 600 seconds the ordinary and matched height fields differ by just 1.73 µm in firline and 3.64 µm on the island, again as root mean squares. The simultaneous differences in signed face velocities are 0.289 and 0.078 mm/s. Small instantaneous differences in the vertical closure can accumulate into transport over several cells. The perturbations are useful controls for this calculation. They give no estimate of grid convergence or error relative to a real tide pool.

## Does the forest supply enough material?

The last column measures how much delivered area would have to change bins to make the matched distribution agree with the ordinary one. We use half the sum of absolute differences over the floating cells and one common bin for all stranded material. Peak coverage is the largest occupied fraction of a wet cell in the ordinary pool.

| Profile | Seconds | Delivered m² | Peak coverage | Area changing bins m² |
|---|---:|---:|---:|---:|
| firline | 60 | 4.41 × 10⁻⁵ | 8.71 × 10⁻⁶ | 3.10 × 10⁻⁷ |
| firline | 210 | 1.56 × 10⁻⁴ | 3.92 × 10⁻⁵ | 2.82 × 10⁻⁶ |
| firline | 600 | 3.61 × 10⁻⁴ | 1.56 × 10⁻⁴ | 1.47 × 10⁻⁵ |
| monkey’s birthday | 60 | 1.62 × 10⁻¹¹ | 2.20 × 10⁻¹¹ | 1.26 × 10⁻¹³ |
| monkey’s birthday | 210 | 1.62 × 10⁻¹¹ | 2.73 × 10⁻¹¹ | 4.53 × 10⁻¹³ |
| monkey’s birthday | 600 | 8.21 × 10⁻¹¹ | 1.51 × 10⁻¹⁰ | 2.98 × 10⁻¹² |

In firline, of 8.88 m² of initial projected area, only 3.61 cm² reaches the pool in ten minutes. About 3.12 cm² is still floating and 0.50 cm² has stranded. The matched control redistributes 4.07% of the delivery. Even in the fullest cell, floating grains cover only 0.016%. On the island the delivery is so dilute that the idea of a continuous density of grains is questionable. The experimental source offers little prospect of a visible trace under these conditions.

Across these readings, absolute area imbalance was below 3 × 10⁻¹³ m² over the whole journey and 4 × 10⁻¹⁸ m² between delivery, flotation and stranding. These are bookkeeping tests. The air mesh does not resolve individual obstructions, and both remapping and upwind transport spread material numerically. A dilute tail could be a consequence of the mesh. Neither the marker paths nor the fate of a grain is covered by the formal column results. This trial makes no measurement of visibility after the optics and painter.

## How much depends on the air mesh?

After seeing the dilute trace, we translated the airborne mesh and its open boundaries by half a cell east, half a cell seaward and then both. The world, wind field, wet grid and water currents stayed fixed. For each run we divided the area in every bin by its own total delivery, then took the total variation distance from the original distribution. Run `node checks/pollen-grid.mjs --long` to repeat this exploratory check.

| Profile | Seconds | East | Seaward | Both | Matched damping on original mesh |
|---|---:|---:|---:|---:|---:|
| firline | 60 | 2.46% | 3.71% | 3.75% | 0.70% |
| firline | 600 | 1.67% | 3.23% | 3.26% | 4.07% |
| monkey’s birthday | 60 | 66.21% | 11.26% | 65.98% | 0.78% |
| monkey’s birthday | 600 | 57.06% | 4.54% | 57.93% | 3.63% |

Even in firline the position of the grid can matter as much as the choice of column motion. On the island, translating the grid changes the ten-minute delivery from 8.21 × 10⁻¹¹ m² to anywhere from 3.55 × 10⁻¹¹ to 1.29 × 10⁻¹⁰ m² in these three trials. The marker measurement is independent of this airborne mesh. The pollen pattern would make a poor test of which column law describes the water.

[Transport.lean](../lean/RedSky/Water/Transport.lean) checks the accounting for a prescribed sequence of surface currents. Represent a signed flux by two directed fractions, one zero, and each stranding pass by directed fractions into an absorbing bin. If all fractions are nonnegative and at most one in total leaves any bin, each pass preserves total area and nonnegativity. For identical currents and stranding rules, `Transport.account` proves that the sum of absolute discrepancies over the bins at the end cannot exceed the initial discrepancy plus the sum of absolute discrepancies in landings over all cells and times. The script checks this on **unnormalized** areas. It does not bound a change of currents such as the matched control. Check the proof in the same Lean environment as [the column results](columns.md) with `lake env lean -DwarningAsError=true "$REDSKY/formal/Transport.lean"`.

## Another wind

The observations above use the historical weather. In a follow-up with the [coupled atmosphere](weather.md), the matched control separates markers by 160.09 mm in firline and 88.77 mm on the island after 600 seconds. Peak cell coverage in the ordinary pools is 9.74 × 10⁻⁵ and 2.11 × 10⁻¹⁰ respectively. The weak delivery persists across this change of weather model. Run `node checks/pollen.mjs --long --coupled` for the paired markers under the second history.

## From coverage to paint

[Follow grains in firline](https://protonk.github.io/redsky/firline/?pollen&hand=looking&dev) or [on the island](https://protonk.github.io/redsky/monkeys-birthday/?pollen&hand=looking&dev). The pool clock advances this optional tracer, starting with fresh stock on the first pool tick after preparation. Changing relative rates can leave branch travel between observations unrecorded. Opening the inlet exchanges water without carrying grains out. All the trials here keep the pool closed and the clocks proportional.

`redsky.stats().pollen` gives the area account. For a visible basin point, `redsky.inspect(u,v).water` includes `grainCoverage` and `grainRadiance`. The shader weights water light and diffuse grain light by uncovered and covered area. Grains receive the same ambient estimate as the bed above its attenuation, plus direct light on a horizontal surface. Coverage uses a single-precision texture. The ordinary radiance buffer rounds the mixture to half precision. No tracer information crosses the easel.

After the transport trial, we tried removing just the coverage with the rest of each view held still. The [optical comparison](https://github.com/Protonk/redsky/blob/5bd1a852bc2cb3ffc7a794d27ab61be79397a88b/experiments/pollen-light.cjs) used Playwright WebKit. A repeat with coverage restored tests for drift. A separate opaque test exercises the shader. Use the same gain for both observations at each instant and give each set of bristle readings to a fresh looking hand with the original square territories. This tests one lay-in, excluding history and the final display.

The counts below come from a 960 × 600 WebKit window in firline. RGB columns count locations where any channel differed. The angle is a separate byte. There are 68,724 brush sites.

| Seconds | Incident RGB pixels | Brush RGB sites | Angles | Fresh canvas RGB sites | Reversed change |
|---|---:|---:|---:|---:|---:|
| 60 | 1,289 | 9 | 40 | 2,605 | 1,107 |
| 210 | 4,471 | 22 | 133 | 4,042 | 4,592 |
| 600 | 9,772 | 78 | 273 | 12,262 | 13,427 |

No brush RGB channel moved by more than one count. The last column shows what happens if we reverse the change in the brush readings, including orientation, about the clear readings and clamp to byte range. This artificial control can produce differences of similar size on the canvas. Stroke paths, threshold decisions and the shared box can propagate very small changes. Counting unequal deposits tells us little about whether an observer could see a pattern of grains. On the island the ray could report positive coverage while **zero** incident RGB pixels differed at all three times. Duplicate readings and duplicate lay-ins agreed exactly in both scenes.
