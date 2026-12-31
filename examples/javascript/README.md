# Last ferry

Four lights from a quay break up in a wake. The low sun supplies the red band at the waterline.

From the checkout root, with Node 24 and npm, install the local package into a fresh directory
and run the painting there.

```sh
work=$(mktemp -d)
cp examples/javascript/ferry.mjs "$work/"
npm install --prefix "$work" --ignore-scripts --install-links .
cd "$work"
node ferry.mjs
```

Open `ferry.ppm` in Preview or another PPM viewer. Run the last command again after each edit
to replace the still.

Try moving the amber lamps apart in `lamps`. Positions count pixels from the left edge.
For a different subject, replace `light(x, y)` with a lookup in your own 480 × 320 image,
returning RGB values like `[180, 60, 45]` for each pixel. The origin is the top left.

The brush samples once every eight pixels. A second pass picks up wet paint and pulls it
downward in broken lines. Try changing `canvas.rest(25)` to `canvas.rest(1800)` to give
the oil time to bind before the teeth touch it.
