# A proposed observation in the pool

These are the conditions chosen before looking at the two ordinary runs. A negative result, including no pollen reaching the water at all, counts as an observation.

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
