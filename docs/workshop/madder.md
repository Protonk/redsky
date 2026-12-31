# What came back on the hairs?

*Firline · 31 December 2026 · [Paper V](../../MIXING.md#borrow-a-strangers-colour) · [The pupils’ answers](wet-sittings.md) · [The two visits](../stills/remember/firline/stranger.json)*

The pupils could work out how much madder went down. To find out how much came back we needed one more number. What share of the paint still free to move at that spot was madder just before the hairs touched?

At look 165, brush 49 touched site 6542. We found 0.478901752 nL of madder in 3.339033657 nL of mobile paint. That makes **14.342525%**, just past [Luna’s dividing line](wet-sittings.md#two-visits-to-firline) of 13.84%. Multiply by the 0.258868 nL lifted in each room. Both brushes took up 0.037128173 nL of madder.

| Look | Colour | Madder down (nL) | Madder back (nL) | Change at site (nL) |
| --- | --- | ---: | ---: | ---: |
| 105 | Either | 0.001377740 | 0 | +0.001377740 |
| 165 | Own | 0.035617924 | 0.037128173 | −0.001510248 |
| 165 | Borrowed | 0.035832281 | 0.037128173 | −0.001295891 |

Borrowing saved 0.000214357 nL of madder at the first touch on look 165. **Both rooms lost madder there.** At look 105 brush 1032 found 0.495014% madder in the mobile paint at site 63554. With zero pickup the answer stands whatever that share was.

## Take the reading

We replayed the original [ordinary light](../eighth.md#repeat-the-sitting) of Firline with instrument 11. From the repository root set `recording` to the Firline directory containing `record.json`, `prep.bin` and `ordinary.bin`. For a new recording use the [local browser setup](../studio.md#headless-checks-and-stills) and the following commands. Only the first minute is needed. A different renderer can give a different receipt.

```sh
node tools/pages.mjs
recording="$(mktemp -d)/firline"
PAST=60 FUTURE=1 node tools/reunion-record.cjs "$recording" firline sea
```

Replay the ordinary room once. Both choices start from that painting at each visit. The observer reads the site before either transfer and removes itself on the first touch. Divide the fifth mobile amount by the whole mobile volume including oil. Multiply that share by each room’s `take` and subtract the result from the madder given. The figures above use the full readings before rounding.

```sh
node --input-type=module - "$recording" <<'JS'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { tape } from './tools/reunion-tape.mjs'
import { makeFilm } from './site/studio.js'
import { paintStep } from './site/simulation.js'
import { stride } from './site/paint.js'

const archive = JSON.parse(readFileSync('docs/stills/remember/firline/stranger.json'))
const { info, play } = tape(process.argv[2])
assert.deepEqual(info.receipts.prep, archive.preparation)
assert.deepEqual(info.receipts.ordinary, archive.source)
const p = info.mark.settings
const room = makeFilm(...info.grid, p.mode, p.budget, p.hand, p.studioTemperature, p.reach, p.prime)
const { mind, surface, tools } = room
play('prep', (v, k) => room.apply(v, paintStep, k - 1))

const stroke = mind.stroke
const seen = []
mind.stroke = function (h, brush, easel, now, i, options) {
  const look = tools.frame
  const m = archive.trials.find(row => row.match?.look === look)?.match
  if ([105, 165].includes(look) && m && h.number === m.brush && i === m.site && options.service) {
    surface.observe = (site, give, take) => {
      delete surface.observe
      assert.deepEqual(Array.from(surface.load, x => 50 * x), m.ownLoadNL)
      assert.deepEqual([site, 50 * give, 50 * take], [m.received[0].site, m.received[0].give, m.received[0].take])
      const wet = surface.mobile[site]
      const rose = surface.mass[site * stride + 4]
      assert.ok(wet > 0)
      const share = rose / wet
      const net = (load, hit) => {
        const down = hit.give * load[4] / load.reduce((a, b) => a + b)
        const up = hit.take * share
        return { down, up, change: down - up }
      }
      console.log({look, site, wetNL: 50 * wet, roseNL: 50 * rose, share,
        own: net(m.ownLoadNL, m.received[0]), borrowed: net(m.borrowedLoadNL, m.alternate[0])})
      seen.push(look)
    }
  }
  return stroke.call(this, h, brush, easel, now, i, options)
}
play('ordinary', (v, k) => { if (k <= 165) room.apply(v, paintStep) })
assert.deepEqual(seen, [105, 165])
JS
```

The replay checks the preparation and ordinary receipts against the archive and reads both streams to the end for their hashes. It checks all nine amounts on the ordinary brush and its first transfer against each visit. The borrowed figures come from the archived second room. We also [replayed all 24 pairs](../sittings/stranger.md#selection-before-scoring) across the three paintings and recovered the saved accounts.

We made a fresh recording by the short recipe above on WebKit 26.5 with Node 24.22.1. The two readings matched. On that fresh recording we ran the following check too. All eight Firline pairs agreed byte for byte with the archived file.

```sh
node experiments/paper/stranger.mjs "$recording"
cmp "$recording/stranger.json" docs/stills/remember/firline/stranger.json
```
