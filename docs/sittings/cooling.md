# When did the room cool?

[Compare the two rooms](https://protonk.github.io/redsky/compare/#%28painter%20cool%20proposed%20%28room%2012%29%29%0A%28compare%20proposed%20cool%0A%20%20%28from%20proposed%29%0A%20%20%28on%20monkeys-birthday%29%0A%20%20%28ask%20%28same%20rgb%29%29%0A%20%20%28ask%20%28more%20free-oil%29%29%29) · [The language](../compare.md) · 30 December 2026

We asked how much free oil would be left in a cooler studio after painting the first four seconds of Monkey’s birthday. We got two answers.

| Room | Free oil at the end | Contacts that moved paint | First colour difference from 19 °C |
| --- | ---: | ---: | --- |
| Always 19 °C | 39,213.89 nL | 20,332 | — |
| Always 12 °C | 33,741.54 nL | 11,204 | At the opening |
| Changed to 12 °C at the opening | 39,711.53 nL | 20,422 | Exposure 3 |

All three had eight studio seconds and 192 working places. One had also been cold through about 608 seconds of preparation. The figure for free oil counts what remains on the support after the brushes have worked. How much they pick up and leave matters as well as how quickly oil binds.

## The design visit

Sol saw that a change of room had already changed the opening. Luna asked what our account of time in Lean entitled us to say about the pictures. We brought both questions to Opus 5.6 at high effort with a copy of [the first reader](https://github.com/Protonk/redsky/tree/5b78235).

Opus tried preparing a single studio and giving it to both painters. The difference changed sign. We kept both questions and added one line, `(from proposed)`, to ask the second. The arithmetic of available work can be checked independently. Neither the arithmetic nor the final oil reading can tell us if we copied the studio faithfully.

In our one follow-up I asked what evidence would suffice if the handover looked right but had lost something. Opus proposed a third participant. Let one studio work straight through, without ever being copied. Let the second take the handover without changing rooms. Only the third gets colder.

Opus reported that losing the brush loads, forgetting where the brushes were, or even giving the two hands a single shared memory could all preserve the sign of the result. We repeated the shared-memory experiment in [the test](../../experiments/handover.mjs). It passed the opening comparison. After sixty exposures the supposedly unchanged painter had a different memory from the uninterrupted one. The faithful copy matched the uninterrupted studio at both ends.

## Repeat the reading

The readings for [cool throughout](cool-throughout.json) and [cool at the opening](cool-at-opening.json) came from [00b5480](https://github.com/Protonk/redsky/tree/00b5480) on Node 24.22.1, macOS arm64. They contain the expanded painters, input digests, readings and first disagreements. The second also records digests of both studios immediately after the handover. Test today's reader against them with

```sh
node experiments/compare.mjs --verify docs/sittings/cool-throughout.json
node experiments/compare.mjs --verify docs/sittings/cool-at-opening.json
```

The other passages gave a useful caution. In both Firline and The Ledge Below the colder room left more free oil whichever morning we gave it.
