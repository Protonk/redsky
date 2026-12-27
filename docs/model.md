# Instruments and limits

All lengths are metres unless specified. The observer looks along positive z. The x axis points right and y up. Zero elevation is the resting pool surface. A seed selects initial conditions and fine geometry. The view and the coefficients below are choices for this sitting.

## Island study

The original parameters below describe **firline**. The second profile, **monkey's birthday**, starts at 35° solar elevation and 12° N in the same equinox model. It is an imagined morning. The reference photograph supplies the composition, without prescribing a weather history or exact site coordinates.

* A warm surface at 27 °C and a vertically correlated moisture supply feed a lower bank of cumulus with a thinning upper layer. The base wind is 5.1 m/s and the sea has 7.3 km of fetch. The same pressure projection, phase transfer, dispersive modes and column coasts run in both views.
* The [island geometry](../site/island.js) replaces the conifers with spreading, forked crowns and tufts of long curved blades. Their springs use the shared wind. A second projection of the moving stand and relief along the solar direction yields shadows on the sand. It covers a finite 16 × 22 m patch. The direct beam gets a separate cloud ray because the sun is outside the camera view.
* The pool grid moves 2.54 m left and 1.42 m farther from the seat. The bed, wind sampling, reflection, optional inlet and probe follow the same translation. The reef drops away just beyond the pool, opening more water between the observer and the distant islands. The shallow-water colour is an approximation based on illumination and distance. The strand has a fixed slope and no sediment transport.
* The horizon falls 63% of the way down the picture. The brighter daylight study uses a different exposure multiplier and a finer contact spacing. The painter receives the same optical inputs, with no profile or object identifier.

## Weather

[weather.js](../site/weather.js) carries three wind components in m/s, temperature anomaly in K, and vapour and condensate in g/kg on a 44 × 44 × 20 volume. The box is 19.8 × 19.8 × 9 km. Sides wrap, vertical velocity vanishes across the lids, and scalar backtraces clamp vertically. Steps last four seconds. The displayed fields interpolate in time.

