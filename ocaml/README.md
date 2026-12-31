# Redsky

The native library takes ordinary OCaml values and returns fresh states.
The build uses OCaml and Dune alone. We test with OCaml 5.3 and Dune 3.

From the checkout root, build and test with

```sh
dune build --root ocaml @install
dune runtest --root ocaml
```

Install to your current switch with `dune install --root ocaml` or choose a
prefix with `--prefix`. Add `(libraries redsky)` to a Dune executable and
use `open Redsky`. See the [standalone Dune project](../examples/ocaml/README.md)
for both clients. Run `checks/ocaml.sh` with Node 24 for the native tests,
JavaScript comparison, temporary installation and both client runs.

Residue asks how much material a clean brush carries just before it
can feel the pickup. Each pressure acts on the same rested layer.

For the full JavaScript painter, [redsky.studio](studio/README.md) runs
a local Node process and tests pressure on independent copies of a wet film.

[The second stroke](../examples/borrow/mark.md) uses both routes in a [new project](../examples/borrow/README.md). [When the brush says zero](../docs/correspondence.md) names the quantities shared with Lean and JavaScript.

## Following the calculation

- [Water](water.mli) takes one signed face from [the pool](../site/lib/water/pool.js).
  The ordinary pool uses rate 0.0026, interval 1/60 s and memory 0.8 s.
  Divide top and fading by face depth for velocities. The mean and shear
  follow [motion](../site/vendor/motion.js), the fifth correction follows
  [reading](../site/vendor/reading.js) and the observations follow
  [coast](../site/vendor/coast.js). Both center and weighted use the
  [OCaml formulas](scalar.ml) emitted from Lean. For long intervals the fading average
  factors out the slower exponential to keep the product finite.
- [Light](light.mli) prepares [hemisphere](../site/lib/light/immersion.js) once and
  accepts many optical paths. Iterate step from zero to count bounces or
  use bed_return for the fixed point in [Immersion](../lean/RedSky/Light/Immersion.lean).
- [Oil](oil.mli) carries the nine material volumes and the free portion of
  the last volume. [Film.contact](../site/lib/oil/paint.js) exchanges material
  before the next [binding interval](../site/lib/oil/oil.js). The backing is an
  ordered sequence of set layers with the newest directly under the
  mobile layer. The caller stores each set layer when it arrives.
  [Yield](../lean/RedSky/Oil/Yield.lean) expresses pickup on a positive layer and
  [Binding](../lean/RedSky/Oil/Binding.lean) treats its binding rate as given.

These local calculations use floating point. The Lean results concern
the corresponding real formulas. The caller supplies neighbouring faces,
incident illumination or the brush path as needed.

Run the comparison against the site's JavaScript with Node 24 from the root

```sh
dune exec --root ocaml ./test/check.exe -- --samples | node ocaml/test/reference.mjs
```

The native tests check split intervals, fixed points and conservation.
The comparison uses the pool interval for both face types, three paths
through water and twelve contacts across pressure and drying time.
