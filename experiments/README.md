# Experiments

Choose a question. Each entry leads to something you can look at, a way to vary one condition and the code that reads the result.

Use Node 24 from the repository root. For local browser runs, see [the browser setup](../docs/studio.md#headless-checks-and-stills) and build once with `node tools/pages.mjs`. Keep new readings separate from the ones printed in the notes. The notes give the conditions for the earlier run.

## Studies

### When does a painter return to an opening?

In [The clearing](https://protonk.github.io/redsky/studies/clearing.html), hold the trees, then the sky. Look for the last time paint moved at the same place. Compare the [first crop](../docs/sittings/clearing.md) with a [new recording](studies/clearing.cjs).

### What changes while the brushes are away?

[Leave a canvas](https://protonk.github.io/redsky/studies/sitting.html) and return after a minute. Compare the first touch on the open and sealed films. Repeat with no wait. [Make the departure](studies/return-visit.cjs) and [check the return](../docs/second-sitting.md#repeat-the-measurements).

### Which light comes back first?

In [Sluggish light](https://protonk.github.io/redsky/studies/sluggish.html), follow the ridge under the pool. Compare [the section and the time plot](../docs/sluggish.md). Change the opening in [the calculation](studies/aperture.mjs) and find when half the reflected and transmitted light arrives.

### What can a minute buy?

[Divide the same labour](https://protonk.github.io/redsky/studies/hours.html) three ways. Compare the sea, then check the oil and time accounts. [Record](studies/hours-record.cjs), [allocate](studies/hours-run.mjs) and [lay out the plates](studies/hours-plates.cjs) with [the same minute](../docs/hours.md#repeat).

### Can we leave out a mountain behind us?

In [The unseen ridge](https://protonk.github.io/redsky/studies/ridge.html), compare the opening light with the later passage of air. [Take the views](studies/ridge-browser.cjs), [vary the distance](studies/ridge-sweep.cjs), [compare the starts](studies/ridge-start.cjs) and [pack the measurements](studies/ridge-pack.mjs). [How to repeat it](../docs/ridge.md#repeat).

## Soundings

### What changed while you were looking?

Take [seven views](soundings/visits.cjs) before seeing the clock settings. Then compare [one passage](soundings/passages.cjs) in light and oil. [Where to look and how to repeat the visit](../docs/looking.md).

### Where did the wave lose its direction?

[Choose one column](https://protonk.github.io/redsky/soundings/crossing.html) before seeing any scores. Follow its bearing and strength beside the whole rectangle. Reverse time on the recorded strip. [The headless run](soundings/crossing.cjs) and [the browser](../site/soundings/crossing.js) measure [the same crossing](../docs/bundle.md#which-part-of-the-wave).

### Which difference reached the next cell?

Run `node experiments/soundings/precision.mjs` with Python 3.9 or newer installed. Start with [two adjacent offsets](../docs/precision.md). Compare the real change with the stored heights, then exchange the wind and decay histories between engines. [Runner](soundings/precision.mjs) · [Whole pools](soundings/face-trials.mjs) · [Reference](soundings/face_reference.py) · [Bounds](soundings/face_bounds.py) · [Preparation](soundings/prehistory.mjs).

## Paper

### What if I change one move?

Start with [the loose instruction sheet](../docs/workshop/instructions.md) for exact amounts, slips, unequal wells, prefixes and the two calculation checks. Then try the [mixing workshop](https://protonk.github.io/redsky/studies/mixing.html).

### Which pattern lasts?

Use [the stripes](paper/stripes.mjs) with `node experiments/paper/stripes.mjs` to put the twenty-four amounts back together, then compare six and twelve stripes on the circle. Try letting the meter read just one more stripe.

### Were the specks in the same room?

Run [the two draws](paper/specks.mjs) with `node experiments/paper/specks.mjs`. Let a coin move the whole palette on just the first turn. Keep the destinations of single specks and count how often pairs arrive together.

### Where should I have put Dido?

Try [the backwards calculation](paper/stencil.mjs) with `node experiments/paper/stencil.mjs`. Cover the slip, price the next look or choose an exchange before Eve starts. [Which orders can we still fill?](../MIXING.md#iv--send-the-colour-back)

### Does that inch buy any paint?

See [where to put the slip](../docs/workshop/inch-plan.md). Follow [brush 8 at three minutes](../docs/workshop/inch.md) and run `node checks/workshop-inch.mjs` to check the accounts. Build the local site with `node tools/pages.mjs`. Use WebKit and `node experiments/paper/inch.cjs NEW.json` to [repeat the sitting](paper/inch.cjs) at the three-minute impression. Choose a fresh filename.

### How much did the well keep?

Run `node checks/workshop-roll.mjs` for the [two marks](../docs/workshop/roll.md). To follow the paint yourself, add a second fresh filename to the sitting above. Run `node experiments/paper/inch.cjs NEW.json TAPE.json`, then `node checks/workshop-roll.mjs TAPE.json NEW.json`. [Count forwards and backwards](paper/roll.mjs) with `node experiments/paper/roll.mjs TAPE.json NEW.json`. Which mark reaches the canvas first? Try answering from the end of the first impression alone.

### Shall I keep the zero?

Run `node experiments/paper/offers.mjs` for [three orders and three misses](paper/offers.mjs). Keep the contacts fixed. Change when the register clears. At which service can the brush tell the two instruments apart? Check the orders and the two-look calculation with `node checks/workshop-offers.mjs`.

### Can a missed contact matter later?

Run `node experiments/paper/read.mjs`. Find [three misses and two abandoned quotes](../docs/remember.md#where-to-find-a-reading) and follow the first change in colour. [Read the saved records](paper/read.mjs) or [replay new ones](paper/replay.mjs). The measurements follow [the clock](paper/windows.mjs), [the brush](paper/remember.mjs) and [one offer](paper/service.mjs).

### Can a stranger’s memory help?

Give the brush [two requests at equal distance and price](../docs/sittings/stranger.md). Run `node experiments/paper/stranger.mjs --saved` to [compare the missed and receiving places](paper/stranger.mjs).

### What should a brush count?

Run `node experiments/paper/weights.mjs` to [compare travel, delivery and pickup](paper/weights.mjs) at the very same services, then give each a vote in the next request. Try the three weights in [Compare painters](https://protonk.github.io/redsky/compare/).

### Can seven studios predict the eighth?

Run `node experiments/paper/reunion-report.mjs --saved --omit AAA`. At sixty seconds, compare the sign at the foot of the rock with the sign over the whole film. The saved averages support [a reconstruction](../MIXING-PLAN.md#check-the-historical-arithmetic). To withhold an actual film, [record a new passage](../docs/reunion.md#repeat-the-sitting), [exchange the parts](paper/exchange.mjs), [continue the eight studios](paper/reunion.mjs) and [read the result](paper/reunion-report.mjs).

### What can one impression change?

[Leave a studio face down](https://protonk.github.io/redsky/studies/eighth.html). Check [the first exposure](paper/first-look.mjs), then [continue each pair](paper/continue.mjs) and [compare the packets](paper/deal.mjs). The [field notes](../docs/eighth.md) give the readings and the commands to repeat the exchange.

### Can waiting make two equal readings disagree?

Run `node experiments/paper/afterimage.mjs --wait`. Compare the lift from two deposits of rose madder immediately, a minute later and after both have set. [Change the dates](paper/afterimage.mjs) on fresh copies. [What a pressure test can tell us](../docs/reunion.md#one-number-under-the-paint).

Try `node experiments/paper/press.mjs 0.10 60 42.016`. Give [the sampler](paper/press.mjs) a pressure, a second test date in seconds and a budget for a visit starting now. Read the bill for the card and the amount taken from each coat. Could you afford the same distinction at a different pressure? Run `node checks/workshop-press.mjs` to check both accounts and the available dates.

---

Keep an experiment here while someone can still ask a live question with it. A failed prediction is useful evidence. When a comparison is settled, keep the observation with its source revision, move any lasting checks to [checks](../checks/) and retire the driver. Shared recorders and publishing commands live in [tools](../tools/).
