#!/bin/sh
set -eu

root=$(CDPATH= cd "$(dirname "$0")/.." && pwd)
tmp=$(mktemp -d "${TMPDIR:-/tmp}/redsky.XXXXXXXX")
trap 'rm -rf "$tmp"' EXIT

cd "$root/ocaml"
dune runtest
dune build @install
dune exec ./test/check.exe -- --samples > "$tmp/samples"
node test/reference.mjs < "$tmp/samples"
node "$root/checks/studio.mjs"
dune install --prefix "$tmp/prefix"

# Compile as consumers in a separate project, outside this checkout.
mkdir "$tmp/client"
cd "$root/examples/ocaml"
cp *.ml dune dune-project "$tmp/client/"
cd "$tmp/client"
export OCAMLPATH="$tmp/prefix/lib${OCAMLPATH:+:$OCAMLPATH}"
dune exec ./residue.exe
dune exec ./press.exe -- "$root/tools/studio.mjs"

# The Lean workflow checks the two proofs that accompany these clients.
cp -R "$root/examples/borrow" "$tmp/borrow"
cd "$tmp/borrow"
sh paint.sh "$root"
