# The loose sheet

[Leave half behind](../../MIXING.md#i--leave-half-behind) · [Leave one card face down](../../MIXING.md#vi--leave-one-card-face-down) · [Crossing](./crossing.md) · [Sittings](./sittings.md) · [Try the wells, deals and words](https://protonk.github.io/redsky/studies/mixing.html)

## Two ways in

- *My final wells match. How can I tell which move came first?* [Try the exchange](#try-the-operations).
- *Do the moves commute?* [Try the exchange](#try-the-operations).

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
