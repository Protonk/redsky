# Compare painters

[Open the editor](https://protonk.github.io/redsky/compare/) · [Example file](compare.lisp) · [The division of the hours](hours.md)

[A missed colour](#a-brush-that-remembers-missing) · [A borrowed start](#who-pays-for-the-next-touch) · [Test cards](#a-reading-that-takes-paint-away) · [Checks](#where-the-comparison-begins)

Give a committed brush the same clock and working places as the gallery. How often does each hand move paint?

```lisp
(painter once proposed (rate 1) (places all))
(compare once present proposed
  (on the-ledge)
  (require (same budget))
  (ask (same rgb))
  (ask (more transfers)))
```

Press **Compare**. Slide back to the opening. Switch names to put the films in the same place. The answers cover the whole run. Open **During exposure** for the work between the preceding picture and the one in view. Shorten the run with `(on the-ledge 15)` to ask about the first second alone.

The first name is the reference. Here we ask whether each of the other two moves paint more often than `once`. On Node 24 with instrument 11 all three had 1,536 brush seconds. I counted 15,396 contacts with transfer for `once`, 16,718 for `present` and 21,023 for `proposed`. Both alternatives passed that question. A brush can touch the same site many times.

## Which motions do we keep?

We have no interest in kinematic skeuomorphism. We do want to find out what a machine could paint if we held it to motions it could physically make. A brush on its way across the canvas might miss the light it set out to catch. We'd like to see what it brings us when it arrives.

We can also give two painters the very same wet canvas, down to the oil in the brushes. We can hold the morning still while the paint sets. A passage can stay quite still in colour while the material changes what will happen there an hour later. How would we hang that picture on a wall and keep both kinds of time?

Imagine building a Riemann–Stieltjes integrator. One shaft follows the intensity of the light. Another turns as the brush travels in contact with the canvas. The machine accumulates light weighted by each little advance of the second shaft. The light can change while the brush stands still and the sum won't budge. Now let the brush spend a whole interval of saved travel in an instant, just as the light changes. Which light goes with that travel?

That's where we'd like to break the machine. Keep the part of the account we care about, say every millimetre paid for once. Replace the shaft that would jam with the smallest thing that can carry the obligation across the pause. Give both painters the same morning and see what each loses.

## Describe a painter

`plain` is the previous gallery hand. `present` equips it with a memory called `unfinished`. `proposed` is the committed hand from Study IX with twice the time and half the places. Their names come from the [gallery declaration](../site/lib/observation/instrument.js) and [proposal](../site/compare/program.js). The editor displays their source. Run `deno task compare --painters` to read it locally. Give a new painter a short lowercase name, a parent and just the rules that change. A new painter can in turn be a parent.

| Rule | Choices | Meaning |
| --- | --- | --- |
| `stroke` | `exposure`, `committed` | How a stroke meets the clock |
| `rate` | `1/2` or integers 1 through 10 | Studio seconds per morning second |
| `places` | `all`, `1/2`, `1/3`, `1/4`, `1/6`, `1/8` | Fraction of brushes allowed to work at once, rounded up |
| `reach` | `overlap`, `square` | Exchange nearby starting sites or keep the initial squares |
| `room` | 0 through 40 | Oil temperature in °C |
| `ground` | 0 through 50 | Set white in µm |

The [exposure hand](../site/lib/studio/studio.js) sees each new impression at the end of its interval. A stroke can be shortened to fit. This hand needs rate 1 and all places. The [committed hand](../site/studies/workshop.js) takes its looks with the impression available at the start of the interval. A brush keeps its place from service through the last contact. At rate 2 the oil ages twice as far and the hand sees the held light twice.

At half rate, a committed hand looks once at the start of each pair. At an odd cut it has already spent the look for that pair. **The Ledge Below · three clocks** gives three workshops 768 brush seconds apiece across 60 exposures. Try 59 exposures and check the allowances again. [Study IX](hours.md) uses the same clock on a larger canvas.

Changing hands can change **when the brush sees the light**, how the brush moves and what it remembers. To keep the hand fixed and test one rule, try

```lisp
(painter cool proposed (room 12))
(compare proposed cool (on monkeys-birthday) (ask (more free-oil)))
```

## A brush that remembers missing

Try replacing the text in the editor with this.

```lisp
(instrument diary
  (at contact) (when miss)
  (remember aim (weighted-by distance) (scope brush))
  (offer none) (forget never))
(painter witness plain (tools diary))
(compare plain witness present
  (from plain) (on firline)
  (require (same budget))
  (ask (same rgb))
  (ask (more uses)))
```

Each time a brush touches the canvas without transferring paint, `witness` remembers the colour it was trying to put there. Its motion and oil must agree with `plain`. Change `(offer none)` to `(offer mean-colour (at next-mix) (share 1/4))` and `never` to `on-load`. This gives the brush the rule used in all [three paintings](common.md#what-a-miss-leaves). The reading now has a consequence. It can change a choice of wells, whether to keep the existing charge, even the time at which a stroke becomes affordable.

The [declaration](../site/lib/observation/instrument.js) is what the gallery runs. Preparation uses five common impressions. The instruments begin empty at the opening. Each keeps three weighted sums and a weight per brush or per room. With observation $c$ and increment $w$ it adds $wc$ to each corresponding sum and $w$ to the weight. When weight is positive a share $s$ changes the requested colour $a$ to $a+s(\mathrm{sum}/\mathrm{weight}-a)$. These are colour counts on the hand’s side of the meter. Actual paint still has to come from the [box](../site/lib/hand/box.js).

| Clause | Choices and timing |
| --- | --- |
| `at contact` | Use the face and light from the latest look and the transfer receipt of the current press. |
| `when` | `always` by default, or `miss`, `transfer`, `delivery`, `pickup`. One press can deliver and pick up. |
| `remember` | `aim` is the intended colour at the touched site. `face` is the easel’s observation before work this look. `light` is the following hand’s integrated light. |
| `weighted-by` | `count` by default, `distance` in mm of contact, `delivered` or `pickup` in nL, `elapsed` in seconds of this exposure, or the water readings `flow` and `sweep` in metres. Zero weight adds no reading. |
| `scope` | `brush` by default. In `room` the next brush can use another’s reading. |
| `offer` | Omit it or use `none` to observe. `mean-colour` requires `(at next-mix)`. Shares are 1 by default, 1/2, 1/4, 1/8 or 1/16. |
| `forget` | `on-load` by default, `on-look`, `on-delivery`, `on-transfer` or `never`. A delivery or transfer clears before the current reading enters. |

A brush can price a mixture several times and walk away. Only accepting a service counts a use and clears an `on-load` memory. Choosing to keep the current charge counts. Resuming a service that has already been paid for costs no second reading.

Declare a tool before use. A painter inherits its parent’s tools. `(tools first second)` replaces them, with the second taking the result of the first as its aim. Use up to four distinct names, including at most one test card. `(tools none)` removes them all. The committed workshop has its own schedule. Start it from `plain` or `proposed`. The reader rejects an attempt to take exposure tools into it.

The elapsed, flow and sweep increments are common to every eligible contact in a look. A busy look can contribute many times. A factor common to all readings cancels from their mean. To study an effect of varying flow, let the brush accumulate across looks. [Soundings](soundings.md) can supply the magnitude of net surface travel (`flow`) or the sum of both directions (`sweep`) at one chosen pool face during the look. The sum includes turns within a solver step. This is an explicit additional input on a parked copy. The gallery only receives its ordinary optical history. The comparison reader refuses both weights on a recorded strip.

## Three weights for a colour

How often can a brush remember the same passage three ways? Choose **The Ledge Below · three weights** in [the editor](https://protonk.github.io/redsky/compare/). The three instruments listen at every contact and remember the aim. Weight it by the distance travelled, the volume delivered or the volume picked up. At the next service give the mean a quarter of the request and clear the register.

First keep the hand at `plain`. Let all three instruments listen on this one history with `(offer none)`. Count paid services at which each has a nonempty register. Where all three have something to say, ask how often their proposed requests would differ by at least half a count in any channel. This takes a spread of two counts in the means. The passive film must agree with `plain` after every look.

| Seat | Travel | Delivery | Pickup | All three | Half a count among those |
| --- | ---: | ---: | ---: | ---: | ---: |
| Firline | 12,664 | 5,410 | 6,756 | 3,570 | 294 |
| Monkey’s birthday | 14,870 | 9,286 | 9,023 | 5,912 | 773 |
| The Ledge Below | 17,130 | 10,521 | 7,209 | 4,763 | 522 |

Now give each instrument its own hand. The editor example does this part. Also try `(compare plain present (from plain) (on the-ledge) (require (same budget)) (ask (same rgb)))`. The gallery’s `present` uses travel only on a miss. A weight of delivery or pickup on a miss would always be zero.

In all twelve comparisons with `plain`, the first RGB difference came on **look two**. Each entry gives the first differing site in storage order, then the number of sites with different colours after four seconds. Count from the lower left of the 192 × 128 [comparison strip](../site/compare/light.js). The [minute-long preparations](eighth.md) use a different frame.

| Seat | Travel | Delivery | Pickup | Gallery |
| --- | --- | --- | --- | --- |
| Firline | (127, 10) · 3,536 | (189, 10) · 3,401 | (127, 10) · 3,200 | (123, 58) · 3,075 |
| Monkey’s birthday | (139, 5) · 7,889 | (139, 5) · 7,624 | (78, 65) · 7,162 | (104, 10) · 6,819 |
| The Ledge Below | (44, 0) · 9,268 | (44, 0) · 9,008 | (49, 42) · 8,229 | (164, 5) · 8,408 |

Run [the comparison](https://github.com/Protonk/paddlewheel/blob/main/experiments/paper/weights.mjs) with `node experiments/paper/weights.mjs` from the Paddlewheel checkout root. These counts tell us where the films parted. For a test of improvement at a particular place, see [another brush’s colour](sittings/stranger.md).

## Who pays for the next touch?

A brush may have time, wet paint and a place to go. How tightly are these three coupled? The [exposure hand](../site/lib/hand/motion.js) offers the following choices. The first in each list gives the usual motion.

| Rule | Choices |
| --- | --- |
| `balance` | `save` carries spare travel for an unfinished start. `debt` lets positive time buy an entire stroke, leaving any deficit on that brush. `load` can spend an otherwise short interval preparing a charge and lets unused time lapse. |
| `departure` | `alone` lets one brush plan and work before the next begins. With `together` every brush gets a chance to pay for service and flight before any claims a stroke. An overtaken brush keeps its load and new position. |
| `relay` | `none` or `target`. Offer a blocked starting site to an idle loaded neighbour. The recipient has to reach and finish the path with its own time. The sender retains any debt. |
| `wait` | `receipt` delays the next attempt after a press. `transfer` and `visible` condition the delay on moving material or changing diffuse RGB respectively. `none` lifts the delay. Every choice preserves the contact history. |
| `span` | Maximum path length in sites from 1 through 64, normally 6. |

Try **Rose · a borrowed start**. Five brushes share a [row of 37 sites](../site/compare/rose.js). Compare sites 3 through 6 at exposures 2 and 17. On the earlier visit one brush still owes time for cyan. Its neighbour can spend 36 ms reaching and covering the four sites with the charge it already has. The amount of paint changes by about 21.62 nL across them. Their diffuse RGB stays exactly the same.

At 17 the three hands make **4, 0 and 4 contacts**. What would waiting for a *visible* change have preserved? Switch to 6× to see small departures from the opening. That only changes the display. The [test](../checks/relay.mjs) also makes the rose wait four seconds to return. All three make four contacts then. This demonstration uses a deliberately long reach and manufactured light.

## A reading that takes paint away

```lisp
(instrument swab
  (at card (site 0) (pressure 500) (where live) (view sighted))
  (remember reading)
  (offer mean-colour (at next-mix)))
(painter touched plain (tools swab))
(compare plain touched (from plain) (on pulse)
  (ask (more card-nl)) (ask (same rgb)))
```

**One site · four test cards** crosses two decisions. Does the [clean sampler](../site/lib/observation/card.js) touch the live painting or a disposable copy (`fork`)? Does the hand get the resulting colour (`sighted`) or work `blind`? The observer can always read the card. A live lift can also change what a blind hand sees on the canvas.

Site numbers run from zero at the bottom left, across each row. Pressure runs from 0 to 1000 in thousandths. After the oil rests, before the hand observes its first measured exposure, the sampler touches the chosen site and empties onto a fresh card primed with 5 µm of set white. Add `(every 3)` inside `at card` to repeat at exposures 1, 4, 7 and so on. A card contributes one reading to the room when sighted, including the colour of a blank card if it lifted nothing.

The sampler spends 16 ms of **separate instrument time** per reading for two contacts and two flights of 1 mm each. Both contacts use the oil at the cut. We neglect drying during this procedure and the cost of making the disposable copy. With `pulse` and pressure 500, each live test removes about 0.61 nL. The inventory of a copy stays outside the parent ledger. The [card checks](../checks/card.mjs) also cover the wet interval during which a previously indistinguishable mixture can be lifted.

## When did the room cool?

The example above keeps one room cool through about 608 seconds of preparation. Try adding just one line.

```lisp
(painter cool proposed (room 12))
(compare proposed cool
  (from proposed)
  (on monkeys-birthday)
  (ask (same rgb))
  (ask (more free-oil)))
```

Now `proposed` prepares a single studio at 19 °C. Each painter takes a separate copy of it after the fifth preparatory impression. The brushes keep their positions, loads and wells. The hand remembers what it has seen and where it has worked. The oil keeps its history. Only now does the second room cool to 12 °C, changing how quickly the wet paint binds, including paint that the brush may never revisit.

The name in `from` can be any previously defined painter. It supplies the conditions for preparation. The measured clocks and working places start at the handover. The ground and starting territories must agree with that painter. Remove `from` to let each painter prepare independently.

On this passage the answer to `more free-oil` reverses. Choose **cool throughout** and **cool at opening** in the editor to see what happened to the colour.

To separate preparation from the passage, run **cool at opening**, then **warm at opening**. Both comparisons put the 19 °C passage first. The two readings from a warm preparation and the two from a cold one give [all four rooms](sittings/cooling.md). Change the painting in both programs to try the same question elsewhere.

## Read a comparison

End with one `compare` naming two to four painters and one passage. Each gets its own film, brushes and paint box. Five preparatory impressions precede the opening. A change to ground, reach or room can already show up there.

* `ask` reports the answer either way. An unmet `require` also rejects the run. Both retain the evidence.
* `same rgb`, `same height` and `same direction` check every site at every common exposure, including the opening. The first difference gives the exposure, zero-based coordinates from the lower left and both readings. These compare diffuse RGB bytes, film thickness (reported in µm) and stroke direction bytes separately, before display lighting.
* `same`, `more` and `less` can compare **final** totals for `budget` (available brush seconds), `contacts`, `transfers` (contacts with pickup or deposit), `misses` (contacts without a transfer), `resisted` (a subset of misses), `free-oil` (nL on the support) and `mean-height` (µm). Comparisons use unrounded values.
* The same comparisons work for `samples` (positive-weight readings), `uses` (accepted offers), `grants` (relayed starts), `debt` (seconds still owed, summed over debtors), `probes`, `card-nl` (live removals) and `sampler-seconds`. The sampler has its own account. Equal brush budgets alone say nothing about its cost.
* `within budget` checks **every exposure** for both members of a pair. It fails at the first exposure where either studio books at least one tick more work than its fresh allowance. The test sums work across the studio. It cannot rule out an individual brush spending earlier credit.

A contact counts as a transfer if either pickup or deposit exceeds 10⁻¹⁰ of a 50 nL unit. The weights `delivered` and `pickup` use this resolution on each channel separately. A resisted contact has exactly zero pickup and deposit. The brush is loaded, the wet layer already meets the target, and the pressure is too low to lift it. [The adversarial sitting](sittings/credit.md) gives runnable examples of both the credit and the wet paint.

A useful trap for an audit is `(when miss)` with `(weighted-by delivered)`. With [an earlier reader](https://github.com/Protonk/redsky/tree/c3ffeae), 127 sub-resolution deposits on the Ledge passage contributed only about 1.25 × 10⁻¹³ nL in total. Dividing a single weighted observation by its own tiny weight gave the colour a full vote. On Node 24, allowing that vote at the next mix changed 6,797 sites in diffuse RGB after four seconds. [The regression](../checks/tools.mjs) requires zero readings and the same film at every exposure on all three passages.

The physical exchange still uses the unrounded quantities. Any positive delivery can set the bearing of a deposit. At exposure 55 of `once` in [the example](compare.lisp), site (133, 24) received 2⁻⁵⁶ coats in Node 24.22.1 and zero in Deno 2.9.10. The direction byte changed from 6 to 180 in Node and remained 6 in Deno. Both recorded a miss. This is one reason to keep the runtime with a receipt.

Try `(compare present proposed (on pulse) (ask (same budget)) (require (same rgb)) (ask (same free-oil)))`. The light at one site goes from green to black to green. The colours agree throughout while the oil differs. Half a working place rounds up to one. [Lean](../lean/RedSky/Workshop/Hours.lean) shows exactly when multiplying time by an integer and dividing places by it preserves the allowance.

## Keep a reading

A link carries the program and uses the current rules. **Accounts at the end** lets you save the program with its readings. **Check a saved comparison** reruns it locally. From the repository root, with Deno 2 or by substituting `node tools/compare.mjs` on Node 24, run

```sh
deno task compare docs/compare.lisp
deno task compare --json docs/compare.lisp > /tmp/once.json
deno task compare --verify /tmp/once.json
```

The reader also takes quoted program text or `-` for standard input. Exit 0 accepts the comparison, 1 rejects a requirement and 2 indicates invalid input or a failed replay. After the saved file, `--verify` accepts a second program to change an `ask` into a `require` on identical evidence.

Like [Ordinary’s Parley](https://github.com/Protonk/ordinary/tree/main/parley), the language reads forms as data. It accepts no host code. Here verification means exact replay with the same interpreter. The record includes expanded rules, the digest of the input used, time and material accounts, differences and separate final film digests. With `from`, it also records the preparing painter, the cut and a digest of each entire studio just after the intervention. Keep the runtime and revision with an important reading.

## Where the comparison begins

`firline`, `monkeys-birthday` and `the-ledge` each supply four seconds at 15 Hz. These are 192 × 128 passages of [recorded brush impressions](hours.md#repeat), after metering and direction sampling. The painter receives RGB and an angle. It paints the passage afresh on a smaller support. Cropping changes the territories and which brushes can arrive from outside. The full painting remains a separate test.

[Extraction](../tools/passages.mjs) checks each full recording against its Study IX digest before taking the [windows](../site/compare/light.js). To remake them, run `node tools/passages.mjs "$d/recording"` after the recording step. The reader checks the decoded bytes.

The [time account](../site/compare/bench.js) starts at the opening. For every exposure, **new allowance + credit in = service + flight + contact + idle + credit out**. Queueing happens outside the working places. A tick is a third of a microsecond. The exposure hand retains fractional ticks. The balance must close within one tick. Inventory rows include preparation and must balance within a millionth of a 50 nL unit for each pigment and oil.

Format 3 records include the expanded instruments, their activity per exposure, remaining memories, card readings and a digest of the closing state including pending workshop jobs. In `tools.instruments[].held`, each entry includes a brush number (or `null` for the room), three colour sums and the unspent weight. Divide by that weight for the remembered colour. A saved receipt requires the same format and instrument. Use its original revision for an earlier record.

On a failed replay with matching inputs and painters, the browser and command line distinguish readings and verdicts, material accounts, final film digests, and studio digests at handover and closing where recorded. The film report identifies the painter and the differing colour, direction or height layer. Agreement within any one group cannot pass verification. [The four rooms](sittings/cooling.md#repeat-the-reading) show how to replay a historical receipt and what differed between two runtimes.

The [memory checks](../checks/tools.mjs) compare passive, ordinary and active hands on all three passages. They also try to change a second studio through a shared memory. [Lean](../formal/README.md#on-the-brush) checks sampled colour offers, signed balances and the difference between sending a target and lending time. Run `sh formal/check.sh --painters` from the Red Sky root for the three reader interfaces. The proofs cover arithmetic under explicit assumptions. The parser, scheduling decisions, optical history and browser floating point still need independent examination.

The [executable checks](../checks/compare-check.mjs) compare the reader with a gallery film and a Study IX workshop at every exposure on the Ledge passage. They also reverse the comparison, copy a painter, change its ground, test rounding and reject altered readings. The language leaves the oil calculation, attention, optics and new kinds of stroke to the underlying implementations.

The [handover check](../checks/handover.mjs) follows an uninterrupted control studio beside the copies, then deliberately lets two painters share one memory. The [Lean check](../checks/compare-hours.mjs) makes examples out of the reader’s own reports and checks the allowance and verdict on each side of the rounding boundary.
