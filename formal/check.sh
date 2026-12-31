#!/bin/sh
set -eu
here=$(CDPATH='' cd "$(dirname "$0")" && pwd)
cd "$here/.."
root=$PWD
expected=$(cat "$here/a-pulso.rev")
upstream=$root/.lake/packages/a_pulso
usage='usage: sh formal/check.sh [path/to/a-pulso] [--painters|--emit]'
case "${1:-}" in
  -h|--help) echo "$usage"; exit 0 ;;
  ""|--painters|--emit) ;;
  -*) echo "$usage" >&2; exit 2 ;;
  *) upstream=$(CDPATH='' cd "$1" && pwd); shift ;;
esac
if [ "$#" -gt 1 ]; then echo "$usage" >&2; exit 2; fi
mode=${1:-}
case "$mode" in
  ""|--painters|--emit) ;;
  *) echo "$usage" >&2; exit 2 ;;
esac

# A supplied checkout can still provide the entire environment offline.
# Check the reader examples even when no Mathlib cache is available.
if [ "$upstream" != "$root/.lake/packages/a_pulso" ]; then
  cd "$upstream"
elif [ "$mode" != "--painters" ]; then
  lake resolve-deps
fi
if [ "$mode" != "--painters" ] || [ "$PWD" != "$root" ]; then
  if [ "$(git -C "$upstream" rev-parse HEAD)" != "$expected" ] ||
      [ -n "$(git -C "$upstream" status --porcelain)" ]; then
    echo "Expected a clean A pulso checkout at $expected" >&2
    exit 1
  fi
fi

out=$(mktemp -d "${TMPDIR:-/tmp}/redsky-lean.XXXXXXXX")
trap 'rm -rf "$out"' EXIT
check_reader() {
  if command -v deno >/dev/null; then
    deno run --allow-read "$root/checks/$2" > "$out/claims"
  else
    node "$root/checks/$2" > "$out/claims"
  fi
  cat "$root/lean/RedSky/Workshop/$1.lean" "$out/claims" | lean -DwarningAsError=true --stdin
  echo "Checked $2 against $1.lean"
}
if [ "$mode" != "--emit" ]; then
  check_reader Hours compare-hours.mjs
  check_reader Credit instrument-lean.mjs
  check_reader Reading reading-lean.mjs
  if [ "$mode" = "--painters" ]; then exit 0; fi
fi

if [ "$PWD" = "$root" ]; then
  if [ "$mode" = "--emit" ]; then
    lake build RedSky.Water.EmitCoast
  else
    lake build RedSky
  fi
  export LEAN_PATH="$out:$(lake env printenv LEAN_PATH)"
else
  lake build Freeboard APulso.HeatMoments APulso.RecentWork APulso.WindWork
  export LEAN_PATH="$out:$(lake env printenv LEAN_PATH)"
  compile() {
    file="$root/lean/RedSky/$1.lean"
    module="$out/RedSky/$1.olean"
    mkdir -p "$(dirname "$module")"
    lean -R "$root/lean" -DwarningAsError=true -o "$module" "$file"
  }
  for name in SurfaceTrace Travel EmitCoast; do compile "Water/$name"; done
  if [ "$mode" != "--emit" ]; then
    for name in Oil/Binding Oil/Yield Water/Transport; do compile "$name"; done
    for file in "$root"/lean/RedSky/*/*.lean; do
      name=${file#"$root/lean/RedSky/"}
      if [ ! -f "$out/RedSky/${name%.lean}.olean" ]; then compile "${name%.lean}"; fi
    done
    lean -DwarningAsError=true "$root/lean/RedSky.lean"
  fi
fi

if [ "$mode" != "--emit" ]; then
  for client in lean/Afterimage borrow/Coast borrow/Mark; do
    lean -DwarningAsError=true "$root/examples/$client.lean"
  done
fi
# A pulso distributes this printer as an example outside its Lake libraries.
lean -R "$upstream/examples" -DwarningAsError=true -o "$out/EmitWater.olean" "$upstream/examples/EmitWater.lean"
REDSKY_OUTPUT="$out" lean -DwarningAsError=true "$here/EmitCoast.lean"
vendor="$root/site/vendor"
cmp "$upstream/LICENSE" "$vendor/LICENSE"
for file in motion.js reading.js coast.js; do
  if [ "$mode" = "--emit" ]; then cp "$out/$file" "$vendor/$file"; fi
  cmp "$out/$file" "$vendor/$file"
  echo "Checked $file against Lean"
done
if [ "$mode" = "--emit" ]; then cp "$out/scalar.ml" "$root/ocaml/scalar.ml"; fi
cmp "$out/scalar.ml" "$root/ocaml/scalar.ml"
echo "Checked scalar.ml against Lean"
echo "Checked Red Sky against A pulso $expected"
