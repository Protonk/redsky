#!/bin/sh
# Run in the new project. All the clients use the checkout fetched by Lake.
set -eu
export LEAN_NUM_THREADS=${LEAN_NUM_THREADS:-2}
lake build RedSky.Water.Face RedSky.Light.Immersion RedSky.Oil.Return
lake env lean -DwarningAsError=true Coast.lean
lake env lean -DwarningAsError=true Mark.lean
sh paint.sh "$PWD/.lake/packages/redsky"
