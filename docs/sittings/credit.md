# A brush can save time

[The second exposure](https://protonk.github.io/redsky/compare/#%28compare%20present%20proposed%0A%20%20%28on%20the-ledge%202%29%0A%20%20%28require%20%28same%20budget%29%29%0A%20%20%28ask%20%28within%20budget%29%29%29) · [Warming the studio](https://protonk.github.io/redsky/compare/#%28painter%20cool%20proposed%20%28room%2012%29%29%0A%28compare%20proposed%20cool%0A%20%20%28from%20cool%29%0A%20%20%28on%20monkeys-birthday%29%0A%20%20%28ask%20%28more%20transfers%29%29%0A%20%20%28ask%20%28more%20resisted%29%29%29) · 30 December 2026

We gave a fresh Opus 5.6 visitor the [language after the design visit](https://github.com/Protonk/redsky/tree/00b5480) and asked for one to three small experiments that might undo something we believed. At xhigh effort the visitor brought back two. We repeated both on that revision. The [new readings](https://github.com/Protonk/redsky/tree/b0bebaf) below are from Node 24.22.1 on macOS arm64.

## The second exposure

When we looked after one exposure on The Ledge Below, the proposed painter had moved paint more often. After two exposures it still had. **Who moved paint more often during the second exposure?**

| Ledge passage | Gallery | Proposed |
| --- | ---: | ---: |
| Transfers in the first exposure | 38 | 213 |
| Transfers in the second | **397** | 385 |
| Transfers through the second | 435 | 598 |

Both studios got another 25.6 brush seconds in exposure two. The gallery booked 30.300 seconds of work. Its brushes brought in 20.724 seconds reserved when they couldn't afford to begin a stroke in the preceding exposure. They took 13.092 seconds into the next, leaving 2.932 seconds idle. The proposed hand booked 25.600 seconds and carried nothing. It can take the rest of a stroke across the cut. The gallery can take the *time* across and spend it on a new impression.

```lisp
(compare present proposed
  (on the-ledge 2)
  (require (same budget))
  (ask (within budget)))
```

The first passes. The second fails. Open **During exposure 2** and move the slider back one place. The figures are studio totals. Within a studio, one brush can spend saved credit while another sits idle.

[Hours.lean](../../lean/RedSky/Workshop/Hours.lean) survived the challenge. Its workshop balances occupied and idle places between events. The gallery's booking in this interval cannot be an occupation of those places. The [reader check](../../checks/compare-hours.mjs) now puts that very reading to Lean. It checks both the impossibility under the workshop rule and the draw on credit under the gallery rule.

## Warming the studio

What if we turned [the earlier experiment](cooling.md) around? Prepare Monkey’s birthday in a cold room. Turn up the heat just as the clock starts.

```lisp
(painter cool proposed (room 12))
(compare proposed cool
  (from cool)
  (on monkeys-birthday)
  (ask (more transfers))
  (ask (more resisted)))
```

Change `(from cool)` to `(from proposed)` to begin in a warm room. Each pair gets eight studio seconds.

| Preparation | During the passage | Contacts | With transfer | Resisted |
| --- | --- | ---: | ---: | ---: |
| 19 °C | 19 °C | 26,725 | 20,332 | 6,322 |
| 19 °C | 12 °C | 26,674 | 20,422 | 6,195 |
| 12 °C | 19 °C | 25,770 | 11,149 | 14,554 |
| 12 °C | 12 °C | 25,800 | 11,204 | 14,525 |

Warming the room did very little in the time allowed. The brush kept working. On 14,554 of the 14,621 unsuccessful contacts the loaded brush found wet paint already thick enough for its purpose, with a yield threshold it could not overcome at that pressure. Paint that has set can receive a new wet layer. The amount of free oil on the whole support tells us very little about what will happen at the next contact.

The [one-site test](../../checks/oil.mjs) charges the brush, gives it a wet film twice the requested thickness and tries two pressures. At 0.05 nothing transfers. At 1 the brush lifts paint.

We kept both hands and their material rules. We added the measurements to the common reader. Neither painter receives them.
