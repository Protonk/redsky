# Adding views

## What the review turned up

The smallest experiments were especially useful. A link ending in `?speed` could freeze the morning. An incomplete list of pigments could replace it with a still. Rotating a phone kept the simulation running but lost the chosen exposure and cloud opacity. Replaying the bookmark then produced different pixels. These cases now have regression checks.

On the design side, two separate tests for the title of the island painting selected its geometry and its shaders. Copying that profile under a new name gave it the wrong shore. The title, landscape and framing can now vary independently. The old page also owned the only clock, world and canvas. An experiment can now instantiate and release each painting separately.

## Another study of an existing landscape

1. Add a unique entry in [profiles.js](../site/profiles.js). Match the key and `id`. Use `coast`, `island` or `bluff` for the landscape. Add a description, a JPEG from the browser experiment and a horizontal focal point in percent for the preview.
2. Set the initial conditions, optics and brush spacing. In `view`, eye height is in metres above the pool. The field and minimum width determine the width on the projection plane one metre away. The horizon is measured up from the bottom. Portrait offsets scale with `max(0, 1 − width / height)`.
3. Run `node experiments/pages.mjs --write` from the repository root. Commit the generated HTML with the profile and poster. The collection and direct links work on a plain static server. The Pages build checks for stale entries, missing posters and incomplete module maps.
4. Check the [studio experiments](studio.md#headless-checks-and-stills), including the narrowest framing. In portrait the live view can reveal sky or ground beyond the edges of the landscape poster.

## Independent paintings

[Figure 1](../site/index.html) and the [collection](../site/paintings/index.html) share [a host](../site/plates.js). It runs one calculation per visible plate and keeps each film while the plate is out of sight. The two-column layout accepts more profiles and becomes one column on a phone. Figure 1 caps its long side at 1,440 samples and the grouped paintings at 960 each. These change the brush grid. The time steps stay the same. The paintings remain live with Reduce Motion enabled. The stills serve as fallbacks when JavaScript or WebGL is unavailable. Each full view starts its own morning.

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

The host owns display timing. For continuous motion, pass animation frame timestamps to `study.frame(now)` while unpaused. Each canvas has one owner. Each owner has an independent world, WebGL context, optics, film and edit history. The painter gets its material and brush settings, exposure, dimensions, light and elapsed time. It gets no profile, weather or terrain data.

## What remains difficult

* **Two seats in one world.** Today the terrain, pool, wave samples and inlet use coordinates measured from the observer. Changing `bearing` turns the sun relative to that geometry. A second physical viewpoint needs a world coordinate system and a camera transform used consistently by direct rays, reflections, refraction, shadows and probes. One driver must advance the world once per tick for both seats.
* **Cost.** Each independent painting builds its own geometry and shaders and reads the brush samples back from the GPU. Measure simultaneous views on a phone before deciding which resources to share.
* **A control panel.** Read and change the values through [the recorded controls](studio.md#repeat-an-intervention). Direct writes to internal fields bypass replay. For example, changing haze also requires a new atmospheric transmission table. The public page exposes no panel.
* **A continuing film after rotation.** A changed frame starts with new ground. Retaining the old painting would require deciding which material stays visible, how much leaves the frame and what enters along the newly exposed edges.
