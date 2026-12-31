# Two Dune clients

With OCaml 5, Dune 3 and Node 24 on PATH, start in the Red Sky checkout.
Install into a temporary prefix and run both clients outside the tree.

```sh
root=$PWD
tmp=$(mktemp -d)
dune build --root ocaml @install
dune install --root ocaml --prefix "$tmp/prefix"
export OCAMLPATH="$tmp/prefix/lib${OCAMLPATH:+:$OCAMLPATH}"
cp -R examples/ocaml "$tmp/client"
cd "$tmp/client"
dune exec ./residue.exe
dune exec ./press.exe -- "$root/tools/studio.mjs"
```

[Residue](Residue.ml) uses `(libraries redsky)` and `Redsky.Oil` to find
two pressures straddling the brush's detection threshold. It runs entirely
in OCaml. [Press](Press.ml) uses `(libraries redsky.studio)` and
`Redsky_studio` to repeat a pickup on independent copies of a wet painting.
Pass the absolute path to the checkout's worker as shown above.
The last trial drops a copy even when the callback raises and checks
that the parent still answers after an invalid request. A missing Node
executable raises `Unix.Unix_error`. A worker that closes its output or
rejects a command raises `Redsky_studio.Error` in the client.

For a permanent install in an active opam switch, run
`dune install --root ocaml` after building from the checkout.
See the [library guide](../../ocaml/README.md) and [studio protocol](../../ocaml/studio/README.md).
