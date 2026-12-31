# Instruments and limits

This is a record of an earlier sitting. See [the current calculation and comparison](common.md) for the three paintings under one instrument.

These notes describe the original instrument. Use `?sea=1` for its original clock settings. The [third sitting](sittings/morning.md) changes the [air](weather.md), [oil, brush and exposure](materials.md) together or separately. The same pool now has additional [formal results](columns.md) and an [optional tracer](pollen.md).

All lengths are metres unless specified. The observer looks along positive z. The x axis points right and y up. Zero elevation is the resting pool surface. A seed selects initial conditions and fine geometry. The view and the coefficients below are choices for this sitting.

## Island study

The original parameters below describe **firline**. The second profile, **monkey's birthday**, starts at 35° solar elevation and 12° N in the same equinox model. It is an imagined morning. The reference photograph supplies the composition, without prescribing a weather history or exact site coordinates.

* A warm surface at 27 °C and a vertically correlated moisture supply feed a lower bank of cumulus with a thinning upper layer. The base wind is 5.1 m/s and the sea has 7.3 km of fetch. The same pressure projection, phase transfer, dispersive modes and column coasts run in both views.
* The [island geometry](../site/island.js) replaces the conifers with spreading, forked crowns and tufts of long curved blades. Their springs use the shared wind. A second projection of the moving stand and relief along the solar direction yields shadows on the sand. It covers a finite 16 × 22 m patch. The direct beam gets a separate cloud ray because the sun is outside the camera view.
* The pool grid moves 2.54 m left and 1.42 m farther from the seat. The bed, wind sampling, reflection, optional inlet and probe follow the same translation. The reef drops away just beyond the pool, opening more water between the observer and the distant islands. The shallow-water colour is an approximation based on illumination and distance. The strand has a fixed slope and no sediment transport.
* The horizon falls 63% of the way down a landscape frame. In portrait, the projection shifts toward the reef and raises the horizon to about 57% at 393 × 852. The brighter daylight study uses a different exposure multiplier and a finer contact spacing. The painter receives the same optical inputs, with no profile or object identifier.

## Weather

[weather.js](../site/lib/air/weather.js) carries three wind components in m/s, temperature anomaly in K, and vapour and condensate in g/kg on a 44 × 44 × 20 volume. The box is 19.8 × 19.8 × 9 km. Sides wrap, vertical velocity vanishes across the lids, and scalar backtraces clamp vertically. Steps last four seconds. The displayed fields interpolate in time.

