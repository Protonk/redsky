# One instrument, four mornings

[See the paintings together](https://protonk.github.io/redsky/paintings/) · [The audit](dependencies.md) · [Repeat a sitting](studio.md) · [Light from the beach](return.md)

The [current comparison](cut.md#all-four-at-the-same-age) puts all four mornings under the same coastal air and light calculation. [Sit twice](cut.md#sit-twice) to see two views of the same instant.

These stills record the first shared instrument. The [next sitting](return.md) follows light from the beach into the grove and compares all four again. [Four details at thirty seconds](bundle.md) compares two hands.

Look just above the left side of Flor’s beach. The island still has a peak in the middle column. In the last column I can barely make out where it was. We can now ask two separate questions. How much contrast survived the trip through the air? What did the hand do with what arrived?

| Seat | Earlier oil | Shared light | Shared oil |
|---|---|---|---|
| [Firline](https://protonk.github.io/redsky/paintings/firline/) | ![Earlier painting](stills/instruments/firline-public.jpg) | ![Incident image](stills/common/firline-raw.jpg) | ![Common oil film](stills/common/firline-oil.jpg) |
| [Monkey’s birthday](https://protonk.github.io/redsky/paintings/monkeys-birthday/) | ![Earlier painting](stills/instruments/monkeys-birthday-public.jpg) | ![Incident image](stills/common/monkeys-birthday-raw.jpg) | ![Common oil film](stills/common/monkeys-birthday-oil.jpg) |
| [The Ledge](https://protonk.github.io/redsky/paintings/the-ledge/) | ![Earlier painting](stills/instruments/the-ledge-public.jpg) | ![Incident image](stills/common/the-ledge-raw.jpg) | ![Common oil film](stills/common/the-ledge-oil.jpg) |
| [Flor](https://protonk.github.io/redsky/paintings/flor/) | ![Earlier painting](stills/instruments/flor-public.jpg) | ![Incident image](stills/common/flor-raw.jpg) | ![Common oil film](stills/common/flor-oil.jpg) |

The [earlier oil](instruments.md) comes from the audit. The other two columns are views from [the same calculation](https://github.com/Protonk/redsky/tree/f7e6c02), captured in Playwright WebKit at 640 × 420 after five preparatory exposures and 0.4 s. The middle column is a display of the light with the current meter and tone curve. The actual input to the painter is floating-point linear RGB. The JPEGs are for looking, never inputs to the tests.

* **Firline.** More sky gets between the sprays. The old violet mass of the point has gone almost black. A few stones in the pool separate from their surroundings. The warm return on the sea is broad.
* **Monkey’s birthday.** A blue patch of sky is still visible in the reef pool. Much of the turquoise beyond it is gone, along with the sharp shadow of the lone stone. The sea already looks silvery before the painter sees it.
* **The Ledge.** The groove and the breaking water read more distinctly. There is less yellow among the plants. The birds remain quite distinct in the incoming image and begin to merge with the edge in oil.
* **Flor.** I can follow the fold into the throat of the flower. The white line where the sea turns along the beach and the top of the island are much easier to find before the brush passes.

Several calculations changed on the way from the first column to the last. Those pairs cannot identify a single cause. On the next pass we can change one common quantity, hold the initial conditions fixed and make this comparison again.

## Does the peak disappear?

On the first look I nearly lost the peak. The measurement surprised me. At 0.4 s, the peak was 17.65% darker than its two neighbours in linear light. After tone mapping the difference was 7.82 counts on the 0–255 display. In oil it was still 6.19 counts. Some of the difference persists even where it is hard to recognise the shape.

Use three 16 × 8 pixel rectangles on rows 36 through 43 from the top. Their left edges are at x = 180, 230 and 280. In each rectangle average `0.27 R + 0.62 G + 0.11 B`. Subtract the middle value from the mean of the outer pair. Read the two displays on the same frame. The windows are an observer’s choice and are never supplied to the brush.

| Seconds | Difference in linear light, relative solar units | Reference display, counts | Oil display, counts |
|---:|---:|---:|---:|
| 0 | 0.01165 | 7.95 | 6.19 |
| 0.4 | 0.01160 | 7.82 | 6.19 |
| 2 | 0.01146 | 7.65 | 6.29 |
| 6 | 0.01121 | 7.49 | 6.34 |
| 12 | 0.01105 | 7.20 | 6.48 |
| 30 | 0.01401 | 9.42 | 6.84 |
| 60 | 0.01620 | 10.93 | 8.12 |

For the first twelve seconds the contrast in the reference dwindles while the contrast in oil grows slightly. By a minute both are up. I shifted the three windows together by all nine combinations of horizontal offsets −4, 0, 4 pixels and vertical offsets −3, 0, 3. The contrary movement between 0.4 and 12 seconds showed up in five of those nine positions. These nearby readings overlap. They are a check on how much the choice of seat within the picture matters. They establish neither a general lag nor a perceptual threshold.

<details>
<summary>Repeat the reading in the browser</summary>

Open [Flor paused](https://protonk.github.io/redsky/flor/?dev&paused) with a 640 × 420 pixel buffer from the start. Run this in the console. The result is a reading for this crop, with no pass mark.

```js
const { gpu, optics } = redsky;
const gl = gpu.gl;
if (gl.canvas.width !== 640 || gl.canvas.height !== 420) {
  throw Error('Set the viewport and reload before preparing the film');
}
function display(raw) {
  redsky.raw(raw);
  const pixels = new Uint8Array(640 * 420 * 4);
  gl.readPixels(0, 0, 640, 420, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
  return pixels;
}
function dip(pixels, dx = 0, dy = 0) {
  function patch(left) {
    let m = 0;
    for (let j = 36 + dy; j < 44 + dy; j++) {
      for (let i = left + dx; i < left + 16 + dx; i++) {
        const k = 4 * ((419 - j) * 640 + i);
        m += (.27 * pixels[k] + .62 * pixels[k + 1] + .11 * pixels[k + 2]) / 128;
      }
    }
    return m;
  }
  return .5 * (patch(180) + patch(280)) - patch(230);
}
for (const t of [0, .4, 2, 6, 12, 30, 60]) {
  redsky.advance(t - redsky.stats().frames / 15);
  console.log(t, dip(gpu.read(optics.light)), dip(display(true)), dip(display(false)));
}
```

</details>

## Where the differences end

The [profile](../site/profiles.js) describes a model, camera, seed, equinox Sun, wind, offshore fetch, sea level and atmospheric boundary conditions. Titles, descriptions, poster and crop are for the host. Each [painting page](https://protonk.github.io/redsky/paintings/) gives the reasons and the numerical values under **Initial conditions and framing**. We chose these conditions for the composition.

[World](../site/world.js) selects the builder once. Shapes, joints, wet cells and a sampled [survey](../site/survey.js) come out of the model. The near wash needs the whole interval from 5 to 23 m in the surveyed range. A basin has a signed boundary or an explicitly empty domain. A survey contains height in metres, two dimensionless slopes, linear RGB reflectance, mesh materials with a thin-tissue fraction, and the chart coefficients. The expanding grid subtracts the effect of lateral spreading from its depth derivative. Geometry includes the two distant ridges. The wrack, dipping seams, petal folds and leaves get their material properties here. The [simulation](../site/simulation.js), [optics](../site/optics.js) and [film](../site/studio.js) have no catalogue dependency.

### Air, springs and water

* The two weather experiments use the same [moisture supply by height](../site/air-grid.js). The profile’s humidity is an additive fraction of saturation. Temperature enters the saturation law continuously. The former 22 °C switch is gone. The upper clouds use one material, extinction scale 3.3 and aerosol multiplier 1. The low marine concentration multiplies the same [liquid water profile](../site/marine.js) in g/m³. The [nearby air](cut.md#air) has its own water account. Its wind departure drives the springs, pool stress and pollen. The droplet integral is skipped when there is neither an offshore layer nor local condensate.
* The public choice remains the historical air with the sea clock at 0.35. I also tried `air=coupled` on all four with the same instant meter. More blue shows between clouds above the grove and in the upper part of Firline, where the pool becomes darker. A single opening does little to tell us how the stand and clouds will move together. Keep the [air trial](weather.md) separable from a change to the hand.
* [Springs](../site/forest.js) use the parent attachment and tip displacements throughout. Absolute row sums bound the mass-normalised stiffness and damping, with a drag allowance. A conservative linear estimate chooses the number of substeps inside 1/30 s. The first three models take one and Flor takes two. Strong nonlinear gusts remain outside the estimate.
* [Waves](../site/sea.js) supply height, slope and energy. The [wash](../site/wash.js) remembers foam and wetness on every near shelf, a 24 × 18 m patch. Crest height, local depth, slope and wave variance drive breaking. The distant coast has no resolved near patch. Its breaking term has no local foam history. These are optical approximations and move no water into the pool.
* The [bounded solver](../site/pool.js) and [generated modules](../site/vendor/) are unchanged. All three basins run the column and conservation checks. The [formal result](columns.md) concerns the isolated motion. It confers no proof on the surrounding water, weather, light or paint. In a [simulated hour](../experiments/hour.mjs) with Firline’s inlet enabled at seed 61 the pool admitted 75.94 mL. The maximum absolute volume discrepancy was 4.32 × 10⁻¹⁵ m³ or less.

### Light

The [two diffuse streams](cut.md#light) include a return from the illuminated shore. All four run the same Sun, direct and diffuse occlusion, solid and mirror passes. The same angular cloud calculation supplies the view and the beam towards an offscreen Sun. Local fog and shadow then attenuate the beam. Wet and dry rays read the same bed material. The reflected ray starts in the water’s neighbourhood and the view path is added once. Fog uses up to 24 cubic-spaced steps over at most 7.4 km. The finite-target airlight term approximates clear-air extinction beyond 16 m. Wave variance removed by the pixel footprint broadens the reflected sample.

In a [12 s check on The Ledge](../experiments/veil.cjs) with instrument 9 the largest transmission on three horizon rays was 0.0000096. After removing each row’s mean, the median temporal span of 27 sky patches in the diffuse paint was 0.57 counts out of 255, down from 1.41 in the earlier sitting. This checks for small changes under opaque fog. It says little about a long sitting.

One shadow map follows the clearance of the eye over nearby ground. Another covers the projection of the standing geometry. Both have finite reach. A [survey of light leaving the ground](return.md) supplies a single diffuse bounce through four layers of moving plant matter. The mirror has one depth per direction, corrects parallax once and uses a representative air path for the spread of reflected directions. The low-air source, the continuation beyond the chart, diffuse sky sampling and the three colour bands are approximations. The reference view and the ray readout remain available in [the studio](studio.md#time-and-light).

### Oil

[Instrument 9](../site/instrument.js) gives every public host B, the following hand with [Bundle bearings](thread.md#two-hands), overlapping brush territories, 171 wells, the oil film at 19 °C and 5 µm of set flake white with binder. A site occupies 1 mm². There are 384 along the long side, equivalent to 2.5 pixels per site at 960 pixels. The display can have more pixels without buying more paint. Rotation starts a new canvas at the current time.

Only the linear image, its dimensions, paint interval and preparation stage cross the easel. A second reading of the same linear image can turn a stroke. That angle governs the path through the oil. A site that receives paint keeps the angle of the depositing stroke for display. [Compare the four paintings in light, Point and Bundle](thread.md#a-minute-at-each-seat). The meter measures the geometric mean luminance M with a small floor and uses exposure `0.20 × (M / 0.001)^0.25 / M`. Four stops of input difference retain one stop before tone mapping. Adaptation is instant. The [preparation](../site/studio.js) includes rests of 344, 182 and 78 paint seconds. The oil’s drying, pickup, return and burial proceed through the same code everywhere. Old bookmarks are rejected. Historical brushes and clocks are explicit study choices. The original Clearing crop retains its [earlier source](https://github.com/Protonk/redsky/tree/19e4767) for pixel verification.

## Checks

The [Pages workflow](../.github/workflows/pages.yml) requires the numerical and publication checks and separate Chromium jobs with Playwright. Run the following from the repository root with the [browser dependencies](studio.md#headless-checks-and-stills).

```sh
deno task style
node experiments/boundaries.mjs
node experiments/shared.mjs
node experiments/inshore.mjs --long
node experiments/pages.mjs
node experiments/veil.cjs
node experiments/opposite.cjs
node experiments/return.cjs
node experiments/instruments.cjs --strict
ENGINE=chromium node experiments/instruments.cjs --strict
node experiments/entrance.cjs
ENGINE=chromium node experiments/entrance.cjs
```

* [Boundaries](../experiments/boundaries.mjs) checks resolved module edges, publishing fields, reasons, aliases and the slopes of a neutral plane. [Fields](../experiments/shared.mjs) holds forcing fixed across the four models, crosses an air update in both solvers and checks the basins. The page generator refuses stale HTML.
* [Replay](../experiments/instruments.cjs) first intercepts the settings requested by Figure 1, the collection, each note and each full view. With the real renderer it takes five preparations and three later exposures from each actual public constructor at 257 × 161. Each of the four recipients sees the exact same eight arrays for that source. The test checks the samples, meter, height, directions, wet and set ingredients, wells, charges, action history, ledger and displayed pixels at every step. It also turns the canvas and replays the resulting bookmark.
* The same test reads the shader sources attached to the linked programs. It reruns each set over one neutral shore, including the bed, and compares fifteen buffers. It also checks the diffuse streams at 150 optical cuts against an independent integration. It checks the extent of the shadows, the area carried by the moving layers, and the light returned by white, dark, shaded and submerged surfaces. It checks the zero-droplet limit, a dark source, a change in fog, an offscreen beam on land and an isolated glint. Deliberate errors include a private gain, a second hand, a changed fetch, a missing reason and a concealed cloud multiplier.
* The check demands equality **within** one engine. With instrument 7 WebKit counted 89,003 strokes on the Firline history and Chromium counted 89,188. Every recipient in the same engine agreed. The [route walkthrough](../experiments/entrance.cjs) uses Metal for headless Chromium on macOS. SwiftShader passed the small replay but exceeded a 30 s click timeout on the full four-canvas collection here. Use `SOFTWARE=1 ENGINE=chromium` to try that walk. Phone tests resize a browser viewport and rotate it. Native phone throughput remains unmeasured.

A human still needs to judge whether a claimed material is defensible and what was lost. A passing test cannot do that.

To refresh a pair of stills after reviewing a change, run this loop with the same engine. Compare the old and new sets before committing.

```sh
mkdir -p /tmp/redsky-four
for id in firline monkeys-birthday the-ledge flor; do
  for view in oil raw; do
    file="/tmp/redsky-four/$id-$view"
    W=640 H=420 SECONDS_RUN=.4 POSTER="$file.jpg" \
      node experiments/browser.cjs "profile=$id&$view" "$file.png"
  done
done
```
