# Red Sky

[Choose a painting](https://protonk.github.io/redsky/profiles/) · [See the unpainted light](https://protonk.github.io/redsky/?raw) · [Visit the studio](docs/studio.md)

| [firline](https://protonk.github.io/redsky/firline/) | [monkey's birthday](https://protonk.github.io/redsky/monkeys-birthday/) |
|---|---|
| [![Firline before sunrise](site/before.jpg)](https://protonk.github.io/redsky/firline/) | [![Monkey's birthday on the reef](site/monkeys-birthday.jpg)](https://protonk.github.io/redsky/monkeys-birthday/) |

**firline** opens three degrees before sunrise. The observer sits 1.15 metres above a small tide pool. At the latitude of this study it takes about eighteen minutes for the sun to come up. This is the [original view](https://protonk.github.io/redsky/).

**monkey's birthday** looks across a reef and a curve of pale sand. A single stone casts a short shadow. The composition draws on [Vyacheslav Argenberg’s photograph of Shaheed Island, Andaman Islands](https://commons.wikimedia.org/wiki/File:Shaheed_Island,_Andaman_Islands,_Tropical_beach.jpg), 14 December 2009. The painting gives the sea a wider opening. The photograph is a visual reference. All the geometry, motion and light are computed in the browser.

The page has no controls or sound. Each visit begins with the same weather. The public painter keeps working on the same wet canvas for as long as the framing and brush grid hold. Turning a phone starts a fresh canvas while the morning continues. The painter receives only an image of the incident light and the interval since its last pass.

The open sea in both paintings runs at 35% of the morning’s pace. The tide pool, wind, trees, sun and oil keep their original clocks. For proportional time use [firline](https://protonk.github.io/redsky/firline/?sea=1) or [monkey’s birthday](https://protonk.github.io/redsky/monkeys-birthday/?sea=1) with `sea=1`.

## The third sitting

[Sit in firline](https://protonk.github.io/redsky/firline/?studio) · [Sit on the island](https://protonk.github.io/redsky/monkeys-birthday/?studio) · [Field notes and stills](docs/sittings/morning.md)

These experimental mornings use the same two seats. A brush returns with traces of its previous work, judges the painting under oblique light and chooses from a box that changes with use. The studio brush now [follows changes in light](docs/materials.md#following-light) across neighbouring sites. Append `&hand=looking&sea=1` to repeat the original sitting. The meter takes eight minutes to adapt by one time constant. Near the ground, gusts travel and renew with the air that carries the clouds. Remove `?studio` to use the previous hand and weather.

[Oil and the working palette](docs/materials.md) · [How much does white reveal?](docs/twins.md) · [Wind at two scales](docs/weather.md) · [What the water carries](docs/pollen.md)

## The clearing

[Study IV](https://protonk.github.io/redsky/studies/clearing.html) · [Notes from a visit](docs/sittings/clearing.md) · [Water and work on the wet graph](docs/columns.md)

Compare a disappearing cloud with the paint it leaves behind. Inspect a square millimetre of the archived canvas or run the whole calculation in the browser.

## Second sitting

[Swatch](https://protonk.github.io/redsky/studies/) · [Column](https://protonk.github.io/redsky/studies/column.html) · [Dark pool](https://protonk.github.io/redsky/studies/light.html) · [The three painters](docs/studio.md#second-sitting) · [Methods and limits](docs/studies.md)

Watch a finite brush run out, follow two equally energetic columns into different marks, or add water and follow a refracted ray. The studies use the same film, pool and light calculations as the paintings.

## First sitting

[Field notes, choices and open problems](docs/sitting.md) · [Model and proof notes](docs/model.md) · [Reproduce the experiments](docs/studio.md) · [Adding views](docs/views.md)

| Fresh paint | Persistent canvas | Limited supply |
|---|---|---|
| [![A](docs/stills/film-A.png)](docs/stills/film-A.png) | [![B](docs/stills/film-B.png)](docs/stills/film-B.png) | [![C](docs/stills/film-C.png)](docs/stills/film-C.png) |

These archived first-sitting painters saw the same nineteen exposures through an accelerated sunrise. [Their final exposure](docs/stills/film-reference.png) is available before painting.

## Local viewing

Serve the contents of `site/` from any static host. For example, from this checkout run

```sh
python3 -m http.server 8617 --bind 127.0.0.1 --directory site
```

Open [the painting](http://127.0.0.1:8617/) in a browser with WebGL 2 and floating-point render targets. A still from the calculation stands in if initialization fails. There are no runtime packages, network data feeds or server-side computations.

Run the solver tests with `node experiments/check.mjs` on Node 24 or `deno run experiments/check.mjs`.

The pool uses [A pulso](https://github.com/Protonk/a-pulso)'s generated column calculation, preserved with its [MIT license](site/vendor/LICENSE). The isolated coast, the surrounding fluid solver and the brush have different mathematical status. See [the distinction](docs/model.md#what-is-proved).
