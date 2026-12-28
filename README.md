# Red Sky

*A moving painting*

[![Firline before sunrise](site/before.jpg)](https://protonk.github.io/redsky/)

**Figure 1.** Firline. [Visit Red Sky](https://protonk.github.io/redsky/) · [Full view](https://protonk.github.io/redsky/firline/)

## Paintings

[See the paintings together](https://protonk.github.io/redsky/paintings/) or open one on its own.

[Firline](https://protonk.github.io/redsky/firline/) opens three degrees before sunrise. The observer sits 1.15 metres above a small tide pool. At the latitude of this study it takes about eighteen minutes for the sun to come up.

[Monkey’s birthday](https://protonk.github.io/redsky/monkeys-birthday/) looks across a reef and a curve of pale sand. A single stone casts a short shadow. The composition draws on [Vyacheslav Argenberg’s photograph of Shaheed Island, Andaman Islands](https://commons.wikimedia.org/wiki/File:Shaheed_Island,_Andaman_Islands,_Tropical_beach.jpg), 14 December 2009. The painting gives the sea a wider opening. The photograph is a visual reference. All the geometry, motion and light are computed in the browser.

The page has no controls or sound. Each visit begins with the same weather. The public painter keeps working on the same wet canvas for as long as the framing and brush grid hold. Turning a phone starts a fresh canvas while the morning continues. The painter receives only an image of the incident light and the interval since its last pass.

## Studies

How far can a brush carry a little blue? What can we learn about a current by watching the height of the water? [The illustrated studies](https://protonk.github.io/redsky/studies/) lead to small, repeatable experiments. The [notes from the sittings](docs/README.md) keep a record of visits, stills and measurements.

## Lean

The pool uses [A pulso](https://github.com/Protonk/a-pulso)'s generated column calculation, preserved with its [MIT license](site/vendor/LICENSE). The isolated coast, the surrounding fluid solver and the brush have different mathematical status. See the [Lean sources](formal/), [one closed basin](docs/columns.md) and [the distinction](docs/model.md#what-is-proved).

## Local viewing

Serve the contents of `site/` from any static host. For example, from this checkout run

```sh
python3 -m http.server 8617 --bind 127.0.0.1 --directory site
```

Open [Red Sky](http://127.0.0.1:8617/) in a browser with WebGL 2 and floating-point render targets. A still from the calculation stands in if initialization fails. There are no runtime packages, network data feeds or server-side computations.

Run the solver tests with `node experiments/check.mjs` on Node 24 or `deno run experiments/check.mjs`.

The [studio notes](docs/studio.md#headless-checks-and-stills) describe how to repeat measurements. [Adding views](docs/views.md) covers the collection and independent canvases.
