#!/bin/sh
# Make a separate project from the committed example and pin its painter.
set -eu
if [ "$#" -ne 1 ]; then
  echo "Usage: sh examples/borrow/start.sh NEW-DIRECTORY" >&2
  exit 2
fi
root=$(CDPATH='' cd "$(dirname "$0")/../.." && pwd)
rev=$(git -C "$root" rev-parse HEAD)
if [ -d "$1" ]; then
  echo "Choose a new directory. To resume a project, run 'lake update redsky' and 'sh run.sh' inside it." >&2
  exit 2
fi
mkdir "$1"
cd "$1"
git -C "$root" archive "$rev":examples/borrow -- . ':(exclude)start.sh' ':(exclude)README.md' | tar -xf -
git -C "$root" show "$rev":lean-toolchain > lean-toolchain
git -C "$root" show "$rev":LICENSE > LICENSE
cat > lakefile.toml <<EOF
name = "borrower"

[[require]]
name = "redsky"
git = "https://github.com/Protonk/redsky.git"
rev = "$rev"
EOF
cat > README.md <<EOF
# A brush that decides

This project uses [Red Sky at $rev](https://github.com/Protonk/redsky/tree/$rev).
Run \`lake update redsky\` to fetch that revision, then \`sh run.sh\` to check the
proofs and paint both panels. Open \`mark.ppm\` and [read the brush](mark.md).
[Follow a water face and one band of light](coast.md) in the other experiment.

Once Lake has fetched the painter, \`sh paint.sh .lake/packages/redsky\` runs
the numerical clients alone. Keep the Lake files and lean-toolchain together.
EOF
lake update redsky
sh run.sh
