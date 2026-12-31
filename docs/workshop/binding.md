# The binder at the rock

Tuesday’s labels have come loose. Can you put the proofs back in order by opening each beside Monday’s and choosing the one with the most matching marks? You have to use each proof once.

After reading [Two specks](../../MIXING.md#iii--two-specks), Luna got [four shops](work/cards.md). Each printer marked two corners in red or blue. Keep the corner fixed as you turn the page. Here is the [working slip](work/cards-work.md) that went on to Sol. Each entry counts the corners that agree.

| Monday ↓ Tuesday → | A | B | C | D |
| --- | --- | --- | --- | --- |
| A | 1 | 1 | 0 | 2 |
| B | 0 | 2 | 1 | 1 |
| C | 2 | 0 | 1 | 1 |
| D | 1 | 1 | 2 | 0 |

Follow the shop names down the diagonal. Four of eight corners agree. Draw Tuesday’s shop afresh, allowing a repeat, and you still get half. At either corner each day has two reds and two blues. The chance of two reds is a quarter and so is the chance of two blues.

Now bind Monday’s A, B, C, D to Tuesday’s D, B, A, C in that order. All eight agree. Try C, A, B, D and every mark changes. The corner totals survive both bindings. How the shops did together has gone out of the count.

## Keep the corner

Sol took [the binder](work/plates.md) to the foot of the rock in [The Ledge Below](../eighth.md). Open the eight studios at the first impression after the join. Put the ordinary look down the side and the released look across the top. Keep the same square millimetre on both plates. Give one point for the whole RGB triple if all three bytes agree.

The two looks can have different shares of a colour at a site. Multiply its ordinary share by its released share and add over colours. For a fresh draw, average that sum over the 540 sites. Sol found a shorter way to do the lot. Fill [the square table](work/plates-work.md) once, counting all 540 sites in each cell.

| Draw | Where to count | Chance of exact agreement |
| --- | --- | --- |
| Keep the studio | Diagonal | 4,217/4,320 |
| Draw the released studio afresh, allowing a repeat | All 64 cells | 17,010/34,560 |
| Change the first letter of each released partner | Eight cells with eight matches each | 64/4,320 |

Even with the names in hand the editors have to say which draw they mean.

Look along ABB. We could take 516 points in place of 511. Who gives up the column? Try cutting the plates apart. At each site lay out the eight ordinary colours beside the eight released colours. For each triple you can make as many pairs as the smaller pile allows. Add over triples and sites. Even with a free choice of partners at every site you get **4,217**. The original binding reaches that ceiling with the plates whole.

Sol found a second way to reach it by exchanging the released AAA and ABA. They agree at 539 sites. At the remaining site the exchange costs neither row a point. Try BAB and BBB as well. Their released colours agree at all 540 sites. Run `node checks/workshop-binding.mjs` from the repository root. The [check](../../checks/workshop-binding.mjs) tries all 40,320 bindings. These two exchanges, singly, together or left undone, give all four winners. **Four of eight labels can be wrong at the best score.**

If the binder has to pay to [read one site](work/names.md), where should she spend her money? [Put the names back](names.md) · [Read the pupils’ first attempts](second-sittings.md)
