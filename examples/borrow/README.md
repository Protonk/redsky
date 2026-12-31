# A brush that decides

Start a small painting outside Red Sky. A brush lifts so little vermilion that the hand reports zero. The two painters disagree about what to do next.

From a checkout of a published Red Sky revision, choose a new directory. You need Git, Elan, OCaml 5, Dune 3, Node 24 and npm. The first run downloads Lean dependencies, including Mathlib. Allow several gigabytes and time to compile the water imports. The build uses two Lean threads unless you set `LEAN_NUM_THREADS`.

```sh
sh examples/borrow/start.sh ../my-painting
cd ../my-painting
```

Open `mark.ppm` in an image viewer. [Read the two panels](mark.md) or [follow a water face and one band of light](coast.md). Change the clients here and run `sh run.sh` to repeat both experiments.

If the download stops, enter the new directory and run `lake update redsky` there. Once Lake has fetched Red Sky, you can run `sh paint.sh .lake/packages/redsky` even if you interrupted the proofs. Resume them with `sh run.sh`. The starter leaves existing directories alone.

## Take the project home

[The starter](start.sh) copies the committed clients and Lean toolchain, then writes the original checkout's full revision into the new project's `lakefile.toml`. Lake fetches that revision from GitHub. Keep the Lake files and `lean-toolchain` with your work. After moving to another machine, run `lake update redsky` and `sh run.sh` in the project.

[The proofs](run.sh) import just the modules they use. [The painting script](paint.sh) installs the Dune libraries under `_install`, packs and installs the JavaScript package, and gives the OCaml client the path to the studio worker. All three use the same checkout in `.lake/packages/redsky`. Keep it intact while using the worker. No running gallery or web server is needed.

To try just the numerical clients, copy this directory outside Red Sky and run `sh paint.sh /absolute/path/to/redsky` from the copy. You can use that route without Lean.
