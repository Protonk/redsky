# Afterimage

When do two films of equal mobile volume yield differently to the same pressure? [Afterimage.lean](Afterimage.lean) begins with an ideal model. It takes a volume of 10, spare brush capacity of 2, binding rate of 1 and a cutoff of 1. The films start with 4 and 6 units of free oil. Both exceed the saturation threshold of 3.5.

At time $\log(4 / 3.5)$ the first film is still saturated. At $\log 6$ the second has reached the cutoff. A pressure that lifts paint from the second alone exists exactly between these times. The example uses [the window theorem](../../lean/RedSky/Oil/Return.lean) to prove the equivalence for arbitrary real time.

## Can the painter make these films?

The working painter sets a layer when its free oil falls to 5% of total binder. A cutoff of 1 would need 20 units of binder in a film of volume 10. The last proof shows why this is impossible.

The second example keeps the same amounts of free oil and uses ten coats of pure binder. The cutoff is now 0.5 coats. With binding rate $k$ per second, the window closes at $\log(12)/k$ seconds. Two binding times ($2/k$ seconds) are too late for the first model in its own time units and still inside the second window. [Make a mark with vermilion](../borrow/mark.md) to try the same theorem on a pigmented layer.

## Check the examples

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
