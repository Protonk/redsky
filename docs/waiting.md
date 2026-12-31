# When can we still ask?

[When is a mixture mixed?](https://github.com/Protonk/paddlewheel/blob/main/MIXING.md) · [The argument in Lean](../lean/RedSky/Observation/Waiting.lean) · [Repeat the two window tests](../checks/opportunity.mjs)

At the start, a clean brush pressed down at any pressure gives the same answer on two deposits of rose madder. Wait a minute and try a pressure of 0.10. Only one gives up paint.

Which was the better time to arrive?

## Who pays for waiting?

Let $S(t,B)$ contain the distances between the two readings we can elicit at time $t$ with a budget $B$. Use the same rule in both rooms, charge it in each, and specify which observations it can retain. A rule can act on the measurement it actually gets. If the observer can always do nothing, include that choice. Suppose these sets are nonempty and bounded above. Write $D_B(t)=\sup S(t,B)$.

If we can begin at $t$, wait for $s$, then run any later test with exactly the same opportunities for observation, we have

$$
S(t+s,B)\subseteq S(t,B+c(s)),\qquad D_B(t+s)\le D_{B+c(s)}(t).
$$

With a free wait, arriving earlier is always at least as good. A particular immediate test can still improve. The [proof](../lean/RedSky/Observation/Waiting.lean) assumes the inclusion. A deadline, a change of instrument or a rule that forgets an earlier reading may make it fail.

One successful test gives a lower bound on $D_B$. A last success in a finite recording cannot establish a time after which **every** permitted reading stays below a threshold. We would need control of the entire future for that.

## Oil

[Give Dido a fixed pressure](https://github.com/Protonk/paddlewheel/blob/main/MIXING.md#how-much-time-shall-we-buy) and try to win a point with 42.016 seconds. Then let her choose the pressure. The [sampler](https://github.com/Protonk/paddlewheel/blob/main/experiments/paper/press.mjs) keeps a separate receipt for each coat.

Prepare two fresh one-coat [deposits](https://github.com/Protonk/paddlewheel/blob/main/experiments/paper/afterimage.mjs) for each press. One has rested for sixty seconds longer. At the common start both are saturated for pickup. For mobile volume $h$, binding rate $k$, setting cutoff $c$ and initial free oil $a<b$, [the pressure theorem](../lean/RedSky/Oil/Return.lean) gives the open interval

$$
l=\log(a/(0.35h))/k,\qquad r=\log(b/c)/k.
$$

A pressure lifting paint from just the younger specimen exists between **41.367231** and **903.627363** seconds, excluding both ends. These are rounded figures. The threshold at the left still agrees and at the right both have set. The pressure may depend on the test date.

Reserve a clean sampler and the [0.016 seconds](../site/lib/observation/card.js) each card costs in its room. Allow up to $w$ more seconds to wait. A single test remains possible precisely when $t+w>l$ and $t<r$. On a clock of step $p$ starting now, take the first nonnegative integer $j$ with $t+jp>l$. Check $jp\le w$ and $t+jp<r$. Starting at zero and testing on fifteenths of a second gives tick 621, at 41.4 seconds. A window lying entirely between ticks can be missed.

## Water

Take the extra mode of [Study II](../site/studies/column.js) with initial layer contrast 0.12 m/s. Follow just the isolated decay. The absolute change in depth mean is

$$
M(\tau)=\frac{2|q|}{\pi}\left(e^{-9\tau}-e^{-25\tau}\right).
$$

The derivative has the sign of $25-9e^{16\tau}$. The mean starts at zero, reaches its sole maximum at $\log(25/9)/16$ and tends back to zero. For any positive threshold below that peak there is one crossing on either side. Equivalently solve $z^9(1-z^{16})=\pi\varepsilon/(2|q|)$ on either side of the maximum, with $z=e^{-\tau}$.

Take a gauge that registers a difference strictly above 0.001 m/s. Bisection gives dimensionless times **0.00292415** and **0.34530980**. At intervals of 0.01 we get readings 1 through 34. At intervals of 0.5 we get none. This is a depth mean. The [signed surface averages](../lean/RedSky/Water/Windows.lean) use another observer. These numbers concern neither an evolving basin nor a gallery run, which starts without the fifth mode. No reading has been passed into a brush memory.

## Light

In [Sluggish light](sluggish.md#looking-through-two-openings) admit fifty seconds of fog light from 20 cm above the water. Use the artificial speed of 1.25 mm/s in air only for this section. Count the upward crossings over the ridge in a strip 10 cm wide. Take half of each path's own recorded twenty-minute total, with all three bands weighted equally.

| Angle from vertical | Reflected in air | Came up through water |
| --- | ---: | ---: |
| 0–22.5° | 187.5 s | 256.25 s |
| 22.5–67.5° | 268.75 s | 256.25 s |
| 67.5–90° | 537.5 s | 262.5 s |

At grazing angles, a near-vertical arrival at the stone can return along a slant. The reflected sky must travel the long slant in air. Changing the opening reverses the order of the two half arrivals. Energy can escape through the sides and top, be absorbed in water or stone, or remain in flight. Extending the horizon could change both denominators. These times say nothing about when a visitor notices a colour.

Run `node checks/opportunity.mjs`, `node checks/card.mjs` and `node experiments/studies/aperture.mjs` from the root with Node 24. The first uses strict endpoint examples and checks real contacts on ticks either side of each crossing. The last also reports the hollow and the full width.
