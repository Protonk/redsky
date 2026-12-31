# What travels with a painting?

[Borrow](../examples/README.md) · [The three seats](common.md) · [Paddlewheel](https://github.com/Protonk/paddlewheel)

A study can borrow a single function from Red Sky. We tried that first with [Grainstacks](https://github.com/Protonk/grainstacks/tree/165988394ab6c82fb99f3e066fef9167ed96d0ac). Its own hand, light and support stayed in place.

## The water in Grainstacks

The small dependency was the [motion of a water column](../site/vendor/motion.js). The copy in Grainstacks already agreed with the one generated here, down to the last byte. We also tried the installed package. In a disposable checkout we replaced the contents of the study’s `site/studio/vendor/motion.js` with

```js
export * from '@protonk/redsky/generated/motion';
```

We made the archive with `npm pack` in Red Sky and installed it with `npm install --ignore-scripts /path/to/protonk-redsky-0.1.0.tgz` in the trial project. Deno needs the dependency in that project’s `package.json` to resolve this import. For a plain browser without an import map, copy [the generated file](../site/vendor/motion.js) and [its licence](../site/vendor/LICENSE) together.

Before and after the change, `deno task test` passed all 17 tests. We ran `deno run -W=work studio/paint.js 0.1 1 work/trial` with a fresh output directory each time. The hand stopped looking at tick 38,000. The run ended at 38,200 ticks and 8,245 strokes. The account, cast, oil and strip matched byte for byte. That comparison covers a small rendering of *Milk*, the first painting.

[Last ferry](../examples/javascript/) takes a different part of the library. Its four lamps and skipping comb belong to the example. The [light](../site/lib/light.js) and [wet paint](../site/lib/oil.js) come from Red Sky. [The package check](../checks/package.mjs) installs the packed archive in an empty directory before painting.

## What the hand can feel

[Afterimage](../examples/lean/) uses a result about real numbers. A separate Lake project fetched Red Sky at [9027422](https://github.com/Protonk/redsky/tree/902742243e260f87154d16587ece6496dba5bb92), reused the upstream dependency cache and checked this import. The [two OCaml clients](../examples/ocaml/) use floating point. With Node 24 available, `checks/ocaml.sh` installs both libraries in a temporary prefix and compiles the clients outside this checkout.

On the vermilion spot in the working studio, [Press](../examples/ocaml/Press.ml) found a pressure of 0.4564197509753285. The clean brush took about 1.60 × 10⁻¹³ coats. The hand registered zero. Another millionth of pressure on a fresh copy gave a reading of 3.61 × 10⁻⁷ coats. A third copy reproduced the first result. The [protocol](../ocaml/studio/README.md#local-line-protocol-v1) lets another program choose the next pressure from either measurement.

[The second stroke](correspondence.md) puts both decisions in one small painting. The [three-language client](../examples/borrow/README.md) also takes a signed face and the return from a submerged bed through all three libraries.

In the outside project Lake fetched [90b9f19](https://github.com/Protonk/redsky/tree/90b9f19132c0fb3efcb884a315fef5eb79743abc) and its pinned dependencies. On a 16 GB Mac we stopped the first build under memory pressure. We checked both upstream revisions, reused the compiled Toromi and A pulso modules for those exact revisions and resumed with two Lean threads. The two proofs checked and the installed clients reproduced the panel pixels. Raising the gentle pressure by changing its increment from 10⁻¹¹ to 10⁻⁹ changed only the right panel.

## The gallery after the move

We kept [the earlier tree](https://github.com/Protonk/redsky/tree/d1a780054d1acf3bca738116c4e5c7e852076d56) alongside the new one. All 25 HTML paths survived. Four links in the HTML changed destination, two for the Lean sources and two for the paper. The old module addresses re-export the moved calculations. [The boundary check](../checks/boundaries.mjs) follows the resolved imports through both routes.

The [reference readings](stills/borrowing.json) come from Playwright 1.62.1 with WebKit 26.5 on arm64 macOS. Use a fresh paused [seat](../tools/minute.cjs) at 640 × 420 for each painting and each view. Advance to impressions 1, 60, 300 and 900 in order at 15 per second. After each advance set `redsky.raw(true)` for light or `redsky.raw(false)` for oil. Read the canvas PNG from `redsky.gpu.gl.canvas.toDataURL()`. The SHA-256 hashes cover the PNG files after base64 decoding.

All 24 local files matched across the move. So did the frame counts, sun angles, water balance errors, strokes, studio times and counts of material rows. These comparisons use the same browser and machine. [Compare both paths in one engine](common.md#checks) when repeating them elsewhere.

These are the first twelve digits of each [one-minute PNG digest](#after-the-binding-change).

| Seat | Strokes at one minute | Oil PNG before the binding change | Oil PNG after the binding change |
| --- | ---: | --- | --- |
| [Firline](https://protonk.github.io/redsky/firline/) | 782,367 | `6849958797a4` | `3b0396fbbc94` |
| [Monkey’s birthday](https://protonk.github.io/redsky/monkeys-birthday/) | 976,632 | `7473b7ff2fda` | `245d7f4ee27c` |
| [The Ledge Below](https://protonk.github.io/redsky/the-ledge/) | 1,192,110 | `de90cf192cee` | `806c7ba472d6` |

A fresh [move of the slip](https://protonk.github.io/redsky/studies/mixing.html#another-inch) from [Paddlewheel](https://github.com/Protonk/paddlewheel/tree/535b3df1298abeafab1853ad807cd54b926a4b64) reproduced every field in the saved reading except the source revision. At impression 2,700 the longer look drew 301.7327 nL less paint. The replay of the [two marks](https://github.com/Protonk/paddlewheel/blob/main/docs/workshop/roll.md) passed on the fresh tape.

## After the binding change

The [repair to uninterrupted rests](correspondence.md#can-you-stop-halfway) and the new optical checks landed together at [894652d](https://github.com/Protonk/redsky/commit/894652d). We repeated the four exposures in both views on the same machine. All twelve light PNGs and the oil PNGs at impressions 1 and 60 were identical. So were frame and stroke counts, studio times, material row counts, sun angles and water errors at all dates.

| Painting | Oil pixels changed at 300 | Oil pixels changed at 900 | Largest channel change at 900, out of 255 |
| --- | ---: | ---: | ---: |
| Firline | 544 | 4,391 | 4 |
| Monkey’s birthday | 884 | 4,434 | 14 |
| The Ledge Below | 413 | 1,819 | 13 |

We counted each changed pixel once in a 640 × 420 frame. Comparing the one-minute oil views side by side, I could still pick out the pink opening underneath the trees in Firline, the stone and its short shadow on the pale beach, and the bright tongue of water behind the ledge. I could find no lost passage. The differences were easier to measure than to see. Keep [the six revised hashes](stills/binding.json) alongside the original readings.

<details>
<summary>Repeat the comparison</summary>

Use [the browser setup](studio.md#headless-checks-and-stills) from the Red Sky root. This shorter replay takes both views at each pause. It stops at the first discrepancy. If your renderer produces different PNG bytes, compare the same passage in both revisions on that renderer.

```sh
node tools/pages.mjs
node <<'JS'
const assert = require('node:assert/strict')
const { createHash } = require('node:crypto')
const { webkit } = require('playwright')
const { seat } = require('./tools/minute.cjs')
const record = require('./docs/stills/borrowing.json')
const afterBinding = require('./docs/stills/binding.json')

async function compare() {
  const browser = await webkit.launch()
  try {
    for (const id of new Set(record.captures.map(r => r.profile))) {
      const { page, finish } = await seat(browser, id)
      let frame = 0
      for (const exposure of record.exposures) {
        await page.evaluate(n => redsky.advance(n / 15), exposure - frame)
        frame = exposure
        for (const mode of ['light', 'oil']) {
          const expected = record.captures.find(r =>
            r.profile === id && r.exposure === exposure && r.mode === mode)
          const { png, readings } = await page.evaluate(raw => {
            redsky.raw(raw)
            const { frames, sun, water } = redsky.stats()
            const { strokes, time, rows } = redsky.painter.film.account()
            return {
              png: redsky.gpu.gl.canvas.toDataURL().split(',')[1],
              readings: { frames, sunAngle: sun.angle, waterError: water.error,
                strokes, time, rows: rows.length }
            }
          }, mode === 'light')
          const sha256 = createHash('sha256').update(png, 'base64').digest('hex')
          assert.equal(sha256, afterBinding[expected.file] ?? expected.sha256, expected.file)
          for (const key of Object.keys(readings)) assert.equal(readings[key], expected[key], key)
        }
        console.log(id, exposure, 'light and oil agree with the reference')
      }
      await finish()
    }
  } finally {
    await browser.close()
  }
}
compare().catch(error => { console.error(error); process.exitCode = 1 })
JS
```

To check the published version, set `LIVE=1` on the second command.

</details>
