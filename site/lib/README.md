# `@protonk/redsky`

A small ES module package exposing Red Sky's shared physical and painting calculations. It has no runtime
dependencies and does not need a browser or DOM. The entry point groups the source layers as `water`, `air`,
`light`, `oil`, `observation`, `hand`, `studio`, and `generated`. We test the packed library
and the studio worker with Node 24. The gallery imports the same ES modules directly in the browser.

```js
import { light, oil, studio } from '@protonk/redsky';

const sun = light.sun(0, -3, 49, 0.29);
const film = new oil.Oil(12, 8, 'B', undefined, 19, 5);
const workshop = new studio.Studio(12, 8, 'B', undefined, 19, 'overlap', 'looking', 5);
console.log(sun.angle, film.inspect(0), workshop.account());
```

Both examples use 12 × 8 sites in mode `'B'` (unlimited stock). The budget
only applies to mode `'C'`, where `undefined` selects the default pigment stock.
The room is at 19 °C and the requested white primer is 5 µm thick.
The studio gives the `'looking'` hand overlapping brush reach (`'overlap'`).
The public argument orders are

```js
new oil.Oil(w, h, mode, budget, temperature, prime)
new studio.Studio(w, h, mode, budget, temperature, reach, hand, prime)
studio.makeFilm(w, h, mode, budget, hand, temperature, reach, prime)
```

Sites run left to right from zero at bottom left, then upward by rows.
For both optical samples and brush contacts, supply an integer axis byte
`b` from 0 to 255. The angle is `Math.PI * (b / 255 - 0.5)` radians
counterclockwise from right. Both endpoints are vertical, 128 is nearly
horizontal and 191 rises to the right at about 45°. The film’s `picked`
accumulates raw pickup in coats. The OCaml studio receipt calls raw pickup
per contact `taken` and felt pickup `picked` (native OCaml `seen`).

## Assemble a world

`createWorld` takes the physical inputs directly. It does not select a painting or gallery profile. The
example below supplies an unusual artist-made shore and forcing, then uses the shared sea, pool, coastal air,
and fixed-step solver. `forest` must provide `step(dt, localAir)`. Use a `Forest` from the air layer when you
have plant geometry, or a small custom driver for a study without vegetation.

```js
import { advance, createWorld, fork, inspect, prepare, replay, water } from '@protonk/redsky';

class BareShore {
  step() {}
}
const shore = {
  range: [0, 100],
  shift: [0.15, -0.2],
  height: () => -0.5,
  edge: () => 0,
};
const pool = new water.Pool(shore);
const world = createWorld({
  seed: 37,
  elevation: -2,
  latitude: 47,
  bearing: 0.4,
  seaLevel: 0,
  datum: 0,
  fetch: 9000,
  exchange: false,
  air: { wind: 4.5, humidity: 0.1, temperature: 12 },
  liquid: 0.4,
  surface: water.shoreline(shore, 0, pool),
  forest: new BareShore(),
  pool,
});

prepare(world); // shared prehistory, once
const firstLook = inspect(world); // detached summary, safe to retain or edit
advance(world, 30); // 30 ticks of 1/30 second each
const trial = fork(world); // independent continuation
trial.pool.dose(0.001); // an intervention on the trial only
replay(world, [12, { ticks: 18, rates: { weather: 0.5 } }]);
```

`air` and `rates` are copied when the world is made. The supplied `pool`, `wash`, and `forest` are the world's
live components. Define a custom driver’s methods on its prototype, as above, so a fork can copy
its state. Functions stored directly on the instance need their own `fork()` method. `inspect` copies its clocks, sun
vector, weather wind, sea sample, rates, and pool account. Pool observer callbacks can be passed as the fourth
argument to `advance` or third argument to `replay`.

```js
advance(world, 60, undefined, {
  beforePool(head) {/* inspect the incoming head */},
  afterPool() {/* pool tick completed */},
});
```

Each layer subpath is also exported directly, for example `@protonk/redsky/water`. `generated` exposes the
vendored generated modules under `motion`, `coast`, and `reading`.

## Finding the calculation

The entry modules in this directory export the following implementations. Relative imports stay inside
`site/lib/` and `site/vendor/`, the two source directories in the package.

- [Water](water.js) covers the sea, pool, inshore exchange, wash and pollen.
- [Air](air.js) contains the weather grid, circulation, gusts, marine layer and forest. The marine layer is
  available through both `air.MarineLayer` and `water.MarineLayer`.
- [Light](light.js) includes the sun, atmospheric transmission, light field, refraction and immersion. For
  example, `light.soaked(0.4, light.scatteringRatio(1))` gives the fully saturated return for a dry
  reflectance of 0.4.
- [Oil](oil.js) holds the film, contact calculation and palette. Read `oil.pigments` for the available stock.
- [Observation](observation.js) includes the exposure meter and sampling card. Pass a geometric mean of incident
  light and a response of `'partial'` (default) or `'full'` to `observation.exposureAt`. A card sampled with
  `observation.testCard(workshop, { site: 0, pressure: 0.5, where: 'fork', view: 'sighted' })` uses a copy of
  the paint at the first site. Choosing `'live'` removes the sample from the painting.
- [Hand](hand.js) covers attention, following, brush motion and the paint box.
- [Studio](studio.js) contains the painting session, instruments and delayed attention.

[World assembly](world.js) drives the [simulation](simulation.js). Both use [shared math utilities](base/math.js)
and [fork support](base/fork.js).
