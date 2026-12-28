# The Ledge

This describes the first sitting here. The [common calculation](common.md) now supplies the fog integral, lighting and painter.

[Visit](https://protonk.github.io/redsky/the-ledge/) · [All four paintings](https://protonk.github.io/redsky/paintings/) · [Notes from the sitting](sittings/ledge.md) · [Sittings](README.md)

The seat looks out from 2.14 metres above the pool. I took the slope of the beds, the interruption of that slope by water, the line of birds and the yellow at the foot of the picture from [Stilfehler’s view south of Spooner’s Cove](https://commons.wikimedia.org/wiki/File:Montana_de_Oro_State_Park_-_Bluff_Trail_(16).jpg), 23 August 2022, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The proportions, morning light and relief are new. The browser has no photograph.

## Where the fog ends

The upper weather grid has 450 m cells. Its first sample at 225 m is much too high to tell us which stone a wisp of fog will obscure. Here the lowest air also carries a [marine layer](../site/marine.js). This is a one-way reconstruction of a bank continually supplied by cool water. I chose a morning on which the supply persists indefinitely. There is no simulation of the heat budget that would tell us whether such a morning should occur.

* A 48 × 48 × 12 array covers 960 m on each side. Liquid varies in horizontal slices 14 m apart. Every weather second we backtrace each slice in the same wind used by the stems, sampled 40 m apart. Sides wrap. The main maximum lies above the seat. A shallow contribution near the sea adds up to 0.055 g/m³, proportional to the square of the carried fraction. Above 7 m this extra liquid falls away with a 13 m scale height. Above 62 m the whole profile tapers with a 54 m scale height. The last sample continues into an exponential tail.
* The carried fraction stays between zero and one. Bilinear interpolation diffuses it. Relaxation towards a moving moist supply adds and removes liquid over 19 seconds. Humidity shifts that supply. The response is prescribed, with no independent vertical wind, latent heat feedback or closed water budget here. A continuous wind displacement at 24 m carries smaller folds in the vertical profile between the one-second solves. The integration of the air, plants, solar motion, sea, pool and paint keeps its [existing clocks](studio.md).
* The lowest liquid concentration at the seat is 0.033 g/m³. I chose a scattering cross section of 0.15 m²/g, corresponding to spherical droplets of 10 µm radius and an extinction efficiency of two. The smallest extinction along the horizontal, including the maximum 27.5 m displacement of the layer, is 0.00495 per metre. Even that leaves only exp(−0.00495 × 1800), about 0.014 percent, of any remote contrast. This is a consequence of a lower bound on the liquid supply. There is no distance at which the painter is told to lose an edge.
* [Transport](../site/gl/marine.js) accumulates incident radiance and transmission with up to 32 midpoint samples spaced more closely near the eye. We stop at the surface, at 1.8 km, or below 0.00001 transmission. Sky, sunlight and the local optical thickness overhead furnish an approximate diffuse and attenuated source. The weights, the cool contribution of water from below, and the vertical profile of droplets are artistic choices. This is a closure for repeated scattering. It omits horizontal light transport between columns.

## Rock, water and colour

A [single relief](../site/ledge.js) supplies the dry face, the wet graph and the ray intersections. The same dipping beds supply the albedo of a dry outcrop and a submerged hit. The offshore rocks and cracks interrupt the bedding. The birds rest on the crest. The low scrub uses the existing coupled branch springs. Each woody base carries eleven lighter shoots. The plants and the birds are small meshes facing the seat.

The [pool](../site/pool.js) begins closed. Its 8 cm grid admits cells with at least 2.5 cm of water, using the same generated A pulso column step and the same surrounding long-wave solver as the other seats. The [account of the mathematics](columns.md) still applies. The new relief and fog lie outside the formal result. The developer exchange switch retains the experimental single inlet. The geometry does not resolve a spillway.

The 32 sea modes share the existing viewing rate of 0.35. A [separate memory of the wash](../site/wash.js) uses the first 14 modes. Every twelfth of a sea second, shallow crests generate bubbles on a 20 cm lattice. Horizontal orbital velocity carries the foam. It decays over 2.9 s, and an exposed wet rock dries over 22 s. Both variables describe coverage only. The pool keeps its own volume account. The wave field does not undergo bathymetric refraction or give up energy to breaking.

At water the [optical calculation](../site/gl/water.js) traces the air between the eye and the moving surface, then the air along the reflected direction from that point. A mirrored view with a depth correction approximates the solid hits. The additional view cannot see every occluder. At a large footprint the wave slopes approach the horizontal mean and the Fresnel weight approaches grazing reflection. On a paused developer visit, `redsky.inspect(.55,.60)` in a 4:3 window gives the pool bed, the light scattered along the primary ray in `fog.added`, its transmission in `fog.through` and the return path in `water.fog`. At sea the same instrument also reports glint and foam.

[The ordinary painting](https://protonk.github.io/redsky/the-ledge/) uses the studio’s [following hand](materials.md#following-light), overlapping territories, the historical upper weather and the instant meter. The painter gets the same incident light and time interval as everywhere else. The marks in the pale part of the picture have to come from the same box and the same flake white as the flowers, wet shale and sea. The [studio visit](https://protonk.github.io/redsky/the-ledge/?studio) changes air and metering. The other seats retain their own defaults.

Before the first exposure the [ground](../site/paint.js) gets one fully set coat of flake white with 0.44 volumes of linseed oil per volume of pigment. `prime` requests a total thickness in µm, from 0 to 50. The Ledge asks for 7 across the whole canvas. [Try the original support](https://protonk.github.io/redsky/the-ledge/?prime=0). Firline and Monkey’s birthday default to 0. Flor starts with 4.35 µm. Painter A pays for a new coat on every fresh canvas. B pays once. C reserves the materials from its finite stock and thins the coat uniformly if either runs short. The account records the achieved thickness in `primerMicrons` and includes both ingredients in the set film.

## Repeating the observations

Run the first command with Node 24. The browser checks also need Playwright with WebKit.

```sh
node experiments/ledge.mjs --hour
DURATION=112 PAIR=1 PARAM=meter=locked STILLS=/tmp/ledge node experiments/veil.cjs
W=960 H=720 TAPE=6,2 node experiments/browser.cjs 'profile=the-ledge' /tmp/ledge/visit.png
```

The first check exercises the connected pool, material bounds, reproducibility and independent weather and wash clocks. The optional hour advances just the air and fog. At each second it checks the least extinction in the three lowest slices and the horizontal standard deviation of the vertical optical depth. The [paired trial](../experiments/veil.cjs) runs twice with a 640 × 480 canvas. Only the marine layer is held at its opening state on the second visit. The same brush continues to work in both. Omit `PARAM=meter=locked` to repeat with the ordinary meter. The last command gives A, B and C one optical recording and saves their material accounts beside the reference. Use `'profile=the-ledge&stock=.305,.37,.095,.12,.053,.22,.19,.105'` to reduce C’s allowance of white. Its oil allowance scales with the total pigment stock.
