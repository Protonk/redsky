# A quantity of something with a history

*Plan for remaking [When is a mixture mixed?](MIXING.md) · 31 December 2026*

[The brief for A play of light](A-PLAY-OF-LIGHT-BRIEF.md) · [The earlier experimental plan](MIXING-PLAN.md) · [The eight studios](docs/eighth.md)

I would like to be able to put a finger on three sixteenths of a measure of blue in the last pages of this paper and follow it all the way back to the first page. There will be some more blue beside it. Accounting for the difference between the two is going to take most of the book.

## The commission

Make a little *Landfall* for mixing. Give Sol and Luna a place to do mathematics in which a difficult question about a brush can become an easy question about a pair of fractions, a stretch of coloured paper or two walks on a circle. Give them a way back to the brush.

Our elementary object is **a quantity of something with a history**.

The first history belongs to the material. For the second I would try following the hand. A brush can carry some of the paint it met. It can also carry news of an encounter at which it picked up nothing. Either can enter a later mixture. Let the two histories part on the first page and come together again on the last.

I would be pleased if we took a page of Luna’s for a page of Astra’s, much as one might take a painting by a pupil of Vermeer for a Vermeer. The light in the room, the preparation of the ground, the examples left lying about and the company in which the work gets done are all things we can do something about. We have a workshop to make, some mathematics to do and an opportunity to teach it.

The measure of the paper is what its readers can subsequently work out. New results about the motion of fluids can wait.

## The first sheet

