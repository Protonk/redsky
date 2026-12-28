# What belongs to a painting?

This is a record of an earlier sitting. See [the current calculation and comparison](common.md) for the four paintings under one instrument.

[The four works](https://protonk.github.io/redsky/paintings/) · [Controlled comparisons and stills](instruments.md) · [Proposed changes and tests](#the-change-i-would-make)

## Findings from the visit

On 28 December 2026 I asked Opus 5.6 at maximum effort for a read-only audit of [a729642](https://github.com/Protonk/redsky/tree/a729642), after the four notes pages went up. This section condenses the findings. Opus traced the source, expanded the shader variants and ran CPU experiments. The [browser comparisons](instruments.md) are a separate investigation.

The public routes all arrive at [the same constructor](https://github.com/Protonk/redsky/blob/a729642/site/main.js#L11-L57). On a wide screen, the upper row of the collection uses the historical brush and the lower row the following brush. Changing how paint returns to a well can reach only the two works in the lower row. A change to land illumination can reach just one.

| At the public entrances | Firline | Monkey’s birthday | The Ledge | Flor |
| --- | --- | --- | --- | --- |
| Upper cloud extinction and illumination | Default | Island | Default | Default |
| Cloud extinction multiplier | 3.3 | 4.6 | 3.6 | 2.8 |
| Local liquid concentration factor | Absent | Absent | 1 | 0.009 |
| Direct sun on land | Sky map | Solar ray with floor | No direct term | Solar ray and fog |
| Cast shadow map | Absent | Land and plants | Absent | Near geometry and overhead cover |
| Mirror contains | Plants | Plants | Land and plants | Land |
| Unresolved waves | Blend distant light | Blend distant light | Turn reflection toward mean normal | Broaden by missing variance |
| Sea foam | Near depth | Near depth and sun | Transported wash | Beach depth and sun |
| Plant mechanics steps per tick | 1 | 1 | 1 | 4 |
| Hand | Historical | Historical | Following | Following |
| Brush territories | Square | Square | Overlap | Overlap |
| Exposure gain | 1 | 3.85 | 5.06 | 2.65 |
| Pixels per contact interval | 2.9 | 2.45 | 2.56 | 2.18 |
| Flake-white ground, µm | 0 | 0 | 7 | 4.35 |

**At the easel.** The [painter](https://github.com/Protonk/redsky/blob/a729642/site/painter.js#L110-L172) gets no name or landscape. Its caller has already selected a grid, meter gain, hand, territory and ground from [the profile](https://github.com/Protonk/redsky/blob/a729642/site/profiles.js) and [its defaults](https://github.com/Protonk/redsky/blob/a729642/site/settings.js#L38-L62). The two hands share pigments, layer optics and contact transfer. The [historical hand](https://github.com/Protonk/redsky/blob/a729642/site/historical.js) mixes for a stroke and under public B never draws on recovered paint. The [following hand](https://github.com/Protonk/redsky/blob/a729642/site/studio.js#L9-L72) observes the canvas, works from [171 replenished wells](https://github.com/Protonk/redsky/blob/a729642/site/box.js#L6-L59) and returns mixtures to the box. [Drying](https://github.com/Protonk/redsky/blob/a729642/site/oil.js#L35-L66), the age of the first film and the display of thickness change too. Five preparatory exposures advance the two films by about 0.33 and 607.73 paint seconds. Resizing onto a fresh film skips that preparation. The `?studio` switch leaves the differences of gain, pitch and ground intact.

**In the light.** [Land](https://github.com/Protonk/redsky/blob/a729642/site/gl/land.js#L97-L225) and [Flor’s near geometry](https://github.com/Protonk/redsky/blob/a729642/site/gl/flor.js#L35-L87) mix reflectance and illumination in four ways. In the same frame [sea glint](https://github.com/Protonk/redsky/blob/a729642/site/gl/water.js#L303-L307) can read a clamped sky texel for an off-screen Sun while land gets a dedicated solar ray. The island alone has separate [cloud extinction](https://github.com/Protonk/redsky/blob/a729642/site/gl/light.js#L75-L90) and [scattering](https://github.com/Protonk/redsky/blob/a729642/site/gl/light.js#L153-L164). The mirror and parallax paths, [rough-water weights](https://github.com/Protonk/redsky/blob/a729642/site/gl/water.js#L258-L297), foam and horizon split along other lines. Some of the subject itself lives inside the shaders, including [two distant ridges](https://github.com/Protonk/redsky/blob/a729642/site/gl/water.js#L41-L55).

**In the fluids.** All public defaults use the historical upper air, shared projection and phase change, 32 sea modes and a sea viewing rate of 0.35. All three pools use [the same column calculation and surrounding solver](https://github.com/Protonk/redsky/blob/a729642/site/pool.js#L1-L63). The [landscape table](https://github.com/Protonk/redsky/blob/a729642/site/world.js#L18-L23) also assigns fog, wash, basin presence and substeps. Two different [fog integrations](https://github.com/Protonk/redsky/blob/a729642/site/gl/marine.js#L33-L72) run for The Ledge and Flor. The mere presence of fog selects a family of [rendering passes](https://github.com/Protonk/redsky/blob/a729642/site/optics.js#L85-L111), including what goes in the mirror. Neither the fog nor the wash inherits the formal status of the [isolated column](columns.md).

**Indirect choices.** Temperature above 22 °C changes the moisture supply in [historical air](https://github.com/Protonk/redsky/blob/a729642/site/weather.js#L66-L82) and the target profile in [coupled air](https://github.com/Protonk/redsky/blob/a729642/site/circulation.js#L4-L14). The shader follows the landscape name regardless of temperature. [Terrain sampling](https://github.com/Protonk/redsky/blob/a729642/site/optics.js#L16-L40) expands the grid if a material function exists, but corrects its slopes only if `inclined` is set. The island gets the expansion alone. An absent plant builder silently gives a landscape [Firline’s trees](https://github.com/Protonk/redsky/blob/a729642/site/forest.js#L42-L76). Empty hand settings select the historical process.

**What the checks reach.** The [group](https://github.com/Protonk/redsky/blob/a729642/site/plates.js#L22-L42) caps its long side at 960 and a single plate at 1,440. This can change wave filtering, contact count and well charge. The four public studies at this revision cover the first two landscapes. Their paint experiments use the historical film. The Clearing preserves [sea rate 1](https://github.com/Protonk/redsky/blob/a729642/site/studies/clearing-lab.js#L85-L88). The [Pages tests at the sitting](https://github.com/Protonk/redsky/blob/a729642/.github/workflows/pages.yml#L29-L43) compile no shaders. Some [expect a particular ground and hand](https://github.com/Protonk/redsky/blob/a729642/experiments/ledge.mjs#L9-L16). [Historical film checks](https://github.com/Protonk/redsky/blob/a729642/experiments/historical.mjs#L5-L17) preserve exact older results.

## An independent check on the temperature switch

I repeated the island opening with only temperature changed. I counted a column if any cell in the prepared historical weather volume held at least 0.001 g/kg of liquid. This is a count in the grid, before the optical calculation. It says nothing about how much of the painted sky is cloudy.

| Temperature, °C | Columns out of 1,936 |
| ---: | ---: |
| 21.999 | 1,752 |
| 22.000 | 1,752 |
| 22.001 | 1,245 |
| 22.002 | 1,245 |

This is why the [equal-forcing control](../experiments/shared.mjs) can pass and still miss a change of rule. All four seats are on the same side of that threshold in the control.

<details>
<summary>Repeat in Node 24 from the repository root</summary>

```sh
node --input-type=module <<'JS'
import { World } from './site/world.js';
import { settingsFrom } from './site/settings.js';
import { profiles } from './site/profiles.js';
import { N } from './site/weather.js';

const settings = settingsFrom(profiles['monkeys-birthday']);
for (const temperature of [21.999, 22, 22.001, 22.002]) {
  const world = new World({ ...settings, forcing: { ...settings.forcing, temperature } });
  world.prepare();
  const field = world.weather.volume();
  const cloudy = new Set();
  for (let i = 0; i < field.length; i++) {
    if (field[i] >= .001) {
      cloudy.add(i % (N * N));
    }
  }
  console.log(temperature, cloudy.size);
}
JS
```

</details>

## The change I would make

My rule would be that moving the same material, light history or piece of fluid to another painting must leave its governing calculation intact. The pictures need not resemble one another. A shared change may cost us a passage we like.

**A painting describes what is there and where we sit.** Each builder supplies a seat, geometry, material properties, initial state and boundary conditions. The collection knows the name, address, reference and poster. The application selects a builder once. It passes a closed set of scene data to the shared solvers and optics. No name, URL, shader fragment or lighting callback travels with it. Every permitted difference needs a unit or domain, a reason and a line on its painting’s page. Group related choices such as the camera transform under one explanation. Generate the numerical particulars from the same data used at runtime. Keep the explanations out of the renderer.

| Painting | What I would defend | What the common instruments must decide |
| --- | --- | --- |
| Firline | Low seat, rocky basin, conifers, gaps between crowns and the Sun below the horizon | How the crowns obscure the Sun, how bright twilight looks and how long the marks persist |
| Monkey’s birthday | Warm air, reef depth, sand reflectance, broad leaves and a higher Sun | The texture and illumination of cloud, shadowing and the light returned through shallow water |
| The Ledge | Inclined strata, narrow basin, exposed rocks and a continuing supply of droplets from cold water | How distance under fog erases an edge, where waves break and whether a pale ground helps |
| Flor | Height of the seat, near and far terrain, no basin, modelled stem and petal dimensions, dilute marine air | The stability step for flexible joints, the loss of wave detail with distance and the fate of a magenta mark |

**Start at the canvas.** Remove `gain`, `pitch`, `prime`, `hand` and `reach` from profiles. Construct one public instrument in `settings.js` and use it from every host. I would begin with B, the following hand, overlapping territories, the oil film, the same preparation rests, pigment supply, room and raking light. My starting point is the [partial adaptation trial](instruments.md#letting-all-four-keep-their-own-light), with a 5 µm ground and 2.5 pixels per site. Vary one quantity across the whole set at a time. Keep the meter instantaneous until we have isolated the effect of changing its speed. The only varying input from the world is linear light over the image and its history. The common paint clock supplies the interval and preparation stage.

**Then work backwards through the light.** Use the same upper cloud material and scattering, including the ray towards the Sun. Keep one fog integral that approaches clear air as local liquid vanishes. Give submerged and exposed surfaces material properties in a common representation. Use one shadow and reflection policy and derive unresolved slope variance from waves and pixel footprint everywhere. Keep the coordinate charts needed for the bluff and the distant coast and compute derivatives from each chart. Move the ridges and wrack line into the models. Make `opacity` common pending a droplet model. Allow a local aerosol load only with units, a defined optical role and a published reason.

**Keep the shared mechanics.** Hold the existing public weather choice and sea tempo fixed while comparing optical changes. Supply an explicit moisture profile by height as a boundary condition. Temperature should enter saturation continuously. Retire the switch at 22 °C. Trial coupled air for the whole set afterwards. Keep the generated A pulso column step and surrounding pool solver. Let the wet domain determine which cells participate. Let depth, slope and wave energy govern the wash. Move Firline’s planting out of the default branch of the solver, and derive the joint time step from the assembled springs and masses. Make the geometry builder specify how each vertex attaches to its support so all the plants can use the same deformation rule.

**Keep studies reproducible.** Historical instruments and saved interventions belong to explicitly versioned experiments. Let the studies choose them deliberately. Record the common instrument version with each new capture. Preserve the provenance and data for the old observations. Distinguish an intentional study override from ordinary viewing at construction. Make the four public routes, their notes, Figure 1 and the group ask for the same public defaults. At a given aspect ratio, test a common physical canvas size independent of backing pixels, so a smaller plate can use fewer pixels without changing its material inventory.

### Tests I would add before changing each part

1. **Publication.** Validate the allowed fields and the connection between each difference and its published reason. Refuse an extra setting, a blank reason or a stale page. A reviewer must still judge the reason. A sentence cannot turn a new per-painting brush control into a physical property.
2. **Dependencies.** Validate the inputs at each boundary. Disallow imports from the catalogue back into the solvers, shaders and painter. Check the actual shader sources sent to WebGL as well as JavaScript. Exchange names, builders and unrelated material fields. Identical geometry and physical fields must give the same measurements even with a new title or a different host. A search for the four titles alone misses a default branch or the presence of a method.
3. **Light and matter.** Extend the fixed sky test to the direct beam, diffuse light, shadows, reflected directions, pool bed and zero-fog limit. Move the same neutral patch through each model. Test an offscreen Sun in the glint and the land pass. Sweep temperature across 22 °C with a fixed moisture profile, and compare a single update to avoid confusing a threshold with later chaotic divergence. Exercise both wet and dry cases. Retain the column, current, energy and water accounts. Verify that changing an actual input such as liquid content moves the expected reading.
4. **Painting.** Promote the [strict replay](../experiments/instruments.cjs) to a required browser check as soon as the public hand and upper clouds agree. Run it from each of the four source histories, through preparation, rest, resize and replay. Compare direction, thickness, wet and set components, brush loads and action history alongside light samples, accounts and display. Hold resolution and timing fixed. Exercise the group, notes and full views with WebKit and Chromium, including a phone rotation. Compare within an engine. Use tolerances for physical measurements between devices.
5. **Check the checks.** Deliberately introduce a private gain, a cloud coefficient behind a feature flag, a hidden fetch multiplier and a second fallback hand in disposable test fixtures. Confirm the respective checks reject them. Retain old exact images for explicitly historical experiments. On each shared change, review unpainted and painted views of all four together and record what disappeared as well as what became visible.
