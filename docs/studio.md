# Studio

[Red Sky](../README.md) · [Sittings](README.md)

[Open a paused painting](https://protonk.github.io/redsky/firline/?dev&paused) and use the JavaScript console. The ordinary URL exposes no instrument panel. The source uses ES modules with relative paths. After the headless checks pass, `node experiments/pages.mjs` checks the static entry pages, copies the site to `dist/` and verifies an import map on every painting. Each module URL carries a release key to keep the browser from mixing an old simulation with a new page.

[Soundings](soundings.md) lets you watch a private continuation, omit a wind impulse or follow a measure of wet paint. Escape returns you to the original morning.

[Compare painters](https://protonk.github.io/redsky/compare/) gives several hands one recording. [Describe a new painter](compare.md) by changing a rule, then ask what it did with its time and oil.

Add `?pair` to a painting for [two seats](cut.md#sit-twice) in one world. Use `?pair&raw` for both incoming images. The diagnostic pair has its own `?pair&dev&paused` mode. Each `redsky.advance()` there takes one exposure on both films. Use the single view for soundings and the [air readings](cut.md).

## Profiles

[See the collection](https://protonk.github.io/redsky/paintings/) or open [Firline](https://protonk.github.io/redsky/firline/), [Monkey’s birthday](https://protonk.github.io/redsky/monkeys-birthday/) or [The Ledge Below](https://protonk.github.io/redsky/the-ledge/). The [front page](https://protonk.github.io/redsky/) and collection use the public settings. Append experimental parameters to the individual painting’s URL. Its path determines the profile.

[profiles.js](../site/profiles.js) holds the starting values. Query parameters can override them. The developer console, raw view and recording tools work in all three profiles. For example, [pause over the reef](https://protonk.github.io/redsky/monkeys-birthday/?dev&paused) or [inspect the incoming light](https://protonk.github.io/redsky/monkeys-birthday/?raw). A bookmark includes the profile. The painter sees the same interface for every view.

The defaults and numerical checks below describe firline. See [the island study](model.md#island-study) for the reef, [The Ledge Below](ledge.md) for the marine layer and [the three views](views.md) for the profile and canvas interfaces.

## Studies

[Catalogue](https://protonk.github.io/redsky/studies/) · [Swatch](https://protonk.github.io/redsky/studies/swatch.html) · [Column](https://protonk.github.io/redsky/studies/column.html) · [Dark pool](https://protonk.github.io/redsky/studies/light.html) · [Rules, units and limits](studies.md)

[The clearing](https://protonk.github.io/redsky/studies/clearing.html) lets you inspect an archived passage, repeat a brush intervention or run it from scratch. The [visit notes](sittings/clearing.md) give the measurements and corrections.

[A second sitting](https://protonk.github.io/redsky/studies/sitting.html) saves a studio on this device and allows two returns to the same moment. [The visit notes](second-sitting.md) cover storage, clocks and replay.

[Studies VI through X](README.md) cover slow light, a submerged seam, a thread of blue, brush hours and a hidden ridge. Each entry in the [catalogue](https://protonk.github.io/redsky/studies/) leads to an interactive study.

## The third sitting

The [third sitting](README.md#third-sitting) predates the common instrument. To try its earlier hand and clock with today’s light, use [Firline](https://protonk.github.io/redsky/firline/?studio&hand=looking&sea=1) or [the island](https://protonk.github.io/redsky/monkeys-birthday/?studio&hand=looking&sea=1). Exact comparisons require the source from the original sitting.

All public views use the [same instrument](common.md). B keeps its oil film. The following hand works in overlapping territories on a ground of 5 µm of set white. `prime=0` exposes the original support. The `studio` flag changes the air and the meter speed.

| Parameter | Ordinary | With `studio` | Other choice |
|---|---|---|---|
| `air` | historical | coupled | |
| `hand` | following | following | looking, historical, transfer |
| `reach` | overlap | overlap | square for looking and following |
| `meter` | instant | slow | locked |
| `response` | partial | partial | full for the earlier meter |

Additional settings include `room=19` in °C for the oil, `rake=1` for relief under the display light and `pollen` to introduce the optional [tracer](pollen.md). A zero rake leaves the actual surface and the hand’s own view alone. With `air=coupled`, the atmosphere starts with 480 seconds of preparation. The [new hand](materials.md) has about 608 seconds of oil history compressed into its five preparatory exposures. The world and the painter then run with the clock rates below.

```js
redsky.advance(1)
const {w,h} = redsky.painter.film
redsky.deposit(Math.floor(w/2),Math.floor(h/2))
console.table(redsky.painter.film.account().rows)
redsky.stats().exposure
redsky.stats().pollen
```

Deposits are indexed in brush sites from the **lower left**. The older `inspect` uses normalized coordinates from the **upper left**. Deposit volumes are nanolitres, height is micrometres, action times are seconds on the oil clock including preparation. Each ledger unit is 50 nL. The studio hands’ `serviceSeconds` sums service across heads, which can work concurrently. Pollen accounts use square metres. The raw view uses the same exposure key without advancing it.

Bookmarks and optical recordings carry the [instrument version](common.md#which-canvas). Version 11 reconstructs ripple drift from [each face’s own depth](coasts.md). [A brush that remembers missing](compare.md#a-brush-that-remembers-missing) is now common to all three paintings. The [coastal air and returning light](cut.md) change the world behind a saved departure. All three paintings retain [Bundle](thread.md) from instrument 8. The historical and transfer hands keep Point. Stored studios from versions 7 through 9 in A second sitting retain their original hand. Version 7 resumes with Point. Version 10 resumes with its stored brush memory in the current world. New departures store the instrument’s memory with the hand. Bookmark replay requires the same version, initial settings and final dimensions. A separate optical tape can supply older light to a new painter of matching dimensions. That comparison has a different purpose. For an old result use a checkout of its source. Selecting `hand=historical` alone leaves the new light and metering intact.

## Time and light

Both the ordinary and studio links now start with `sea=.35`. Append `sea=1` for [proportional time](https://protonk.github.io/redsky/firline/?studio&sea=1) or `sea=0` to hold the open surface. The inlet, if enabled, sees the retimed waves. The closed tide pool keeps its independent solver and ripple clock. The five preparatory exposures still run in proportion, so a change of sea rate alone starts from the same image.

The solver clock ticks 30 times per simulated second. Springs and masses determine how many substeps the trees take per tick. The pool step is 1/60 s. The sea evaluates analytic phases, the atmosphere advances in 4 s steps with interpolation, and the solar position follows the accumulated solar clock. The painter takes one exposure every two solver ticks. A browser refresh can present the last canvas again. A slow device accrues `lag` instead of increasing a physics step or discarding paint history. Hiding the tab suspends the clocks. With the ordinary grid, a change of backing dimensions starts a fresh film at the current instant and preserves the live controls. At fixed aspect the site count stays the same. A study with an explicit pixel pitch skips a reset when aspect and grid both stay unchanged.

The historical atmosphere runs for 48 seconds before the other systems join it. Wave amplitudes start near wind equilibrium. The whole world runs for four seconds, then the brush takes five exposures spanning a further third of a second. Public time zero begins there. Reloading returns to the same initial conditions.

```js
redsky.stats()
redsky.advance(2)
redsky.inspect(.61, .28)
redsky.raw(true)
redsky.raw(false)
redsky.world.pool.read(996)
redsky.world.sea.sample(0, 20)
redsky.world.weather.wind(-4, 7, 12)
redsky.painter.film.account()
redsky.pause(false)
```

`advance` pauses and rounds to the nearest 1/15 second. `inspect` takes unit coordinates from the top left. It reads linear radiance, direction, solar transmission at the seat, and a direct sample of the solid buffer with depth in metres. Its clear and cloudy sky readings follow the view slope, clamped to the horizon below it. They are not the reflected ray. Sky alpha is residual transmittance. For a deeper reading, try the following in a landscape window.

```js
const pool = redsky.inspect(.50,.86)
pool.water
console.table(redsky.inspect(.61,.28).clouds)
```

When water is visible, the water reading gives a normal, reflected RGB, weight and transmitted or scattered RGB. For the pool, the weighted blend recovers the water light. With `pollen` enabled, mix this result with `grainRadiance` at `grainCoverage` before comparing with incident light. The probe includes the displaced entry point, bed hit, vertical depth and path length in metres. The sea has additional glitter, foam and haze.

The cloud table reruns the sky integrand along the nearest map ray, following the reflected direction at water. It lists distance, height, incremental optical depth, depth towards the sun, solar beam before cloud shadow, incoming view transmittance and added RGB. Two depth readings answer different questions.

* `pool.directSkyOpticalDepth` (also `pool.opticalDepth` for older probes) uses the direct lookup, clamped to the horizon when looking down.
* `pool.skyRay.opticalDepth` sums the cloud table. `skyRay.path` distinguishes direct and reflected paths. `skyRay.screenUV` projects the candidate sky direction back into the picture. It can lie outside the frame or be null for a direction behind or nearly parallel to the camera plane. A true `pool.water.mirrorHit` means the mirrored stand occludes that sky. The cloud integrand samples the nearest sky texel. The final optical shader uses filtering.

These readings remain on the optical side of the easel.

The pool cell comes from the displaced entry point. Use `redsky.world.pool.read(x+64*z)` inside the wet mask to see the reconstructed currents in m/s. Water volumes are in m³. `redsky.world`, `redsky.optics` and `redsky.painter` expose the live modules to an experiment.

| URL parameter | Default | Meaning |
|---|---|---|
| `dev` or `toys`, `paused` | absent | Expose the console, optionally begin paused |
| `viewport` | absent | With `dev`, use the window proportions for experiments with specified dimensions. Resizing can start a fresh film. |
| `seed`, `elev` | 61, −3 | Initial seed and solar elevation in degrees |
| `wind`, `humidity` | 5.8, 0 | Base m/s and additive reservoir saturation fraction |
| `fetch`, `exchange` | 14000, absent | Fetch in m and optional inlet |
| `haze`, `opacity` | 1, 3.3 | Aerosol multiplier and cloud extinction scale |
| `sea` | 0.35 | Open water, including the wind response of the amplitudes |
| `weather`, `trees`, `pool`, `sun`, `paint` | 1 each | Relative clock rates, with 0 for a hold |
| `speed` | 1 | Requested wall-clock multiplier for the whole sitting, limited by throughput |
| `painter` | B | A, B or C |
| `stock` | See [Film](../site/paint.js) | Eight comma-separated site-equivalent amounts per canvas site, in palette order |
| `pitch`, `grain`, `gain` | automatic, 1, 1 | 384 sites on the long side or explicit spacing in buffer pixels, surface texture and exposure multiplier |
| `raw`, `resolution` | absent, 1440 | Show the unpainted reference, longest buffer side in pixels |

Use [a faster sun](https://protonk.github.io/redsky/firline/?sun=90) to look through dawn in roughly twelve seconds. This changes the relative rate explicitly. The [ordinary painting](https://protonk.github.io/redsky/firline/) keeps the ordinary solar rate.

## Repeat an intervention

Empty numeric URL fields keep their defaults. Explicit zeros work within the permitted range. Malformed pigment inventories fall back to the normal stock of eight pigments.

`redsky.controls()` returns a copy of the live values. A change takes effect on the next step. The method rejects the entire change if any field is unknown, non-finite or out of range. Clock multipliers run from 0 to 32, or 600 for the sun. Wind runs from 0 to 14 m/s, humidity adjustment from −0.6 to 0.4 and surface temperature from −20 to 45 °C. Opacity runs from 0 to 24 and gain from 0.01 to 100. Exchange is a boolean.

```js
redsky.pause()
redsky.controls({rates:{sun:80,weather:3},forcing:{wind:4.5},exchange:true})
redsky.advance(3)
const first = redsky.capture()
redsky.controls({opacity:1.2,gain:1.08})
redsky.advance(1)
redsky.replay(first.mark)
const again = redsky.capture()
first.png === again.png
```

The bookmark stores initial settings, frame count, final buffer dimensions, changes through `controls` and film resets in order. Replay requires matching settings and final dimensions. It resimulates the world from the beginning and paints from the last fresh ground. Earlier films have no influence on the world. Arbitrary direct edits of a typed array are outside the recording. `capture` returns the bookmark, clock and water readings, pigment account, PNG data URL and the most recent linear RGBA buffer read as floats, bottom row first. GPU arithmetic can differ across devices. Repeatability was tested within each browser.

## One optical history

For an economical comparison use [this small canvas](https://protonk.github.io/redsky/firline/?dev&paused&resolution=640&sun=130&weather=4&sea=1). A recording starts a separate morning at time zero with the current rates and forcing. The running experiment remains paused. Stride is in 1/30 s solver ticks. Only the light samples and the elapsed paint intervals go to the painters. A sparse recording omits the intervening contacts deliberately. It is a new experiment.

```js
const tape = redsky.record(19,20)
const middle = redsky.compare(tape,9)
const last = redsky.compare(tape,18)
console.table(last.C.account.rows)
const picture = new Image()
picture.src = last.B.png
console.log(picture)
```

Each result contains `reference` as a PNG data URL and `A`, `B` and `C` with `png` and `account` fields. Pass a third argument to `compare` to vary C's stock. Each frame costs 16 bytes per pixel in memory. The published example uses 960 × 600, or about 167 MiB for the tape. No tape is retained by ordinary playback.

| Final optical sample | [Fresh A](stills/film-A.json) | [Persistent B](stills/film-B.json) | [Limited C](stills/film-C.json) |
|---|---|---|---|
| [![Reference](stills/film-reference.png)](stills/film-reference.png) | [![A](stills/film-A.png)](stills/film-A.png) | [![B](stills/film-B.png)](stills/film-B.png) | [![C](stills/film-C.png)](stills/film-C.png) |

These are historical stills and ledgers from the first film model at `657d178`. The experiment spans 12 painter seconds, 48 weather seconds and 26 solar minutes. A made 68,724 contacts on the last fresh ground. B and C each made 1,069,445 contacts across the sequence. C drew 207,746 nominal site volumes from recovery wells.

### Second sitting

The same recording schedule with the revised water optics and oil model generated the following study in WebKit. All three painters share one tape within this sitting. The underlying light differs between sittings.

| Final optical sample | [Fresh A](stills/second-A.json) | [Persistent B](stills/second-B.json) | [Limited C](stills/second-C.json) |
|---|---|---|---|
| [![Reference](stills/second-reference.png)](stills/second-reference.png) | [![A](stills/second-A.png)](stills/second-A.png) | [![B](stills/second-B.png)](stills/second-B.png) | [![C](stills/second-C.png)](stills/second-C.png) |

At 960 × 600 the array has 1,092 heads. B and C each made 273,740 strokes covering 619,067 contacts, including the prepared ground. The slowest head needed 2.72 seconds to prepare that ground. No head used more than the following 12 paint seconds. The [model notes](studies.md) describe the physical units, material balances and time allocation.

## JavaScript and Node

Run `deno task style` from the root. The [Pages workflow](../.github/workflows/pages.yml) uses Deno 2.9.10 for this step. It checks formatting and lint for browser JavaScript, Node scripts and experiments. The three [Lean exports](#lean) in `site/vendor/` retain the form produced by the printer.

Following [Idiomatic.js](https://github.com/rwaldron/idiomatic.js), use two spaces, consistent names, strict equality and clear control flow. Use braces on new control flow. [EditorConfig](../.editorconfig) and [Deno](../deno.json) cover whitespace, the existing 110-column single-quote format, naming, strict equality and the recommended lint rules. The checks currently allow single-statement bodies without braces. A separate formatting pass can enforce braces without obscuring changes to the calculations.

## Headless checks and stills

[Common instrument checks](common.md#checks) cover the fields, the recorded histories and fifteen optical buffers.

For a fresh checkout, start with `node experiments/paper/read.mjs` to check the [paper's arithmetic](remember.md#check-the-deal-from-the-archived-readings) without installing any packages. The [full replay](remember.md#repeat-the-sitting) also uses WebKit. A source download contains the readings. Use a Git clone with history to check the catalogue plates against their original revision.

Run from the repository root with Node 24. Deno also runs the first two files. The browser test needs Playwright only for the developer. It intercepts requests at a private origin and serves this checkout in memory.

```sh
node experiments/check.mjs
node experiments/hour.mjs
npm install --no-save --package-lock=false playwright@1.62.1
npx playwright install webkit chromium
node experiments/boundaries.mjs
node experiments/instruments.cjs --strict
ENGINE=chromium node experiments/instruments.cjs --strict
node experiments/browser.cjs '' before.png
node experiments/browser.cjs raw light.png
W=960 H=600 TAPE=19,20 node experiments/browser.cjs 'sun=130&weather=4&sea=1' film.png
ENGINE=chromium W=480 H=300 CHECK=1 node experiments/browser.cjs '' small.png
```

The [route walkthrough](../experiments/entrance.cjs) uses WebKit by default. With `ENGINE=chromium` it requests Metal on macOS. Set `SOFTWARE=1` to request SwiftShader there. The strict Chromium replay uses SwiftShader for consistency with CI.

The headless script accepts `profile=monkeys-birthday` to choose the corresponding page. `SECONDS_RUN` advances the live painter before the still. `INDEX` selects a zero-based tape exposure. `CHECK=1` runs a short intervention, exercises two canvases, tests replay across resizes and checks public links with and without scripting. The intervention changes the rates, so run the still experiment separately. To test the packaged site, run `node experiments/pages.mjs` first and set `PAGES=1` to verify that all modules use one release key. The optional `POSTER` path exports the fallback JPEG.

The one-hour run tests the solvers with the inlet enabled, independently of display and painting. At seed 61 it started at 1.07642794774 m³ and admitted 0.00007593947 m³. There was no outflow in this run. The maximum absolute inventory error at one-second observations was 4.32 × 10⁻¹⁵ m³ or less. The shorter test explicitly exercises both discharge signs. These figures concern this grid and these initial conditions.

The public frame stays 8∶5 through rotation. The headless script uses `?dev&paused&viewport` to honour the requested `W` and `H`, including the 640 × 420 recordings. For a phone layout check use the [entrance walk](../experiments/entrance.cjs). It checks the frame on desktop with Reduce Motion, on a phone in both orientations and with scripting disabled. `LIVE=1` walks the published pages.

### Which morning is in the catalogue?

The [catalogue](https://protonk.github.io/redsky/studies/) shows stills. After packaging, run `node experiments/studies.cjs` in WebKit to exercise the studies. Adding `--plates` writes to the source tree. Use a disposable clone for comparison. The rectangles on the page come from the observation windows and never enter the calculations.

* **III.** The full pool and its two details reproduce at [87f438b](https://github.com/Protonk/redsky/tree/87f438b75507e020021e46e12eb4025e9557bd18). Running the writer today uses the current light. On WebKit we got the same addition of 62.208 litres and the same 160 × 70 rectangle at (259, 412), with different colours in all three pictures.
* **IV.** The present writer takes the island from local Git at [19e4767](https://github.com/Protonk/redsky/tree/19e4767c4a89c1bae9f2b96f1c5ca48f0f82be36). It reconstructs the full view at 120 seconds and checks every pixel of the selected area against the archived detail.
* **V.** Use the [departure at Firline](second-sitting.md#repeat-the-measurements).

To check just the original pool plates from the repository root, with Playwright WebKit installed as above, run

```sh
original=$PWD
copy=$(mktemp -d)
git clone --quiet "$original" "$copy"
(
  set -e
  cd "$copy"
  git switch --detach 87f438b75507e020021e46e12eb4025e9557bd18
  node experiments/pages.mjs
  NODE_PATH="$original/node_modules${NODE_PATH:+:$NODE_PATH}" node experiments/studies.cjs --plates
  for name in pool rest raised; do
    cmp "site/studies/plates/$name.png" "$original/site/studies/plates/$name.png"
  done
)
```

All three files matched byte for byte on macOS arm64 with Playwright 1.62.1 WebKit. A byte comparison also sees changes in PNG encoding. Compare decoded pixels before attributing a difference to the light.

### Repeating the new trials

The short Node checks are listed in the [Pages workflow](../.github/workflows/pages.yml). The [water comparison](precision.md) also uses Python 3.9 or later with the standard library. The longer runs below include independent solver controls, an optical comparison and a continuous sunrise. Use Playwright WebKit for the browser scripts.

`sitting.cjs` runs all three paintings with the gallery settings. Set `SEAT` to choose one. It reads the packaged site by default or the deployed pages with `LIVE=1`. `TIMES` lists times to save. It still computes every exposure along the way. `PARAM` takes additional URL parameters. Include `studio` explicitly for the coupled air and slow meter used by earlier runs of this script.

```sh
node experiments/pages.mjs
node experiments/entrance.cjs
node experiments/studies.cjs
node experiments/thread.cjs --all
STILLS=/tmp/redsky-crossing node experiments/crossing.cjs
node experiments/atmosphere.mjs --long
node experiments/work.mjs --long
node experiments/direction.mjs --long
node experiments/tracers.mjs --long
node experiments/pollen-grid.mjs --long
node experiments/pollen-light.cjs --long
node experiments/reflection.cjs --paint
node experiments/twins.cjs --overlap --times=120
SEAT=firline PARAM='studio&resolution=480&sea=1&hand=looking' STILLS=/tmp/morning TIMES=120,400,420,450,750,1050,1100,1200 node experiments/sitting.cjs
```

## Lean

From the Red Sky root, with Git, elan and either Deno 2 or Node 24 installed, give the check its own clean checkout. For an existing checkout at the [pinned commit](../formal/a-pulso.rev), only the last command is needed.

```sh
git clone --no-checkout https://github.com/Protonk/a-pulso.git ../redsky-pulso
git -C ../redsky-pulso switch --detach "$(cat formal/a-pulso.rev)"
sh formal/check.sh ../redsky-pulso
```

[The check](../formal/check.sh) uses A pulso’s own Lean toolchain and Lake manifest. It builds Freeboard and the proof dependencies, compiles A pulso’s expression printer and [our exporter](../formal/EmitCoast.lean), then compares three freshly generated browser modules and the license byte for byte. It checks the local Lean files with warnings as errors. No published Freeboard JavaScript is needed. The check leaves tracked files alone.

The first build needs the upstream dependencies. To use precompiled Mathlib files, run `lake exe cache get` from the pinned A pulso checkout before the check. Use a clean Red Sky checkout too when testing a release. The check also sees any local drafts under `formal/*.lean`.

To regenerate the modules in `site/vendor/`, run `sh formal/check.sh ../redsky-pulso --emit`. This only builds the export dependencies and writes the three modules. Inspect the diff and run the full check afterwards. [What changed in the water](coasts.md) includes the independent numerical checks.

## Browser measurements

Run `python3 experiments/benchmark.py` and open the printed loopback URL in the browser being tested. Keep the page visible for twelve seconds. The test posts frame counts, dimensions, solver readings and WebGL status to that one-shot local process. The public site sends no benchmark data. A separate `experiments/safari.py` is available on machines already configured for Safari WebDriver.

An early build on Apple M5, Safari 27.2, 1440 × 743, delivered 180 new canvases in 12.034 visible seconds, with zero WebGL errors. A later measurement ended in a hidden tab and is unsuitable for a throughput estimate. WebKit and Chromium reproduced short edited histories within each browser. A WebKit phone viewport is a layout test. Physical iPhone and sustained thermal performance are still unmeasured.

Safari here exposed WebGPU. The first sitting uses WebGL 2 because floating-point targets, 3D texture filtering and ordinary fragment shaders cover this optical path. A compute implementation could keep pigment transfers and metering on the GPU and remove readback stalls. It would have to preserve the sequential brush transfer and accounting tests. No comparative WebGPU benchmark has been run.
