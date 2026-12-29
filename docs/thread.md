# A thread of blue

[Study VIII](https://protonk.github.io/redsky/studies/thread.html) · [The drained lip](https://protonk.github.io/redsky/studies/thread.html?scene=seam) · [The column in Lean](../formal/Bearing.lean)

Both pictures show the same instant in the life of the dye. The first brush saw the bend five times in preparation. The second saw a straight line five times, then followed the water for 36 exposures. The light reaching it at the end is identical.

| Paint it still | Watch it bend |
|---|---|
| ![A dark blue curve with a thin echo to the right](stills/thread/held-bundle.jpg) | ![An upright line stands between two blue veils](stills/thread/trail-bundle.jpg) |

Both used **Bundle**. Press **Work on** after watching the bend. Freeze the water, keep showing the last light and let the two films go on taking paint.

| One more second | One more minute |
|---|---|
| ![A second line gathers in the veils](stills/thread/work-15.jpg) | ![A strong curve with a broad, pale upright behind it](stills/thread/work-900.jpg) |

The brush quickly gets the angle right. It can take a long time to lose a line.

## Two hands

**Point** was the hand in the four paintings through instrument 7. It takes a brightness gradient near a single jittered position, turns it sideways and adds a small, nearly horizontal preference. **Bundle** starts from exactly the same colour requests. It can change the last byte of each impression, the proposed bearing. A stroke can follow a different path, run into a change of colour sooner, pick up a different mixture and leave a different burden for the next stroke.

Both hands work on every exposure, even when you are looking at the light. You can change the subject to [Firline](https://protonk.github.io/redsky/studies/thread.html?scene=firline), [Monkey’s birthday](https://protonk.github.io/redsky/studies/thread.html?scene=monkeys-birthday), [The Ledge](https://protonk.github.io/redsky/studies/thread.html?scene=the-ledge) or [Flor](https://protonk.github.io/redsky/studies/thread.html?scene=flor). All four public canvases use **Bundle** from instrument 8 onward. The study keeps Point available on the same light history.

At any of the four seats, pause and choose **Work on**. The last light stays on the easel. Press **Play** to resume the morning with the paint now on each canvas. [Four details and a travelling wave](bundle.md) follows the change to the public hand.

### How far can the bearing be trusted?

I borrowed the [colour structure tensor from Weickert](https://www-public.imtbs-tsp.eu/~rougon/IMA4509/Exam/Sujets/Weickert-IVC-1999.pdf#page=3). We use it to ask how little the light would change under a short movement. There is no diffusion step. If $g$ is a two-dimensional colour gradient, a displacement $d$ costs $(g \cdot d)^2$. Sum these costs across bristles and colour channels. The least costly unit direction is the eigenvector of the smaller eigenvalue of $M = \sum w g g^T$. It determines an axis. A stroke in either direction along it scores the same.

The [calculation](../site/bearing.js) uses linear RGB at the regular centres of 1 mm² canvas sites. Take differences between neighbours one site to either side and add the three outer products. Sum over seven sites along each axis with weights 1, 2, 3, 4, 3, 2, 1. At the edge, truncate the sum and clamp the differences. Let $T$ be the trace and $E$ the sum of squared RGB values with the same weights. Require $T > 0.02^2 E$ and at least three times as much energy across as along. Otherwise keep Point's bearing. Thus some of the preference for horizontal strokes persists. The footprint and both thresholds are choices. The two measurements also differ in spacing, jitter, colour space and the use of brightness. This comparison cannot separate those effects.

The [two canvases](../site/studies/pair.js) share one meter and colour impression. Even the elongated footprint that gathers colour still follows Point. Only the angle byte handed to the oil studio changes. The bundle has no temporal memory of its own. The existing colour memory, stopping rule, pressure, available time and material laws are common. A void has no special treatment. Nobody draws a connection across it.

### A bearing we can calculate independently

In the [section](../site/studies/shear.js) the water is 160 mm deep. The initial upper and lower half averages are +35 and −35 mm/s. The flow coasts with the pool's viscous clock and no further kicks. Each layer carries a vertical profile of dye sideways without diffusion. A warm lamp shines through a thin slice. I chose the lamp, three absorption coefficients and three parallel Gaussian concentrations so we could see a broad wash, a dark thread and a very faint companion.

Let $z$ increase down, $k=\pi/(2h)$, $D$ be elapsed seconds and $t=0.0026D/h^2$ for depth $h$ in metres. Write $W(t)=(1-e^{-t})/t$, extended by 1 at zero. The displacement is

$
X(z)=D [a W(t)\cos(kz)+b W(9t)\cos(3kz)].
$

[Water](../site/vendor/motion.js) supplies the clock, reconstruction and exponential means. [Bearing.lean](../formal/Bearing.lean) identifies the integral with the attained periodic Navier–Stokes column at any depth, differentiates it and gives the directional derivative of a profile $f(x-X(z))$. For parallel gradients the cost vanishes exactly along the tangent when some signal remains. This result is local. It gives no guarantee for different slopes under one brush, a superposed reflection, sampling, quantization or paint. Only the observer receives the analytic slope.

### Three things that can go differently

In the WebKit run, the central thread and its two flanks 2 mm to either side each contributed 176 rows. I omitted four sites at either end. Across all 528 readings the median acute angle error of the proposal fell from **5.8° to 0.9°**. The 95th percentile went from 58.7° to 2.3°. The answers include every sampled site, even if the bundle defers. Here it accepted all 528. Over the entire canvas it accepted 13.6%.

The next measurement uses the angle stored at each site of the film. A previous stroke can still be there. The last two pairs of columns are measured on the rendered pictures, in display counts. For rows at 10–30% and 60–80% of the depth, subtract the centre brightness from the mean 6 mm to the left and right. Repeat at the original vertical. Brightness uses the common grey weights. On the light display the two answers were 86 and 0.

| History at the bend | Median in oil, Point | Bundle | Curve, Point | Bundle | Upright, Point | Bundle |
|---|---:|---:|---:|---:|---:|---:|
| Prepared bent | 5.3° | 1.4° | 71.7 | 72.2 | −0.3 | −0.2 |
| Arrived from upright | 25.0° | 10.5° | 12.2 | 10.8 | 30.3 | 30.7 |
| Another 0.4 s | 13.2° | 2.6° | 22.9 | 23.8 | 29.5 | 29.8 |
| 1 s | 10.2° | 2.1° | 31.5 | 33.0 | 29.6 | 29.5 |
| 6 s | 7.4° | 1.5° | 42.4 | 42.6 | 20.8 | 21.3 |
| 30 s | 6.1° | 1.0° | 65.6 | 65.0 | 8.2 | 9.3 |
| 60 s | 6.1° | 1.0° | 67.6 | 67.7 | 5.6 | 6.1 |

At arrival, Bundle has a much better bearing in the film and a slightly fainter curve. The contrast ordering reverses in Chromium, where the arriving curve reads 9.2 for Point and 10.2 for Bundle. The stronger old upright survives in both browsers. Even very good agreement on the angle in oil tells us little about how much of the stripe a person can see.

### Was the improvement due to the neighbours?

I tried changing just the radius of the tent in a local copy. Radius zero retains Bundle’s linear colour differences, regular sampling, angle calculation and two acceptance tests. It can still see a gradient across a site. It gets no votes from gradients at neighbouring sites. Point remains the fallback in every row.

| Votes | All 528, median | All 528, 95th | Centre 176, median | Centre 176, 95th | Median in oil on arrival |
|---|---:|---:|---:|---:|---:|
| One site | 0.52° | 5.17° | 2.37° | 11.08° | 11.76° |
| 3 × 3 | 0.62° | 2.33° | 0.43° | 1.35° | 9.02° |
| 5 × 5 | 0.85° | 2.25° | 0.65° | 1.90° | 9.45° |
| 7 × 7, published trial | 0.93° | 2.33° | 0.70° | 2.25° | 10.53° |
| 11 × 11 | 0.84° | 2.45° | 0.84° | 2.42° | 8.70° |

The first four columns measure proposals. The flanks already give such good evidence that widening the brush makes the overall median worse. The middle is the place where a perfectly centred bristle might see equal light to either side. There the neighbours earn their keep. The smallest bundle I tried did especially well. These are readings of one stripe at one scale.

To repeat the variation, use radius $r$ in both limits of the inner loop in `gather` and weight $r+1-|k|$. Run the browser comparison again. For the central readings use only the middle of the three offsets in `compare`. The study keeps the original seven-site choice throughout.

## The little interruption

![A sliver of pale rock between two dark marks](stills/thread/lip-33-bundle.jpg)

At the drained lip in [One seam](seam.md), take the eye from 27 to 33 cm. A sliver of pale rock opens along the dark diagonal. Both hands let it through. At 73 cm, fill the pool, choose Ripples and switch from Original beds to Coarse colour. The broken bed stays broken.

Three windows of 11 × 3 pixels follow that sliver in the 960 × 540 view. Measure grey around (417, 340) from the top left and subtract the average around (441, 316) and (393, 364). At 27 cm the difference was −32 in displayed light, −22 for Point and −16 for Bundle. At 33 cm it was +87, +88 and +92. These are checks on one interruption. They cannot tell us whether the eye joins two pieces of stone.

## A minute at each seat

The same five opening exposures as the public painting, followed by 900 intervals of 1/15 second. Here are the WebKit results at 960 × 630. Open any still to look more closely.

| Seat | One light | Point | Bundle |
|---|---|---|---|
| Firline | ![Firline, light](stills/thread/firline-60-light.jpg) | ![Firline, point](stills/thread/firline-60-point.jpg) | ![Firline, bundle](stills/thread/firline-60-bundle.jpg) |
| Monkey’s birthday | ![Monkey’s birthday, light](stills/thread/monkeys-birthday-60-light.jpg) | ![Monkey’s birthday, point](stills/thread/monkeys-birthday-60-point.jpg) | ![Monkey’s birthday, bundle](stills/thread/monkeys-birthday-60-bundle.jpg) |
| The Ledge | ![The Ledge, light](stills/thread/the-ledge-60-light.jpg) | ![The Ledge, point](stills/thread/the-ledge-60-point.jpg) | ![The Ledge, bundle](stills/thread/the-ledge-60-bundle.jpg) |
| Flor | ![Flor, light](stills/thread/flor-60-light.jpg) | ![Flor, point](stills/thread/flor-60-point.jpg) | ![Flor, bundle](stills/thread/flor-60-bundle.jpg) |

* At **Firline** I can follow the slant of the cloud at the right more easily with Bundle. The opening around the last little fir feels softer. I missed the fine lines on the open water in both.
* At **Monkey’s birthday** the leaves that sweep down to the sand have a longer stroke. I lose some of the little lights separating the tips. The reef pool still holds the piece of blue sky.
* At **The Ledge** the oblique strokes carry farther along the shale, especially from the lower left. Some of its broken, friable character goes. Very little of the fine grain in the pool makes it through either way.
* At **Flor** the upper red arch is easier to follow. A little of the raggedness on the curve out to the left bud goes with it. I still have trouble finding the island in the paint.

I counted changes of more than 45° between successive exposures at each fixed site, treating opposite directions as the same axis. The first pair counts proposals, the second counts changes in the film’s stored angles. Both are per 100,000 site intervals, including unchanged sites. The last column is the share of Bundle's large proposal changes that coincided with switching into or out of the original rule.

| Seat | Proposal, Point | Bundle | Film, Point | Bundle | Switched |
|---|---:|---:|---:|---:|---:|
| Firline | 3,676 | 2,707 | 50.7 | 33.7 | 35% |
| Monkey’s birthday | 2,381 | 1,756 | 108.2 | 86.5 | 34% |
| The Ledge | 1,365 | 611 | 55.0 | 37.5 | 42% |
| Flor | 320 | 267 | 37.2 | 22.3 | 58% |

The hand turned less often by this measure in all four places. It could miss a genuine change just as readily as it could suppress a distraction. Switches and turns can also have a common cause in the changing light.

I brought back the 3 × 3 bundle that did so well on the centre of the dye. Its counts in oil were 41.4, 91.5, 42.9 and 25.0 in the same order. In all four paintings it landed between Point and the wider bundle. At The Ledge its proposal count was 1,013. About 73% of those turns coincided with a switch. A smaller field can pick up a tight bend and still be less steady over time.

An axis also hides a choice. The hand currently takes the representative with a nonnegative horizontal component. Crossing vertical can reverse the order in which the stroke would visit nearby sites. Counting changes above 135° **before** folding the axis gives 325 such proposals per 100,000 at The Ledge for Point, 169 for Bundle. The corresponding counts in oil were 10.7 and 7.9. A site can be visited by a stroke that started elsewhere. Neither reading tells us how far a particular brush travelled.

In a short WebKit timing on Apple Silicon, the original impression took 2.6–2.7 ms. Adding the bundle cost another 8.1–8.8 ms. I alternated blocks of ten repeated readings of the opening light, taking the median paired difference over eleven blocks per seat. This includes a second GPU readback. It excludes world evolution, paint transfer and display. Phone throughput is still unknown.

## Repeat the reading

```sh
node experiments/shear.mjs
node experiments/bearing.mjs
node experiments/boundaries.mjs
node experiments/pages.mjs
node experiments/thread.cjs --four --work
```

The [shear test](../experiments/shear.mjs) integrates velocity independently and checks the derivative against differences in travel. The [bearing tests](../experiments/bearing.mjs) include equal-brightness colours, crossings, flat fields and mirrored currents. The [browser run](../experiments/thread.cjs) needs Playwright. It checks identical RGB requests and the final light, tests the drained lip and reads both material accounts. With `--four` it compares Bundle against a separate public instance at the first step after preparation. It requires identical light buffers, brush requests, mobile constituent masses, stored directions and displayed pixels. With `--work` it gives the brushes one more minute at the bend. Use `ENGINE=chromium` to switch engines and `LIVE=1` for Pages.

For a first visit, [one order](https://protonk.github.io/redsky/studies/thread.html?scene=the-ledge&pair=1) and [the other](https://protonk.github.io/redsky/studies/thread.html?scene=the-ledge&pair=2) leave the labels at A and B and hide the measurements. The host can lead with either hand. Order 1 starts with Point.

<details>
<summary>Repeat the minute in a browser</summary>

Open [the study with console access](https://protonk.github.io/redsky/studies/thread.html?scene=the-ledge&dev). Choose a painting, leave it paused at zero and run this once. The loop advances both films directly. Reload afterwards to reset the page clock. The four counts are proposals for Point and Bundle, then the two stored angles. The angular code uses a half-turn in 255 steps.

```js
const { trial } = study;
const { pair } = trial;
const previous = pair.bearings.accepted.slice();
const n = previous.length;
const large = [0, 0, 0, 0];
const reverse = [0, 0, 0, 0];
let switched = 0;
for (let t = 0; t < 900; t++) {
  const [point, bundle] = pair.samples;
  const a = pair.point.film.direction.slice();
  const b = pair.bundle.film.direction.slice();
  trial.next();
  const votes = pair.bearings.accepted;
  for (let i = 0; i < n; i++) {
    const p = 4 * i + 3;
    const differences = [
      point[p] - pair.samples[0][p],
      bundle[p] - pair.samples[1][p],
      a[i] - pair.point.film.direction[i],
      b[i] - pair.bundle.film.direction[i],
    ];
    for (let j = 0; j < 4; j++) {
      const d = Math.abs(differences[j]);
      if (d > 191) reverse[j]++;
      if (Math.min(d, 255 - d) <= 63) continue;
      large[j]++;
      if (j === 1 && previous[i] !== votes[i]) switched++;
    }
  }
  previous.set(votes);
  if (t % 15 === 14) await new Promise(requestAnimationFrame);
}
const rate = (counts) => counts.map((x) => 100000 * x / (900 * n));
console.log(rate(large), rate(reverse), switched / large[1]);
pair.show('bundle');
```

</details>