The starting point is the moist Boussinesq model in [Harris, chapters 2 and 5](https://markmark.net/dissertation/harrisDissertation.pdf), particularly the distinction between advection and phase changes. [Miyazaki and colleagues](https://www.researchgate.net/publication/3922430_A_Method_for_Modeling_Clouds_Based_on_Atmospheric_Fluid_Dynamics) offer another way to split motion and condensation into local calculations.

* Backtrace all six fields with trilinear interpolation. Relax horizontal velocities towards a turning wind profile over 375 s. Add vertical acceleration $9.81(T'/280-0.001q_c)-v_y/110$. Cool a rising parcel by 0.0028 K/m relative to its environment. Relax the anomaly over 250 s.
* Pressure falls exponentially over 8190 m. Environmental temperature is 14 °C less 6.4 K/km. Compute saturation with the empirical vapour-pressure fit in Harris `2.1.7. Condense a fraction $1-\exp(-dt/11)$ of the excess, divided by $1+0.17q_s$ for thermal feedback. Negative transfer evaporates at most the available liquid. Exchange cancels between the two phases and releases 2.48 K per g/kg condensed. The cold upper layer extrapolates the fit and omits ice.
* A moving moisture reservoir restores total water over 420 s. The three humidity maxima near 1, 3 and 7.4 km are initial and ongoing forcing choices. Water also changes through interpolation and clipping. There is no precipitation budget.
* Subtract a forward pressure gradient after 14 warm-started Jacobi passes on the backward divergence. This is an approximate projection. Advection is dissipative. There is no explicit molecular viscosity or resolved cascade. Wind relaxation, buoyancy and drag supply or remove energy.

The camera lies in the central bottom cell. Nearby branches and pool stress take the same resolved velocity at 225 m and a logarithmic height reduction with roughness length 8 cm. Fourteen horizontal transverse modes with wavelengths of about 2 to 95 m are carried past both by the time integral of that velocity. At 5 m/s they pass in roughly 0.4 to 19 seconds. Their strength scales with the forcing. The along-height phase offset is a modelling choice. No air travels from a distant cloud to a particular leaf by fiat. Below 450 m this is a shared reconstruction, with no resolved shelter or return force on the atmosphere. A nested domain would need mass-consistent inflow and a treatment of unresolved stress at its edge.

## The stand

[forest.js](../site/lib/air/forest.js) holds transverse displacement in metres and velocity in m/s for each member. The root is fixed. For a child at attachment fraction $f$, the elastic and damping force is $k(fx_p-x)+c(fv_p-v)$. The support receives the reaction multiplied by $f$, the derivative of the attachment displacement. The parent precedes its children in memory. All forces accumulate before a semi-implicit Euler update at 30 Hz.

Chosen masses are in kg. Given angular frequency $\omega$, stiffness is $m\omega^2$ and damping is $0.52m\omega$. Relative horizontal air speed drives quadratic drag with coefficient 0.39 times exposed area in m². The second visible component is a projection of drag and a small downward load. Trunks have slower modes than boughs. Fine shoots inherit motion. Distant crowns use a single oscillator per tree. [Habel, Kusternig and Wimmer](https://www.cg.tuwien.ac.at/research/publications/2009/Habel_09_PGT/Habel_09_PGT-draft.pdf) motivated the reduction to a few modes per branch.

This model spends wind work, stores spring energy and dissipates it through damping. It has no torsion, structural calibration, individual needle dynamics or exact preservation of branch lengths. The mesh is a perspective arrangement of tapered members and sprays. The forest has limited depth when viewed from an angle different from the seat.

## Open water

The browser advances the open sea by 0.35 sea seconds per world second after preparation. Both the phases and the response of wave amplitudes to wind use that interval. Wave periods in the view are therefore about 2.86 times as long. The wind itself is sampled on the atmospheric clock. The equations below and the velocities returned by `Sea.sample` use sea seconds. A bare `new World()` still starts with proportional clocks.

[sea.js](../site/lib/water/sea.js) keeps 32 wavevectors, amplitudes in m and phases in radians. Five incoming components are independent swell. Twenty-seven take energy from the local ten-metre wind, with a 14 km fetch. The density has the Pierson–Moskowitz shape $0.0081g^2\omega^{-5}\exp[-1.25(\omega_p/\omega)^4]$ with a fetch-dependent peak $22(g^2/(UF))^{1/3}$. Amplitudes start from $\sqrt{2S\Delta\omega}$ with seeded spread and directional projection, then relax over $55/\omega$ seconds. Directions are fixed at initialization. Energy is open to wind input and decay. See the [spectral construction in Arc Blanc](https://jcgt.org/published/0014/01/05/paper.pdf).

The phase is $k\cdot x-\omega t+\phi$ with $\omega^2=g|k|$. Phase speed is twice group speed for a narrow band. `Sea.sample` gives both elevation and the linear orbital velocity at mean sea level. One can follow a group or integrate a buoy from this reading. A material particle has a different path from a crest.

[Water optics](../site/gl/water.js) filter short components as the pixel footprint grows, approximate the wave intersection with one displacement correction, and add unresolved slope from higher harmonics. Reflection uses the resulting normal, Schlick Fresnel and the illuminated surroundings. Foam near the shelf is an estimate from crest and depth, with no air or momentum inventory. There is no shoaling, overturning, offshore boundary or reflected wave train from the headland.

## Bounded water

[shore.js](../site/shore.js) supplies the variable bed, stones and boundary. [pool.js](../site/lib/water/pool.js) samples it on 64 × 40 cells spaced 8 cm apart. Columns with less than 2.5 cm resting depth or outside the basin are excluded. Faces connect only two wet cells. Unconnected faces carry zero flux. The fixed mask reflects long waves. The optical mesh samples the same relief more finely.

At each positive face, $m$ is depth times mean horizontal velocity and $s$ depth times half the difference of the two layer averages, both in m²/s. $h$ is the average of the two resting depths. At 60 Hz, add the wind impulse $J$ to both, subtract $gh\,dt\,\Delta\eta/dx$ from the mean, then apply the exact column matrix below. Wind stress divided by water density is modelled as $8\,10^{-6}|U|U$ at 42 cm, interpolated from a 32 cm lattice. Update elevation by minus the discrete divergence of the new means times $dt$. Each interior discharge occurs twice with opposite signs. These are linear long waves. Surface displacement does not alter the resting depth in the coefficients. Horizontal advection of layer momentum, wetting and drying are absent.

The default pool is closed. With `?exchange`, a single notch reads sea height relative to the pool at (0.45, 4.65) m. The still sea is 31 cm lower. Net discharge in m³/s is $0.018([H_s-0.008]_+^{3/2}-[\eta-0.008]_+^{3/2})$. The two reservoirs are coupled only through this signed discharge. There is no inlet momentum jet or change to offshore waves. `Pool.inspect` measures volume, positive and negative transfers, and the residual. A water-level change in the pool is consequential even though it is small.

In the image, gradients of the grid elevation combine with eight shorter wind-driven gravity-capillary slopes shifted by the [signed surface velocity integrated over each coast](coasts.md) with 0.8 s memory. Divide each face discharge by its own resting depth before averaging the two velocities. A wall contributes zero normal velocity. These unresolved ripples add no water. Three iterations intersect the resolved surface before a refracted ray searches the relief for the bed. The [dark-pool study](studies.md#iii--light-and-a-measured-addition-of-water) traces the changing path. Reflection comes from a mirrored stand and the same sky, transmission from Snell refraction into the relief with three-band absorption. A local Jacobian estimates sunlight concentration on a horizontal bed. It does not trace caustics through a folded surface. Parallax uses a 12 m reference distance and the reflection map can miss nearby rocks. Bed illumination and water extinction are estimates.

## Light

[light.js](../site/lib/light/light.js) and the [sky shaders](../site/gl/light.js) use an equinox hour angle at 49° N with a chosen camera bearing. Daybreak begins at −3°. The Earth has radius 6371 km. For every sampled altitude and solar direction the table rejects rays through the Earth, then integrates extinction up to 100 km. Rayleigh and aerosol densities have scale heights of 8 and 1.25 km. Their ground extinction coefficients in inverse kilometres are (0.0058, 0.0135, 0.0331) and 0.005 times the haze setting.

The clear view integrates transmittance and single scattering along curved-altitude sightlines in 44 intervals. [Hillaire's sky-view and transmittance tables](https://diglib.eg.org/server/api/core/bitstreams/f17c98cb-60c8-4a58-b459-181dd009ef4e/content) suggested caching these two different questions separately. A 52-step integration through the advected condensate samples five more points towards the sun for self-shadowing. Altitude-dependent motion advects fine noise used to reconstruct subcell density. Extinction is proportional to that density after thresholding. The periodic box repeats along sufficiently long sightlines. The horizon and distant ridges use an analytic haze approximation.

Light is linear RGB in relative solar units, held in RGBA16F before exposure. For deep twilight starts below −5°, the renderer uses RGBA32F for the radiance targets where linear filtering is supported. The original Firline foreground used a sky estimate and a direct beam sampled from the sky map. See [the shared light calculation](common.md#light) for the present treatment. The stand and shore use camera-space depth testing. The diffuse term is an empirical approximation to indirect light. The light field is neither spectrally calibrated nor energy closed. The ground does not yet cast complete shadows. The solar disc and highlights are broadened for finite sampling. `redsky.inspect` provides contributing samples, not a complete light path.

## What crosses the easel

The [painter](../site/painter.js) gets the rectangular array of linear RGB samples, its dimensions, elapsed paint time and a preparation stage. Alpha in the final light buffer is constant. It has its own grain, brush, pigment and exposure settings. The public paintings share [one instrument](common.md#oil). It cannot read wind, depth, solar angle, world coordinates, motion vectors, region labels or intended contours. The unpainted view uses the same log-average exposure and display curve without the brush or recipe mapping.

The brush estimates the local intensity gradient, samples five positions across a narrow footprint and compresses highlights. It stores orientation with each deposit. A finite charge follows a short contiguous path. The soft anisotropic power cells use film thickness and deposited orientation to weight neighbouring marks. An approximate raking light reads the height gradient. Grain and weave are fixed. The per-exposure adaptation still compresses absolute changes in illumination.

[The oil model and swatch](studies.md) give the units, transport rules, three-band finite Kubelka–Munk layer solution, tests and assumptions. The brush moves mobile film and leaves a set backing intact. The inventory includes linseed oil.

## What is proved

The source for [motion.js](../site/vendor/motion.js) and [reading.js](../site/vendor/reading.js) is [A pulso at f1e2d3f](https://github.com/Protonk/a-pulso/tree/f1e2d3f00cea4cfe21f1516064a7610ccad00d84), with its [licence](../site/vendor/LICENSE). Both files match the upstream emitter output byte for byte. [coast.js](../site/vendor/coast.js) comes from [our own Lean definitions](../lean/RedSky/Water/Travel.lean) using the same expression printer. The [paper](https://github.com/Protonk/a-pulso/blob/f1e2d3f00cea4cfe21f1516064a7610ccad00d84/paper/A-PULSO.md) separates reaching a forced horizon from the subsequent unforced lifetime. Neither question about the whole landscape follows from our local use.

[Column.coast](https://github.com/Protonk/a-pulso/blob/f1e2d3f00cea4cfe21f1516064a7610ccad00d84/examples/Water/Column.lean) identifies the attained unforced evolution of the periodic shear $a\cos x+b\cos 3x$. Velocity is transverse to the variation, so self-advection vanishes. On the quarter-period from surface to bed this has zero surface shear and no bed slip. The two amplitudes decay by $A=\exp(-t)$ and $B=\exp(-9t)$. [Water.local_coast](https://github.com/Protonk/a-pulso/blob/f1e2d3f00cea4cfe21f1516064a7610ccad00d84/examples/Water.lean) covers every pair of moments. We use $t=0.0026\,dt/h^2$, absorbing $\nu(\pi/2)^2$ in the chosen rate. With $c=(A+B)/2$ and $d=\sqrt2(A-B)/4$ the update is

$$
(m',s')=((c+d)m+ds,\ dm+(c-d)s).
$$

The [paired study](studies.md#initial-data-and-observation) uses the upstream fifth-mode formulas to retain an extra depth coordinate through subsequent steps. The two-mode choice matters. Higher modes can preserve both averages while changing the surface velocity. [EmitWater.lean](https://github.com/Protonk/a-pulso/blob/f1e2d3f00cea4cfe21f1516064a7610ccad00d84/examples/EmitWater.lean) instantiates the shared arithmetic with expression strings. Neither that printer nor floating-point evaluation carries the proof. No [Toromi](https://github.com/Protonk/toromi/tree/21497d2c5f175259ac7baea1776362e619e45592) lifetime is assigned to a finite basin with walls and forcing.

[Face.lean](../lean/RedSky/Water/Face.lean) proves a downstream observation theorem for a single staggered face using `Water.mean_detects`. With all other contributions fixed, any changed incoming contrast changes the receiving height after a positive coast and nonzero step ratio. It also checks cancellation of one shared discharge and one pigment contact ledger over the reals. It does not prove the implementation, positivity or convergence of the full grid, weather, mechanics, optics or film.

[The closed-basin calculation](columns.md) extends the proof to the assembled wet graph. It establishes the discrete summation by parts, conservation of volume, energy balance and a one-step splitting bound. Long-term stability remains open.
