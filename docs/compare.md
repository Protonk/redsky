# Compare painters

[Open the editor](https://protonk.github.io/redsky/compare/) · [Example file](compare.lisp) · [The division of the hours](hours.md)

Give the proposed painter the same clock and working places as the gallery. What changes when a brush can finish a stroke across the next change of light?

```lisp
(painter once proposed (rate 1) (places all))
(compare once present proposed
  (on the-ledge)
  (require (same budget))
  (ask (same rgb))
  (ask (more transfers)))
```

Press **Compare**. Slide back to the opening. Switch names to put the films in the same place. The answers cover the whole run. Open **During exposure** for the work between the preceding picture and the one in view. Shorten the run with `(on the-ledge 15)` to ask about the first second alone.

The first name is the reference. Here we ask whether each of the other two moves paint more often than `once`. On my first run all three had 1,536 brush seconds. I counted 15,396 contacts with transfer for `once`, 16,349 for `present` and 21,023 for `proposed`. Both alternatives passed that question. A brush can touch the same site many times.

## Which motions do we keep?

We have no interest in kinematic skeuomorphism. We do want to find out what a machine could paint if we held it to motions it could physically make. A brush on its way across the canvas might miss the light it set out to catch. We'd like to see what it brings us when it arrives.

We can also give two painters the very same wet canvas, down to the oil in the brushes. We can hold the morning still while the paint sets. A passage can stay quite still in colour while the material changes what will happen there an hour later. How would we hang that picture on a wall and keep both kinds of time?

Imagine building a Riemann–Stieltjes integrator. One shaft follows the intensity of the light. Another turns as the brush travels in contact with the canvas. The machine accumulates light weighted by each little advance of the second shaft. The light can change while the brush stands still and the sum won't budge. Now let the brush spend a whole interval of saved travel in an instant, just as the light changes. Which light goes with that travel?

That's where we'd like to break the machine. Keep the part of the account we care about, say every millimetre paid for once. Replace the shaft that would jam with the smallest thing that can carry the obligation across the pause. Give both painters the same morning and see what each loses.

## Describe a painter

The two names already in scope come from the [gallery declaration](../site/instrument.js) and [proposal](../site/compare/program.js). The editor displays their source. Run `deno task compare --painters` to read it locally. Give a new painter a short lowercase name, a parent and just the rules that change. A new painter can in turn be a parent.

| Rule | Choices | Meaning |
| --- | --- | --- |
| `stroke` | `exposure`, `committed` | How a stroke meets the clock |
| `rate` | 1 through 10 | Studio seconds per morning second |
| `places` | `all`, `1/2`, `1/3`, `1/4`, `1/6`, `1/8` | Fraction of brushes allowed to work at once, rounded up |
| `reach` | `overlap`, `square` | Exchange nearby starting sites or keep the initial squares |
| `room` | 0 through 40 | Oil temperature in °C |
| `ground` | 0 through 50 | Set white in µm |

The [exposure hand](../site/studio.js) sees each new impression at the end of its interval. A stroke can be shortened to fit. This hand needs rate 1 and all places. The [committed hand](../site/studies/workshop.js) takes its looks with the impression available at the start of the interval. A brush keeps its place from service through the last contact. At rate 2 the oil ages twice as far and the hand sees the held light twice.

So even at the same speed, changing hands changes **when the brush sees the light** as well as how it works. To keep the hand fixed and test one rule, try

```lisp
(painter cool proposed (room 12))
(compare proposed cool (on monkeys-birthday) (ask (more free-oil)))
```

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

On this passage the answer to `more free-oil` reverses. Choose **cool throughout** and **cool at opening** in the editor to see what happened to the colour. [The design visit](sittings/cooling.md) records both readings and the uninterrupted control.

## Read a comparison

End with one `compare` naming two to four painters and one passage. Each gets its own film, brushes and paint box. Five preparatory impressions precede the opening. A change to ground, reach or room can already show up there.

* `ask` reports the answer either way. An unmet `require` also rejects the run. Both retain the evidence.
* `same rgb`, `same height` and `same direction` check every site at every common exposure, including the opening. The first difference gives the exposure, zero-based coordinates from the lower left and both readings. These compare diffuse RGB bytes, film thickness (reported in µm) and stroke direction bytes separately, before display lighting.
* `same`, `more` and `less` can compare **final** totals for `budget` (available brush seconds), `contacts`, `transfers` (contacts with pickup or deposit), `misses` (contacts without a transfer), `resisted` (a subset of misses), `free-oil` (nL on the support) and `mean-height` (µm). Comparisons use unrounded values.
* `within budget` checks **every exposure** for both members of a pair. It fails at the first exposure where either studio books at least one tick more work than its fresh allowance. The test sums work across the studio. It cannot rule out an individual brush spending earlier credit.

A contact counts as a transfer if either pickup or deposit exceeds 10⁻¹⁰ of a 50 nL unit. A resisted contact has exactly zero pickup and deposit. The brush is loaded, the wet layer already meets the target, and the pressure is too low to lift it. [The adversarial sitting](sittings/credit.md) gives runnable examples of both the credit and the wet paint.

Try `(compare present proposed (on pulse) (ask (same budget)) (require (same rgb)) (ask (same free-oil)))`. The light at one site goes from green to black to green. The colours agree throughout while the oil differs. Half a working place rounds up to one. [Lean](../formal/Hours.lean) shows exactly when multiplying time by an integer and dividing places by it preserves the allowance.

## Keep a reading

A link carries the program and uses the current rules. **Accounts at the end** lets you save the program with its readings. **Check a saved comparison** reruns it locally. From the repository root, with Deno 2 or by substituting `node experiments/compare.mjs` on Node 24, run

```sh
deno task compare docs/compare.lisp
deno task compare --json docs/compare.lisp > /tmp/once.json
deno task compare --verify /tmp/once.json
```

The reader also takes quoted program text or `-` for standard input. Exit 0 accepts the comparison, 1 rejects a requirement and 2 indicates invalid input or a failed replay. After the saved file, `--verify` accepts a second program to change an `ask` into a `require` on identical evidence.

Like [Ordinary’s Parley](https://github.com/Protonk/ordinary/tree/main/parley), the language reads forms as data. It accepts no host code. Here verification means exact replay with the same interpreter. The record includes expanded rules, the digest of the input used, time and material accounts, differences and separate final film digests. With `from`, it also records the preparing painter, the cut and a digest of each entire studio just after the intervention. Keep the runtime and revision with an important reading. On one Ledge replay Node 24 and Deno 2 agreed on final colour and height but disagreed on the direction of one site at (133, 24).

## Where the comparison begins

`firline`, `monkeys-birthday` and `the-ledge` each supply four seconds at 15 Hz. These are 192 × 128 passages of [recorded brush impressions](hours.md#repeat), after metering and direction sampling. The painter receives RGB and an angle. It paints the passage afresh on a smaller support. Cropping changes the territories and which brushes can arrive from outside. The full painting remains a separate test.

[Extraction](../experiments/passages.mjs) checks each full recording against its Study IX digest before taking the [windows](../site/compare/light.js). To remake them, run `node experiments/passages.mjs "$d/recording"` after the recording step. The reader checks the decoded bytes.

The [time account](../site/compare/bench.js) starts at the opening. For every exposure, **new allowance + credit in = service + flight + contact + idle + credit out**. Queueing happens outside the working places. A tick is a third of a microsecond. The exposure hand retains fractional ticks. The balance must close within one tick. Inventory rows include preparation and must balance within a millionth of a 50 nL unit for each pigment and oil.

Version 2 records include the intervals and resisted contacts. The reader can replay version 1 against its original fields. It will decline a version 1 claim about the new measurements.

The [executable checks](../experiments/compare-check.mjs) compare the reader with a gallery film and a Study IX workshop at every exposure on the Ledge passage. They also reverse the comparison, copy a painter, change its ground, test rounding and reject altered readings. The language leaves the oil calculation, attention, optics and new kinds of stroke to the underlying implementations.

The [handover check](../experiments/handover.mjs) follows an uninterrupted control studio beside the copies, then deliberately lets two painters share one memory. The [Lean check](../experiments/compare-hours.mjs) makes examples out of the reader’s own reports and checks the allowance and verdict on each side of the rounding boundary.
