# When is a mixture mixed?

*Experiments with water, light and oil*

Working paper · 31 December 2026

[Red Sky](README.md) · [Plan of the paper](MIXING-PLAN.md) · [Deal the paintings](https://protonk.github.io/redsky/studies/eighth.html) · [Check the exchange](docs/eighth.md#repeat-the-sitting) · [Brush readings](docs/remember.md#check-the-deal-from-the-archived-readings)

## The eighth studio

Two painters have spent a minute at [The Ledge Below](https://protonk.github.io/redsky/the-ledge/). One saw the sea move. For the other we held the sea and wash still. Now give both the same morning.

**What can happen in the first fifteenth of a second they spend together?**

![The Ledge Below in oil at the end of the ordinary minute](site/studies/plates/eighth.png)

Call the ordinary past A and the held past B. At the join take the canvas from one studio, the kit from either, and the hand from either. The kit includes the paint on the hairs. The hand includes what a brush still remembers of a stroke that failed. We have eight working studios. Give every one of them the same next impression.

[Leave AAA face down.](https://protonk.github.io/redsky/studies/eighth.html) You can use anything you like about the canvas and kit together, the kit and hand together, the hand and canvas together. Add the three answers. If that is enough, the seven pictures in front of you force the eighth.

$$
\widehat Y_{AAA}=Y_{BAA}+Y_{ABA}+Y_{AAB}+Y_{BBB}-Y_{BBA}-Y_{BAB}-Y_{ABB}.
$$

Take any term that ignores the hand. In the error, observed minus predicted, every occurrence of that term has a twin with the last letter reversed and the opposite sign. The same [cancellation](formal/Packets.lean) works for either of the other letters. At the join we can predict every colour exactly. We started with only two different canvases.

Uncover AAA. Choose **Largest difference here** at the foot of the rock. In the seven pictures there was enough evidence to predict a very pale place, $(236,237,241)$. What we find there is $(185,172,153)$.

**Nobody touched that place in AAA.**

In BBA, brush 852 put down 34.00 nL and picked up 6.31 nL. A patch of the held canvas darkened from $(204,198,189)$ to $(153,133,101)$. None of the other seven studios touched it on this look. We had to subtract BBA. Its darkening supplied precisely the light we expected to find in AAA.

That place was chosen after opening the card. The rectangle was fixed before we began. Across its 540 sites the error is 6.486 RGB counts RMS. Across the whole film it is 0.932. Exchanging the missing card can reverse every sign while leaving both sizes alone. A large number at a single place tells us little about what a visitor could see.

### Deal the first look too

Sort the studios into two packets by counting the Bs. Each packet has every possible pairing of canvas and kit once. The same holds for the other two pairs. The difference of the mean pictures, even minus odd, is a quarter of the error we just made.

Make two copies of each studio. We now have two first looks to offer. A is the next impression from the ordinary sea. B is the next impression from the held sea with its clock released. Append a fourth letter for the look and count the Bs again. This time each packet has **every working studio once**. Only the assignment of the first look differs. From the second look onward all sixteen receive the same ordinary light.

The two means already differ after one impression. At the foot of the rock their separation is 0.703 counts RMS. At the fold it is zero. A minute later it is 2.885 at the foot and 0.274 at the fold. In the [field notes](docs/eighth.md) we follow the change through delivery, pickup and linear reflectance before any rounding. Giving each studio both possible looks with equal weight in each packet makes the distinction disappear exactly.

The rock was where we first thought to look. Over the whole painting, [Monkey’s birthday](docs/eighth.md#three-seats) gives us the smallest separation on that first look. Ten minutes later it gives us the largest. After the first impression the rooms given B have had to cross back to the ordinary sea. The later differences include that crossing.

This is a joint consequence of the choices we made. It could have arisen from a sequence of perfectly ordinary encounters. To ask how long a history can still be elicited we must say what we are allowed to do next, what we can read and [who pays for waiting](docs/waiting.md).

## When does the brush forget?

Four and two-fifths seconds into [a recording of The Ledge Below](docs/remember.md#the-plates), brush 618 can finally afford to start at $(338,103)$. Its present aim, in red, green and blue, is $(164,122,69)$. What else can enter the request?

![The Ledge Below at sixteen seconds under the gallery hand](docs/stills/remember/the-ledge/gallery.png)

*The Ledge Below, sixteen seconds. The brush worked near the boundary of the ochre rock and the dark growth on the right. The pool lies well to its left.*

For these experiments we used instrument 11 at 640 × 420 pixels. The studio has 1,536 brushes. The same painter works with 1,440 brushes in the wider [public frame](docs/common.md#which-canvas). All the encounters below belong to the recorded frame.

The painter gets fifteen looks a second. Between them, the brushes can work, travel, have their loads attended to, or wait. When a brush tries to move paint and too little changes hands to register, it remembers the colour it was trying to apply. At its next service that memory has a quarter share in the request. With an empty memory the brush uses its present aim.

Here are the last three misses before the request. Each cost one millimetre of work in contact. The coordinates belong to a $384 \times 252$ array of square millimetres, counted from the lower left.

| Look | Place | Intended colour | What happens next |
| ---: | --- | --- | --- |
| 63 | 336, 105 | 172, 130, 75 | The stroke continues |
| 63 | 336, 104 | 168, 126, 72 | The brush accepts service on look 64 |
| 64 | 343, 95 | 51, 45, 20 | Its next service comes on look 66 |

The gallery brush remembers just the last, dark colour. The two lighter colours have already had their say. The brush requests $(135.75,102.75,56.75)$. It priced this start on looks 64 and 65 too. Neither inquiry spent the memory.

Suppose instead that **a request leaves the memory intact until the brush moves paint**. All three misses now have a say. For the moment we will keep the actual contacts and their dates fixed. We can ask what another rule would have proposed at this service without needing the brush to find its way back here.

### A current as a measure

The gallery weights each miss by the distance travelled by the brush. For an experiment, let the water keep the account. Put a gauge at one fixed place in the pool and measure the component $v$ of surface velocity normal to a cell face. Give every miss in one look the same weight. Try each of three readings over that look $I$, made up of four solver steps $I_j$.

$$
F = \left|\int_I v\,dt\right|,
\qquad P = \sum_j \left|\int_{I_j}v\,dt\right|,
\qquad S = \int_I |v|\,dt .
$$

The triangle inequality gives $F\le P\le S$. We lose $S-P$ to cancellation inside individual steps and $P-F$ to cancellation between steps. All three are lengths. A particle leaving the gauge could encounter quite different velocities.

| Look | Absolute net $F$ | Sum over steps $P$ | Both directions $S$ |
| ---: | ---: | ---: | ---: |
| 63 | 18.32 nm | 181.56 nm | 191.77 nm |
| 64 | 679.81 nm | 679.81 nm | 679.81 nm |

Count the first row twice. With $F$, the two light colours together get 5.11% of the memory. With $S$ they get 36.07%. After allowing the present aim its three quarters, the **red request** is 137.27 with $F$, 146.11 with $P$ and 146.48 with $S$. Most of the difference was available from the four signed steps alone. We chose this service after measuring the differences. It gave the largest gap at this seat.

The gauge has no special relation to the places where this brush worked. In these trials it can give weight to a miss anywhere in the picture. The light falling on all the brushes is unchanged. One extra number per look crosses into the experimental studio. The gallery has no such connection.

### Deal the four requests

Take the red channel at brush 618. Cross two ways of measuring the water with two occasions for forgetting.

| Clear the register | Absolute net | Both directions |
| --- | ---: | ---: |
| At service | 135.75 | 135.75 |
| At transfer | 137.27 | 146.48 |

Give one reader the diagonal starting at the upper left and another reader the opposite diagonal. Each receives both ways of measuring the water and both occasions for forgetting, once each. They even get the same three misses. Yet the first packet asks for **4.60 counts more red** on average, calculated before rounding the entries.

Only the pairing changed. This is the smallest version of [the deal with eight studios](MIXING-PLAN.md#deal-the-same-eight-pictures-again). Here we can see exactly where the choices met.

### What can a reading change?

For one channel, write $u$ for the current aim, $\lambda$ for the memory share and $x,y$ for the mean colours of two looks still represented in memory. Let $A,B$ be their respective total weights, including the number of contacts. For $A+B>0$ the request is

$$
R(A,B)=(1-\lambda)u+\lambda\frac{Ax+By}{A+B}.
$$

For a second measurement with $C+D>0$, subtraction gives

$$
R(A,B)-R(C,D)=
\lambda (x-y)\frac{AD-BC}{(A+B)(C+D)}.
$$

Two things must coincide for a nonzero share to matter here. The looks must disagree in colour and the measures must disagree in relative weight. A common positive multiplier disappears. In particular, if all the remembered misses come from **one look**, every positive reading of the water gives exactly the same request as counting the misses. This holds however long the brush waits before using the memory. [Offers.lean](formal/Offers.lean) proves these claims over the reals.

We listened to every accepted service in the first sixteen seconds of each recording. The same gallery history went to three sets of registers. One cleared at service, one at the next detectable transfer by that brush, and one never cleared. At each service we compared the two proposals using $F$ and $S$. We counted a gap if any channel differed by at least half a colour count on a scale of 255.

| Clear the memory | Services with a reading | Of these, with multiple looks | Gaps of at least half a count |
| --- | ---: | ---: | ---: |
| At service | 127,566 | 0 | 0 |
| At transfer | 123,993 | 44,020 | 330 |
| Never | 473,941 | 453,098 | 42 |

The middle rule made a distinction available at 330 services. Keeping the whole past gave it fewer opportunities to matter at that scale. Many services can consult the same memory. The rows describe three particular mornings, and the half count is a reporting choice. A smaller change could still send a brush to a different well.

### What did the brush buy?

We took the two requests at each of those 330 services to the actual paint box, just before the brush paid. At 228 of them the box offered exactly the same thing twice. At 56 it offered a different recipe for the same price. At the other 46 even the price changed. We are still listening to the gallery history. The brush might have had to wait for a more expensive service.

Go back to brush 618 on look 66. This time **let just that one request through**. Give one copy of the studio the request from $F$, the other the request from $S$, using the three misses in each. From the next decision onwards both use the gallery rule.

Both brushes pay 63 milliseconds. Both wipe into well 121. One draws three parts from well 124 to one from 125. The other draws one part from 124 to three from 125. They touch the canvas at $(338,103)$.

Neither gives up or takes up any paint.

By the end of that look the two canvases already differ in the amount of mobile pigment or oil. The largest difference in a single constituent, about $4.47\times10^{-9}$ of a coat, is at $(120,121)$. Brush **734** worked there. It drew from the same box. Every stored colour still agrees.

On look 67 a single site differs in colour. Brush 618 has taken a little more paint without wiping. It leaves $(133,99,65)$ in one studio and $(136,102,67)$ in the other. That happened at $(343,96)$, **one millimetre from the dark miss**. The dark place itself is still $(48,48,45)$ in both.

By look 240 we can distinguish 23,040 sites by diffuse RGB. We chose this request for its unusually large gap. Looking at the [two plates](docs/sittings/service.md#one-request) I would have trouble identifying which well supplied the larger share.

### The price of a colour

The brush can also buy the right to go on with the paint already on its hairs. A service of this kind costs eight milliseconds. Two different memories can both recommend it. The gallery brush spends either memory at that instant, without drawing a drop.

Put the current aim at the origin. Write $L$ for the colour of the load relative to the aim and $M$ for the remembered colour relative to it. The box weights squared differences in red, green and blue by $0.9,1.2,1$. In that inner product the quarter share brings the request closer to the load exactly when

$$
\langle L,M\rangle > \tfrac18\langle M,M\rangle.
$$

For a memory distinct from the aim, the load's projection along the line from aim to memory must lie beyond the midpoint between the two requests. [The calculation](formal/Offers.lean) concerns distance. To keep a load, the brush must have enough paint left and be close enough in absolute terms.

Count the first request with a nonempty memory, including the requests the brush cannot afford. Hold its destination, paint and time fixed and price the start twice. On the gallery histories the quarter share made **4,506** starts affordable and put **1,804** out of reach. Keeping the load explains only 1,553 of those 4,506 gains. The brush could also save a wipe or dispense with a second well. We repeated the test on [histories made without the quarter share](docs/sittings/service.md#the-first-price). The imbalance held at all three seats.

Does the extra start help? We tried [changing the share for one service](docs/sittings/starts.md) at a time. In 45 of the trials only the brush with the share could afford the first start. A second later, measured against the common aim across the whole film, it was closer in 14 cases and further away in 24. Seven were ties. The chance to paint and the chance to make a correction can come apart.

### A difficulty at zero

An empty register leaves the request at $u$. That gives a zero reading powers an arbitrarily small positive reading lacks.

Take an unforced column of water at fixed depth. In the three-mode solution the normal surface velocity at dimensionless time $s$ is

$$
v(s)=a e^{-s}+(b+3q)e^{-9s}+5q e^{-25s}.
$$

[Windows.lean](formal/Windows.lean) shows that three signed averages over equal widths at distinct starts determine the profile. For any two such starts we can choose a moving profile that gives the same readings as still water. We used [the construction](docs/coasts.md#two-readings-of-still-water) twice at a depth of 44.59 mm.

The first profile gives zero over each of the first two solver steps. By the time the painter looks, the net is already **20.94 µm**. We chose the second profile to give zero over each of the first two *looks*.

| Look | Exact net | Computed absolute net | Both directions |
| ---: | ---: | ---: | ---: |
| 1 | 0 | $1.61\times10^{-20}$ m | 26.90 µm |
| 2 | 0 | $2.96\times10^{-20}$ m | 11.29 µm |
| 3 | positive | 37.41 µm | 37.41 µm |

Now give a brush the exact zeros for the first two looks, then unit weight forever. Give its twin the computed remainders, then the same units. Both clear at service. On all three tapes the remainders produced the same recorded surfaces as counting misses throughout. The exact zeros changed the paint by the second look in all three. The error in the current was exceedingly small. The difference between having a reading and having none was a quarter of the difference between two colours.

These were prescribed weights. The gallery pools receive wind and pressure impulses and have $q=0$ throughout. They supply neither the isolated release nor the exact zeros.

### Let the request choose the next contact

We let each rule work from the same prepared studio on the same recorded light. The painter could now choose different mixtures, spend its time differently and encounter a canvas of its own making. The entries give the first look at which the mobile paint differed for $F$ and $S$, and the number of sites with different stored diffuse RGB at the end, out of 96,768.

| Painting | Clear at service, first difference | Sites | Clear at transfer, first difference | Sites |
| --- | ---: | ---: | ---: | ---: |
| Firline | none | 0 | 51 | 11,064 |
| Monkey’s birthday | none | 0 | 14 | 24,907 |
| The Ledge Below | none | 0 | 17 | 37,846 |

There is no reason to expect those thousands of differences to tell a visitor which way the current ran. Even the first change in the oil occurs before the service we reconstructed at the ledge. In this experiment the two studios are already different when look 66 comes around.

We can take the gauge away. Restore the gallery's own measure, the distance each brush travels in contact. Compare clearing at service with clearing at transfer. [The paired plates](docs/remember.md#the-plates) show that comparison. At the ledge I can follow the pale band along the pool in both. I need to switch between the plates to see several small orange marks change in the dark growth.

On the transfer rule at the ledge, **35,235 transfers** cleared a nonempty memory. Eight took place at any of the sites whose misses the brush still remembered. In 12,286 cases the brush only picked up paint, beyond the immediate neighbourhood of every one of those sites.

How often could it have gone back? The place has a memory too. It records the attempt, the intended and observed colours and how much harder to press next time. It usually asks for a wait. In only **52** of those 35,235 cases did even one remembered place have a positive score and remain unvisited when the brush came to work on a later look before erasure. Travel time and the choice of a starting place could rule out some of those 52 as well.

The brush can forget a colour while the place still remembers the attempt. The place can refuse paint while the brush carries the consequence of its refusal a millimetre away.

**What should count as finishing the work of a missed contact?**

### Borrow a stranger’s colour

In [three shorter passages](docs/compare.md#three-weights-for-a-colour) we let each brush count the millimetres it travelled, the paint it gave or the paint it took. The same three registers listened in silence before we let each influence a load. All three choices changed the film by the second look. Did any of the changes help?

On the ledge, brush 146 and brush 148 remember colours equally far from 146’s next aim, on opposite sides. Either request buys the same stroke for 43 milliseconds. The recipes differ. Using its own memory leaves brush 146 closer to the intended colours along the stroke. The place it missed gains nothing.

We found [twenty-four such matches in distance and price](docs/sittings/stranger.md). Seven changed the load. Only two of those seven also delivered a measurable amount on the stroke. One favoured the brush’s own memory at the receiving places, one the stranger’s. At the missed places all twenty-four tied at each of the three readings. That is as far as these visits take us.
