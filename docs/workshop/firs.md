# A pair of firs

*[Try the question](work/firs.md) · [Read one colour](work/key.md) · [The second sittings](second-sittings.md)*

Open **65404**. At frame 15 it’s the only one of the 540 square millimetres in the opening that gives the labels back. The higher green belongs to the released first look.

| Frame | Ordinary AAA | Released AAA | Released less ordinary |
| --- | --- | --- | --- |
| 15 | 58, 61, 66 | 58, 62, 66 | 0, +1, 0 |
| 1 | 62, 66, 71 | 62, 66, 71 | 0, 0, 0 |

At frame 1 the two films agree throughout the opening. No site works on both dates.

## How to get forty-three answers

At byte offset 196212 the join reads (62, 66, 71). Try adding the frame 15 released bytes (0, 1, 0) straight to the join. We get (62, 67, 71). That would give a change of (+4, +6, +5) from the ordinary plate and offer 43 sites. At frame 1 it offers four.

Check the red. The ordinary file adds 252 to 62. The byte wraps at 256 and lands on 58. The other two additions give 66 + 251 and 71 + 251, which wrap to 61 and 66. The released bytes start from **that plate at that date**. Zero in red carries 58 through. Subtract the restored triples as ordinary integers to get the signed change.

One green count settles a reading with the labels in hand. Whether a viewer can pick out that change in the trees takes a separate sitting.

## Check the plates

Run from the root with Node 24. The last line for each date gives the mistaken triple, how many sites it gets wrong and how many choices it offers. See [Reading the archive](../eighth.md#reading-the-archive).

```sh
node --input-type=module <<'JS'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { passages, windowSites, unpack } from './site/studies/deal.js'

const read = name => gunzipSync(readFileSync(
  'site/studies/records/eighth/firline/' + name + '.bin'
))
const sites = windowSites(passages.firline[0])
const join = read('join-0')
const rgb = (film, i) => Array.from(film.subarray(3*i, 3*i+3))
const differs = (a, b) => sites.filter(i =>
  rgb(a, i).some((v, k) => v !== b[3*i+k])
)

function inspect(frame) {
  const a = read('AAAA-' + frame)
  const b = read('AAAB-' + frame)
  const wrong = unpack(Buffer.from(b), join)
  const trace = [join, Buffer.from(a), Buffer.from(b)]
  unpack(a, join)
  unpack(b, a)
  const hits = differs(a, b)
  const i = 65404
  console.log(frame, hits, trace.map(f => rgb(f, i)))
  console.log(rgb(a, i), rgb(b, i), rgb(b, i).map((v,k) => v - a[3*i+k]))
  console.log(rgb(wrong, i), differs(wrong, b).length, differs(a, wrong).length)
  return hits
}

const later = inspect(15)
const early = inspect(1)
console.log(sites.length, later.filter(i => early.includes(i)))
JS
```
