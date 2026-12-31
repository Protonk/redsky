#!/bin/sh
# Make a separate project from the committed example and pin its painter.
set -eu
if [ "$#" -ne 1 ]; then
  echo "Usage: sh examples/borrow/start.sh NEW-DIRECTORY" >&2
  exit 2
fi
root=$(CDPATH='' cd "$(dirname "$0")/../.." && pwd)
rev=$(git -C "$root" rev-parse HEAD)
mkdir "$1"
cd "$1"
git -C "$root" archive "$rev":examples/borrow | tar -xf -
git -C "$root" show "$rev":lean-toolchain > lean-toolchain
git -C "$root" show "$rev":LICENSE > LICENSE
cat > lakefile.toml <<EOF
name = "borrower"

[[require]]
name = "redsky"
git = "https://github.com/Protonk/redsky.git"
rev = "$rev"
EOF
lake update redsky
sh run.sh
