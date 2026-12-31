# One instrument, three mornings

[See the paintings together](https://protonk.github.io/redsky/paintings/) · [Repeat a sitting](studio.md) · [Light from the beach](return.md)

[What a miss leaves](#what-a-miss-leaves) compares the current hand with its predecessor. The [preceding comparison](cut.md#all-three-at-the-same-age) puts all three mornings under the same coastal air and light calculation. [Sit twice](cut.md#sit-twice) to see two views of the same instant.

These stills record the first shared instrument. The [next sitting](return.md) follows light from the beach into the grove and compares all three again. [Three details at thirty seconds](bundle.md) compares two hands.

In the last row, look for the birds on the edge of the bluff. What survives the passage through the air? What survives the brush?

| Seat | Earlier oil | Shared light | Shared oil |
|---|---|---|---|
| [Firline](https://protonk.github.io/redsky/paintings/firline/) | ![Earlier painting](stills/instruments/firline-public.jpg) | ![Incident image](stills/common/firline-raw.jpg) | ![Common oil film](stills/common/firline-oil.jpg) |
| [Monkey’s birthday](https://protonk.github.io/redsky/paintings/monkeys-birthday/) | ![Earlier painting](stills/instruments/monkeys-birthday-public.jpg) | ![Incident image](stills/common/monkeys-birthday-raw.jpg) | ![Common oil film](stills/common/monkeys-birthday-oil.jpg) |
| [The Ledge Below](https://protonk.github.io/redsky/paintings/the-ledge/) | ![Earlier painting](stills/instruments/the-ledge-public.jpg) | ![Incident image](stills/common/the-ledge-raw.jpg) | ![Common oil film](stills/common/the-ledge-oil.jpg) |

The earlier oil comes from the audit. The other two columns are views from [the same calculation](https://github.com/Protonk/redsky/tree/f7e6c02), captured in Playwright WebKit at 640 × 420 after five preparatory exposures and 0.4 s. The middle column is a display of the light with the current meter and tone curve. The actual input to the painter is floating-point linear RGB. The JPEGs are for looking, never inputs to the tests.

* **Firline.** More sky gets between the sprays. The old violet mass of the point has gone almost black. A few stones in the pool separate from their surroundings. The warm return on the sea is broad.
* **Monkey’s birthday.** A blue patch of sky is still visible in the reef pool. Much of the turquoise beyond it is gone, along with the sharp shadow of the lone stone. The sea already looks silvery before the painter sees it.
* **The Ledge Below.** The groove and the breaking water read more distinctly. There is less yellow among the plants. The birds remain quite distinct in the incoming image and begin to merge with the edge in oil.

Several calculations changed on the way from the first column to the last. Those pairs cannot identify a single cause. On the next pass we can change one common quantity, hold the initial conditions fixed and make this comparison again.

## What a miss leaves

The [same program](../site/lib/observation/instrument.js) now gives each brush a little memory of colours it tried to apply without moving paint. It measures the path in contact with the canvas, even over a coat that resists it. At the next service that memory gets a quarter share in the colour the brush seeks. Paying for the service clears the memory. The actual charge can be quite different. We left the meter, weather, material law and available time alone.

These are four-second [recorded passages](compare.md#where-the-comparison-begins) in Node 24. Each link runs the comparison. `plain` matched the [previous revision](https://github.com/Protonk/redsky/tree/cf01e06) at every cut in RGB, height and direction, with identical time and material totals. Both hands had 1,536 brush seconds per passage.

| Passage | Transfers with plain | Transfers with present | Misses remembered | Uses at service |
|---|---:|---:|---:|---:|
| [Firline](https://protonk.github.io/redsky/compare/#%28compare%20plain%20present%20%28from%20plain%29%20%28on%20firline%29%20%28require%20%28same%20budget%29%29%20%28ask%20%28same%20rgb%29%29%29) | 10,099 | 10,251 | 4,861 | 4,395 |
| [Monkey’s birthday](https://protonk.github.io/redsky/compare/#%28compare%20plain%20present%20%28from%20plain%29%20%28on%20monkeys-birthday%29%20%28require%20%28same%20budget%29%29%20%28ask%20%28same%20rgb%29%29%29) | 14,904 | 14,967 | 3,444 | 2,930 |
| [The Ledge Below](https://protonk.github.io/redsky/compare/#%28compare%20plain%20present%20%28from%20plain%29%20%28on%20the-ledge%29%20%28require%20%28same%20budget%29%29%20%28ask%20%28same%20rgb%29%29%29) | 16,349 | 16,718 | 5,299 | 4,652 |

Several misses can supply one mixture. A brush can also finish with an unspent memory. In each passage the first difference in diffuse colour came on exposure two.

We also watched the full frames under the same light in Playwright WebKit at 864 × 576. From one prepared studio we gave the plain, quarter-share and full-share hands identical impressions. At twelve seconds the quarter changed small openings and edges. I could still follow the same major shapes.

* **Firline** loses a pin of warm light between the lower trunks. A little more light comes through farther along the point.
* **Monkey’s birthday** has a smaller opening by the nearer fork and a clearer patch of blue in the farther one.
* **The Ledge Below** loses a clean white notch where the cliff meets the water. The underside of the small offshore rock breaks into more distinct ochre marks. I could still follow the stone through the pool.

These are observations at one instant. With a full share I found myself tracking detached flecks beyond the point, over the reef and above the line of birds. I chose a quarter for all three. Try **Firline · a missed colour** in the editor and change the passage to compare all three strengths.

## What a shared response protects

An earlier [comparison of instruments](https://github.com/Protonk/redsky/blob/13713a47876b8eeec84f505fe189aba436d3afec/docs/instruments.md) replayed one morning through different public settings. Changing the recipient could change the picture even with the light held fixed. Today we replay every history into every recipient and require agreement within one engine.

To find where a detail went, first measure the contrast between neighbouring patches in the incident radiance. Repeat after exposure and again on the canvas. A change of scale can leave a small measurable difference that is hard to recognise by eye. Keep these windows on the observer’s side of the calculation. A patch that crosses a foreground branch may sample several distances as the branch yields.

At the change to three paintings we checked each full view against the [preceding revision](https://github.com/Protonk/redsky/tree/13713a47876b8eeec84f505fe189aba436d3afec). In Playwright WebKit at 1120 × 720 and 393 × 852, at the opening and one second later, the linear RGB buffers, displayed light, oil images and pigment accounts matched exactly. The gallery frames changed. Those comparisons use the full views at fixed dimensions.

## Where the differences end

The [profile](../site/profiles.js) describes a model, camera, seed, equinox Sun, wind, offshore fetch, sea level and atmospheric boundary conditions. Titles, descriptions and poster are for the host. Each [painting page](https://protonk.github.io/redsky/paintings/) gives the reasons under **What differs here** and the numerical values under **Initial conditions and framing**. We chose these conditions for the composition.

### Which canvas?

| View | Instrument | Buffer in pixels | Sites of paint | Brushes |
| --- | ---: | --- | --- | ---: |
| Gallery | 11 | 8∶5 at any resolution | 384 × 240 | 1,440 |
| Brush experiment | 11 | 640 × 420 | 384 × 252 | 1,536 |

The [gallery](../site/frame.js) and [recorded experiment](remember.md) start with one brush for each 8 × 8 block, including partial blocks. The brushes then exchange starting sites. The extra twelve rows of sites in the experiment occupy two more rows of 48 brushes. At one fifteenth of a second per brush the extra allowance is 6.4 brush-seconds per look. A brush can leave time unused. A brush number identifies a particular worker within a run. To repeat a purchase, keep the frame and the history that led to it.

The public frame stays 8∶5. On a tall phone the whole coast is visible at a smaller scale. The return link has at least 44 × 44 CSS pixels in the surround. Windows close to the shape of the painting give up a little display area to keep the link off the image. Rotation scales the existing film without taking another exposure or starting a fresh ground. Experiments can still request a [different frame](studio.md) with `?dev&viewport`.

The [display](../site/display.js) leaves a still in the frame while each visible painting starts. Where the browser supports WebGL 2 in a worker, each painting runs in its own [worker](../site/paint-worker.js). Otherwise the page prepares one painting at a time, yielding between them. Both use the same [playback](../site/playback.js) and [calculation](../site/main.js). The clocks start independently. A hidden painting owes no exposures for its absence. After a graphics context loss the visitor sees the still and gets one fresh start from the beginning. Studio tools that inspect a canvas directly still run on the page.

At 640 × 400 in WebKit, one second after preparation, we compared all three seats at window sizes 1280 × 960 and 402 × 714, then turned the second window sideways. The linear light, displayed reference, painted image and pigment accounts matched exactly within each seat. The wide frame restores the left rim of the pool in Monkey’s birthday and more of the bluff in The Ledge Below. Individual marks in the surf have less room on an upright phone.

[World](../site/world.js) selects the builder once. Shapes, joints, wet cells and a sampled [survey](../site/survey.js) come out of the model. The near wash needs the whole interval from 5 to 23 m in the surveyed range. Each basin has a signed boundary. A survey contains height in metres, two dimensionless slopes, linear RGB reflectance, mesh materials with a thin-tissue fraction, and the chart coefficients. The expanding grid subtracts the effect of lateral spreading from its depth derivative. Geometry includes the two distant ridges. The wrack, dipping seams and leaves get their material properties here. The [simulation](../site/lib/simulation.js), [optics](../site/optics.js) and [film](../site/lib/studio/studio.js) have no catalogue dependency.

### Air, springs and water

* The two weather experiments use the same [moisture supply by height](../site/lib/air/air-grid.js). The profile’s humidity is an additive fraction of saturation. Temperature enters the saturation law continuously. The former 22 °C switch is gone. The upper clouds use one material, extinction scale 3.3 and aerosol multiplier 1. The low marine concentration multiplies the same [liquid water profile](../site/lib/air/marine.js) in g/m³. The [nearby air](cut.md#air) has its own water account. Its wind departure drives the springs, pool stress and pollen. The droplet integral is skipped when there is neither an offshore layer nor local condensate.
* The public choice remains the historical air with the sea clock at 0.35. I also tried `air=coupled` on all three with the same instant meter. More blue shows between clouds above the grove and in the upper part of Firline, where the pool becomes darker. A single opening does little to tell us how the stand and clouds will move together. Keep the [air trial](weather.md) separable from a change to the hand.
* [Springs](../site/lib/air/forest.js) use the parent attachment and tip displacements throughout. Absolute row sums bound the mass-normalised stiffness and damping, with a drag allowance. A conservative linear estimate chooses the number of substeps inside 1/30 s. All three models take one. Strong nonlinear gusts remain outside the estimate.
* [Waves](../site/lib/water/sea.js) supply height, slope and energy. The [wash](../site/lib/water/wash.js) remembers foam and wetness on every near shelf, a 24 × 18 m patch. Crest height, local depth, slope and wave variance drive breaking. These are optical approximations and move no water into the pool.
* The [bounded solver](../site/lib/water/pool.js) uses the [generated coast](coasts.md) at each face’s own depth. All three basins run the column and conservation checks. The [formal result](columns.md) concerns the isolated motion. It confers no proof on the surrounding water, weather, light or paint. In a [simulated hour](../checks/hour.mjs) with Firline’s inlet enabled at seed 61 the pool admitted 75.94 mL. The maximum absolute volume discrepancy was 4.32 × 10⁻¹⁵ m³ or less.

### Light

The [two diffuse streams](cut.md#light) include a return from the illuminated shore. All three run the same Sun, direct and diffuse occlusion, solid and mirror passes. The same angular cloud calculation supplies the view and the beam towards an offscreen Sun. Local fog and shadow then attenuate the beam. Wet and dry rays read the same bed material. The reflected ray starts in the water’s neighbourhood and the view path is added once. Fog uses up to 24 cubic-spaced steps over at most 7.4 km. The finite-target airlight term approximates clear-air extinction beyond 16 m. Wave variance removed by the pixel footprint broadens the reflected sample.

In a [12 s check on The Ledge Below](https://github.com/Protonk/redsky/blob/69da3aefad37b8ec71a4984b4b07232f23a17b17/experiments/veil.cjs) with instrument 9 the largest transmission on three horizon rays was 0.0000096. After removing each row’s mean, the median temporal span of 27 sky patches in the diffuse paint was 0.57 counts out of 255, down from 1.41 in the earlier sitting. This checks for small changes under opaque fog. It says little about a long sitting.

One shadow map follows the clearance of the eye over nearby ground. Another covers the projection of the standing geometry. Both have finite reach. A [survey of light leaving the ground](return.md) supplies a single diffuse bounce through four layers of moving plant matter. The mirror has one depth per direction, corrects parallax once and uses a representative air path for the spread of reflected directions. The low-air source, the continuation beyond the chart, diffuse sky sampling and the three colour bands are approximations. The reference view and the ray readout remain available in [the studio](studio.md#time-and-light).

### Oil

The [shared instrument](../site/lib/observation/instrument.js) gives every public host B, the following hand with [Bundle bearings](thread.md#two-hands), overlapping brush territories, 171 wells, the oil film at 19 °C and 5 µm of set flake white with binder. A site occupies 1 mm². There are 384 along the long side, equivalent to 2.5 pixels per site at 960 pixels. The display can have more pixels without buying more paint.

Only the linear image, its dimensions, paint interval and preparation stage cross the easel. A second reading of the same linear image can turn a stroke. That angle governs the path through the oil. A site that receives paint keeps the angle of the depositing stroke for display. [Compare the three paintings in light, Point and Bundle](thread.md#a-minute-at-each-seat). The meter measures the geometric mean luminance M with a small floor and uses exposure `0.20 × (M / 0.001)^0.25 / M`. Four stops of input difference retain one stop before tone mapping. Adaptation is instant. The [preparation](../site/lib/studio/studio.js) includes rests of 344, 182 and 78 paint seconds. The oil’s drying, pickup, return and burial proceed through the same code everywhere. Old bookmarks are rejected. Historical brushes and clocks are explicit study choices. The original Clearing crop retains its [earlier source](https://github.com/Protonk/redsky/tree/19e4767) for pixel verification.

## Checks

The [Pages workflow](../.github/workflows/pages.yml) requires the numerical and publication checks and separate Chromium jobs with Playwright. Run the following from the repository root with the [browser dependencies](studio.md#headless-checks-and-stills).

```sh
deno task style
node checks/boundaries.mjs
node checks/shared.mjs
node checks/compare-check.mjs
node checks/tools.mjs
node checks/card.mjs
node checks/relay.mjs
node checks/inshore.mjs --long
node tools/pages.mjs
node checks/opposite.cjs
node checks/instruments.cjs --strict
ENGINE=chromium node checks/instruments.cjs --strict
node checks/entrance.cjs
ENGINE=chromium node checks/entrance.cjs
```

* [Boundaries](../checks/boundaries.mjs) checks resolved module edges, publishing fields, reasons, aliases and the slopes of a neutral plane. [Fields](../checks/shared.mjs) holds forcing fixed across the three models, crosses an air update in both solvers and checks the basins. The page generator refuses stale HTML.
* [Replay](../checks/instruments.cjs) first intercepts the settings requested by Figure 1, the collection, each note and each full view. With the real renderer it takes five preparations and three later exposures from each actual public constructor at 257 × 161. Each of the three recipients sees the exact same eight arrays for that source. The test checks the samples, meter, height, directions, wet and set ingredients, wells, charges, action history, ledger and displayed pixels at every step. It also turns the canvas and replays the resulting bookmark.
* The same test reads the shader sources attached to the linked programs. It reruns each set over one neutral shore, including the bed, and compares fifteen buffers. It also checks the diffuse streams at 150 optical cuts against an independent integration. It checks the extent of the shadows, the area carried by the moving layers, and the light returned by white, dark, shaded and submerged surfaces. It checks the zero-droplet limit, a dark source, a change in fog, an offscreen beam on land and an isolated glint. Deliberate errors include a private gain, a second hand, a changed fetch, a missing reason and a concealed cloud multiplier.
* The check demands equality **within** one engine. With instrument 7 WebKit counted 89,003 strokes on the Firline history and Chromium counted 89,188. Every recipient in the same engine agreed. The [route walkthrough](../checks/entrance.cjs) uses Metal for headless Chromium on macOS. Use `SOFTWARE=1 ENGINE=chromium` to try that walk. Phone tests resize a browser viewport and rotate it. Native phone throughput remains unmeasured.

A human still needs to judge whether a claimed material is defensible and what was lost. A passing test cannot do that.

To refresh a pair of stills after reviewing a change, run this loop with the same engine. Compare the old and new sets before committing.

```sh
mkdir -p /tmp/redsky-three
for id in firline monkeys-birthday the-ledge; do
  for view in oil raw; do
    file="/tmp/redsky-three/$id-$view"
    W=640 H=420 SECONDS_RUN=.4 POSTER="$file.jpg" \
      node tools/browser.cjs "profile=$id&$view" "$file.png"
  done
done
```
