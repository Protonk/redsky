# Wind at two scales

When the first visitor held the simulated atmosphere still, much of the original stand went on moving. Fourteen transverse waves were still passing through it. We kept that instrument for the [earlier sitting](model.md#weather). The new experiment asks how much the motion of the branches depends on the history of the air above them.

## The large box

All three paintings now use the [following hand and one moisture profile](common.md). Use `?studio` for the coupled wind and slow meter together. Use `?air=coupled` to change only the weather model, or `?meter=slow` to keep the public atmosphere. The separate `weather` clock scales atmospheric time, including the local reconstruction. With `weather=0` a moving branch can still sample different parts of the frozen field.

Pass `weatherModel: 'coupled'` with the forcing to [Weather](../site/lib/air/weather.js). The two instruments share a seed, a starting humidity distribution, prevailing winds veering with height, the [phase calculation](../site/lib/air/air-grid.js), and a grid of 44 × 44 × 20 cubic cells, 450 m on a side. Every four seconds the solver advances three velocities in m/s, temperature departure in K, water vapour and liquid in g/kg. The displayed volume interpolates the latest pair of states. A coupled run starts 480 seconds into its weather history. The solver has already advanced to 484 s so it can interpolate forward.

[Circulation](../site/lib/air/circulation.js) makes four changes to the earlier calculation.

* Momentum follows the trilinear backtrace. Horizontal wind relaxes toward the height profile over 1,050 s. A rising parcel cools by 0.0028 K/m relative to the surroundings, temperature anomalies relax over 1,200 s and condensation releases 2.48 K per g/kg. Vertical acceleration at the upper face averages the adjacent buoyancies, each equal to 9.81 times (T′/280 − 0.001 liquid). Vertical momentum decays over 480 s. The pressure solve uses 14 warm Jacobi sweeps with weight 0.8. Sides wrap, top and bottom have no normal flow.
* A scalar flux through a face takes the upstream concentration times the projected normal velocity. The two adjacent cells receive opposite increments. Substeps keep the maximum fraction leaving any cell at or below 0.9. First-order transport blurs small structures. Vapour and liquid exchange as air crosses saturation. Liquid above 0.45 g/kg falls out on a 900 s timescale. This sink has no destination in the scene.
* The initial horizontal humidity pattern supplies no subsequent forcing. A bulk lower boundary exchanges sensible heat and vapour at rate 0.0016 |U| / 450 per second, using bottom-cell horizontal speed, a 3 K heat anomaly and a vapour deficit relative to surface saturation. Only positive evaporation enters. A separate 1,600 s correction nudges each **horizontal mean** of total water toward a prescribed vertical sounding. Within a layer every column receives the same addition, limited by available vapour when negative.
* External air enters through exchange in four-cell margins on both sides of each periodic join. The strength falls linearly with distance from the join and scales with the prevailing speed across it. The peak exchange rate from one direction is bounded by |U| / 900 per second. Four coarse fields supply perturbations to velocity, temperature and humidity. Each knot follows a first-order random process with 420 s decay and unit stationary variance, driven by independent seeded innovations. The horizontal knot spacing is 3.3 km and the vertical spacing is 1.5 km. Trilinear interpolation smooths the fields. Before interpolation one standard deviation is 46% of the wind setting, 0.8 K or 32% of local saturation. These are choices of forcing. Condensate forms inside the calculation.

An earlier trial used just surface exchange and mean correction in the same periodic box. By 38 minutes the island volume had lost all its cloud and the wind was approaching uniform flow in each layer. The continuing exchange at the margins supplies incoming variability. It also makes the seams a possible source of spurious structure.

The water account uses volume means and constant air density. For the newest solved state, `inventory(air.a)` in [circulation.js](../site/lib/air/circulation.js) should equal `initial + surface + layers + boundary − rain` from `air.circulation.water`. Condensation and evaporation are internal transfers. The account includes spin-up. It excludes water in the ocean and forest. Momentum and heat have external sources and sinks. Neither the approximate projection nor its forcing has a Lean proof.

## What reaches a branch

The same [local wind](../site/lib/air/gusts.js) reaches the stand, sea and tide pool. Center the horizontal face velocities at 225 m and extend them across the stand by their local gradients. Use a logarithmic wind profile with 8 cm roughness below this level. The seat samples the central cell. Its eight neighbours and the cell above help determine the horizontal fluctuation speed σ at 10 m.

$$
\sigma^2=(3.5u_*)^2+0.65 |U_{675}-U_{225}|^2+
\left\langle |U_{225}(x,z)-U_{225}(0,0)|^2+v_{450}^2\right\rangle_{3\times3}
$$

Here U denotes horizontal velocity, v vertical velocity and the friction speed is 0.4 times the central speed divided by log(1 + 225/0.08). This is a chosen estimate of unresolved energy. There is no corresponding debit to resolved kinetic energy.

Sixteen transverse modes with wavelengths between 2.5 and 91 m move with the time integral of the local ten-metre mean wind. Each renews after the integral of σ reaches a randomly chosen 0.6 to 1.2 wavelengths. The new orientation uses the resolved bearing at the beginning of that four-second interval. Each mode has its own seeded random stream and a squared-sine envelope that vanishes smoothly at renewal. Initial ages are distributed across lifetimes. Amplitude weights vary as the cube root of wavelength, normalized to the instantaneous variance budget. Below the reference level their variance follows the same log profile as the mean speed.

Mode updates integrate the linear interpolant of the two resolved samples exactly. The stand samples the resulting field at 30 Hz. These are synthetic, horizontally solenoidal fluctuations. The local mean may have horizontal divergence, the canopy provides no shelter or reaction, and the 450 m calculation cannot resolve wind around an individual crown.

For distant detail, the [cloud integral](../site/gl/light.js) blends densities carried separately by adjacent levels. Interpolating the accumulated displacements instead stretched a single texture into thinner horizontal strips as the morning advanced. Each cell also retains the most recent local departure from the horizontal layer mean, including vertical velocity, as a decaying displacement D′ = U′ − D / 45 s. This Eulerian approximation moves fine texture without changing the liquid account. Texture contrast and the 52 integration samples per ray can still introduce apparent structure.

## Interventions

Run `node checks/atmosphere.mjs` for two minutes of solver time or add `--long` to follow clouds for an hour and wind and branches for 420 seconds. The [experiment](../checks/atmosphere.mjs) uses the ordinary profile seeds. It checks that 120 intermediate queries and a single step reach exactly the same wind. It also checks that the liquid supplied to the optical volume agrees with the atmospheric field.

### Hold the resolved wind

Start two forests and two gust fields together, with the same sequence of random numbers per mode. Freeze the local resolved input to one reconstruction at its starting values. Let the other continue. After 20 seconds of settling, sample the trees and a point at (−4, 7) m, 10 m high, at 10 Hz. Correlations use x velocities at that point and x deflections centered separately for each member, then pooled over members. Differences are root mean squares across time, and for the stand also across members.

| Observation | firline | monkey’s birthday |
|---|---:|---:|
| Branch motion correlation, 100 s | 0.802 | 0.724 |
| Branch motion correlation, 400 s | 0.301 | 0.312 |
| Branch displacement difference, 400 s | 31 mm | 52 mm |
| Wind difference at 10 m, 400 s | 1.21 m/s | 0.99 m/s |
| Wind difference keeping packet paths and renewal times identical, 400 s | 0.098 m/s | 0.117 m/s |

The last control retains even the moving modes of the ordinary run. It freezes only the direct contribution of the local mean, gradients and fluctuation strength at readout. Correlations then reach 0.999 and 0.998. Most of the difference comes through changes in how the atmosphere carries and renews the eddies. This leaves open how much of their energy the atmosphere should supply.

The fewest Fourier bins holding 90% of the centered, Hann-windowed wind energy give another view. With a 100 s record the historical and coupled instruments occupy 18 and 24 bins on the coast, 13 and 14 on the island. With 400 s of records, the same comparison gives 22 and 103, 16 and 83. The short records alone tell us little about renewal. This measures a spread of frequencies at a single point, with no claim to a calibrated turbulent spectrum.

### Remove buoyancy after spin-up

Continue a second copy of each box, disabling only thermal and liquid buoyancy. The paired boxes receive identical outside air. Measure spatial correlation of the two condensate fields across all cells.

| Elapsed s | firline | monkey’s birthday |
|---:|---:|---:|
| 120 | 0.998 | 0.997 |
| 420 | 0.966 | 0.886 |
| 900 | 0.926 | 0.783 |
| 1,800 | 0.829 | 0.567 |
| 3,600 | 0.640 | 0.164 |

The two-minute intervention barely registers. Much of the cloud at that point is inherited and transported. By one hour the difference is substantial. The experiment measures the calculated volume. Whether the painter transmits that difference requires its own sitting. Across both runs and both controls the largest absolute water residual sampled each minute was 1.08 × 10⁻⁶ g/kg or less.

In a local Apple Silicon WebKit check at 960 × 600, weather preparation took about 0.73 s on each seat. The historical instrument produced identical opening PNGs to [a6fb358](https://github.com/Protonk/redsky/tree/a6fb358) and identical PNGs for six unpainted frames per seat between 0 and 3,600 s while advancing only the weather and sun. This check used the earlier painter and meter in both cases.
