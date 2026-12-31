# When the brush says zero

[Start a painting in all three languages](../examples/borrow/README.md) · [Borrow a single calculation](../examples/README.md) · [Proof guide](../formal/README.md)

“Let two spots of the same colour and size rest together. One began with more free oil. Choose a time and a pressure so a clean brush lifts paint from the richer spot alone. If it picks up paint, put a mark next door.”

We gave those instructions to two painters working separately. One kept the pigment and total binder fixed and changed how much of the binder was free. The other mixed the same red with two different amounts of oil and delivered equal volumes. Both got selective pickup. Only the first had kept the amount of red fixed.

Try a third way. Use one mixture. Put one spot down a little earlier.

[![Two black strokes on the left, one on the right, beside matching sets of red spots](stills/second-stroke.png)](../examples/borrow/mark.md)

Both brushes picked up vermilion. The painter on the left read the scales. The other trusted the hand. [Change the pressure](../examples/borrow/mark.md#give-the-hand-a-little-more) to make them agree.

## What did you measure?

| Question | Lean | Native OCaml | JavaScript and the studio |
| --- | --- | --- | --- |
| Could one pressure separate two films? | [`separatesAt`](../lean/RedSky/Oil/Return.lean) asks whether **some** pressure in [0, 1] lifts from the second alone | [`Oil.threshold` and `Oil.contact`](../ocaml/oil.mli) test particular states and pressures | [`Oil`](../site/lib/oil/oil.js) binds the paint and inherits [contact](../site/lib/oil/paint.js) |
| How much moved onto the hairs? | [`pickup`](../lean/RedSky/Oil/Yield.lean) uses room **after** delivery | `taken` in coats | `taken` on a [studio receipt](../ocaml/studio/redsky_studio.mli). The increase in `Film.picked` over that contact |
| Did the hand feel the pickup? | The pressure window counts every positive amount | `seen` in coats | `picked` on the receipt. `moved` counts either felt delivery or felt pickup |
| What did the wind add? | `stress` in [`flow`](../lean/RedSky/Water/Face.lean) is the impulse [J](columns.md) in m²/s | `Water.advance` adds `kick` to mean and shear | `coastFace` takes `kick`. [Soundings](../experiments/soundings/face-trials.mjs) records `windKick` |
| Did the receiving water level change? | [`detects`](../lean/RedSky/Water/Face.lean) compares one face with all other contributions fixed | [`Water.advance`](../ocaml/water.mli) returns a new face | [`coastFace`](../site/lib/water/pool.js) writes into the supplied arrays |
| Where is the bed reflectance? | `rock` belongs to the `Cavity` | Pass `~rock` with the cavity containing `sky` and `back` | Pass `rock` first in `bedReturn(rock, { sky, back })` |
| How bright is the bed? | [`Cavity.bounded`](../lean/RedSky/Light/Immersion.lean) assumes passive coefficients and some escape | [`Light.bed_return`](../ocaml/light.mli) sums repeated reflections | [`bedReturn`](../site/lib/light/immersion.js) gives the same quantity. Transmission to the eye comes later |

One coat is 50 nL on 1 mm². A studio **contact** reports coats. An **inspection** reports nL. The ninth material already contains the free oil. Adding it again invents volume. The hand feels only transfers strictly above 10⁻¹⁰ coats. The boolean returned by a JavaScript contact can be false even though material changed hands.

The name `picked` changes meaning across the connection. [`Film.picked`](../site/lib/oil/paint.js) accumulates **raw** pickup across contacts. A studio receipt reports **felt** pickup for one contact under the same name. With the gentle pressure in the print, the running total grows while the receipt says zero.

For a local prediction choose `redsky`. For a trial with the full painter choose [`redsky.studio`](../ocaml/studio/README.md). It asks a Node worker to run the JavaScript studio. Comparing that answer to the same worker through the line protocol tests the connection. Compare against native `Redsky.Oil` to test two implementations. Use a fresh copy per pressure so the second test cannot spend the first one's residue.

## Follow a rest

Take the [red mixture](../examples/borrow/mark.md) at 19 °C. Shorten the older spot's lead to 30 seconds. Start the common clock when the younger spot lands. The rate is about 0.00514261 per second. The older spot leaves saturation after 39.36 seconds. The younger sets after 582.53 seconds. At each date we put the pressure halfway between the two thresholds.

| Common rest in seconds | Pressure | Older pickup in coats | Younger pickup in coats |
| ---: | ---: | ---: | ---: |
| 0 | 0.08 | 0 | 0 |
| 60 | 0.10921 | 0 | 0.03175 |
| 570 | 0.63791 | 0 | 0.01394 |
| 600 | 0.66 | 0 | 0 |

At the first date both spots are saturated. At 570 seconds the older one has already set. At 600 seconds both have set. A missed probe alone cannot tell you that all pressures fail. The [window theorem](../lean/RedSky/Oil/Return.lean) supplies that part of the argument. Its endpoints are open. A physical rest takes nonnegative seconds, even though the formula also has values at negative times.

The cutoff matters. [Afterimage](../examples/lean/README.md) starts with an ideal cutoff a painter could never get from that volume. The second proof uses the painter's cutoff. Keeping the volume, free oil and brush room fixed still gives a different closing time.

### Can you stop halfway?

[`rest_add`](../lean/RedSky/Oil/Binding.lean) says yes for an uninterrupted fixed-rate rest in real arithmetic. At [the earlier revision](https://github.com/Protonk/redsky/tree/1d683a9), try one coat of pure binder at 20 °C with 0.05021824496197296 coats free. On our machine one second left a clean brush able to take 14.857 nL at full pressure. Two half seconds left it nothing. One rounding step put the entire layer on the far side of 0.05.

The [working oil](../site/lib/oil/oil.js) and [native layer](../ocaml/oil.ml) now keep the amount free at the last transfer or temperature change. Each reading evaluates decay from there at the accumulated time. A touch that moves nothing leaves that interval alone. The [regression](../checks/oil.mjs) includes just such a touch. Equal accumulated times now give the same decision within an implementation. Different sums of decimal intervals and different exponential libraries can still disagree near the cutoff. The time recorded for setting is the time the painter observed it.

## Follow a face and a ray

[The coast clients](../examples/borrow/coast.md) take a step under an uphill surface gradient. Lean subtracts a positive head. JavaScript and OCaml **add** a signed impulse. Transport is in m²/s. Divide by depth for velocity, or multiply by seconds divided by cell width for this face's contribution to the receiving height. A theorem that distinguishes two exact heights needs an [error margin](precision.md) before you can claim a meter will distinguish them.

The [printer](../formal/EmitCoast.lean) takes four [coast expressions](../lean/RedSky/Water/EmitCoast.lean) to [JavaScript](../site/vendor/coast.js) and [OCaml](../ocaml/scalar.ml). The native library uses `center` and `top_mean`. The two other expressions, `mix` and `polynomial`, travel with them in the private generated module. The `examples/EmitWater.lean` named by [motion](../site/vendor/motion.js) and [reading](../site/vendor/reading.js) lives in [A pulso](https://github.com/Protonk/a-pulso/blob/f1e2d3f00cea4cfe21f1516064a7610ccad00d84/examples/EmitWater.lean). The OCaml face update, the two light integrations and the two contact laws are written separately. [Regeneration](../formal/check.sh) compares source bytes. [The installed clients](../checks/ocaml.sh) compare numerical observations.

A white bed under a lossless surface should return one. With sky and return fractions each ½, the exact remainder after *n* reflections is 2⁻ⁿ. In double precision we reached one on the 54th reflection. Choose a bounce count or an error tolerance before iterating. Equality with the previous reading measures the resolution of the arithmetic.

For a nearly closed cavity compare incoming light with the fraction that can escape, `1 − back`. The old absolute tolerance admitted `sky = 2⁻⁴⁰` and `back = 1 − 2⁻⁵³`. Both clients returned 8,192 for a white bed. They now reject that pair. Excess within 10⁻¹² **relative to escape** is rounded down to the passive limit. If the return fraction rounds to one, neither client can resolve escape. [The optical checks](../checks/immersion.mjs) exercise both sides of the boundary.

[Compare the three paintings before and after these repairs](borrowing.md#after-the-binding-change).
