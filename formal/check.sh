#!/bin/sh
# Run from Red Sky with a clean A pulso checkout as the sole argument.
set -eu
here=$(CDPATH='' cd "$(dirname "$0")" && pwd)
expected=$(cat "$here/a-pulso.rev")
cd "${1:?usage: sh formal/check.sh /path/to/a-pulso [--painters]}"
if [ "$(git rev-parse HEAD)" != "$expected" ] || [ -n "$(git status --porcelain)" ]; then
  echo "Expected a clean A pulso checkout at $expected" >&2
  exit 1
fi

# Generate actual reader claims first, then check them against the local
# arithmetic module under the A pulso checkout's pinned Lean toolchain.
check_reader() {
  module_file=$1
  reader_file=$2
  if command -v deno >/dev/null; then
    generated=$(deno run --allow-read "$here/../experiments/$reader_file")
  else
    generated=$(node "$here/../experiments/$reader_file")
  fi
  { cat "$here/$module_file"; printf '\n%s\n' "$generated"; } | lake env lean -DwarningAsError=true --stdin
  echo "Checked $reader_file against $module_file"
}
check_reader Hours.lean compare-hours.mjs
check_reader Credit.lean instrument-lean.mjs
check_reader Reading.lean reading-lean.mjs
if [ "${2:-}" = "--painters" ]; then exit 0; fi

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
