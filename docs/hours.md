# The division of the hours

[Study IX](https://protonk.github.io/redsky/studies/hours.html) · [The accounts in Lean](../lean/RedSky/Workshop/Hours.lean) · [The oil in the workshop](materials.md)

One minute of light reaches ten workshops. Would you give a painter twice as long, or twice as many hands?

Choose **Equal labour**. Open I, II or III to put the paintings in the same place. The number keys 1, 2 and 3 work too. Tap the picture once to enlarge the same detail in every view. **Light** shows the metered view before oil. **Public** shows the ordinary painting from the recording. Compare **60 s** with **+ 4 s** before opening the accounts.

## The equal allowance

All 1,536 brushes keep their loads and their starting territories. A working place admits one brush at a time. These are the possible brush hours, including any that go unused.

| Studio seconds | 384 places | 768 places | 1,536 places |
|---:|---:|---:|---:|
| 30 | 3.2 | 6.4 | **12.8** |
| 60 | 6.4 | **12.8** | 25.6 |
| 120 | **12.8** | 25.6 | 51.2 |

Read the diagonal from top right to bottom left. I, II and III can each spend 46,080 brush seconds. A tenth workshop takes ten minutes with all places open. **Ten minutes** puts this excursion beside the one- and two-minute workshops with the same capacity.

After the minute, all the workshops get four studio seconds with the same four new seconds of light. All places open. Paint, memories, queues and unfinished strokes continue across the boundary.

## What the minute bought

I found the differences easiest to see by looking at the end of the wooded point in [Firline](https://protonk.github.io/redsky/studies/hours.html?scene=firline), the openings in the tallest crown in [Monkey’s birthday](https://protonk.github.io/redsky/studies/hours.html?scene=monkeys-birthday) and the foot of the offshore rock in [The Ledge Below](https://protonk.github.io/redsky/studies/hours.html?scene=the-ledge).

| Recorded workshop | Hours used | Mean film, µm | Free oil on canvas, µL | Contacts moving paint in the next four seconds |
|---|---:|---:|---:|---:|
| Firline I | 5.32 | 40.95 | 116.13 | 37,281 |
| II | 10.50 | 40.85 | 103.52 | 30,924 |
| III | 12.79 | 40.95 | 81.64 | 25,233 |
| Monkey’s birthday I | 7.80 | 44.72 | 138.53 | 71,968 |
| II | 12.02 | 44.93 | 124.22 | 69,207 |
| III | 12.80 | 45.48 | 99.91 | 58,358 |
| The Ledge Below I | 8.68 | 43.71 | 108.74 | 50,324 |
| II | 12.79 | 43.91 | 91.31 | 40,976 |
| III | 12.80 | 44.37 | 65.06 | 27,508 |

Firline I and III reached the same average thickness to two decimal places. III had found time to move paint on 534,116 contacts, I on 255,594. During the return I moved paint more often. The order reversed at all three seats. A transfer counts one contact that gives or takes material, including repeat visits. It can leave the visible colour unchanged.

In Firline III, 20,704 queued proposals ceased to qualify on a subsequent look. The brushes spent nearly 17 hours in line among them. The opportunity to work somewhere else depends on a place becoming free. A brush still has a limited reach.

The [long sitting at the bluff](https://protonk.github.io/redsky/studies/hours.html?scene=the-ledge&work=long) made a quieter, more continuous strip of white water around the offshore rock. I lost some of the broken white along its foot and much of the red of the upper shelf. The pale band across Firline’s sea became more even. At the island the little divisions in the dark upper crown were easier for me to follow, the blue of the pool less distinct. These are readings of one recording. The public paintings keep their original timing.

## A direction that survives

Do the quieter seas still carry a travelling disturbance? I repeated the [neighbouring row comparison](materials.md#a-minute-off-firline) with the ordinary atmosphere, the present grid and a common lag. The table gives the correlation toward the foreground minus the correlation in the opposite direction. Each entry contains the three successive twenty-second windows. A larger positive value favours travel toward us. The difference of two correlations can exceed one.

| Passage | At the brush | I | III | Ten minutes |
|---|---|---|---|---|
| Firline | 1.010, .980, .938 | .043, .026, .033 | .090, .050, .084 | .200, .257, .330 |
| Monkey’s birthday | 1.123, 1.152, 1.083 | .087, −.009, .018 | .115, .013, .045 | .229, .100, .121 |
| The Ledge Below | .638, .720, .441 | .066, .031, −.020 | .075, .052, .065 | .145, .085, .093 |

III exceeded I in all nine windows here. More time did not always beat the intermediate workshop. In the last Firline window II gave .094 and III gave .084. These numbers are sensitive to the lag and the choice of passage. They measure diffuse paint before the relief and display calculation. They tell us little about whether a viewer saw a wave.

I chose rectangles after seeing the pictures. The lower-left brush coordinates and sizes are (192, 77), 120 × 14 for Firline, (10, 62), 128 × 14 for the island and (310, 142), 64 × 12 for the bluff. No location goes to the painter. Sample every second source exposure, beginning at exposure two. Form horizontal groups of four sites and average the brightness .27 R + .62 G + .11 B. Subtract each group’s temporal mean in its window, then the instantaneous mean down each column of groups. Compare each interior row to its neighbours four readings later, about .187 sea seconds. Use the normalized inner product across positions and dates. The brush column uses the common source before the individual studios sample it.

## A look and a stroke

The [recorder](../experiments/studies/hours-record.cjs) retains the linear optical buffer and the complete brush impressions independently. The [clock](../site/studies/hours-clock.js) starts after the same five preparatory impressions. All studios use painter B, the common meter, oil, following hand, 384 × 252 support and the same 19 °C room. Looking across the whole field is free.

A studio takes fifteen looks a second. At look number `j` starting at zero, a studio with `T` seconds receives source exposure `floor(60 j / T)`. Exposure zero is the last prepared view. The short studio skips alternate exposures. The long ones can reconsider the latest available light. Nobody sees tomorrow’s sample. All receive exposures 900 through 959 on return. The light plate shows the view at the displayed boundary. The public hand takes its sample at the end of each interval.

Live workshops use the [comparison language](compare.md). For example, the 120-second workshop with 768 places opens with `(painter hours plain (stroke committed) (rate 2) (places 1/2))`. The 30-second workshop uses `(rate 1/2)`. Both the study and the editor use [the same clock](../site/compare/bench.js) for every exposure. After 60 seconds of morning the study reunites the workshops at rate 1 with all places. The published stills and their ledgers retain the original sitting.

The [workshop](../site/studies/workshop.js) shuffles the heads once with a fixed seed. The first head considered rotates each look. Earlier waiting requests have first claim. A free head proposes a site using the ordinary hand’s priorities. At admission it chooses a path, pressure and recipe in the current light. A reservation lasts through service, flight and every contact along the path. Dips draw from the actual wells at completion, so another brush can change a mixture after the choice. Simultaneous events use admission order. The brush can complete a stroke in light different from the light that prompted it.

The [ordinary hand](../site/lib/hand/attention.js) can truncate a path at an exposure and carry unused credit for a pending start. The workshop instead pays for a committed path across exposures. A direct comparison with **Public** includes this difference, the ordering of contacts, sample timing and the division of hours. Compare the workshops to one another to hold the new rules fixed.

Binding runs up to the instant a site is touched and resumes on its new mixture for the remaining interval. Untouched paint ages through the whole interval. The [binding law](../lean/RedSky/Oil/Binding.lean) explains why a rest in an unchanged mixture can be divided. The first recorded setting time can still be late by part of a look.

## The receipt

One tick is a third of a microsecond. A look occupies exactly 200,000 ticks. Round each travel interval to the nearest tick. Between events multiply the elapsed ticks by the number of places in each occupation. This charges unfinished work through the instant of measurement.

**Available = service + flight + contact + idle.** Waiting counts brushes outside the occupied places. It can exceed the entire allowance. At the next inspection of a request, its site may have ceased to qualify or another stroke may have claimed it. The queue counts those outcomes separately.

[Hours.lean](../lean/RedSky/Workshop/Hours.lean) proves the balance, additivity across a cut and the loss of idle time for any sequence of feasible occupations. The proof assumes those occupations fit. The [numerical test](../checks/hours.mjs) sums the individual durations independently, checks the capacity, and tests a contact that finishes just after a change of light.

Each downloadable record includes the opening conditions, SHA-256 digests of the two tapes and accounts at every displayed date. Ledger durations use ticks. Rows in the raw inventory use units of 50 nL. The displayed volumes are µL. The oil bound in place stays on the support. The four-second accounts show cumulative work and the additional contacts since the cut. The stills are lossless WebP. A fresh browser run recomputes the light and the three workshops locally. Arithmetic can vary between graphics stacks and JavaScript engines.

## Repeat

Use Node 24, Playwright with WebKit and `cwebp`. Allow about 19 GB of temporary space to repeat the three recordings and keep their intermediate films. The site needs only the plates and accounts. The records below start with the public instrument at [c0c1d35](https://github.com/Protonk/redsky/tree/c0c1d35). After extracting shared brush operations, WebKit still produced identical public PNGs in light and paint at all six dates for every painting.

~~~sh
node tools/pages.mjs
node checks/hours.mjs
d=$(mktemp -d)
node experiments/studies/hours-record.cjs "$d/recording"
node experiments/studies/hours-run.mjs "$d/recording" "$d/out"
node experiments/studies/hours-plates.cjs "$d/recording" "$d/out" "$d/plates"
FULL=1 node checks/hours.cjs
~~~

The light tape contains 965 consecutive 640 × 420 RGBA float32 frames, bottom row first. The impression tape contains the corresponding 384 × 252 RGBA bytes, with angle in the fourth channel. The first five are preparation. Each `.diffuse` file records 451 RGBA8 films from the opening through the first minute at two-exposure intervals. Each `.display` file holds six uncompressed sets of colour, direction and thickness for the public display shader.
