#!/bin/sh
# Run from Red Sky with a clean A pulso checkout as the sole argument.
set -eu
here=$(CDPATH='' cd "$(dirname "$0")" && pwd)
expected=$(cat "$here/a-pulso.rev")
cd "${1:?usage: sh formal/check.sh /path/to/a-pulso [--painters|--emit]}"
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
if [ "${2:-}" != "--emit" ]; then
  check_reader Hours.lean compare-hours.mjs
  check_reader Credit.lean instrument-lean.mjs
  check_reader Reading.lean reading-lean.mjs
  if [ "${2:-}" = "--painters" ]; then exit 0; fi
fi

lake build Freeboard APulso.HeatMoments APulso.RecentWork APulso.WindWork
# Compile the printer from source. No dependency on Freeboard's last site build.
out=$(mktemp -d "${TMPDIR:-/tmp}/redsky-lean.XXXXXXXX")
trap 'rm -f "$out"/*.olean "$out"/*.js; rmdir "$out"' EXIT
export LEAN_PATH="$out:$(lake env printenv LEAN_PATH)"
lean -R examples -DwarningAsError=true -o "$out/EmitWater.olean" examples/EmitWater.lean
for module in SurfaceTrace Travel; do
  echo "Checking $module.lean"
  lean -R "$here" -DwarningAsError=true -o "$out/$module.olean" "$here/$module.lean"
done
REDSKY_OUTPUT="$out" lean -R "$here" -DwarningAsError=true "$here/EmitCoast.lean"
vendor="$here/../site/vendor"
cmp LICENSE "$vendor/LICENSE"
for file in motion.js reading.js coast.js; do
  if [ "${2:-}" = "--emit" ]; then cp "$out/$file" "$vendor/$file"; fi
  cmp "$out/$file" "$vendor/$file"
  echo "Checked $file against Lean"
done
if [ "${2:-}" = "--emit" ]; then exit 0; fi

for module in Binding Yield Transport; do
  echo "Checking $module.lean"
  lean -R "$here" -DwarningAsError=true -o "$out/$module.olean" "$here/$module.lean"
done
for file in "$here"/*.lean; do
  case "${file##*/}" in EmitCoast.lean|SurfaceTrace.lean|Travel.lean|Binding.lean|Yield.lean|Transport.lean) continue ;; esac
  echo "Checking ${file##*/}"
  lean -R "$here" -DwarningAsError=true "$file"
done
echo "Checked Red Sky against A pulso $expected"
