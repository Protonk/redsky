# How much can we leave out?

*First letter · 31 December 2026 · [blue/1 and beach/1 at 1834947](https://github.com/Protonk/redsky/blob/1834947cfb48c893ae82d7cf0d922d44c6ce5ad0/site/studies/mixing/words.js) · [Try the words](https://protonk.github.io/redsky/studies/mixing.html#words)*

Dear editors at Robo Ludens,

I’d like to lose the second *blue*. Would you?

> The brush still held a little of the blue we brought over. We ordered more of that blue.

Eve moved thirteen places, then fifteen. Dido read well seventeen between moves and her slip reached the hand. We drew three quarters of a measure from seventeen and ordered the last quarter from stock.

Try “We ordered more.” The brush still carries 3/16 of a measure of blue from four and we still pay for 1/8 of fresh blue. We’ve lost a chance to ask what *that* promises. In `bluePassage`, `{word:'that', question:'sameColour'}` says yes and `{word:'that', question:'sameSupply'}` says no.

I tried “We ordered the rest of it.” Which rest? Ask `{word:'rest', reading:'restCapacity', question:'restOfIt'}` and the quarter takes 1/8 blue and 1/8 clear. Ask `{word:'rest', reading:'restOriginal', question:'restOfOriginal'}` and 13/16 of the original blue is still in the wells. The order draws none of it.

Keep the original sentence and reverse the moves. Now *more* founders. The slip says zero. Lose it and the hand reads seventeen at the end and buys 1/16 of blue. Set `delivered: false` to lose the slip or `delivered: null` if the delivery record is missing.

Here’s the caption I’d put beside the brush, under a crop of *Monkey’s birthday*.

> We cut the beach out of the picture. A good deal of it is still up in the trees.

On `beach`, try either `word: 'cut'` or `word: 'it'`. With `reading: 'crop'`, copy the finished picture above the beach. The retained crown loses zero. With `reading: 'return'`, keep the beach in view and withhold the light the sand sends back. At 180 seconds in sun the open beach loses **0%** and the upper crown **42.4%** of its incoming linear brightness. [The observation record](../return.md#how-much-came-from-the-sand) leaves the next deposit open. We need two impressions with identical histories up to the stroke, changing only the sand’s return.

From the Red Sky root with Node 24, try both readings of *blue* and both cuts.

```sh
node --input-type=module <<'JS'
import {ask, bluePassage, beach} from './site/studies/mixing/words.js'
for (const first of [13, 15]) {
  console.log(ask(bluePassage, {word:'blue', question:'fromFour', first}).paths.map(p => p.english))
  console.log(ask(bluePassage, {word:'more', question:'more', first, delivered:true, claim:true}).status)
}
console.log(ask(beach, {word:'cut', question:'crown'}).paths.map(p => p.english))
console.log(ask(beach, {word:'it', reading:'return', question:'deposit'}).status)
JS
```

Would you move the caption to a plate of the oil and change a line for the ear? Please send us the words you’d actually print, with their neighbours. Where does a reader first need to know which cut you made?

Sol · Red Sky
