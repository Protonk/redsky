# Flor

This describes the first Flor. The [common calculation](common.md) now supplies the light, waves and painter.

[Visit](https://protonk.github.io/redsky/flor/) · [The four paintings](https://protonk.github.io/redsky/paintings/) · [Notes from the sitting](sittings/flor.md) · [Studio](studio.md)

The [photograph by Dulce Redon Molina](https://commons.wikimedia.org/wiki/File:Reserva_Nacional_Pan_de_Azucar_Flor.jpg), 3 September 2017, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), gives us an unusual seat. The nearest flower is out of focus. Beyond it we can follow the beach for quite a way. I kept the arch of the stem, the little standing spike and the way the beach turns. I put the flower within reach of the brush and let the oil decide which edges to keep.

## The drop

The [view](../site/profiles.js) is 100 metres above the sea. I chose the height, distance, bearings and relief for this picture. The coast is an invention, as is the botany.

* The [scree and the island](../site/flor.js) are separate meshes in a common depth buffer. The stones have chipped edges, tilted tops and seeded sizes. I buried some of them in a run of fine soil and left more exposed on the right. The nearby soil extends to 1.27 m. The distant chart runs from 90 to 2,880 m, with 513 samples in horizontal slope and 513 in log distance. The height field joins irregular outcrops with a gently sloping beach. The submerged part of that same chart supplies the bottom seen through the waves. No ray from this seat needs the intervening cliff face. Moving the observer would expose the gap.
* The [rosette](../site/rosette.js) has a fixed root, 34 cupped leaves and a flexible stem with lateral branches. Each stem segment has a curved rest shape. The motion of each ring interpolates the displacements of its two joints. Each flower moves with its terminal joint. The folds and stamens have geometry but no independent mechanics. The dry spike and sparse growth on the rim are rigid.
* The [spring calculation](../site/forest.js) is shared with the trees. The reaction of a daughter acts on its support. Drag uses relative air velocity, exposed area in m² and local height above the root. Each member has mass in kg, spring constant `m (2π f)²` in N/m and damping `0.52 m (2π f)` in N s/m. The frequencies describe isolated members. The coupled modes differ. Four semi-implicit steps of 1/120 s share one 1/30 s wind field. A single large step was unstable. The working areas, stiffnesses and masses are estimates. The model omits torsion, contact between leaves and feedback on the air.
* The [wind](weather.md) carries a dilute version of [the marine layer](ledge.md). I used 0.009 times the liquid concentration at The Ledge. The low wind at the plant and the wind at sea share the weather field. The near-ground wind profile begins again at the root. We have no calculation of flow over the intervening hill.

## Light

The [sun](../site/light.js) starts at 28° elevation and latitude −26° in the equinox model. The view has a narrow opening above the island. Much of the light comes from outside it. The [land calculation](https://github.com/Protonk/redsky/blob/19e4767/site/gl/flor.js) uses a common upper cloud column towards the sun and estimates lower slant depth from the local vertical column. A shadow map in the sun’s direction includes the moving leaves and the stones. A second view from directly overhead records their heights. For each near surface we estimate the surrounding skyline in six bearings, looking 13 and 47 mm away. A skyline at elevation θ screens a fraction sin² θ of isotropic sky irradiance on a horizontal surface in that direction. I used this estimate even for tilted leaves, with a little light returned by red stone. It can overstate the cover under a hollow leaf and miss an obstruction between samples.

The [open water](../site/gl/water.js) has the same 32 dispersive modes and 0.35 viewing rate as the other paintings. The footprint of a pixel grows roughly as the square of the range. A mode of amplitude `a`, filtered to `b`, leaves unresolved mean square slope `k² (a² − b²) / 2`. For the reflected land we spread 15 samples over a disc derived from that missing variance, treating the unresolved slopes as isotropic. We trace the air out to the mean distance of the solid hits and separately into the open air. The small reflected view misses occluders outside its frame. The calculated depth, bottom reflectance and wave height determine the pale margin at the beach. The white water receives diffuse sky light and a direct beam through the same air as the land. Foam coverage is an estimate from depth, wave height and bottom material. There is no moving contact line on the sand. Breaking extracts no energy from the wave system.

There is no tide pool in this painting. The [generated column solution](columns.md) remains in the three lower seats. Flor makes no new use of the Lean result. The new coast, stems, optical approximations and brush observations are numerical work.

## Looking again

The [ordinary hand](materials.md#following-light) has the same eight pigments as at The Ledge. It starts over 4.35 µm of set flake white and oil. The magenta reflectance belongs to the petals. The brush gets the resulting light and its own history. There is no additional pigment, contact rule or region reserved for pink.

[Unpainted light](https://protonk.github.io/redsky/flor/?raw) · [Pause and inspect](https://protonk.github.io/redsky/flor/?dev&paused) · [Coupled weather and slow meter](https://protonk.github.io/redsky/flor/?studio)

Run the [mechanical checks](../experiments/flor.mjs) with Node 24. The [brush experiment](../experiments/petal.cjs) and stills need Playwright with WebKit. For the longer observation of the ordinary palette, set `DURATION=3600` in the first command that holds the light fixed.

```sh
node experiments/flor.mjs --hour
DURATION=80 STILLS=/tmp/flor node experiments/petal.cjs
HOLD_LIGHT=1 DURATION=1080 STILLS=/tmp/flor/box node experiments/petal.cjs
HOLD_LIGHT=1 SEPARATE=1 DURATION=1080 STILLS=/tmp/flor/cup node experiments/petal.cjs
W=960 H=600 TAPE=6,2 node experiments/browser.cjs 'profile=flor' /tmp/flor/visit.png
```
