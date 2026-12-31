# A coast and a bed

Follow the same small experiment through the [OCaml client](coast.ml), [JavaScript comparison](coast.mjs), and [Lean statements](Coast.lean). The first seven readings follow one water face. The last three follow light returning from the bed.

## One face, two heights

The face is half a metre deep, with a centimetre uphill over a `0.08 m` cell. Both trials share the same negative pressure impulse, about `−0.01021875 m²/s`. In the model, the positive uphill head is subtracted from the mean flow. The initial shear contrast is zero for the low trial and `0.1 m²/s` for the high trial. Both coast for 1/60 s at 0.0026 m²/s. The dimensionless clock reads `rate × time / depth²`.

The isolated receiving height contributions are `−0.0021281053234501967 m` with zero contrast and `−0.0021179004061100612 m` with `0.1 m²/s` contrast. The higher trial is less negative by `1.020491734013548e-05 m`. The impulse is common to both, so the change comes from the contrast evolving during the coast. The Lean statement proves these heights differ for positive time and nonzero `time / cell width`, with the other height fixed at zero. It does not calculate these decimal readings.

The client also compares the final mean and shear transports with the `top` and fading surface transport averages. Transports use `m²/s` and receiving heights use metres. The fading average weights the coast toward its end with a `0.8 s` memory.

## Light returning from the bed

At `0.5 m` depth and extinction `0.25 m⁻¹`, midpoint quadrature estimates the dimensionless sky and bed-return fractions. With bed reflectance `0.5`, the response is bed radiance divided by refractive index squared, relative to the sky. Attenuation keeps it positive and below `0.5`. With zero extinction, a white bed returns one when sky and return fractions sum to one. Lean proves this conditional result and that a valid cavity has return fraction below one. It does not certify the numerical quadrature.

The ten readings from the two clients agree within `1e-12` for this shared case. That regression catches drift in signs, clocks, units, or quadrature here. The light still needs a final directional transmission to reach the eye.
