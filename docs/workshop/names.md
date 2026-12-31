# Put the names back

*[The binder at the rock](binding.md) · [Try the question first](work/names.md)*

Ask for book AAA at site **54815** on the first impression. If you hear (164, 139, 97) leave AAA and ABA alone. If you hear (156, 131, 94) exchange their labels. This is the only place at the foot of the rock where the two released plates differ.

Look up brush 851 in the [first proposals and contacts](../../experiments/paper/first-look.mjs) for AAAB and ABAB. The last B stands for the released look. At this site the brush used the same pressure both times, gave 9.9975 nL and lifted 8.1818 nL. ABAB also called for a wipe into well 139. The pair of volumes alone would have let both names stand.

Keep two bindings on the table. Leave every label in place in one and exchange BAB and BBB in the other. Both read 145,111,75 in those two books here. They give the same replies to **every** first impression question. Spend as many pennies as you like and you can still have those two bindings.

## Wait for the fifteenth frame

Move to site **51735**. At frame 1 you would have heard (158, 143, 115) twice and (221, 218, 211) twice. At frame 15 you can give each colour its name.

| Released plate | RGB at 51735 on frame 15 |
| --- | --- |
| AAA | 158,144,115 |
| ABA | 162,149,121 |
| BAB | 191,186,170 |
| BBB | 205,200,183 |

With the first binder buy the penny reading above and book BAB here at frame 15. Give that plate the name beside its colour and its partner the name left over. **Three pennies.** You need a reading in each pair since reversing the other pair leaves every reply in hand intact. BAB and BBB take at least two pennies to tell apart. The other pair takes at least one.

With the second binder buy just this opening at frame 15. Label all four by the table. **Two pennies.** Anything cheaper leaves the two bindings on the table.

## Try another site

Count a site once for a pair if any byte differs. The last column counts the sites in both lists.

| Frame | Pennies per reading or opening | AAA and ABA | BAB and BBB | Both |
| --- | --- | --- | --- | --- |
| 1 | 1 | 1 | 0 | 0 |
| 15 | 2 | 76 | 147 | 30 |
| 60 | 4 | 271 | 313 | 221 |

Run this with Node 24 from the root of Red Sky. Follow [the film key](../eighth.md#reading-the-archive) anew at each date. The triples print in the order of the four names above.

```sh
node --input-type=module <<'JS'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { passages, windowSites, unpack } from './site/studies/deal.js'

const sites = windowSites(passages['the-ledge'][0])
const read = file => gunzipSync(readFileSync('site/studies/records/eighth/the-ledge/' + file))
for (const film of ['AAAB', 'ABAB']) {
  const { actions, contacts } = JSON.parse(read(film + '.json.gz'))
  console.log(film, JSON.stringify(actions.filter(a => a.path.some(row => row[0] === 54815))))
  console.log(film, contacts.filter(row => row[1] === 54815))
}
for (const frame of [1, 15, 60]) {
  const [aaa, aba, bab, bbb] = ['AAA', 'ABA', 'BAB', 'BBB'].map(name => {
    const canvas = read(name.startsWith('A') ? 'join-0.bin' : 'join-1.bin')
    const ordinary = unpack(read(name + 'A-' + frame + '.bin'), canvas)
    const plate = unpack(read(name + 'B-' + frame + '.bin'), ordinary)
    if (frame === 1) {
      // The two penny readings proposed in the second sittings.
      const i = name.startsWith('A') ? 51745 : 52130
      console.log(name, i, ...[ordinary, plate].map(f => f.subarray(3*i, 3*i+3).join(',')))
    }
    return site => plate.subarray(3 * site, 3 * site + 3).join(',')
  })
  if (frame === 1) console.log(51735, aaa(51735), aba(51735), bab(51735), bbb(51735))
  const first = sites.filter(s => aaa(s) !== aba(s))
  const second = sites.filter(s => bab(s) !== bbb(s))
  const both = first.filter(s => second.includes(s))
  console.log(frame, first.length, second.length, both.length)
  for (const s of new Set([first[0], second[0], both[0]])) {
    if (s !== undefined) console.log(s, aaa(s), aba(s), bab(s), bbb(s))
  }
}
JS
```

Give a visitor the same two plates and let them switch between them. Could they find the one changed millimetre before we point it out? Could they recognise the kit by eye on the fifteenth look? The binder has had the use of a meter throughout.
