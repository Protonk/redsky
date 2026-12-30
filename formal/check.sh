#!/bin/sh
# Run from Red Sky with a clean A pulso checkout as the sole argument.
set -eu
here=$(CDPATH='' cd "$(dirname "$0")" && pwd)
expected=$(cat "$here/a-pulso.rev")
cd "${1:?usage: sh formal/check.sh /path/to/a-pulso}"
if [ "$(git rev-parse HEAD)" != "$expected" ] || [ -n "$(git status --porcelain)" ]; then
  echo "Expected a clean A pulso checkout at $expected" >&2
  exit 1
fi

# Prove the four actual reader claims in the same module as the general result.
# Finish generating them before starting Lean, so a reader error fails the check.
reader="$here/../experiments/compare-hours.mjs"
if command -v deno >/dev/null; then
  readings=$(deno run --allow-read "$reader")
else
  readings=$(node "$reader")
fi
{ cat "$here/Hours.lean"; printf '\n%s\n' "$readings"; } | lean -DwarningAsError=true --stdin
echo "Checked the painter comparisons against Hours.lean"
lake build Water APulso.BrocotLattice APulso.VisibleWork APulso.WindWork
lake env lean -DwarningAsError=true --run examples/EmitWater.lean
cmp site/motion.js "$here/../site/vendor/motion.js"
cmp site/freeboard/reading.js "$here/../site/vendor/reading.js"
cmp LICENSE "$here/../site/vendor/LICENSE"
# Keep our local modules importable without installing them in A pulso.
out=$(mktemp -d "${TMPDIR:-/tmp}/redsky-lean.XXXXXXXX")
trap 'rm -f "$out"/*.olean; rmdir "$out"' EXIT
export LEAN_PATH="$out:$(lake env printenv LEAN_PATH)"
for module in Binding Yield Transport; do
  echo "Checking $module.lean"
  lean -R "$here" -DwarningAsError=true -o "$out/$module.olean" "$here/$module.lean"
done
for file in "$here"/*.lean; do
  case "${file##*/}" in Binding.lean|Yield.lean|Transport.lean) continue ;; esac
  echo "Checking ${file##*/}"
  lean -R "$here" -DwarningAsError=true "$file"
done
echo "Checked Red Sky against A pulso $expected"
