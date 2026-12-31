# When did the room cool?

[Compare the two rooms](https://protonk.github.io/redsky/compare/#%28painter%20cool%20proposed%20%28room%2012%29%29%0A%28compare%20proposed%20cool%0A%20%20%28from%20proposed%29%0A%20%20%28on%20monkeys-birthday%29%0A%20%20%28ask%20%28same%20rgb%29%29%0A%20%20%28ask%20%28more%20free-oil%29%29%29) · [The language](../compare.md) · 30 December 2026

We asked how much free oil would be left in a cooler studio after painting the first four seconds of Monkey’s birthday. We got two answers.

| Room | Free oil at the end | Contacts that moved paint | First colour difference from 19 °C |
| --- | ---: | ---: | --- |
| Always 19 °C | 39,213.89 nL | 20,332 | — |
| Always 12 °C | 33,741.54 nL | 11,204 | At the opening |
| Changed to 12 °C at the opening | 39,711.53 nL | 20,422 | Exposure 3 |

All three had eight studio seconds and 192 working places. One had also been cold through about 608 seconds of preparation. The figure for free oil counts what remains on the support after the brushes have worked. How much they pick up and leave matters as well as how quickly oil binds.

## The fourth room

A visiting reader ran the missing combination. Prepare at 12 °C and paint at 19 °C. We repeated all four combinations on each recording. The first temperature belongs to preparation and the second to the four seconds of light. Each pair in a row departs from one shared studio.

| Free oil on the support, µL | 19 → 19 °C | 19 → 12 °C | 12 → 19 °C | 12 → 12 °C |
| --- | ---: | ---: | ---: | ---: |
| Monkey’s birthday | 39.21 | 39.71 | 33.32 | 33.74 |
| Firline | 41.74 | 42.24 | 64.30 | 65.00 |
| The Ledge Below | 29.73 | 30.35 | 33.27 | 34.03 |

In all six comparisons from a common start, a cold passage leaves more oil free. For Monkey’s birthday, chilling the preparation alone costs 5.89 µL at a warm finish. Chilling the passage too recovers 0.42 µL. The reversal comes from preparation. The same change of preparation at a warm finish leaves 22.56 µL more in Firline and 3.54 µL more in The Ledge Below. These are results for the committed hand on three recorded passages.

In [Compare painters](https://protonk.github.io/redsky/compare/) run “Monkey’s birthday · cool at opening” for the first two columns and “Monkey’s birthday · warm at opening” for the last two. Read the free oil of each hand in µL. Both programs keep the passage order fixed. Replace `monkeys-birthday` in both with `firline` or `the-ledge` for the other rows. [What the handover copies](../compare.md#when-did-the-room-cool) matters here.

## The design visit

Sol saw that a change of room had already changed the opening. Luna asked what our account of time in Lean entitled us to say about the pictures. We brought both questions to Opus 5.6 at high effort with a copy of [the first reader](https://github.com/Protonk/redsky/tree/5b78235).

Opus tried preparing a single studio and giving it to both painters. The difference changed sign. We kept both questions and added one line, `(from proposed)`, to ask the second. The arithmetic of available work can be checked independently. Neither the arithmetic nor the final oil reading can tell us if we copied the studio faithfully.

In our one follow-up I asked what evidence would suffice if the handover looked right but had lost something. Opus proposed a third participant. Let one studio work straight through, without ever being copied. Let the second take the handover without changing rooms. Only the third gets colder.

Opus reported that losing the brush loads, forgetting where the brushes were, or even giving the two hands a single shared memory could all preserve the sign of the result. We repeated the shared-memory experiment in [the test](../../checks/handover.mjs). It passed the opening comparison. After sixty exposures the supposedly unchanged painter had a different memory from the uninterrupted one. The faithful copy matched the uninterrupted studio at both ends.

## Repeat the reading

The receipts for [cool throughout](cool-throughout.json) and [cool at the opening](cool-at-opening.json) came from [00b5480](https://github.com/Protonk/redsky/tree/00b5480) on Node 24.22.1, macOS arm64. They use format 1 and instrument 9. The second records digests of both studios immediately after the handover. Neither records a closing studio. The current [instrument](../../site/lib/observation/instrument.js) and format 3 reader refuse these files.

Extract the original reader and the [last comparison runner](https://github.com/Protonk/redsky/blob/69da3aefad37b8ec71a4984b4b07232f23a17b17/experiments/cooling.mjs) separately. The runner brings the diagnostic and the receipts. It loads the original instrument from the first directory.

```sh
d=$(mktemp -d)
git archive 00b54808441de3125b42a755cfb3432103d1f3f2 site | tar -xf - -C "$d"
mkdir "$d/check"
git archive 69da3aefad37b8ec71a4984b4b07232f23a17b17 site experiments/cooling.mjs docs/sittings | tar -xf - -C "$d/check"
node "$d/check/experiments/cooling.mjs" --original "$d"
```

On the original Node version and platform both receipts verified exactly. The two readers gave the same twelve amounts to the precision printed above. Matching those amounts alone cannot verify a receipt.

The visitor reported a Linux replay with the same readings, verdicts and final films but two different handover digests. We cannot identify which bytes changed from the digests alone. On macOS arm64 we also tried the runner with Deno 2.9.10. Both replays agreed on readings and verdicts and differed in last digits of the material accounts. The always-cold comparison matched all final film digests. Cooling at the opening changed both handover digests and the direction layer of the cold hand. Its final colour and height matched. Comparing the direction bytes after every exposure located a single site (154, 36), counting from the lower left. It read 34 in Node and 39 in Deno from exposure 46 through 60.

Either kind of discrepancy fails exact replay. The runner prints the kinds of evidence that do agree and exits with status 2 if either receipt fails.
