# The air between

[Four paintings](https://protonk.github.io/redsky/paintings/) · [Two seats at The Ledge](https://protonk.github.io/redsky/the-ledge/?pair) · [Their incoming light](https://protonk.github.io/redsky/the-ledge/?pair&raw)

At The Ledge, follow the two small points of rock in the surf. After a minute the foot of the left one is hard to find. The birds on the bluff stay quite distinct. In the foreground I can still trace part of a seam out under the water.

| Opening | Ten seconds | Thirty seconds | One minute | 138 seconds |
|---|---|---|---|---|
| ![The Ledge in oil at 0 s](stills/cut/the-ledge-0-oil.jpg) | ![The Ledge in oil at 10 s](stills/cut/the-ledge-10-oil.jpg) | ![The Ledge in oil at 30 s](stills/cut/the-ledge-30-oil.jpg) | ![The Ledge in oil at 60 s](stills/cut/the-ledge-60-oil.jpg) | ![The Ledge in oil at 138 s](stills/cut/the-ledge-138-oil.jpg) |
| 0.170 | 0.411 | 1.433 | 1.478 | 1.399 |
| 99.60% | 99.97% | 97.87% | 93.43% | 93.13% |

The first row of numbers is the optical depth of the vertical column at the seat, from the floor of the air grid to its top. The second is direct transmission through the air between the eye and a point on the pool. In the first ten seconds the column more than doubles in optical depth as the short path clears. By the minute mark both have thickened. There is one history of droplets. There is no prescribed interval between these events.

To repeat this, open [the paused painting](https://protonk.github.io/redsky/the-ledge/?dev&paused) at 640 × 420 CSS pixels and a device pixel ratio of one. In the console, advance in **increments** of 0, 10, 20, 30 and 78 seconds. Each exposure applies paint. Long steps can take time.

```js
function look(seconds) {
  redsky.advance(seconds);
  const field = redsky.world.local.volume();
  const point = redsky.inspect(.537, .57);
  const column = field[225] + 4 * field[224];
  return { column, through: point.fog.through, stone: point.water?.bedHit };
}
look(0)
```

Cell 112 is the central bottom cell. Its two values are extinction per metre and optical depth above its centre, four metres up. The normalized image coordinate stays fixed. The submerged point seen there can move.

## All four at the same age

[Before](https://github.com/Protonk/redsky/tree/f2f189e) and [after](https://github.com/Protonk/redsky/tree/a5cb21d), in WebKit at 640 × 420 after five preparatory exposures and 0.4 seconds. The light columns show the metered image of the linear radiance. The hand receives the floating point original. Its recipes, meter and contact history rules are unchanged.

| Painting | Earlier light | Present light | Earlier oil | Present oil |
|---|---|---|---|---|
| [Firline](https://protonk.github.io/redsky/firline/) | ![Firline raw before](stills/cut/before/firline-raw.jpg) | ![Firline raw after](stills/cut/after/firline-raw.jpg) | ![Firline oil before](stills/cut/before/firline-oil.jpg) | ![Firline oil after](stills/cut/after/firline-oil.jpg) |
| [Monkey’s birthday](https://protonk.github.io/redsky/monkeys-birthday/) | ![Monkey’s birthday raw before](stills/cut/before/monkeys-birthday-raw.jpg) | ![Monkey’s birthday raw after](stills/cut/after/monkeys-birthday-raw.jpg) | ![Monkey’s birthday oil before](stills/cut/before/monkeys-birthday-oil.jpg) | ![Monkey’s birthday oil after](stills/cut/after/monkeys-birthday-oil.jpg) |
| [The Ledge](https://protonk.github.io/redsky/the-ledge/) | ![The Ledge raw before](stills/cut/before/the-ledge-raw.jpg) | ![The Ledge raw after](stills/cut/after/the-ledge-raw.jpg) | ![The Ledge oil before](stills/cut/before/the-ledge-oil.jpg) | ![The Ledge oil after](stills/cut/after/the-ledge-oil.jpg) |
| [Flor](https://protonk.github.io/redsky/flor/) | ![Flor raw before](stills/cut/before/flor-raw.jpg) | ![Flor raw after](stills/cut/after/flor-raw.jpg) | ![Flor oil before](stills/cut/before/flor-oil.jpg) | ![Flor oil after](stills/cut/after/flor-oil.jpg) |

* **Firline** keeps the rose sky. The headland is warmer, the dark rocks separate a little more easily and the little bright crescent at lower right is smaller. I miss some of the cold blue near the left edge.
* **Monkey’s birthday** has warmer sand and a broad pale reflection reaching across the blue in the reef. A few isolated sparks of light are harder to pick out. The grove has held its green.
* **The Ledge** has gained rust in the bluff and gold in the seams of the pool. Some of the silver that joined cliff and sky has gone. I can locate the horizon more readily in the opening seconds, though the [horizon measurements](common.md#light) still show almost no direct transmission.
* **Flor** has more turquoise by the beach. The near headland is easy to find. There is little left of the island peak in the oil. Look for it first in the light.

These are observations of a joint change. Several parts of the transport changed together. None of the four seats received a compensating edit.

## Sit twice

| Morning | Two films | Two incoming images | After one minute in the original seat |
|---|---|---|---|
| Firline | [Oil](https://protonk.github.io/redsky/firline/?pair) | [Light](https://protonk.github.io/redsky/firline/?pair&raw) | [Oil](stills/cut/firline-60-oil.jpg) |
| Monkey’s birthday | [Oil](https://protonk.github.io/redsky/monkeys-birthday/?pair) | [Light](https://protonk.github.io/redsky/monkeys-birthday/?pair&raw) | [Oil](stills/cut/monkeys-birthday-60-oil.jpg) |
| The Ledge | [Oil](https://protonk.github.io/redsky/the-ledge/?pair) | [Light](https://protonk.github.io/redsky/the-ledge/?pair&raw) | [Oil](stills/cut/the-ledge-60-oil.jpg) |
| Flor | [Oil](https://protonk.github.io/redsky/flor/?pair) | [Light](https://protonk.github.io/redsky/flor/?pair&raw) | [Oil](stills/cut/flor-60-oil.jpg) |

The [second observer](../site/opposite.js) looks back across the mean position of the wet cells at the same height as the first. The second window is oblique so it stays on the surveyed ground. Flor has no pool. There the seat shifts sideways by half the clearance above the ground. The two observers share one world, one clock, shadows and the light escaping the shore. Each has a meter and a persistent film. Turning the device resizes both canvases and starts their paint again in the continuing weather. The reverse view is an experiment. The geometry was built for the original seat.

### A white strip at the rock

The second seat at [Firline](https://protonk.github.io/redsky/firline/?pair) shows a pale bar by one stone. The [water pass](../site/gl/water.js) tries the displaced pool surface. If it misses the wet cells, it can still accept an open-sea crest inside the enclosed shore. That path can show foam. The basin exchanges no mass in this run.

I recorded the horizontal coordinates accepted by the sea pass and tested them with the shore’s signed boundary. At 640 × 420 per seat in WebKit the opening had 125 such pixels in the original seat and 593 across the pool. Repeating the original view at [the preceding revision](https://github.com/Protonk/redsky/tree/f2f189e) also gave 125. Five seconds in, both views of Firline had zero. Monkey’s birthday had five in its original seat then. I found none at The Ledge at 0, 0.2, 5, 15, 30, 60 or 120 seconds. These samples leave other times open.

At the opening of [paused Firline](https://protonk.github.io/redsky/firline/?dev&paused) with a 640 × 420 canvas, try `redsky.inspect(.42890625, .875).water`. The open-sea hit is near (−0.442, −0.136, 3.519) m. Its foam fraction is 1. The shore’s edge function there is −0.848, well inside the pool perimeter. This older defect is still present for the comparison.

## The calculation

### Air

The [local volume](../site/inshore.js) is 210 × 210 × 160 m, with 15 × 15 × 20 cells. The sides wrap. The top and bottom are rigid. The [outer weather](../site/weather.js) supplies wind and moving gusts. The [offshore layer](../site/marine.js) supplies a travelling maritime moisture reservoir where present. The forcing is one way. There is no export from this box to the outer solvers.

* Staggered velocities in m/s are advected upstream, accelerated by buoyancy and slowed by drag. Horizontal wind relaxes towards the driving profile over 95 s. A pressure projection uses 22 damped Jacobi iterations per substep. It leaves a small divergence. Upwind transport diffuses fine detail.
* Temperature anomaly in K, vapour and droplets in g/kg move by equal and opposite fluxes across faces. [Phase exchange](../site/air-grid.js) releases 2.48 K per g/kg condensed. Temperature and total water relax over 170 s. The supply blends a dry background at 78% relative humidity with the marine reservoir and includes the existing humidity forcing.
* The horizontal lower boundary samples the fraction of open sea and wet basin. The thermal targets are −1.2 K over water and +0.38 K over dry ground. Open sea also exchanges vapour. The pool exchanges sensible heat with the air through a prescribed temperature, leaving its water account intact. There is no resolved terrain flow or prognostic rock temperature. Long-wave cooling at the top of the liquid is capped at 46 W/m² per column and calculated separately from visible light.
* Each half-second update can subdivide for the Courant bound. Local spin-up lasts ten seconds under the initial outer state before the common four-second prehistory and five preparatory exposures. Interpolate the last two liquid and wind samples between updates. Add the near-ground wind departure to the existing gusts at the trees, basin and pollen. The [open sea](../site/simulation.js) retains its larger wind and its slower public clock.

The local water residual is vapour plus liquid less the initial stock and the signed sea and parent exchanges. Over 600 weather seconds the largest absolute residual among the four was below 1.2 × 10⁻¹³ g/kg in the volume mean. Run `node experiments/inshore.mjs --long`. The [test](../experiments/inshore.mjs) isolates the weather clocks for this part. The closed pools keep their separate [A pulso](columns.md) calculation.

### Light

[The survey](../site/optics.js) starts above the marine air. A 48 × 12 equal-solid-angle hemisphere supplies diffuse irradiance. The sun has a separate path through the high clouds even when it is outside the view. Local droplet extinction is liquid concentration in g/m³ times 0.15 m²/g. It blends into the offshore field between radii 48 and 98 m. Both illumination and visibility sample this field.

For each colour, the [column calculation](../site/gl/streams.js) carries downward and upward diffuse fluxes divided by π, `D` and `U`, at mean absolute cosine ½. The normal beam `B` is also divided by π. With downward optical depth as coordinate, solar cosine `μ` bounded below by 0.001, single scattering albedo `ω = 0.998` and asymmetry `g = 0.69`, the equations are

```text
a = 2 − ω(1 + g)       b = ω(1 − g)       p = (1 + g min(1, 2μ))/2
D′ = −aD + bU + ωpB
U′ =  aU − bD − ω(1 − p)B
B′ = −B/μ
```

At any height the upper slab sends down `A + rU` and the lower sends up `C + sD`. Solve the two equations together, so `D = (A + rC)/(1 − rs)`. This sums repeated scattering within the column. It also lets an illuminated stone change what the air above it sends downward.

The lower boundary is a [384 × 384 overhead view](../site/gl/land.js) of the illuminated shore. A 4 × 4 average, attenuated by plant cover, gives a 96 × 96 map of escaping light. First compute it with no surveyed return. Supply that map to the air and light the shore again. This is one explicit exchange with the ground. The estimate for the open sea below uses a mean surface and omits glints and foam. Outside the survey and increasingly high above it we use a deep-water return of 7% of the diffuse sky.

The [bed](../site/gl/bed.js) uses the [immersion calculation](../site/immersion.js) at 5 cm depth intervals. Wet grain scatters less. Diffuse entry, absorption, internal return, a refracted beam and Fresnel exit contribute to the result. Absorption coefficients are 0.340, 0.0565 and 0.00922 per metre in the three bands. The existing terrain, moving normals and finite search for a submerged hit still limit which lines can persist in the water.

The [last passage through air](../site/gl/marine.js) samples 24 intervals along an oblique path. The direct beam keeps its own direction. The diffuse solution uses independent vertical columns. Lateral exchange of multiply scattered light, the angular structure of the light returned from the ground and the full three-dimensional solar shadow inside the fog are unresolved. Absolute light levels are relative solar units. The calibrated colour of a real stone remains an open question.

## What does the stone give back?

At 60 s I measured the green light scattered towards the eye on fixed segments from the seat to the centres of the wet cells at mean water level. Aiming at these fixed points keeps a change of surface slope from moving the measuring line. I held the air and clock still.

| Measurement in WebKit | Mean over the wet cells |
|---|---|
| Light added by the air on these segments | 0.000711673 |
| Absolute change when the local upward map is black | 0.000160663 |
| Absolute change when only the pool is two seconds younger | 0.000000000365 |
| Absolute change on a second reading of the same state | 0 |

The surveyed surface accounts for about 23% of the green **added by the air** here. This includes the surrounding ground. Its share of the whole image cannot be inferred from that number. The last digits of the ripple difference are well below what the half-precision map can reliably resolve. At 120 s the ripple difference on these paths vanished in rounding. I have no evidence that I can see an individual ripple returned by the air.

<details>
<summary>Repeat the two interventions on a copy</summary>

Reload [the paused Ledge](https://protonk.github.io/redsky/the-ledge/?dev&paused) and run the following in the browser console. This uses a separate graphics context and advances the copy without spending paint. The basin is 64 × 40 cells of 8 cm. The three readings use its original wet mask, which is fixed in this closed case. Results can differ across GPUs.

```js
async function fromBelow() {
  const { fork } = await import('../fork.js');
  const { GPU } = await import('../gpu.js');
  const { Optics } = await import('../optics.js');
  const { header } = await import('../gl/screen.js');
  const { shared } = await import('../gl/light.js');
  const { transport } = await import('../gl/marine.js');
  const w = fork(redsky.world);
  if (w.ticks || !w.pool) throw Error('Start at the opening of The Ledge');
  while (w.ticks < 58 * 30) w.exposure();
  const earlier = fork(w.pool);
  while (w.ticks < 60 * 30) w.exposure();
  const gpu = new GPU(document.createElement('canvas'));
  try {
    const optics = new Optics(gpu, w, 320, 210);
    const { env } = optics;
    const target = gpu.target(64, 40, 'RGBA32F');
    const pass = gpu.program(header + shared + transport + `
      uniform float eye;
      uniform vec2 poolShift;
      void main(){
        vec2 p=poolShift+vec2(-2.56,2.)+uv*vec2(5.12,3.2);
        vec3 d=vec3(p.x,-eye,p.y);
        frag=airPath(vec3(0.,eye,0.),normalize(d),length(d));
      }`);
    function green(upward) {
      gpu.draw(pass, target, { ...env, upward });
      const a = gpu.read(target);
      return Array.from(w.pool.wet, i => a[4*i+1]);
    }
    optics.render(w);
    const live = green(env.upward);
    const black = green(env.black);
    w.pool = earlier;
    optics.render(w);
    const other = green(env.upward);
    const mean = a => a.reduce((s, x) => s + x, 0) / a.length;
    const difference = a => mean(live.map((x, i) => Math.abs(x - a[i])));
    return { air: mean(live), survey: difference(black), ripple: difference(other) };
  } finally {
    gpu.dispose();
  }
}
await fromBelow()
```

</details>

## Move the cut

[Cut.lean](../formal/Cut.lean) proves that grouping three adjacent regions either way gives the same relation on the outside, provided **both** directions are passed at each boundary. An empty interface can be inserted or removed. For the linear case it gives the unique interface streams when `1 − rs ≠ 0`. It also proves subdivision of a segment of constant source. [Scattering.lean](../formal/Scattering.lean) treats conservation and bounds for a normalized reciprocal angular redistribution.

The [independent integration](../experiments/cut.mjs) shoots through the differential equations with Runge–Kutta. Comparing with the [actual shader](../experiments/instruments.cjs) at 150 cuts caught a sign error in the beam contribution. After correction the worst absolute discrepancy was below 0.00000143 on the WebKit and Chromium runs here. Run `node experiments/instruments.cjs --strict` with Playwright and repeat with `ENGINE=chromium`.

As a separate check I split every final path interval 36.1% of the way through, retaining its extinction and midpoint source in both pieces. At 0, 60, 120 and 138 seconds the largest absolute difference in the stored linear image at 320 × 210 was 0.00001526. A cut that resamples the air can change the answer. The proof concerns exact composition with the same information at the boundary. It leaves discretization, the choice of streams, feedback from the surveyed surface and the brush open to experiment.
