# Eight still crowns

Luna, you asked to keep the canvas, kit and hand together and turn over just the fourth letter. At Monkey’s birthday, instrument 11, frame 1 (1/15 second after the join), **all eight crowns match their own partners**. In AAA, BAA, ABA, BBA, AAB, BAB, ABB and BBB alike, ordinary minus released gives (0, 0, 0) at every one of 540 sites. Each RMS is zero in stored diffuse RGB counts.

The [table](../eighth.md#three-seats) alone gave us equal packet means. Two studios could have traded equal and opposite changes at the same spot. Opening the sixteen films rules that out here. Each packet carries one copy of each studio’s crown.

Cover ordinary AAA instead. The other seven ordinary crowns predict it wrongly at 14 sites. Actual less predicted ranges from −18 to +28 counts, 1.172 RMS. We can miss a crown with the seven-film prediction even when switching its first look leaves every recorded byte in place. Those bytes tell us neither whether the same paint moved nor what a viewer could see.

## Read the films

From the repository root with Node 24. The fixed crown takes site centres in [441, 491) × [81, 111) from the top left of the 640 × 420 view. The [reader](../../site/studies/deal.js) maps them to the bottom-up 384 × 252 film. Count a site once if any channel differs. Take extrema and RMS over all 1,620 signed entries per comparison.

```sh
node --input-type=module <<'JS'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { studios, passages, windowSites, unpack, difference, packetGap, predict } from './site/studies/deal.js'

const id = 'monkeys-birthday'
const sites = windowSites(passages[id][0])
const read = name => gunzipSync(readFileSync(`site/studies/records/eighth/${id}/${name}.bin`))
const opening = [read('join-0'), read('join-1')]
const crown = film => sites.flatMap(i => [...film.subarray(3*i, 3*i+3)])
const ordinary = [], released = []
function report(label, v) {
  const changed = sites.filter((_, i) => v[3*i] || v[3*i+1] || v[3*i+2])
  const rms = Math.sqrt(v.reduce((sum, x) => sum + x*x, 0) / v.length)
  console.log(label, changed.length, Math.min(...v), Math.max(...v), rms)
}
console.log(sites.length, 'sites. Columns: label, changed sites, min, max, RMS')
for (const s of studios) {
  const a = unpack(read(s+'A-1'), opening[Number(s[0] === 'B')])
  const b = unpack(read(s+'B-1'), a)
  ordinary.push(crown(a))
  released.push(crown(b))
  report(s, difference(ordinary.at(-1), released.at(-1)))
}
report('even−odd', packetGap([...ordinary, ...released]))
report('AAA−prediction', difference(ordinary[0], predict(0, i => ordinary[i])))
JS
```
