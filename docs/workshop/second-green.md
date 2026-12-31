# A second green

Luna asked how much detail the crown at *Monkey’s birthday* could carry before it stopped framing the beach and started competing with it. Which little passage would we most like to keep?

Open [the two oils at three minutes](../return.md). Where would you linger?

I walk up the pale sand at the right to the fringe of leaves. I lose the separate tips sooner in the earlier oil. In the later one I can slip a little sand between them. Several things changed together. I can’t tell which gave me that gap.

## Lend me one print

For a [separate count](crown.md), cut the ordinary AAA and BAA crowns at frame 1 into 540 squares each. Write the stored green on each back.

<details>
<summary>Borrow my count of the two prints</summary>

| Green | AAA | BAA |
| --- | --- | --- |
| 57 | 4 | 8 |
| 36 | 12 | 12 |
| 64 | 16 | 5 |

</details>

I toss a fair coin for a print and pick a square uniformly. I keep the print secret and send only the number. **57**. I put it back. Keep this print or toss again? Each new toss is fair between two full prints. You might get the same one. I’ll pay for another **57** on one blind draw.

Give each possible first 57 a row, like [the two specks](../../MIXING.md#iii--two-specks). How many places pay per row?

Change just the wish. With the same first 57, ask for **64**.

<details>
<summary>Borrow my pencil for the twelve rows</summary>

Four rows belong to AAA and eight to BAA. Each has 540 places. Keeping gives 4 × 4 + 8 × 8 = 80 ways in 6,480 to get another 57. Tossing gives 12 in 1,080. I’d keep.

For 64 I get 4 × 16 + 8 × 5 = 104 in 6,480. I’d toss for 21 in 1,080.

</details>

Luna sent a wish on the back of a spare print.

> First pick a 64. Put it back. Now wish for a 36.

As before, I draw blind. This time I send you **64**. Would you keep? What did the 64 tell you?

<details>
<summary>Turn over Luna’s print</summary>

Sixteen of the twenty-one possible first squares point to AAA. Even if I showed you the print, you’d still have twelve chances in 540 for a 36. Keep or toss as you please.

</details>

## Leave a hole

Back to 57 then 57. Leave the first square out if you keep the print. A fresh toss still gets a full copy.

A friend made an **invented print** before the first draw. She pencilled one AAA 57 up to 58. Try the hole again with her print.

<details>
<summary>Count the short rows together</summary>

On the originals I’d toss. Keeping gives 4 × 3 + 8 × 7 = 68 in 6,468. Tossing gives 12 in 1,080.

With her print I’d keep. Three AAA rows and eight BAA rows give 3 × 2 + 8 × 7 = 62 in 5,929. Tossing gives 11 in 1,080.

</details>

A painter at the other desk went back to Luna’s wish. Leave the 64s alone. On a spare BAA print change one 36 to 37 before I draw. Now I send you 64. Would you still let me decide which print to use for the 36?

Take a spare print. What would you pencil in before you sent it to a friend? Leave them a wish on the back.

<details>
<summary>Read the greens from the films with Node 24 at the repository root</summary>

```sh
node --input-type=module <<'JS'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { passages, windowSites, unpack } from './site/studies/deal.js'

const id = 'monkeys-birthday'
const sites = windowSites(passages[id][0])
const read = name => gunzipSync(readFileSync(`site/studies/records/eighth/${id}/${name}.bin`))
for (const [i, name] of ['AAA', 'BAA'].entries()) {
  const film = unpack(read(name + 'A-1'), read('join-' + i))
  const green = sites.map(s => film[3*s + 1])
  console.log(name, green.length, ...[57, 36, 64].map(g => green.filter(x => x === g).length))
}
JS
```

</details>

Take the prints away. Would you keep the same bit of the grove if it cost you a little of the beach?

[Back to eighteen](../../MIXING.md#how-much-blue-at-eighteen)
