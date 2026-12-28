# Red Sky

*A moving painting*

[![Firline before sunrise](site/before.jpg)](https://protonk.github.io/redsky/)

**Figure 1.** Firline. [Visit Red Sky](https://protonk.github.io/redsky/) · [Full view](https://protonk.github.io/redsky/firline/)

## Paintings

[See all four paintings together](https://protonk.github.io/redsky/paintings/). Each painting has a page about its source and model, with a link to the full view.

[Firline](https://protonk.github.io/redsky/paintings/firline/) opens three degrees before sunrise. The observer sits 1.15 metres above a small tide pool. At the latitude of this study it takes about eighteen minutes for the sun to come up.

[Monkey’s birthday](https://protonk.github.io/redsky/paintings/monkeys-birthday/) looks across a reef and a curve of pale sand. A single stone casts a short shadow. The composition draws on [Vyacheslav Argenberg’s photograph of Shaheed Island, Andaman Islands](https://commons.wikimedia.org/wiki/File:Shaheed_Island,_Andaman_Islands,_Tropical_beach.jpg), 14 December 2009, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The painting gives the sea a wider opening. The photograph is a visual reference. All the geometry, motion and light are computed in the browser.

[The Ledge](https://protonk.github.io/redsky/paintings/the-ledge/) looks down into a long pool in the folded rock at Montaña de Oro. The Pacific disappears into fog. The composition draws on [*Montana de Oro State Park – Bluff Trail (16)* by Stilfehler](https://commons.wikimedia.org/wiki/File:Montana_de_Oro_State_Park_-_Bluff_Trail_(16).jpg), 23 August 2022, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The new relief, plants, water and shifting air are computed in the browser. The photograph supplies no pixels to the painting.

[Flor](https://protonk.github.io/redsky/paintings/flor/) looks past a flowering succulent to the beach and island at Pan de Azúcar. The composition draws on [*Reserva Nacional Pan de Azucar Flor* by Dulce Redon Molina](https://commons.wikimedia.org/wiki/File:Reserva_Nacional_Pan_de_Azucar_Flor.jpg), 3 September 2017, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The new view widens the coast and brings the blossom into focus. The plant, ground and distant shore are modelled in the browser. No part of the photograph is loaded.

The full views have no controls or sound. Each visit begins with the same weather. The public painter keeps working on the same wet canvas for as long as the framing and brush grid hold. Turning a phone starts a fresh canvas while the morning continues. The painter sees incident light, elapsed time and the stage of preparation. The air, water, lighting and oil calculations are the same for all four seats. Each page gives the local choices and their reasons. [The four paintings under one instrument](docs/common.md) records the first comparison. [Light from the beach](docs/return.md) follows the sand’s contribution to the grove and compares all four again.

## Studies

How far can a brush carry a little blue? What can we learn about a current by watching the height of the water? [The illustrated studies](https://protonk.github.io/redsky/studies/) lead to small, repeatable experiments. The [notes from the sittings](docs/README.md) keep a record of visits, stills and measurements.

## Lean

The pool uses [A pulso](https://github.com/Protonk/a-pulso)'s generated column calculation, preserved with its [MIT license](site/vendor/LICENSE). The isolated coast, the surrounding fluid solver and the brush have different mathematical status. See the [Lean sources](formal/), [one closed basin](docs/columns.md) and [the distinction](docs/model.md#what-is-proved).

Measuring [surface travel over a whole step](docs/coasts.md) suggested a [question for A pulso](docs/work-window.md) about positive work just before a rapid rise.

## Local viewing

Serve the contents of `site/` from any static host. For example, from this checkout run

```sh
python3 -m http.server 8617 --bind 127.0.0.1 --directory site
```

Open [Red Sky](http://127.0.0.1:8617/) in a browser with WebGL 2 and floating-point render targets. A still from the calculation stands in if initialization fails. There are no runtime packages, network data feeds or server-side computations.

Run the solver tests with `node experiments/check.mjs` on Node 24 or `deno run experiments/check.mjs`. Compare all four seats with `node experiments/shared.mjs` and check their dependencies with `node experiments/boundaries.mjs`. The [required browser replay](docs/common.md#checks) tests every pairing of light history and painter. Run [the JavaScript style checks](docs/studio.md#javascript-and-node) with `deno task style`.

[Working in the studio](docs/README.md#working-in-the-studio) covers the experiments, formal results and making another study.
