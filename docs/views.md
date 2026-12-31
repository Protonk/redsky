# Adding views

## What the review turned up

The smallest experiments were especially useful. A link ending in `?speed` could freeze the morning. An incomplete list of pigments could replace it with a still. Rotating a phone kept the simulation running but lost the chosen exposure and cloud opacity. Replaying the bookmark then produced different pixels. These cases now have regression checks.

On the design side, two separate tests for the title of the island painting selected its geometry and its shaders. Copying that profile under a new name gave it the wrong shore. The title, landscape and framing can now vary independently. An [audit](https://github.com/Protonk/redsky/blob/13713a47876b8eeec84f505fe189aba436d3afec/docs/dependencies.md) found differences in lighting, reflection and the painter. Now each landscape supplies its geometry and surface properties to [one shared calculation](common.md). The old page also owned the only clock, world and canvas. An experiment can now instantiate and release each painting separately.

## Another study of an existing landscape

The [collection](https://protonk.github.io/redsky/paintings/) is complete. A new experiment can use any of the three [profiles](../site/profiles.js) with its own settings. The example below runs one offscreen. For a public study, give it a page under [studies](../site/studies/) and a link from that static catalogue.

In `view`, eye height is measured in metres above the pool at each seat. The field and minimum width determine the width on the projection plane one metre away. The horizon is measured up from the bottom. The [public frame](common.md#which-canvas) is always 8∶5. Only a study or a developer requesting another aspect ratio can use the portrait offsets. They scale with `max(0, 1 − width / height)`.

Each collection link opens a live figure and the painting’s notes at `paintings/<id>/`. Full view keeps the original `/<id>/` address. Edit the [source, model descriptions and reasons](../experiments/painting-notes.mjs) separately from the simulation. Run `node experiments/pages.mjs --write` after edits to the notes or profiles. Commit the generated HTML with the changes. The Pages build checks for stale entries, missing posters, incomplete module maps, undeclared inputs and missing reasons. The developer interface returns the catalogue key in `stats().profile`. The world itself carries the physical view and fields. Studies that need a fresh numerical basin can pass `shoreOf(world)` from `world.js` to the pool constructor.

### The tab

The [sunrise](../site/favicon.svg) is a drawing for the browser tab. The [pinned tab](../site/pinned-tab.svg) uses a separate silhouette in [Apple’s mask format](https://developer.apple.com/library/archive/documentation/AppleApplications/Reference/SafariWebContent/pinnedTabs/pinnedTabs.html). The page check resolves the icon links at each depth under `/redsky/`. To renew both raster sizes with librsvg, leave the corners square for the home screen.

```sh
rsvg-convert -w 32 -h 32 -o site/favicon.png site/favicon.svg
sed 's/rx="6"/rx="0"/' site/favicon.svg | rsvg-convert -w 180 -h 180 -o site/apple-touch-icon.png
```

## Independent paintings

[Figure 1](../site/index.html), the individual notes and the [collection](../site/paintings/index.html) share [a host](../site/plates.js). It runs one calculation per visible plate and keeps each film while the plate is out of sight. The three paintings hang in a single row on a wide screen and one column on a phone. Figure 1 and the individual notes cap their long side at 1,440 samples and the grouped paintings at 960 each. The host chooses a buffer once. The brush grid and time steps stay the same across display sizes. The paintings remain live with Reduce Motion enabled. The stills serve as fallbacks when JavaScript or WebGL is unavailable. Each full view starts its own morning.

For a host beside `site/main.js`, this creates a second painting without starting a display loop.

```js
import { createPainting } from './main.js'
import { getProfile } from './profiles.js'
import { settingsFrom } from './settings.js'

const canvas = document.createElement('canvas')
const settings = settingsFrom(getProfile('monkeys-birthday'))
const study = createPainting(canvas, settings, { width: 640, height: 400, paused: true })
study.controls({ rates: { sun: 30 } })
study.advance(1)
const still = study.capture()
study.dispose()
```

The host owns display timing. For continuous motion, pass animation frame timestamps to `study.frame(now)` while unpaused. Each canvas has one owner. Each owner has an independent world, WebGL context, optics, film and edit history. The painter gets its material and brush settings, exposure, dimensions, light, elapsed time and preparation stage. It gets no profile, weather or terrain data.

## What remains difficult

* **Moving the seat.** The [paired view](cut.md#sit-twice) gives a second, reflected seat over the same pool. Today the terrain, pool, wave samples and inlet use coordinates measured from the observer. Changing `bearing` turns the sun relative to that geometry. An arbitrary viewpoint needs a world coordinate system and a camera transform used consistently by direct rays, reflections, refraction, shadows and probes. One driver must advance the world once per tick for both seats.
* **Cost.** Each independent painting builds its own geometry and shaders and reads the brush samples back from the GPU. Measure simultaneous views on a phone before deciding which resources to share.
* **A control panel.** Read and change the values through [the recorded controls](studio.md#repeat-an-intervention). Direct writes to internal fields bypass replay. For example, changing haze also requires a new atmospheric transmission table. The public page exposes no panel.
* **Changing the field of view.** Rotation now scales the existing film. An experiment that changes the shape of the support itself still starts with new ground. Carrying paint across that change would require an account of which material leaves and what enters along the newly exposed edges.