Keep [the opening walk in *Landfall*](https://github.com/Protonk/landfall/blob/0ae637a90ae33828bc557e74b4085e2343cd1427/papers/book/introduction.md). Twenty-four marks, departure at four, two forward steps, once past zero, arrival at eight. Give Eve a palette with a well at each mark.

**Eve leaves half the paint behind.**

Number the wells from zero to twenty-three. Each holds one measure. Well four holds blue paint. The others hold clear medium. In this first arithmetic volumes add and blue is a conserved constituent. We can measure its fraction exactly. A move of length $a$ sends half of every well to the well $a$ places ahead, all at once. Stir each well thoroughly after the move. The portion that takes both steps makes the old walk. We keep the paths in a book. Eve cannot inspect a path in the paint.

Give the reader four little counters cut from one blue square. A zero means stay, a one means go. Read from left to right in time.

| Eve’s steps | 00 | 10 | 01 | 11 |
| --- | ---: | ---: | ---: | ---: |
| 14 then 14 | 4 | 18 | 18 | 8 |
| 13 then 15 | 4 | 17 | 19 | 8 |
| 15 then 13 | 4 | 19 | 17 | 8 |

Each entry locates a quarter of the original blue. At eighteen in the first row two different histories occupy the same well. A strip covering seventeen through nineteen collects half the blue in every row. A strip covering eighteen alone can tell the first row from the others.

Keep the last two rows open side by side. **At the end the contents of every well agree.** Between the two moves Dido read the fraction of blue in seventeen without removing any paint. Her two possible slips say $1/2$ and $0$. On each run give the slip to the hand. We will need the zero.

At the end draw three quarters of a measure from seventeen onto a clean brush. Either way the brush has $3/16$ of the original blue. In one history that blue travelled on the first step. In the other it travelled on the second. Leave room on the brush for another quarter.

## Make it easy to change coordinates

Take [*Descend in one coordinate and evaluate in another*](https://github.com/Protonk/landfall/blob/0ae637a90ae33828bc557e74b4085e2343cd1427/papers/there-and-back-again/THERE-AND-BACK-AGAIN.md#54-descend-in-one-coordinate-and-evaluate-in-another) as an instruction to the authors. The same piece of work should fit on several kinds of paper. A reader who has learned one of them has a way into the others.

| What we keep | What becomes cheap | What to watch when changing paper |
| --- | --- | --- |
| Amounts of the constituents and total volume | Pour, split, combine, price the next stroke | A proportion alone loses the size of the batch. |
| A word of stays and moves with an amount beside it | Follow a portion, extend its journey, collect all the paths to one place | Adding amounts at a destination can erase the order of their arrivals. |
| A table with origins down the side and destinations across the top | Count what left, what arrived and how much came from each well | The two margins can survive a change in who went where. |
| A pair of journeys in the same sitting | Count meetings, separations and returns | Two journeys drawn from different sittings can give a different answer. |
| Sums and signed differences on coloured strips | Change the scale of a reading, find a surviving edge | Keep the differences if we want to put the strips back together. |
| A wave on the circle | Repeat a move a thousand times, find a stripe that survives | Amplitude alone loses the position of the stripe. |
| A price and a set of permitted next moves | Decide what can still be elicited | The reader must be able to afford the experiment in either room. |

Keep a sheet with the same portions identified in each drawing. Work a change of coordinates in both directions. Where the return trip fails, put two possible originals beside the common reading. Then find a question for which the cheaper reading was quite sufficient.

## Six papers under one cover

Keep one manuscript with six short papers that share the first sheet. Each should leave behind a calculation the next can borrow. The proposed readings at the wells below are worked examples for that manuscript. The gallery measurements have their own records.

### I · Leave half behind

Begin with the first sheet. Give Eve two parts blue and three parts white, then give her twice the recipe. The fraction $2/5$ settles the proportion in both lots. Only one lot will cover a board requiring seven measures. Give the wells unequal amounts next. Averages now have to answer for the volumes behind them.

Keep an account of the blue in each place and a second account of the total volume. Let a wipe take some of each out of circulation. Find them in the rag. On a fixed list of moves, joining all the pieces descended from a single well must recover the starting amount, including anything in the rag.

Give Dido a single speck of blue and its last address. In the first row she can tell whether it moved exactly once. Sometimes she cannot tell on which step it moved. Colour the four words according to the answer we want. She can always read the answer from the address precisely when all words ending together have the same colour. Let the reader make a colouring that survives two moves and fails on the third.

The first piece of machinery to build is a little reader that can run the well arithmetic two ways, by enumerating words and by moving amounts. It should also accept an unfinished word and carry on from it. Check the two accounts exactly on small rational examples. [Transport.lean](formal/Transport.lean) already gives us a language for directed fractions, retention and conservation.

### II · A striped pail

Colour the even wells white and the odd wells black. Count blue on white less blue on black. Two moves of fourteen leave the reading at one. Either odd step takes it to zero. We have just used a wave to do with one number what we did before with twenty-four.

Now let the step be any fraction $\alpha$ of a circle. Choose an integer $k$ and read a unit at position $x$ turns by the mark $e^{2\pi i kx}$. Add the marks with their amounts. Leaving half behind multiplies this reading by

$$
\frac{1+e^{2\pi i k\alpha}}{2}.
$$

The reader can derive this by following one counter. The length of the multiplier is $|\cos(\pi k\alpha)|$. Keep the turn as well as the length when locating the paint. Put two moves together. Their multipliers commute, which gives the whole second and third rows of the first sheet the same ending for **any** initial filling.

Try $\alpha=\sqrt{2}-1$. Six steps come close to two and a half turns around the circle. The stripe with six repetitions loses over 95 per cent of its amplitude on the first pass. Twelve steps come very close to five whole turns. The stripe with twelve repetitions still has about 92 per cent of its amplitude after *twenty* passes. Recover $1/2$, $2/5$, $5/12$ and $12/29$ by continued fractions. Use the denominators to hunt for survivors, then settle the best surviving stripe among the ones the instrument can read.

On the continuous circle, for an irrational turn, every fixed nonconstant wave eventually dwindles below half its initial amplitude. At any proposed common date a sufficiently good return supplies a wave still above half. Develop both arguments. Then give the reader a finite choice of frequencies and obtain a date. A real brush has a profile of its own. Before using its width to stand for a sharp frequency limit, measure what it does to the stripes.

### III · Two specks

Draw two specks independently from the original blue with replacement. The chance they finish in the same well is the sum of the squares of the final blue shares. The first row gives $3/8$. The other rows give $1/4$. Merge seventeen through nineteen into one place for the purpose of counting and do the sums again.

Now give Eve a coin. At each step she either moves the entire palette’s contents forward the prescribed distance or leaves everything in place. Toss afresh on each step. One speck has exactly the same law of motion as before. Two specks of the original blue drawn in the **same** sitting finish together with certainty. Draw them from independently tossed sittings and the earlier fractions return.

Make this an everyday change of coordinates. Square the shares in each sitting, sum and then average. Average the shares first, then square and sum. Account for the gap by adding the variances of the shares at the individual wells. Give the reader the task of making the gap large while preserving every one-speck reading.

A shared destination, a meeting along the way and time spent together are three different entries. Start keeping a pair of words and mark each date at which their places agree. Let the wells empty into two layers before stirring. A shallow sampler can now distinguish arrivals a full-depth measure would combine.

### IV · Send the colour back

Dido wants the amount of blue in seventeen at the end. She puts a one there and zeros elsewhere. On the way back through a move of length $a$, replace the number at each well by the average of its number and the number $a$ places ahead. Each starting place now carries the fraction of its contents that will answer her question.

For thirteen then fifteen, the first backward pass puts halves at seventeen and two. For fifteen then thirteen it puts them at seventeen and four. One more pass in either case gives quarters at two, four, thirteen and seventeen. Dido has a stencil she can lay over *any* initial filling.

This is where to introduce

$$
\langle f,Tm\rangle=\langle T^*f,m\rangle.
$$

Eve sends material forward. Dido sends a question backwards. Even a move that completely erases a stripe admits this calculation. Have the reader try to recover the erased stripe with the same procedure.

Before Eve starts, let Dido choose where and when to take one extra reading. For the two orders of thirteen and fifteen, no measurement of the final well contents alone can settle the order. Halfway through, the sum at seventeen and nineteen is always $1/2$. Their difference is $+1/2$ or $-1/2$. Either little well alone suffices. Let the order matter to a purchase, and ask whether one purchase could serve both histories anyway.

Keep the moves prescribed through this argument. When a measurement can change the next move, draw the branches. Sending a question back through the moves on one branch tells us something precise about *that* branch. An altered first stroke may put us on another.

### V · While the paint is wet

Bring back the brush and Dido’s slip. In this exercise we have two fresh stocks, blue and clear, and can mix an exact quarter measure in any proportion. A brush with a slip fills its remaining quarter at the blue fraction on the slip. A brush without one uses the final fraction in seventeen, $1/4$.

| What the hand kept | Blue already on the hairs | Fresh blue | Blue in the full measure |
| --- | ---: | ---: | ---: |
| Seventeen after thirteen | 3/16 | 2/16 | 5/16 |
| Seventeen after fifteen | 3/16 | 0 | 3/16 |
| Slip discarded in either room | 3/16 | 1/16 | 4/16 |

**A slip saying zero is worth keeping.** The hand that kept it orders clear medium for the last quarter. The hand that lost it orders a little blue. No paint came off the palette when Dido wrote the slip. Give a recorded zero its full weight here. In the [water experiment](MIXING.md#a-difficulty-at-zero) zero can instead be the weight itself. Make both cases runnable side by side.

Here the [three misses of brush 618](MIXING.md#when-does-the-brush-forget) can do a great deal of teaching. Work out which colours are still represented when the brush pays. Move between a list of contacts, sums and weights, a mean, a request, a price and the actual charge. On a fixed history give the reader two different instruments which make exactly the same offer. Let the reader find a clearing rule under which they disagree. Use [the two-look identity](formal/Offers.lean) to tell in advance when that is possible.

Our wells can supply the exact recipe. The gallery hand requests a colour and a box of real mixtures intervenes. A different request may buy the same service. A different recipe may leave the same paint on the hairs. Let one request through and follow the two histories until the first place they part in material and the first place they part in colour. Give [another brush’s colour](docs/sittings/stranger.md) a turn at the same price.

Let the paint set. Give Dido a clean sampler, a pressure and a bill for her time. [Two deposits](docs/waiting.md#oil) can give the same answer now and different answers later. Work out exactly which waits buy a successful press, using a fresh pair for each destructive trial. Compare that immediate reading with the best distinction still available under a common rule and a budget. A free wait lets an early arrival perform a later test. A charged wait needs its own allowance. A last success on a strip of film leaves the future open.

### VI · The eighth studio

Before opening a single file of pictures, build eight working studios out of the first sheet. Each gets its own copy of the supplies. The card starts clean. In this last idealisation either the entire charge goes onto the card or it all stays on the brush.

| Letter | A | B |
| --- | --- | --- |
| First | Thirteen then fifteen | Fifteen then thirteen |
| Second | Keep the slip | Discard it |
| Third | Empty the brush onto the card | Keep the charge on the brush |

Read the amount of blue on the card. Withhold AAA. The other seven, fitted by sums of effects of at most two choices, predict $3/16$. Only three entries contribute to that prediction. BAA supplies $3/16$, and ABA and BBA supply equal amounts with opposite signs. The card carries $5/16$. Sort the eight by the parity of the number of Bs. Every choice of two letters has the same distribution in both packets. The even mean exceeds the odd mean by $1/32$.

Now let the keeper of the books count **only the blue descended from well four**. The same deal gives a gap of zero. Every brush emptied onto the card gave it the same three sixteenths. The whole difference came from the fresh stock. The books distinguish the two blues even when the eye cannot.

When the hand kept the slip and emptied the brush, the history of the original blue reached the card twice, once in the paint and once in the instructions for making more paint.

Give Dido a fourth letter. A reads seventeen halfway through, B reads nineteen instead. Both brushes still draw from seventeen at the end. The two earlier readings exchange places. The alternating sum changes from $+1/8$ to $-1/8$. In a four-letter deal every complete three-letter studio occurs in each packet. The difference of means is again $1/32$. Reading four halfway through in both orders gives a useful control. Both slips say one half.

By now we have an inexpensive way to teach the [alternating signs](formal/Packets.lean). Use the same reversal of a letter in the [four requests](MIXING.md#deal-the-four-requests), the eight paintings and the sixteen continuations. Give the reader a chance to construct a deal that preserves all the smaller tables before supplying the general argument.

Finish at [the foot of the rock](docs/eighth.md). Trade the canvas, kit and hand, then deal the first impression. The letters have new physical jobs. The arithmetic travels intact. Trace the prediction error at one square millimetre back to the dark stroke in BBA. Compare delivery and pickup separately, the colour before rounding and the stored film. Leave recognition by a visitor to a separate sitting. A joint effect in the finished reading can come from a succession of ordinary encounters. The little palette gives us one complete example of how.

## How to keep the workshop

Keep one loose sheet of instructions for the wells, the slips and the people allowed to see them. Give every operation a small worked example, a drawing or table that can be altered, and a calculation that checks it. Print the first sheet where a reader can get back to it in one move. The reader who wants to change thirteen to twelve should be in business before finishing the first paper.

Give the index two entrances. Under *continued fraction* put the striped pail. Under *I want a pattern that will last* put the same page. Under *I have the final picture and need to know where to have looked earlier* put Dido’s stencil, the two slips and the counterexample in which a measurement changes the next stroke. A reader often knows exactly what needs doing well before knowing the name of the tool.

Sol and Luna should each get to make things for the other. One can supply two histories and choose which entries to cover. The other can ask for a reading, design an intervention or demonstrate that the proposed distinction can never be made with the equipment on the table. Exchange jobs. Keep their good inventions in the workshop.

Try the following as we write.

1. **Before the lesson**, give fresh readers a small collection of difficult questions. Save the first work, including useful wrong turns. Keep a separate collection out of the paper and out of the revisions.
2. **After a section is usable**, compare fresh sittings with and without the section under the same allowance of time and tools. Change the numbers, the setting and the direction of the task. Omit the name of the coordinate we hope they will choose.
3. **Change one permission.** Let two specks come from the same batch or two batches. Allow a reading halfway through or only at the end. Let a brush retain a zero or lose its register. Ask for an answer that works for every compatible history, then let the reader learn the history before choosing.
4. **Keep the working.** Check the arithmetic, the scope of the conclusion and any proposed counterexample independently. Record where a reader changed coordinates of their own accord, came back successfully or got stranded. When several readers get stranded in the same place, improve the bench and try it on fresh work. Keep correctness counts alongside the examples.

A particularly good day would be one on which a reader uses the workshop to settle a question we had been having trouble with ourselves.

## Order of work on the manuscript

1. **Write the two ends together.** Draft the first sheet and the little eight- and sixteen-studio deals. Check every quantity by hand and by exact enumeration. Follow the original blue and the fresh blue separately into the card, the brush and the remaining stocks. Do the first reading trial here. The small workshop should already be worth using.
2. **Make the changes of coordinates pay.** Write the striped pail, the two-speck experiments and the backwards calculation against those same sheets. Check the circle calculation against enumeration on finite rings. Give the continuous argument its own hypotheses. Reuse the proof library where it applies. Choose new proofs for the operations we expect readers to rely on repeatedly.
3. **Bring in the existing sittings.** Move the brush material into V and the present opening into VI. Put the gauge, the [three contact weights](docs/compare.md#three-weights-for-a-colour), the matched services and the fixed-action controls beside the claims they test. Keep the historical measurements, the unwelcome answers and the limits of the evidence. The [archive reader](experiments/paper/read.mjs) checks tables in the manuscript. Move those checks and repair incoming links with any table or heading that moves.
4. **Read it across.** Run the reserved questions with fresh readers. Walk a quantity from the first sheet to the last and work a question back to the beginning. Check the [saved brush accounts](docs/remember.md#check-the-deal-from-the-archived-readings), [films and packet means](docs/eighth.md#repeat-the-sitting) again. Leave the earlier plan available as the record of how those experiments were chosen.
5. **Take it to the easel.** Choose an incident in the new painting for [*A play of light*](A-PLAY-OF-LIGHT-BRIEF.md). Work through it privately with the equipment we have made. Establish how much of a colour the brush could have brought, what else it could have remembered, and what might have changed in the light while the paint stayed put. Then write the passage in the company of the painting. The second paper keeps its freedom of form and its one equation.

In the rehearsal there was a little lavender on the arm of a chair. I would like us to be able to follow every portion of the blue that went into it and still leave the reader of that paper free to spend the afternoon looking at the sleeve.
