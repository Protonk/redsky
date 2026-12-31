# Afterimage

When do two films of equal mobile volume yield differently to the same pressure? [Afterimage.lean](Afterimage.lean) takes a volume of 10, spare brush capacity of 2, drying rate of 1 and a cutoff of 1. The films start with 4 and 6 units of free oil. Both exceed the saturation threshold of 3.5.

At time $\log(4 / 3.5)$ the first film is still saturated. At $\log 6$ the second has reached the cutoff. A pressure that lifts paint from the second alone exists exactly between these times. The example uses [the window theorem](../../lean/RedSky/Oil/Return.lean) to prove the equivalence for arbitrary real time.

Run from the Red Sky root.

```sh
lake exe cache get
lake build RedSky.Oil.Return
lake env lean examples/lean/Afterimage.lean
```

To use the same import in another Lake project, use [the same Lean version](../../lean-toolchain) and add this dependency to its `lakefile.toml` while the two checkouts are siblings.

```toml
[[require]]
name = "redsky"
path = "../redsky"
```

Copy Afterimage.lean into that project and run `lake update redsky`, `lake build RedSky.Oil.Return` and `lake env lean Afterimage.lean`. For a published dependency, replace the path line with `git = "https://github.com/Protonk/redsky.git"` and add a `rev` line naming the desired commit.