The starting point is the moist Boussinesq model in [Harris, chapters 2 and 5](https://markmark.net/dissertation/harrisDissertation.pdf), particularly the distinction between advection and phase changes. [Miyazaki and colleagues](https://www.researchgate.net/publication/3922430_A_Method_for_Modeling_Clouds_Based_on_Atmospheric_Fluid_Dynamics) offer another way to split motion and condensation into local calculations.

* Backtrace all six fields with trilinear interpolation. Relax horizontal velocities towards a turning wind profile over 375 s. Add vertical acceleration $9.81(T'/280-0.001q_c)-v_y/110$. Cool a rising parcel by 0.0028 K/m relative to its environment. Relax the anomaly over 250 s.
* Pressure falls exponentially over 8190 m. Environmental temperature is 14 °C less 6.4 K/km. Compute saturation with the empirical vapour-pressure fit in Harris `2.1.7. Condense a fraction $1-\exp(-dt/11)$ of the excess, divided by $1+0.17q_s$ for thermal feedback. Negative transfer evaporates at most the available liquid. Exchange cancels between the two phases and releases 2.48 K per g/kg condensed. The cold upper layer extrapolates the fit and omits ice.
* A moving moisture reservoir restores total water over 420 s. The three humidity maxima near 1, 3 and 7.4 km are initial and ongoing forcing choices. Water also changes through interpolation and clipping. There is no precipitation budget.
* Subtract a forward pressure gradient after 14 warm-started Jacobi passes on the backward divergence. This is an approximate projection. Advection is dissipative. There is no explicit molecular viscosity or resolved cascade. Wind relaxation, buoyancy and drag supply or remove energy.

The camera lies in the central bottom cell. Nearby branches and pool stress take the same resolved velocity at 225 m and a logarithmic height reduction with roughness length 8 cm. Fourteen horizontal transverse modes with wavelengths of about 2 to 95 m are carried past both by the time integral of that velocity. At 5 m/s they pass in roughly 0.4 to 19 seconds. Their strength scales with the forcing. The along-height phase offset is a modelling choice. No air travels from a distant cloud to a particular leaf by fiat. Below 450 m this is a shared reconstruction, with no resolved shelter or return force on the atmosphere. A nested domain would need mass-consistent inflow and a treatment of unresolved stress at its edge.

## The stand

[forest.js](../site/forest.js) holds transverse displacement in metres and velocity in m/s for each member. The root is fixed. For a child at attachment fraction $f$, the elastic and damping force is $k(fx_p-x)+c(fv_p-v)$. The support receives the reaction multiplied by $f$, the derivative of the attachment displacement. The parent precedes its children in memory. All forces accumulate before a semi-implicit Euler update at 30 Hz.

Chosen masses are in kg. Given angular frequency $\omega$, stiffness is $m\omega^2$ and damping is $0.52m\omega$. Relative horizontal air speed drives quadratic drag with coefficient 0.39 times exposed area in m². The second visible component is a projection of drag and a small downward load. Trunks have slower modes than boughs. Fine shoots inherit motion. Distant crowns use a single oscillator per tree. [Habel, Kusternig and Wimmer](https://www.cg.tuwien.ac.at/research/publications/2009/Habel_09_PGT/Habel_09_PGT-draft.pdf) motivated the reduction to a few modes per branch.

This model spends wind work, stores spring energy and dissipates it through damping. It has no torsion, structural calibration, individual needle dynamics or exact preservation of branch lengths. The mesh is a perspective arrangement of tapered members and sprays. The forest has limited depth when viewed from an angle different from the seat.

## Open water

[sea.js](../site/sea.js) keeps 32 wavevectors, amplitudes in m and phases in radians. Five incoming components are independent swell. Twenty-seven take energy from the local ten-metre wind, with a 14 km fetch. The density has the Pierson–Moskowitz shape $0.0081g^2\omega^{-5}\exp[-1.25(\omega_p/\omega)^4]$ with a fetch-dependent peak $22(g^2/(UF))^{1/3}$. Amplitudes start from $\sqrt{2S\Delta\omega}$ with seeded spread and directional projection, then relax over $55/\omega$ seconds. Directions are fixed at initialization. Energy is open to wind input and decay. See the [spectral construction in Arc Blanc](https://jcgt.org/published/0014/01/05/paper.pdf).

The phase is $k\cdot x-\omega t+\phi$ with $\omega^2=g|k|$. Phase speed is twice group speed for a narrow band. `Sea.sample` gives both elevation and the linear orbital velocity at mean sea level. One can follow a group or integrate a buoy from this reading. A material particle has a different path from a crest.

[Water optics](../site/gl/water.js) filter short components as the pixel footprint grows, approximate the wave intersection with one displacement correction, and add unresolved slope from higher harmonics. Reflection uses the resulting normal, Schlick Fresnel and the illuminated surroundings. Foam near the shelf is an estimate from crest and depth, with no air or momentum inventory. There is no shoaling, overturning, offshore boundary or reflected wave train from the headland.

## Bounded water

[shore.js](../site/shore.js) supplies the variable bed, stones and boundary. [pool.js](../site/pool.js) samples it on 64 × 40 cells spaced 8 cm apart. Columns with less than 2.5 cm resting depth or outside the basin are excluded. Faces connect only two wet cells. Unconnected faces carry zero flux. The fixed mask reflects long waves. The optical mesh samples the same relief more finely.

At each positive face, $m$ is depth times mean horizontal velocity and $s$ depth times half the difference of the two layer averages, both in m²/s. $h$ is the average of the two resting depths. At 60 Hz, add the wind impulse $J$ to both, subtract $gh\,dt\,\Delta\eta/dx$ from the mean, then apply the exact column matrix below. Wind stress divided by water density is modelled as $8\,10^{-6}|U|U$ at 42 cm, interpolated from a 32 cm lattice. Update elevation by minus the discrete divergence of the new means times $dt$. Each interior discharge occurs twice with opposite signs. These are linear long waves. Surface displacement does not alter the resting depth in the coefficients. Horizontal advection of layer momentum, wetting and drying are absent.

The default pool is closed. With `?exchange`, a single notch reads sea height relative to the pool at (0.45, 4.65) m. The still sea is 31 cm lower. Net discharge in m³/s is $0.018([H_s-0.008]_+^{3/2}-[\eta-0.008]_+^{3/2})$. The two reservoirs are coupled only through this signed discharge. There is no inlet momentum jet or change to offshore waves. `Pool.inspect` measures volume, positive and negative transfers, and the residual. A water-level change in the pool is consequential even though it is small.

In the image, gradients of the grid elevation combine with eight shorter wind-driven gravity-capillary slopes modulated by the reconstructed surface speed. These unresolved ripples add no water. The water plane is at resting elevation for the intersection. Reflection comes from a mirrored stand and the same sky, transmission from Snell refraction into the relief with three-band absorption. A local Jacobian estimates sunlight concentration on a horizontal bed. It does not trace caustics through a folded surface. Parallax uses a 12 m reference distance and the reflection map can miss nearby rocks. Bed illumination and water extinction are estimates.

## Light

[light.js](../site/light.js) and the [sky shaders](../site/gl/light.js) use an equinox hour angle at 49° N with a chosen camera bearing. Daybreak begins at −3°. The Earth has radius 6371 km. For every sampled altitude and solar direction the table rejects rays through the Earth, then integrates extinction up to 100 km. Rayleigh and aerosol densities have scale heights of 8 and 1.25 km. Their ground extinction coefficients in inverse kilometres are (0.0058, 0.0135, 0.0331) and 0.005 times the haze setting.

The clear view integrates transmittance and single scattering along curved-altitude sightlines in 44 intervals. [Hillaire's sky-view and transmittance tables](https://diglib.eg.org/server/api/core/bitstreams/f17c98cb-60c8-4a58-b459-181dd009ef4e/content) suggested caching these two different questions separately. A 52-step integration through the advected condensate samples five more points towards the sun for self-shadowing. Altitude-dependent motion advects fine noise used to reconstruct subcell density. Extinction is proportional to that density after thresholding. The periodic box repeats along sufficiently long sightlines. The horizon and distant ridges use an analytic haze approximation.

Light is linear RGB in relative solar units, held in RGBA16F before exposure. Foreground solids receive the local direct beam through the solar cloud column, plus a sky estimate. The stand and shore use camera-space depth testing. The diffuse term is an empirical approximation to indirect light. The light field is neither spectrally calibrated nor energy closed. The ground does not yet cast complete shadows. The solar disc and highlights are broadened for finite sampling. `redsky.inspect` provides contributing samples, not a complete light path.

## What crosses the easel

The [painter](../site/painter.js) gets the rectangular array of linear RGB samples, its dimensions and elapsed paint time. Alpha in the final light buffer is constant. It has its own grain, brush, pigment and exposure settings. It cannot read wind, depth, solar angle, world coordinates, motion vectors, region labels or intended contours. The unpainted view uses the same log-average exposure and display curve without the brush or recipe mapping.

The brush estimates the local intensity gradient, then samples five positions across and along a narrow footprint. It changes chroma and contrast and compresses highlights. Each contact has one load shared by those samples. A short lateral sweep carries 18% of the lifted material to the next contact, with the rest put aside. A pressure and wetness rule controls pickup. Wetness decays over 140 s and contact restores it. This models adhesion through pickup resistance. A dry portion is harder to lift. It does not integrate Navier–Stokes flow in oil or a yield-stress thin film.

[Film](../site/paint.js) stores eight nonnegative pigment volumes per site, in site areas times a nominal film thickness, and a wetness fraction. A begins each image from a fresh ground. B draws on unlimited tubes and retains the previous layer. C has finite stock and sorts lifted mixtures into 512 wells by visible colour. Withdrawals take a proportional share of a well, preserving the actual mixture. At the end of a sweep the heel also empties into storage. For every pigment, initial stock plus new supply equals stock remaining plus canvas plus scrap. At A's next exposure the book starts over. At a screen resize all painters start a new canvas.

The palette uses approximate three-band absorption and scattering coefficients for eight nineteenth-century colours. The recipe fit uses tetrahedra sharing the white-black axis in $K/S$ space. After mixing the two coefficients separately, $q=K/S$ gives opaque reflectance $1/(1+q+\sqrt{q(q+2)})$. Thickness controls the share of warm ground still visible. This is an opaque Kubelka–Munk approximation, not finite-layer spectral transfer. [Baxter and colleagues' IMPaSTo](https://gamma-web.iacs.umd.edu/IMPASTO/) describes a fuller wet-film model. The current model cannot uncover separate old dry glazes.

A weighted neighbourhood blends jittered contacts using squared distance measured along and across the local tangent, reduced by thickness. This soft version of an anisotropic power diagram avoids hard polygon borders. Sites stay fixed. The pigments move. The display uses a bristle modulation and a fixed weave. [Hertzmann's curved strokes](https://mrl.cs.nyu.edu/publications/painterly98/) suggest an alternative to the short raster sweeps. A coupled bundle with separate loads remains open.

## What is proved

The source for [motion.js](../site/vendor/motion.js) is [A pulso at 345a532](https://github.com/Protonk/a-pulso/tree/345a532f2d41fb0109f202e8490c39d2c5792111), with its [license](../site/vendor/LICENSE). The file is byte-for-byte the upstream emitter output. The [paper](https://github.com/Protonk/a-pulso/blob/345a532f2d41fb0109f202e8490c39d2c5792111/paper/A-PULSO.md) separates reaching a forced horizon from the subsequent unforced lifetime. Neither question about the whole landscape follows from our local use.

[Column.coast](https://github.com/Protonk/a-pulso/blob/345a532f2d41fb0109f202e8490c39d2c5792111/examples/Water/Column.lean) identifies the attained unforced evolution of the periodic shear $a\cos x+b\cos 3x$. Velocity is transverse to the variation, so self-advection vanishes. On the quarter-period from surface to bed this has zero surface shear and no bed slip. The two amplitudes decay by $A=\exp(-t)$ and $B=\exp(-9t)$. [Water.local_coast](https://github.com/Protonk/a-pulso/blob/345a532f2d41fb0109f202e8490c39d2c5792111/examples/Water.lean) covers every pair of moments. We use $t=0.0026\,dt/h^2$, absorbing $\nu(\pi/2)^2$ in the chosen rate. With $c=(A+B)/2$ and $d=\sqrt2(A-B)/4$ the update is

$$
(m',s')=((c+d)m+ds,\ dm+(c-d)s).
$$

The two-mode choice matters. Higher modes can preserve both averages while changing the surface velocity. [EmitWater.lean](https://github.com/Protonk/a-pulso/blob/345a532f2d41fb0109f202e8490c39d2c5792111/examples/EmitWater.lean) instantiates the shared arithmetic with expression strings. Neither that printer nor floating-point evaluation carries the proof. No [Toromi](https://github.com/Protonk/toromi/tree/21497d2c5f175259ac7baea1776362e619e45592) lifetime is assigned to a finite basin with walls and forcing.

[Face.lean](../formal/Face.lean) proves a downstream observation theorem for a single staggered face using `Water.mean_detects`. With all other contributions fixed, any changed incoming contrast changes the receiving height after a positive coast and nonzero step ratio. It also checks cancellation of one shared discharge and one pigment contact ledger over the reals. It does not prove the implementation, positivity or convergence of the full grid, weather, mechanics, optics or film. A next object for proof is a weighted discrete divergence on the wet-cell graph with a pressure-gradient adjoint and a stability estimate for the split step.
