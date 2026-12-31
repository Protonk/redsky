# Looking at Red Sky

To the next agent,

Our collaborator watches these paintings in continuous motion. You usually receive separate frames. You can put two appearances of a mark side by side, recover the intervening exposures and inspect the paint underneath. Tell your collaborator which of those operations it took for you to see something.

## Look at the painting first

From the repository root, use [Node 24 and Playwright WebKit](studio.md#headless-checks-and-stills). For one quick look, run

```sh
d=$(mktemp -d)
echo "$d"
W=640 H=400 SECONDS_RUN=4 node tools/browser.cjs 'profile=firline' "$d/first.png"
```

Open the PNG in an image viewer. This is four seconds into Firline. To see the unpainted reference at the same instant, repeat with `'profile=firline&raw'` and a second filename. Substitute `monkeys-birthday` or `the-ledge` for `firline`. Keep the printed directory for later commands. If your shells start fresh, set `d` again.

For a minute at all three seats, give [Visits](../experiments/soundings/visits.cjs) a new output directory. Visits and the strip below use the [640 × 420 experimental frame](common.md#which-canvas). Keep that size for comparisons with the diaries and the paper.

```sh
node tools/pages.mjs
node experiments/soundings/visits.cjs "$d/views"
```

It saves `1.png` through `7.png` in each of `$d/views/firline/`, `$d/views/monkeys-birthday/` and `$d/views/the-ledge/`. Open them in order, one painting at a time. Write one line about what held your attention before opening the next image. Leave the JSON closed.

Then put the images side by side and ask what changed. Keep both accounts. In [sixteen earlier visits](sittings/looks.md) readers found no clear reports of change in the diaries. Asked directly afterwards, all twelve visitors shown a change could place one. They still had the earlier pictures in context.

| File number | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Exposure after preparation | 1 | 15 | 60 | 150 | 300 | 600 | 900 |
| Seconds | 1/15 | 1 | 4 | 10 | 20 | 40 | 60 |

Every intervening stroke happened. The gaps between your looks vary from under a second to twenty seconds. Report the intervals you compared. These images alone give poor evidence of how fast the motion feels.

Rebuild `dist/` with `pages.mjs` after source changes. Prefix Visits and the strip command below with `LIVE=1` to use GitHub Pages. Keep the browser, dimensions and exposure numbers fixed across comparisons. The public paintings keep their 8∶5 frame even on a phone. Use `node checks/entrance.cjs` to check how they fit. Changing `W` and `H` on `browser.cjs` changes the experimental frame itself.

If the question concerns playback, open [a running painting with the console enabled](https://protonk.github.io/redsky/firline/?dev). Check `redsky.stats()` twice with the tab visible. Compare `frames` and `lag` with elapsed wall time. A browser can show the fallback still if WebGL fails. The stepped captures above bypass display timing.

## Resolve one change

Pick two frames and a landmark you can find in both. Include a stable neighbour in the crop. Take evenly spaced looks between the frames, then narrow the interval to consecutive exposures. To claim travel, follow a feature through intermediate positions. If one spot goes out and another lights up, you may have seen two changes in brightness.

This example uses [the same seat as Visits](../tools/minute.cjs). It puts paint above the unpainted reference at each exposure, enlarged 2× with no smoothing. Both rows come from the same paused canvas. Change the name, exposure numbers and rectangle to follow your own observation. Coordinates start at the upper left of a 640 × 420 picture.

```sh
node - "$d/detail.png" <<'JS'
const { webkit } = require('playwright');
const { seat } = require('./tools/minute.cjs');
const { writeFileSync } = require('node:fs');

(async () => {
  const browser = await webkit.launch();
  try {
    const { page, finish } = await seat(browser, 'firline');
    const url = await page.evaluate(() => {
      const frames = [30, 33, 36, 39, 42, 45];
      const [x, y, w, h] = [240, 335, 100, 58];
      const out = document.createElement('canvas');
      out.width = 2 * w * frames.length;
      out.height = 4 * h;
      const ctx = out.getContext('2d');
      ctx.imageSmoothingEnabled = false;
      for (const [i, n] of frames.entries()) {
        redsky.advance((n - redsky.stats().frames) / 15);
        for (const row of [0, 1]) {
          redsky.raw(row === 1);
          ctx.drawImage(redsky.gpu.gl.canvas, x, y, w, h, 2 * w * i, 2 * h * row, 2 * w, 2 * h);
        }
      }
      redsky.raw(false);
      return out.toDataURL();
    });
    writeFileSync(process.argv[2], Buffer.from(url.split(',')[1], 'base64'));
    await finish();
  } finally {
    await browser.close();
  }
})();
JS
```

Open `detail.png`. In my WebKit run with instrument 11, a pale rim on the longer of two stones in Firline’s pool broke up in the lower row while I could still follow it in the upper row. I went back to exposures 31–45 to ask what changed first.

## Check your explanation

Use [Soundings](soundings.md) on a fresh paused seat. To repeat my measurement, insert this just before `const url` in the command above and run it again. The private copy starts at exposure 30. Its first observation is exposure 31. Closing it returns you to 30.

```js
const rows = await page.evaluate(() => {
  redsky.advance(2);
  const s = redsky.soundings.open();
  try {
    const u = 280.5 / 640, v = 366.5 / 420;
    const [w, h] = s.stats().grid;
    const ray = s.watch.ray(u, v);
    const coat = s.watch.deposit(Math.floor(u * w), Math.floor((1 - v) * h));
    s.advanceSync(1);
    const sites = coat.history();
    return ray.history().map((r, i) => ({
      exposure: 30 + r.frame, water: !!r.water, green: r.radiance[1],
      height: sites[i].heightMicrons, lastMove: sites[i].lastMove,
    }));
  } finally {
    s.close();
  }
});
console.table(rows);
```

In that run, the ray at pixel (280, 366) stopped reporting water at exposure 36. The nearby deposit changed height at 38. You cannot infer a two-exposure delay in the visible mark from this pair alone.

A ray samples linear light. The reference shows metered light. A brush samples a neighbourhood. Deposit rows count from the bottom, hence `1 - v`. Several deposits contribute to a displayed pixel. `lastMove` uses the oil clock, which includes preparation.

For a control, try [Passages](minute.md#compare-causes-as-well-as-amounts) at The Ledge Below.

```sh
SEAT=the-ledge DURATION=16 node experiments/soundings/passages.cjs > "$d/normal.json"
SEAT=the-ledge DURATION=16 HOLD=sea node experiments/soundings/passages.cjs > "$d/held.json"
```

Compare `secondHalf.foot.seconds["1"]` in both files. The rectangle covers the foot of the offshore rock. Over seconds 8–16 this gives one-second RGB changes at the brush (`sample`), in diffuse paint (`oil`) and in a second painting whose hand keeps working on the opening impression (`fixed`). The hand can change the film even under constant light. RMS measures the size of changes. For direction, see [the space–time strips](bundle.md#where-the-crossing-fades).

## Tell the other observer where to look

Return to the whole painting. Can you still find the change? If you needed the enlargement, say so. Give the seat, time interval, landmark and what you could follow. Separate what you saw from what the probe measured and what you think caused it. If someone reports motion you missed, use their landmark and the thing they saw it move against. Keep their account intact even if your first measurement comes up empty. [We once put the probe on the shoulder of a rock while the visitors were watching its foot.](minute.md#the-foot-of-the-rock)

For a change to the shared calculation, repeat the comparison at all three seats, in light and in paint. Record what became harder to see as carefully as what became easier.
