#!/bin/sh
# Use the same painter for the Dune libraries, JavaScript archive and worker.
set -eu
if [ "$#" -ne 1 ]; then
  echo "Usage: sh paint.sh REDSKY-DIRECTORY" >&2
  exit 2
fi
redsky=$(CDPATH='' cd "$1" && pwd)
dune build --root "$redsky/ocaml" @install
dune install --root "$redsky/ocaml" --prefix "$PWD/_install"
export OCAMLPATH="$PWD/_install/lib${OCAMLPATH:+:$OCAMLPATH}"
archive=$(npm pack --silent --offline --ignore-scripts "$redsky")
npm install --prefix "$PWD" --offline --ignore-scripts --no-save --no-audit --no-fund "./$archive"
dune exec ./coast.exe > coast.txt
node coast.mjs < coast.txt
dune exec ./mark.exe -- "$redsky/tools/studio.mjs" > mark.txt
node mark.mjs < mark.txt
echo "Painted $PWD/mark.ppm"
