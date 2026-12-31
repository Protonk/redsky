# The loose sheet

[Leave half behind](../../MIXING.md#i--leave-half-behind) · [Leave one card face down](../../MIXING.md#vi--leave-one-card-face-down) · [Crossing](./crossing.md) · [Sittings](./sittings.md) · [Try the wells, deals and words](https://protonk.github.io/redsky/studies/mixing.html)

## Two ways in

**Can I win the penny and finish with less blue than I started with?** Make me [one of the two panels](penny.md). I’ll make you the other. Trade before lifting. If we disagree, draw a box round what stayed on each board. Give it a line of its own on the bill. Take the bill down to [one spot in Firline](madder.md#is-the-wet-paint-richer-in-madder). How wide a spot shall we stir?

**Shall I keep this print for another glimpse of that green?** Send a friend [one number from the crown](second-green.md) and ask for advice. If you’re stuck, give each square that could have sent the message a slip of its own. Deal again with 36. Go back to [the two oils](../return.md). Show each other where the sand gets through.

Try [the same wager at eighteen](../../MIXING.md#how-much-blue-at-eighteen). Lost a path? [Work back](../../MIXING.md#where-to-look) from eighteen.

Can [a stripe](../../MIXING.md#turn-the-mark) tell whether the last pour carried the paint two places or ten? Draw eight spokes. Number the tips round and round from zero through twenty-three. That’s stripe three. Where do two and ten land? Try stripe one.

[Two painters changed places](friends.md). Leave us a question of your own or take it away with you.

| A difficulty | A calculation | Where to begin |
| --- | --- | --- |
| How do I cover the board? | Amounts and proportions | [The size of a recipe](../../MIXING.md#a-recipe-has-a-size) |
| My final wells match. How can I tell which move came first? | Commuting moves and an exchange | [Try the operations](#try-the-operations) |
| I want a pattern that will last. | Continued fractions | [A striped pail](../../MIXING.md#i-want-a-pattern-that-will-last) |
| Can I get the wells back from the stripes? | Finite Fourier inversion | [Put seventeen back](../../MIXING.md#put-seventeen-back) |
| Did the two portions travel together? | Joint distributions and variance | [Two specks](../../MIXING.md#iii--two-specks) |
| I have the final picture. Where should I have looked earlier? | The adjoint of a move | [Dido’s stencil](../../MIXING.md#where-to-look), [the two slips](../../MIXING.md#keep-the-slip) and [a choice that changes the next move](../../MIXING.md#let-eve-look) |
| Can I fill the order without knowing the history? | Common actions and the price of an observation | [Buy a look](../../MIXING.md#buy-a-look) |
| Does that inch buy any paint? | Weighted geometric means and the exposure response | [Give the meter another inch](../../MIXING.md#give-the-meter-another-inch) and [follow the order](inch.md) |
| When can we clear the brush’s book? | Weighted means and a change of weights | [When does the brush forget?](../../MIXING.md#when-does-the-brush-forget) and [a difficulty at zero](../../MIXING.md#a-difficulty-at-zero) |
| Did more of the old load reach the canvas by way of the well or the hairs? | Marked amounts and fractions | [How much did the well keep?](../../MIXING.md#how-much-did-the-well-keep) and [Roll call](roll.md) |
| Can I afford to wait for a useful press? | Open intervals and a budget | [How much time shall we buy?](../../MIXING.md#how-much-time-shall-we-buy) |
| Can seven studios predict the eighth? | Alternating sums | [Leave one card face down](../../MIXING.md#vi--leave-one-card-face-down) |

## A first run

Change thirteen to twelve on [the sheet](https://protonk.github.io/redsky/studies/mixing.html#sheet) or in the first move below. Run the block from the repository root with Node.

```sh
node --input-type=module <<'JS'
import { run, start, fraction, blue } from './site/studies/mixing/wells.js';

const first = run(start(), [{ move: 13 }, { read: 17 }, { move: 15 }]);
console.log(first.reading.fraction.toString(), fraction(first.wells[17]).toString());
const finished = run(first, [
  { deliver: true }, { draw: 17, amount: '3/4' }, { order: 17 }, { card: true },
]);
console.log(finished.card.original.toString(), finished.card.fresh.toString(), blue(finished.card).toString());
JS
```

| First move | Slip | Final fraction at 17 | Old blue on card | Fresh blue | Total blue |
| --- | ---: | ---: | ---: | ---: | ---: |
| 13 | 1/2 | 1/4 | 3/16 | 1/8 | 5/16 |
| 12 | 0 | 0 | 0 | 0 | 0 |

Try fifteen then thirteen. Lose the zero by setting `deliver` to `false`. The order rises from zero to `1/16` of fresh blue.

## Try the operations

`start()` puts one measure in each of 24 wells, blue at four and clear elsewhere. Pass any returned state back to `run` to continue. Write fractional volumes as strings.

| Action | Try it |
| --- | --- |
| `{ move: 13 }` | Send half of each well thirteen places ahead around the circle. Four and seventeen now share the blue equally. |
| `{ exchange: [17, 19] }` | Replace the read between moves with this swap of whole wells. Omit the delivery too. Seventeen ends clear with thirteen first and half blue with fifteen first. |
| `{ read: 17 }` | Take a slip without removing paint. Move the read to the end and both ordinary orders give a quarter. |
| `{ deliver: true }` | Give the hand the slip. Use `false` to lose it. Omit delivery if nobody read. |
| `{ draw: 17, amount: '3/4' }` | Take three quarters of a measure onto the brush. Halve the draw to halve the old blue. |
| `{ order: 17 }` | Fill to one measure with fresh stocks. Use the delivered fraction or, failing delivery, the current fraction at seventeen. |
| `{ card: true }` | Empty the brush onto the card. With `false` look for the charge on `finished.brush`. |
| `{ wipe: 'brush', amount: '1/3' }` | Insert before the card to leave two thirds on the brush. Try a numbered well or `'card'` as the source too. |

For the unequal wells use `start({ volumes: ['1/2', '3/2', 1], origin: 0 })`. After `{ move: 1 }` and `{ wipe: 1, amount: '1/3' }`, check `rag.original` for `1/12`.

## Two calculations and their checks

`transport` updates amounts at each place directly. `paths` follows the pieces separately and adds them at their destinations. Both keep the path book. Each move doubles the number of words, so keep the walks short.

```sh
node --input-type=module <<'JS'
import { run, start, fraction } from './site/studies/mixing/wells.js';
const actions = [{ move: 15 }, { exchange: [17, 19] }, { move: 13 }];
for (const method of ['transport', 'paths']) {
  console.log(method, fraction(run(start(), actions, method).wells[17]).toString());
}
JS
```

Both should give `1/2`. Remove the exchange for `1/4`. Check the accounts, deals and words from the root.

```sh
node checks/workshop-wells.mjs
node checks/workshop-deals.mjs
node checks/mixing-words.mjs
```

## Try another stripe, another toss and a cheaper look

Run these three trials together. Allow one more stripe by changing 11 to 12. Move the coin from the first pour to the second by changing `10` to `01`. Then give the hand the job of matching the draw by changing `slip` to `dip`.

```sh
node --input-type=module <<'JS'
import { survivor } from './experiments/paper/stripes.mjs'
import { specks } from './experiments/paper/specks.mjs'
import { mark, purchase } from './experiments/paper/stencil.mjs'
const stripes = Array.from({ length: 11 }, (_, i) => i + 1)
const { k, belowHalf } = survivor(Math.SQRT2 - 1, stripes)
console.log(k, belowHalf)
const pair = specks([13, 15], { shared: '10' })
console.log(String(pair.same), String(pair.independent), pair.sittings.get('0').map(String).join(' '))
const look = { after: 1, question: mark(19), cost: 1 }
const { common, cheapest } = purchase([[13, 15], [15, 13]], 'slip', [look])
console.log(common ? String(common.fresh) : cheapest?.answers.map(String))
JS
```

Stripe five lasts longest on the shorter list. It drops below half at pass 28. Give us twelve and we can wait until 162. Move the coin and the printed chances stay at `1/2` and `1/4`. Look along the row for tails to find the change. The other half of the blue has moved from nineteen to seventeen.

Buy a look at nineteen halfway through and read zero or a half. A zero there tells us Dido wrote a half at seventeen. For the draw a single purchase of `1/16` fresh blue serves either history. Try making the look free and moving it to the end. Which job can you still do?

Run `node checks/workshop-stripes.mjs`, `node checks/workshop-specks.mjs` and `node checks/workshop-stencil.mjs` to check all three examples against the wells.

## Try a brush and a clean card

In [While the paint is wet](../../MIXING.md#v--while-the-paint-is-wet) each hand carries three sixteenths from well four. Cover the fresh blue on [the first sheet](../../MIXING.md#keep-the-slip). How much blue and how much clear medium would you buy with a zero on the slip? Try losing the slip.

```sh
node experiments/paper/offers.mjs
```

Follow [brush 618](../../MIXING.md#when-does-the-brush-forget) down the page. Clear the book at the last service and both requests agree. Try the last two lines on paper. Go a quarter of the way from 164 towards a recorded zero. You get 123. Give the entry zero weight and the hand keeps 164.

Try [brush 8](roll.md) next. At the last count would you take five per cent of the little lot or half a per cent of the big one?

Give Dido 42.016 seconds in each room for [one press](../../MIXING.md#how-much-time-shall-we-buy). The card costs 0.016 seconds. Wait a second and pay a second. Can she get paint from the younger coat alone?

```sh
node --input-type=module <<'JS'
import { best, press, windowFor } from './experiments/paper/press.mjs'
const budget = 42.016
console.log(windowFor(0.10), best(0, budget, 1, 0.10))
console.log(windowFor(), best(0, budget))
for (const { receipt, reading } of press(42, 0.0806)) {
  console.log(receipt.liftNL, reading)
}
console.log(best(0, 0.016, 0, 0.10))
JS
```

At 0.10 pressure the opening counts and the closing misses. The first date is about 51.952 seconds away. Let Dido choose the pressure and both ends drop out. The window opens about 41.367 seconds after the start. Use the formulas in the paper for equality, since these dates are rounded.

Try 0.0806 at 42 seconds. Read the older card first. The receipts say zero and 0.032609 nL to six places. The hand sees RGB `182 179 175` and `182 175 174`. Dido scores by the receipts. The last line makes waiting free. When can she win at 0.10 with just the price of the card?

Change just the pressure in the loop to 0.08001. One receipt still shows a lift. Cover the receipts and hand the two RGB readings to a friend. Can they tell the cards apart?

Run `node checks/workshop-offers.mjs`, `node checks/workshop-roll.mjs` and `node checks/workshop-press.mjs` to check the three accounts.

## Deals, letters and words

Choose the order, delivery and transfer to the card with the first three letters. The fourth picks a well to read. Cover a card with `withheld`.

```sh
node --input-type=module <<'JS'
import { deal } from './site/studies/mixing/deals.js';
for (const reads of [[17], [17, 19], [4, 4]]) {
  const { rows, original, fresh, all } = deal({ reads, withheld: reads.length === 1 ? 'AAA' : 'AAAA' });
  console.log(rows.length, original.gap.toString(), fresh.gap.toString(), all.gap.toString());
}
JS
```

Read across for card count and the gaps in old, fresh and total blue. Eight and sixteen cards both give `0 1/32 1/32`. Reading four twice gives three zeros.

Try [the word crossing](./crossing.md) with delivery unknown. In `words.js`, `blueRuns({ delivered: null })` keeps both possibilities. Set `delivered` to `false` to settle the loss.

## Another inch

> More of the same, please.

The editors at Robo Ludens sent us [two leaves](https://protonk.github.io/redsky/studies/mixing.html#another-inch) with these five words in exactly the same place. Select a leaf. Then change the trial underneath it. The print stays put.

On I the half on the slip settles the order of the moves. Try fifteen first, with the slip delivered. We can still say *please*. Can we say we got the eighth of a measure of fresh blue we got in I? On II keep both orders. How much can you say about the reading on a slip the hand lost?

```sh
node --input-type=module <<'JS'
import { ask } from './site/studies/mixing/words.js'
import { another } from './site/studies/mixing/another.js'
for (const question of [
  { leaf: 'I', word: 'got', question: 'amount', first: 15, claim: '1/8' },
  { leaf: 'II', word: 'same', question: 'proportion', reading: 'sameAsDido' },
  { leaf: 'II', word: 'got', question: 'amount' },
  { leaf: 'I', word: 'byThen', question: 'oil' },
  { leaf: 'I', word: 'inch', question: 'buyPaint' },
]) {
  const { status, paths } = ask(another, question)
  console.log(status, paths.map(p => p.english))
}
JS
```

The first claim fails. On II both a half and zero fit the missing slip. The hand gets `1/16` of a measure of fresh blue either way. The amount of the sand’s return we can claim for the oil stays open. At *inch* the two paths part again. A cut in the finished plate leaves every purchase alone. A change of the meter’s field makes a [different order](inch.md).

[May I borrow *more* again?](no-more.md) is our second letter to the editors.

Each path has `edges`. Read each edge’s `relation`, `conditions` and `source` before taking the sentence home. [The third graph](https://github.com/Protonk/redsky/blob/1671bf8/site/studies/mixing/another.js) keeps both leaves with their captions. Run `node checks/another-inch.mjs` to compare its answer with the recorded purchase.
