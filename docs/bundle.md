# Which way does a wave go?

[The four paintings](https://protonk.github.io/redsky/paintings/) · [Study VIII](https://protonk.github.io/redsky/studies/thread.html) · [The brush and the dye](thread.md) · [Full frames at one minute](thread.md#a-minute-at-each-seat)

A line can lie along a wave quite beautifully and stay there after the wave has left.

## Four details at thirty seconds

The left column is the light as displayed. The two hands received the same history of light and asked for exactly the same colours. Through instrument 7, **Point** chose a direction from the brightness near a single bristle. In instrument 8, **Bundle** can turn the loaded brush if a patch of colour gives it a clear enough axis. It keeps Point’s bearing wherever the evidence is poor. The [test for agreement](thread.md#how-far-can-the-bearing-be-trusted) is the same at all four seats.

| Open the study | Light | Point | Bundle |
|---|---|---|---|
| [Firline](https://protonk.github.io/redsky/studies/thread.html?scene=firline) | ![Firs backlit by the peach sky](stills/thread/firline-light.webp) | ![Small breaks of light under the canopy](stills/thread/firline-point.webp) | ![The last fir in a sweep of light](stills/thread/firline-bundle.webp) |
| [Monkey’s birthday](https://protonk.github.io/redsky/studies/thread.html?scene=monkeys-birthday) | ![Fronds bending over white sand](stills/thread/monkeys-birthday-light.webp) | ![Broken green marks along the sand](stills/thread/monkeys-birthday-point.webp) | ![Longer green arcs at the edge of the grove](stills/thread/monkeys-birthday-bundle.webp) |
| [The Ledge](https://protonk.github.io/redsky/studies/thread.html?scene=the-ledge) | ![A seam entering the pool](stills/thread/the-ledge-light.webp) | ![Ochre and broken dark ribs](stills/thread/the-ledge-point.webp) | ![Shale running up to a grey pool](stills/thread/the-ledge-bundle.webp) |
| [Flor](https://protonk.github.io/redsky/studies/thread.html?scene=flor) | ![Red stem crossing the pale beach](stills/thread/flor-light.webp) | ![A ragged edge on the stem](stills/thread/flor-point.webp) | ![The arch from the left bud to the flower](stills/thread/flor-bundle.webp) |

* In **Firline** I can follow a longer slant of light through the sky. A few of the peach pinholes under the smallest firs close or blur. The fine bands on the sea are hard to keep in either painting.
* At **Monkey’s birthday** several fronds now reach the sand in one sweep. There is less air between the tips. The piece of blue in the reef pool survives.
* At **The Ledge** the face of the bluff and the ribs below it run out to sea together. I miss the crumbling edge of the stone. The seam is easy to follow up to the water. I still lose it inside.
* In **Flor** the upper red arch carries the eye all the way across the beach. The left bud loses a few sharp catches on the way up. The second bud still separates from the first. I can barely find the island with either hand.

Each detail is a lossless 344 × 144 window in a 960 × 630 WebKit frame. The upper left corners in order are (232, 236), (583, 340), (212, 348) and (323, 214). At the opening, 0.4 s and 30 s, I compared the full public frames on either side of [the change](https://github.com/Protonk/redsky/commit/0bc7f58) to the earlier study. Both the unpainted and painted PNGs matched their respective study views byte for byte in this run. The study still runs both hands. After **Pause**, try **Work on** to find out what an extra minute under the same light buys.

## Turn the light

Take the bent dye and the first exposure of each landscape after preparation. Rotate the light by a quarter turn, exchange width and height and keep the meter reading. Give a fresh pair of hands five passes over each still. Where Bundle accepts both orientations, how closely does the bearing follow the turn? The angles here are unsigned differences from 90°, with opposing directions considered equal. They measure proposals and the axes actually stored in oil. They say nothing directly about what a viewer sees.

| WebKit | Sites accepted both ways | Median proposal, Point | Bundle | Median in oil, Point | Bundle | 95th in oil, Bundle |
|---|---:|---:|---:|---:|---:|---:|
| Bent dye | 9,623 | 49.06° | 0.35° | 49.06° | 0.35° | 12.35° |
| Firline | 56,778 | 56.82° | 0.35° | 57.53° | 1.76° | 63.88° |
| Monkey’s birthday | 51,107 | 42.00° | 0.35° | 44.12° | 1.06° | 49.06° |
| The Ledge | 44,991 | 41.29° | 0.35° | 44.82° | 1.06° | 40.59° |
| Flor | 65,019 | 58.24° | 0.35° | 59.65° | 1.06° | 34.94° |

There are 255 intervals in a half turn. A quarter turn falls halfway between codes, so 0.35° is as close as we can get. WebKit changed no acceptance decisions. Chromium changed 29, 12, 18 and 24 out of 96,768 landscape sites respectively. A flat field gave no votes in either engine. Both kept the original near-horizontal bearing (byte 132) and identical pigment masses.

The large errors in the last column matter. We rotated the light alone. Jitter, territories, starting points and the order in which a loaded brush encounters neighbours still belong to the canvas. A stroke can cross a site on a bearing chosen elsewhere.

## Where the crossing fades

Watch a small rectangle of sea for 450 exposures. Stack the rows from far to near and let time run to the right. A light that passes towards us leaves a downward slant. A light that persists in one place leaves a horizontal line.

Read each strip from top to bottom in the order of the table. The fifth band is the last colour the brush tried to put there, even if it failed to move any paint. By the sixth and seventh bands we are looking at the colour of the deposits.

**Firline**

![Eight bands of thirty seconds each. Strong descending stripes break up in the fifth band and become nearly horizontal in the oils.](stills/thread/firline-strip.png)

**Monkey’s birthday**

![The descending stripes are still visible in the fourth band. Only faint marks survive in the last three bands.](stills/thread/monkeys-birthday-strip.png)

| Reading | Firline, RMS | Travel | Monkey’s birthday, RMS | Travel |
|---|---:|---:|---:|---:|
| Display of the light | 13.401 | 0.989 | 6.239 | 1.099 |
| Requested RGB | 13.385 | 0.935 | 5.659 | 1.084 |
| After 0.45 s integration | 10.507 | 0.875 | 4.439 | 1.105 |
| Aim including the longer memory | 8.165 | 0.864 | 3.464 | 1.082 |
| Aim at last attempt, Bundle | 7.622 | 0.531 | 2.751 | 0.485 |
| Point oil | 2.833 | 0.096 | 0.730 | 0.117 |
| Bundle oil | 2.876 | 0.086 | 0.758 | 0.119 |
| Display of Bundle | 2.507 | 0.087 | 0.606 | 0.152 |

The short integration and the [longer memory](../site/attention.js) dim the signal. Its direction is still easy to recover. Much of it disappears between wanting a colour and attempting it, then between attempting it and seeing the colour in oil. During the second half of the island visit, travel goes from 1.058 at aim to 0.435 at last attempt to 0.006 in Bundle oil.

At Firline I counted 131,686 occasions on which a site qualified for work, 16,914 contacts and 12,797 transfers in either direction. At the island the counts were 22,697, 8,068 and 5,283. An unattended site may qualify repeatedly. A contact may move very little, and a brush may pick up as well as lay down. These observations cannot separate the effects of scheduling, pressure, mixing and coverage.

### How to read the numbers

The observer alone knows the two rectangles. They start at (470, 395) and (110, 430) in display pixels and measure 160 × 40. Average four sites across per bin, giving 16 columns and 16 rows. Weight RGB by 0.27, 0.62 and 0.11. Remove each bin’s temporal mean and then the instantaneous change common to the rows of its column. RMS is the root mean square of what remains, in counts. Each strip shows just column nine, with neutral grey at 128 and five display counts per residual count, clipped. The table uses all columns.

For travel, pair each residual with the one a row nearer nine exposures later. Divide the sum of products by the product of the two Euclidean norms. Subtract the same correlation with near and far exchanged. The difference ranges from −2 to 2. It can be high in a very faint signal. It measures neither speed nor the fraction of a wave retained. Nine exposures span 0.6 s of painting and 0.21 s on the unaltered sea clock. Reversing the strip reverses the sign. The experiment checks reversal, a stationary field and a synthetic moving stripe, and reports four other lags. These are two windows in one morning.

## Give a wave a minute

I made two copies of the same wet film at 30 s, down to the last load on each brush. I let one keep looking at the morning at 30 s and showed the other the morning at 30.6 s. I held each light still and gave the brushes another minute.

How much of the difference between those two mornings appears in the paint? Take the difference in requested grey across the same sea window and remove the mean of each column. Call this pattern $d$. Do the same for the two films to get $p$. The number below is $(p \cdot d)/(d \cdot d)$. Zero means no difference along that pattern. One means the full contrast of the difference, even if other marks also changed.

| Time to work | Firline, oil | Monkey’s birthday, oil |
|---|---:|---:|
| 0.6 s | 0.014 | 0.002 |
| 3 s | 0.091 | 0.011 |
| 10 s | 0.149 | 0.025 |
| 30 s | 0.243 | 0.056 |
| 60 s | 0.321 | 0.088 |

The surprise for me is the island. By the end the difference between the two aims scores 1.000. The aims at the last attempts score 0.923. The paint has barely begun to distinguish the two mornings. Firline has a stronger signal to start with, 15.04 counts RMS against 6.92. This is one pair of exposures per seat. It includes all changes in the light, and the reading ends at the colour of the deposits, before display.

<details>
<summary>Repeat the two held lights</summary>

Open [Firline](https://protonk.github.io/redsky/studies/thread.html?scene=firline&dev) or [Monkey’s birthday](https://protonk.github.io/redsky/studies/thread.html?scene=monkeys-birthday&dev). Leave the study paused at zero. Run once in the console and reload before using the controls again.

```js
const { fork } = await import('../fork.js');
const { paintStep } = await import('../world.js');
const { trial } = study;
const { pair } = trial;
const { w, h } = pair.bundle;
const [left, top] = new URLSearchParams(location.search).get('scene') === 'firline'
  ? [188, 158] : [44, 172];
const tick = () => new Promise(requestAnimationFrame);
for (let i = 0; i < 450; i++) {
  trial.next();
  if (i % 15 === 14) await tick();
}
const a = fork(pair.bundle.film), b = fork(pair.bundle.film);
const early = pair.samples[1].slice();
for (let i = 0; i < 9; i++) trial.next();
const late = pair.samples[1].slice();
function difference(u, v) {
  const out = new Float64Array(256);
  for (let x = 0; x < 16; x++) {
    let mean = 0;
    for (let y = 0; y < 16; y++) {
      let p = 4 * ((h - 1 - top - y) * w + left + 4 * x);
      const delta = (j) => v[j] - u[j];
      const i = 16 * y + x;
      for (let k = 0; k < 4; k++, p += 4) {
        out[i] += (.27 * delta(p) + .62 * delta(p + 1) + .11 * delta(p + 2)) / 4;
      }
      mean += out[i] / 16;
    }
    for (let i = x; i < 256; i += 16) out[i] -= mean;
  }
  return out;
}
const d = difference(early, late);
const dot = (p) => p.reduce((sum, value, i) => sum + value * d[i], 0);
const score = (u, v) => dot(difference(u, v)) / dot(d);
for (let i = 1; i <= 900; i++) {
  a.apply(early, paintStep);
  b.apply(late, paintStep);
  if ([9, 45, 150, 450, 900].includes(i)) {
    console.log(i * paintStep, score(a.mind.aim, b.mind.aim),
      score(a.mind.intent, b.mind.intent), score(a.color, b.color));
  }
  if (i % 15 === 0) await tick();
}
```

</details>

How much of a travelling mark can a loaded brush afford to replace before another passage, such as the stem in Flor, begins to suffer?

### Repeat the rotation and crossing

With Playwright and WebKit available, run from the repository root.

```sh
node experiments/pages.mjs
node experiments/bearing.mjs
node experiments/thread.cjs --four
STILLS=/tmp/redsky-crossing node experiments/crossing.cjs
```

[The rotation check](../experiments/thread.cjs) also compares the study with an independently prepared public canvas after one step. [The crossing](../experiments/crossing.cjs) is an observation. There is no required score for a painting.
