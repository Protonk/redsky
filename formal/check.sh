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

lake build Water APulso.BrocotLattice APulso.VisibleWork APulso.WindWork
lake env lean -DwarningAsError=true --run examples/EmitWater.lean
cmp site/motion.js "$here/../site/vendor/motion.js"
cmp site/freeboard/reading.js "$here/../site/vendor/reading.js"
cmp LICENSE "$here/../site/vendor/LICENSE"
for file in "$here"/*.lean; do
  echo "Checking ${file##*/}"
  lake env lean -DwarningAsError=true "$file"
done
echo "Checked Red Sky against A pulso $expected"
