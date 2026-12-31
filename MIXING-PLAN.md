# When is a mixture mixed?

*Experiments with water, light and oil*

Plan for a paper in Red Sky · 30 December 2026

The [workshop plan](MIXING-WORKSHOP-PLAN.md) now guides the rewrite of the paper. The plan below records how we chose the experiments and readings.

**31 December.** [The eighth studio](https://protonk.github.io/redsky/studies/eighth.html) now opens [the paper](MIXING.md). We recorded [all three seats](docs/eighth.md), tried [another brush’s colour](docs/sittings/stranger.md) at the same price and worked out [the cost of waiting](docs/waiting.md). The proposal below preserves the earlier questions and the instrument 7 calculation. One wind and the visitor sittings remain proposals.

## Draft in hand

[When does the brush forget?](MIXING.md#when-does-the-brush-forget) was the first section written. It brings the water and the hand together on the clock of a single service. [Deal four requests](MIXING.md#deal-the-four-requests) and we have a two-choice instance of the eight-studio argument. [The replay](docs/remember.md) holds the actions fixed before allowing the measurements to influence later work.

The pin review is complete at [A pulso f1e2d3f](formal/a-pulso.rev). Two signed readings can miss a moving surface. A brush can also receive two very different positive measurements and have exactly the same use for either. At the gallery's current reset, every consultation we saw concerned one look. The missing distinction in the second case is a ratio across looks. [Offers.lean](formal/Offers.lean) gives the exact criterion for two.

The [design sitting](docs/sittings/service.md) led us to keep the common hand and the water gauge in Soundings. The gallery still clears at service. A missed colour can buy a cheaper start. Another colour may buy exactly the same service. At the ledge a single changed request left its first difference in colour one millimetre from a missed place, after the brush had already forgotten it.

Next, separate the effect of a brush's own past from the freedom to choose a different recipe. Match a stranger's colour for distance from the aim. Require different recipes affordable at the same price. Follow the missed and receiving places together. The [first 220 interventions](docs/sittings/starts.md) used the intended start as the centre and allowed the service price to vary. They cannot settle this question. Require a gain we can identify beyond the mere divergence of two films.

## Proposed opening

Two painters have spent a minute at [The Ledge Below](https://protonk.github.io/redsky/the-ledge/). One saw the sea move. For the other we held the sea and wash still. Now give both the same morning.

**What can happen in the first fifteenth of a second they spend together?**

I would open the paper here. There is a calculation we can do today, a picture we cannot yet show, and a small intervention that might tell us when the history of the sea comes to matter.

## Figure 1 · The eighth studio

The visiting reader's *The eighth studio* found another use for [A minute away](docs/reunion.md). At the reunion we exchanged three parts independently. The **canvas** carries the wet and set layers. The **kit** carries paint in the wells and on the brushes. The **hand** carries attention, position and a history of work. Write A for the ordinary past and B for the held past. ABA takes just the kit from B. Eight studios then received the same 9,000 impressions.

Give the reader seven films. Let them fit **any** sum of effects of canvas and kit, kit and hand, hand and canvas. How well can they supply the eighth?

Write $Y_{xyz}(n)$ for the diffuse RGB vector after $n$ common exposures. Code A as $+1$ and B as $-1$. Form the alternating vector

$$
R_n=\sum_{x,y,z} xyz\,Y_{xyz}(n).
$$

Every pair term cancels in the sum over the origin it omits. Conversely the eight products $1,x,y,z,xy,xz,yz,xyz$ form an orthogonal basis on these corners. Only the last product uses all three origins. Fitting the seven corners other than AAA forces a prediction we can make before seeing AAA.

$$
\widehat Y_{AAA}=Y_{BAA}+Y_{ABA}+Y_{AAB}-Y_{BBA}-Y_{BAB}-Y_{ABB}+Y_{BBB}.
$$

The error, observed minus predicted, is $R_n$. At the join, all eight pictures are copies of just two canvases. **The sea has left a visible difference and $R_0$ is exactly zero.**

The [archive](docs/stills/reunion/ledge-results.json) preserves signed projections. Set $d=Y_{AAA}(0)-Y_{BBB}(0)$. Measure each picture relative to the contemporary BBB along $d$, dividing the dot product by $\langle d,d\rangle$. The resulting scalar contrast is $S_n=\langle R_n,d\rangle/\langle d,d\rangle$. With the [reporter's](experiments/paper/reunion-report.mjs) diagonal projection $D$ and four-edge means $C,K,H$ for canvas, kit and hand,

$$
S_n=4(D-C-K-H).
$$

I checked all ten dates against the stored numbers. Here is a selection. The last row uses its own whole-film opening difference.

| Where | Time together | AAA observed | AAA inferred from seven | $S_n$ |
| --- | ---: | ---: | ---: | ---: |
| Foot of the rock | 0 | 1.000000 | 1.000000 | 0 |
| Foot of the rock | 1/15 s | 1.001164 | 1.004915 | −0.003751 |
| Foot of the rock | 60 s | +0.016616 | −0.044082 | +0.060698 |
| Whole film | 60 s | +0.122705 | +0.110814 | +0.011891 |

At one minute the prediction gets the sign wrong locally and right over the painting. The unnormalised alternating dot product is +59,643 inside the 540-site window and −1,328 everywhere else combined. The outside could be quiet or full of opposing contributions. The archive cannot decide.

For this scalar reading the least possible worst error of a pairwise fit is $|S_n|/8$, here 0.007587. The alternating sum of eight errors can be at most eight times the largest absolute error. Subtracting $(S_n/8)xyz$ attains the bound. For an exact fit to seven full vectors, projecting the eighth error along $d$ gives a local lower bound of $59643/\sqrt{982614\times 1620}$, about **1.495 RGB counts RMS**. This says nothing about recognition by eye.

The visitor saw all ten dates before choosing the minute. This is an exploratory reconstruction from instrument 7. We have four published stills and an aggregate report. We cannot draw the missing film from these numbers. A sequence of quite ordinary two-party contacts can produce this endpoint. Rounding alone deserves a control.

## Deal the same eight pictures again

Let the reader try the prediction before we show them the cards. Borrow a question from [*It hath no bottom*, pp. 4–5](https://adampunk.com/documents/it-hath-no-bottom-coda.pdf). How much of a deal can we keep exactly the same and still spoil the trick?

| Packet | Canvas, kit, hand |
| --- | --- |
| Even number of Bs | AAA · ABB · BAB · BBA |
| Odd number of Bs | BBB · BAA · ABA · AAB |

Draw a studio uniformly from either packet. Ask where the canvas and the kit came from. In each packet AA, AB, BA and BB occur once each. Pick any other two parts and it works again. Yet if the canvas and kit both came from A, one packet always supplies the hand from A and the other always supplies the hand from B.

Put the letters face down. Each packet opens with two copies of each canvas. Give every studio the same light for one fifteenth of a second. [The saved readings](docs/reunion.md#two-packets) already separate the packet means. All we did to the eighth-studio error was divide it by four.

$$
\overline Y_{\mathrm{even}}-\overline Y_{\mathrm{odd}}=R_n/4.
$$

Count the Bs as $m$. The sign $xyz=e^{i\pi m}$ changes each time one origin changes. Sum over a missing origin and the two terms cancel. The average of the eight signed pictures, $R_n/8$, is the Walsh coefficient for parity. Let the circle enter the paper here, once the reader has a use for the sign.

Unequal means distinguish two distributions. Equal means can hide different distributions. When we have the films, also check whether the two packets can still be paired picture for picture. Keep that question separate from whether a visitor could tell us which packet supplied a single picture.

## The next exchange · Change one impression

1. **Check the reader.** Give it synthetic films containing only single and pair effects, then add a known $xyz$ term. Test all eight omissions, reversing the labels and changing the window. Compute the missing vector directly from the seven before opening the eighth. Hold out AAA at the test date. The opening axis can be made from ABB and BAA at the join. Use signed floating point predictions throughout, including values outside the paint gamut.
2. **Rebuild the exchange with the present hand.** Use the [recorder](tools/reunion-record.cjs), [tape](tools/reunion-tape.mjs) and [exchange](experiments/paper/exchange.mjs). Start with five preparatory looks and two 900-look pasts. Keep every clock, the meter and the gallery's [painter declaration](site/instrument.js) common except for holding sea and wash in B. Keep the memory of unsuccessful contacts with the hand and record the clearing rule alongside the instrument version. Keep the historical result alongside this new run.
3. **Make two copies of each of the eight studios at the join.** Give the first set the ordinary world's next impression. Give the second set the next impression from B with its sea clock released. From the second look onward both sets receive the very same ordinary tape. Archive both candidate first impressions and their difference. If the alternatives coincide, record a null intervention.
4. **Deal the first look too.** Append A or B for the source of that impression. Sort the sixteen continuations by the parity of all four letters. Each packet now contains every complete studio once, four copies of each first look and the same future. Every choice of three letters has the same distribution in both packets. Only the assignment of light to studios differs.

In the even packet AAA sees A first. In the odd packet it sees B. ABB does the same. For BAA the assignment reverses. If $R_n^A$ and $R_n^B$ are the original eight-studio sums with the first look fixed, the new difference of packet means is

$$
\overline Y_{\mathrm{even}}-\overline Y_{\mathrm{odd}}=(R_n^A-R_n^B)/8.
$$

**At the join the packets contain identical sets of complete working studios.** Can the way we distribute one impression leave a trace in the paint? Compute the difference both ways, directly from the packets and by subtracting the two eight-studio sums. Keep the change in each individual picture even if the means coincide. At later dates the studios given B first have had to cross back to the ordinary sea. A separate continuation entirely from B can test sensitivity to that crossing.

As a control, draw the first look afresh, independently of the studio. Evaluate both draws with equal weight for every studio in each packet. The two distributions must now coincide exactly. We can do this with the same sixteen records. Also feed the A impression to both copies in a separate replay to catch unintended differences in execution.

Stop the first run after one exposure in each studio. Inspect the first change in delivery and pickup separately, signed net material, free oil, [linear reflectance](site/paint.js), continuous colour just before rounding, and stored RGB. Save work, position, pressure and unsuccessful contacts. A recorded miss can include a sub-resolution transfer. Keep the physical quantities. Compare at common exposure boundaries even when the hands choose different numbers of strokes.

Then exploit the identity $R_n=\sum_{j=1}^{n}(R_j-R_{j-1})$. Record the increments before summing. A painted seam might keep being made and unmade while its final contribution is small. If the signal first appears at byte conversion, say so. If it precedes conversion, replay that interval with the same proposed actions where feasible to separate the decisions of the hand from the response of the material.

### Fix the readings before running

Use 640 × 420 views and the 384 × 252 contact grid for continuity with the [brush recordings](docs/remember.md#where-to-find-a-reading). This fixes the supply of labour at 1,536 brushes. A repeat in the [gallery frame](docs/common.md#which-canvas) with 1,440 brushes would also change what the painter sees. Give it its own controls and measurements. The following 50 × 30 rectangles start at the indicated top-left display pixel. They extend the [earlier passages](experiments/soundings/passages.cjs). They belong exclusively to the observer.

| Seat | First passage | Second passage | Comparison |
| --- | --- | --- | --- |
| Firline | Opening among the firs (158, 106) | Cloud beside the crown (230, 113) | Sea (388, 259) |
| Monkey’s birthday | Crown (441, 81) | Sea (129, 287) | Sand (421, 338) |
| The Ledge Below | Foot of the rock (451, 167) | Breaking surf (502, 184) | Fold (159, 277) |

Use the same sea intervention on all three first. Save every corner at exposures 0, 1, 15, 60, 150, 450, 900, 1,800, 4,500 and 9,000. Begin at the ledge. Require an untouched continuation to agree with its reassembled copy, a duplicate-origin exchange to give zero contrast, independent mutable state, matching input receipts and balanced books for every pigment and the oil. Stop on a failed control. Save runtime, instrument, revision and film digests. Keep historical receipts intact.

Report all dates, all windows, their complements and the whole surface. Give the RMS of $R_n$, its signed component along $d$, the remainder perpendicular to $d$ and the scale of $d$ itself. Where $d=0$ the projection is undefined. Keep the vector. The other seats and dates check our choice of a favourite passage. Repeated readings within a morning are dependent.

**The first deliverable** is a figure that lets us withhold any one studio, predict it, uncover it and inspect the error in place. At each corner the error has the same norm. What lies under it changes. Show the seven inputs and the arithmetic before offering any magnification. Mark impossible colours when displaying the prediction. Regroup those same eight paintings into packets. Only then introduce the second possible first look. The painter receives no labels in any of these deals.

## What the figure entitles us to ask

The eighth studio tests whether the origins have a joint consequence for one reading. It cannot settle whether a history is still recoverable. Keep three questions separate throughout the paper.

| Question | Evidence to collect |
| --- | --- |
| Where did the material go? | Tagged mass, signed exchanges, stock and losses |
| What became of the feature? | A line, a direction of travel, a fixed projection, a relation between motions |
| What can still be elicited? | A permitted continuation, its cost and a reading that separates the preparations |

For a common evolution $E_t$, an observer $O$ and a family of permitted continuations, try

$$
D_B(t)=\sup_{a\in\mathcal A_B} d_O\bigl(O(aE_t x),O(aE_t y)\bigr).
$$

Use the same rule in both rooms. A rule may adapt to what it can actually observe. Charge its work in both rooms, including destructive tests. Specify what the observer can retain. A successful experiment supplies a lower bound. Failure to find one in a finite menu gives no general upper bound.

For this question take the mixing time to be the infimum of times $t$ for which $D_B(u)\le\varepsilon$ for every $u\ge t$. Allow infinity. A ten-minute tape can give us the last successful test on that tape. It cannot certify the rest of the morning.

**Who pays for waiting?** If we can prefix any test by a free common wait, the best available distinction can only decrease with time. We could have waited and performed the later test. If a wait of length $s$ costs $c(s)$, the corresponding comparison is $D_B(t+s)\le D_{B+c(s)}(t)$, provided those prefixed tests are allowed. An immediate pressure reading can become more informative while the opportunity to run the best test is running out.

### Three short arguments to develop

- **Oil.** Start with [the exact pressure window](formal/Return.lean). For initially saturated specimens let $(l,r)$ be the interval in which one press can lift paint from just one specimen. If we can spend up to $b$ seconds waiting before a single press, the opportunity exists at time $t$ precisely when $t+b>l$ and $t<r$. Test the strict endpoints and a discrete contact clock. Each destructive pressure test gets a fresh pair.
- **Water.** In [Study II](site/studies/column.js) the extra mode contributes a factor proportional to $e^{-9\tau}-e^{-25\tau}$ in the mean. It peaks at $\log(25/9)/16$ in dimensionless time. Derive the two crossings for a positive threshold below the peak and ask whether a permitted reading falls between them. Keep the [isolated face theorem](formal/Face.lean) separate from the evolving basin. The gallery never injects the fifth mode. Compare this depth mean with the [signed surface windows](formal/Windows.lean) used in the draft. Specify the gauge resolution before passing a reading into a normalized memory.
- **Light.** In [Sluggish light](docs/sluggish.md) change the angular aperture and ask when half the recorded return from each path has arrived. Keep the entrance plane, losses and observation horizon explicit. Use the section's artificial travel clock only here. In [The unseen ridge](docs/ridge.md) the useful scale of a measurement changes which part of the same weather is easiest to detect.

Prove the cancellation once for a finite set of binary choices. Flipping any omitted choice pairs the two packets without changing a reading that ignores that choice. Use it for two, three and four choices. Prove the sharp scalar bound and the waiting argument in small Lean modules independent of the renderer. Check the integer sums in JavaScript against the archive.

Keep the [comparison language](docs/compare.md) as the place to vary allowed actions, readings and costs. Compare memory weighted by travel, delivery and pickup on a fixed contact history first. Then let each memory influence the next load and record where the histories part. Compare the gallery hand with its declared parent `plain` on the same impressions. Both can move paint. Only one lets the distance travelled on a miss influence a later mixture.

Read [Danckwerts on incomplete mixing](https://www.sciencedirect.com/science/article/pii/0009250958800408) and [Zwietering on continuous flow](https://www.sciencedirect.com/science/article/pii/0009250959800683) alongside the oil experiments. Ask what a distribution of residence times leaves undecided about encounters. A distribution of oil ages would require additional bookkeeping here.

## The last figure · One wind

Return to Firline with just two letters. Record two mornings A and B with the same seat, sun and materials and different wind histories. Take the branches from the first letter and the cloudy atmosphere from the second. Deal AA and BB together, AB and BA together. Each branch history and each atmosphere appears once on each side. In one packet the trees have felt the wind we see moving the clouds. In the other they meet that weather for the first time when we make the picture.

Specify which history supplies the rest of the world and keep that rule fixed. Recompute shadows, reflections and light for each pairing. Check AA and BB against their uninterrupted mornings. A difference here might come from a single shadow. To ask about timing, record spare time at both ends and repeat at predetermined positive and negative offsets. Include a joint time shift and individual motion controls. Measure the natural lag before attributing any significance to synchrony.

Here I would bring in Weyl. For an irrational turn $\alpha$, the points $z_j=e^{2\pi i j\alpha}$ fill the circle uniformly in the limit. Yet $z_{j+k}\overline{z_j}=e^{2\pi i k\alpha}$ on every single trial. Give me two readings at a known interval and I can recover the turn over that interval from any starting place. What could play the part of that second reading in a painting?

First ask whether a relation can be recovered from the light at all. Track it through the intended colour, the [last attempt and the oil](docs/bundle.md). Vary one allowance at a time. Give unbriefed visitors the paintings alone. Keep the [short diaries](docs/sittings/looks.md) separate from any later question about which motions belong together. A reader with earlier frames in context can compare them again. Keep model reports and human testimony distinct.

I want the last figure to leave room for a disappointing answer. The same wind may be demonstrable in the calculation and entirely lost to the visitor. Finding where we lost it would be a result.

## Check the historical arithmetic

Run the [reader](experiments/paper/reunion-report.mjs) from the repository root with Node 24.

```sh
node experiments/paper/reunion-report.mjs --saved
node experiments/paper/reunion-report.mjs --saved --omit ABA
```

The first run compares AAA with BBB. The second exchanges just the kits and compares ABA with BAB. Try any of the eight labels. Each line gives the predicted and observed local projection, the two packet gaps and the alternating dot products inside the window, over the whole film and outside the window. At sixty seconds the local dot product is 59,643. Divide its magnitude by $8\times982614$ for the best worst scalar error and by $\sqrt{1620\times982614}$ for the projected RGB bound.

Here is why the old averages suffice. In the difference between opposite corners all pair terms cancel. With signs $x,y,z$ for the chosen studio, that difference along the opening axis is

$$
x C + y K + z H + xyz S_n/4.
$$

Subtract $xyz S_n$ to get the prediction relative to the opposite corner. The calculation first recovers integer dot products from byte differences. The denominator for an edge mean is four times the opening squared length.

This reconstructs a comparison from aggregates that already include the eighth observation. They cannot give us each of the eight individual pictures. For an actual omission, [record a new exchange](docs/reunion.md#repeat-the-sitting). The same reader can then form a signed prediction at every site before reading the held film at the test date.
