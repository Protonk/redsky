# Red Sky

*A moving painting*

[![Firline before sunrise](site/before.jpg)](https://protonk.github.io/redsky/)

**Figure 1.** Firline. [Visit Red Sky](https://protonk.github.io/redsky/) · [Full view](https://protonk.github.io/redsky/firline/)

## [Borrow](examples/README.md)

Use Red Sky in a painting of your own. Clone with `git clone https://github.com/Protonk/redsky.git` and work from the checkout root. Record `git rev-parse HEAD` with a study so you can come back to the same painter.

[Make a painting with Lean, OCaml and JavaScript together](examples/borrow/README.md). From a published checkout, `sh examples/borrow/start.sh ../my-painting` builds a separate project pinned to that revision. [When the brush says zero](docs/correspondence.md) follows the same observation through all three languages.

| Start with | Try | Take into your project |
| --- | --- | --- |
| [Lean](lean/README.md) | `lake exe cache get` then `lake build` | [Import one result](examples/lean/README.md) about two films that look alike with `lake env lean examples/lean/Afterimage.lean`. |
| [OCaml](ocaml/README.md) | `dune build --root ocaml @install` | [Install the Dune libraries](examples/ocaml/README.md). Use water, light and oil calculations directly with `redsky`. |
| [The working studio](ocaml/studio/README.md) | `node tools/studio.mjs` waits for input. Enter `1 early`, then `1 inspect 1 20`. | Send light or touch the paint on a copy. Use `redsky.studio` from OCaml or the [line protocol](ocaml/studio/README.md#local-line-protocol-v1) from another language. |
| [JavaScript](site/lib/README.md) | `npm pack` | [Paint Last ferry](examples/javascript/README.md) using the same light and oil as the gallery. |

Inside the npm archive, begin with the [JavaScript library guide](site/lib/README.md). The other links here describe the [full checkout](https://github.com/Protonk/redsky).

The gallery lives in [site](site/). Its shared calculation is in [site/lib](site/lib/). [Experiments](experiments/README.md) are repeatable sittings. [Notes](docs/README.md) keep what we saw. [Checks](checks/) test the results and [tools](tools/) record and publish them.

## Paintings

The [code is MIT licensed](LICENSE). [Credits and terms for the paintings](ARTWORK.md) travel with each view.

[See all three paintings together](https://protonk.github.io/redsky/paintings/). Each painting has a page about its source and model, with a link to the full view.

[Firline](https://protonk.github.io/redsky/paintings/firline/) opens three degrees before sunrise. The observer sits 1.15 metres above a small tide pool. At the latitude of this study it takes about eighteen minutes for the sun to come up.

[Monkey’s birthday](https://protonk.github.io/redsky/paintings/monkeys-birthday/) looks across a reef and a curve of pale sand. A single stone casts a short shadow. The composition draws on [Vyacheslav Argenberg’s photograph of Shaheed Island, Andaman Islands](https://commons.wikimedia.org/wiki/File:Shaheed_Island,_Andaman_Islands,_Tropical_beach.jpg), 14 December 2009, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The painting gives the sea a wider opening. The photograph is a visual reference. All the geometry, motion and light are computed in the browser.

[The Ledge Below](https://protonk.github.io/redsky/paintings/the-ledge/) looks down into a long pool in the folded rock at Montaña de Oro. The Pacific disappears into fog. The composition draws on [*Montana de Oro State Park – Bluff Trail (16)* by Stilfehler](https://commons.wikimedia.org/wiki/File:Montana_de_Oro_State_Park_-_Bluff_Trail_(16).jpg), 23 August 2022, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The new relief, plants, water and shifting air are computed in the browser. The photograph supplies no pixels to the painting.

The full views are silent. The arrow beside each painting returns to its page. Each visit begins with the same weather. The whole 8∶5 painting fits the screen. Turn a phone or resize the window and the painter keeps working on the same wet canvas. The painter sees incident light, elapsed time and the stage of preparation. The air, water, lighting and oil calculations are the same for all three seats. Each page gives the local choices and their reasons. [The three paintings under one instrument](docs/common.md) records the first comparison. [Light from the beach](docs/return.md) follows the sand’s contribution to the grove and compares all three again.

## Studies

How far can a brush carry a little blue? What can we learn about a current by watching the height of the water? [The illustrated studies](https://protonk.github.io/redsky/studies/) lead to small, repeatable experiments. [Choose a question](experiments/README.md) to see the evidence and try it again. The [notes from the sittings](docs/README.md) keep a record of visits, stills and measurements.

[When is a mixture mixed?](https://github.com/Protonk/paddlewheel/blob/main/MIXING.md) is a working paper and teaching workshop at [Paddlewheel](https://github.com/Protonk/paddlewheel). [Follow the blue](https://protonk.github.io/redsky/studies/mixing.html) from one well through a brush to eight cards. Lose a slip that says zero. [What will the hand buy now?](https://github.com/Protonk/paddlewheel/blob/main/docs/workshop/instructions.md)

The editors at Robo Ludens found a second use for the slip. [Slide it down an inch](https://protonk.github.io/redsky/studies/mixing.html#another-inch) on *Monkey’s birthday*. [Does that inch buy any paint?](https://github.com/Protonk/paddlewheel/blob/main/docs/workshop/inch.md)

In [While the paint is wet](https://github.com/Protonk/paddlewheel/blob/main/MIXING.md#v--while-the-paint-is-wet) a brush leaves most of its paint behind. [Which part gets more paint onto the canvas?](https://github.com/Protonk/paddlewheel/blob/main/docs/workshop/roll.md)

[Leave one studio face down](https://protonk.github.io/redsky/studies/eighth.html) and predict its painting from seven others. Follow [one impression](docs/eighth.md) into the oil, then [compare the paintings](docs/remember.md#the-plates) when a brush forgets at service and when it waits for paint to move.

With Node 24, run `node checks/eighth.mjs` to [check the sixteen continuations](docs/eighth.md#repeat-the-sitting) and, from the [Paddlewheel checkout](https://github.com/Protonk/paddlewheel#repeat-a-sitting), `node experiments/paper/read.mjs` to [check the missed contacts](docs/remember.md#check-the-deal-from-the-archived-readings).

## Lean

The pool uses [A pulso](https://github.com/Protonk/a-pulso)'s column calculation, preserved with its [MIT licence](site/vendor/LICENSE). [Our exporter](formal/EmitCoast.lean) generates browser arithmetic from both Lean libraries and [OCaml functions](ocaml/scalar.ml) from the same Red Sky expressions. The isolated coast, the surrounding fluid solver and the brush have different mathematical status. See the [Lean sources](lean/RedSky/) and [proof guide](formal/README.md), [one closed basin](docs/columns.md) and [the distinction](docs/model.md#what-is-proved).

A moving column can give [two readings of still water](docs/coasts.md#two-readings-of-still-water). [Soundings](docs/soundings.md#did-it-turn-between-two-readings) can measure how far the surface ran each way. Measuring travel over a whole step also suggested a [question for A pulso](docs/work-window.md) about positive work just before a rapid rise.

## Local viewing

Serve the contents of `site/` from any static host. For example, from this checkout run

```sh
python3 -m http.server 8617 --bind 127.0.0.1 --directory site
```

Open [Red Sky](http://127.0.0.1:8617/) in a browser with WebGL 2 and floating-point render targets. A still from the calculation stands in if initialization fails. There are no runtime packages, network data feeds or server-side computations.

Run the solver tests with `node checks/check.mjs` on Node 24 or `deno run checks/check.mjs`. Compare all three seats with `node checks/shared.mjs` and check their dependencies with `node checks/boundaries.mjs`. The [required browser replay](docs/common.md#checks) tests every pairing of light history and painter. Run [the JavaScript style checks](docs/studio.md#javascript-and-node) with `deno task style`.

[Working in the studio](docs/README.md#working-in-the-studio) covers the experiments, formal results and making another study.
