# First working

## Send the colour back

For the brush, the remaining space is 4/16. The present 12/16 has 3/16 blue and 9/16 clear, so keeping that proportion means buying 1/16 blue and 3/16 clear.

The lost slip leaves two possible requests: (2/16 blue, 2/16 clear) for a half at seventeen, or (0 blue, 4/16 clear) for zero. One fixed purchase cannot satisfy both. The brush's recipe is recoverable from the brush; Dido's reading is not recoverable from that recipe.

For the two fixed move orders, the backward stencil for final well 17 has quarter marks at starting wells 2, 4, 13 and 17 in either order. Thus the final amount at 17 agrees for every starting filling, including one measure at 4 and one measure at 2. A halfway observation is useful only if the order is fixed in advance: with a measure at 4, after first move 13 the halfway blue is at 4 and 17; after first move 15 it is at 4 and 19. Reading well 19 distinguishes these cases (zero versus half a measure). That tells the hand which fixed-order stencil to use; it does not make a stencil valid across Eve's conditional exchange.

The adjoint check is the usual local accounting: for each spoonful, the forward move splits its contribution between the stay and destination wells, and the reverse pass puts the mean of the two marks on its departure well. Therefore summing mark times blue before or after a move gives the same value, i.e. `<f,Tm> = <T*f,m>`. The alternating even/odd stripe is sent to zero by move 13 because every split averages opposite signs. Reversing that zero cannot recover the stripe: the forward move loses information.

For Eve's conditional exchange, starting with blue only at 4 makes blue visible at 17 halfway through the 13-then-15 sitting, so Eve swaps 17 and 19. Starting with blue only at 19 makes no blue visible at 17, so Eve does not swap. Both resulting final readings at 17 are zero. With both starting wells filled, the part at 4 triggers the swap; the half measure at 19 then sends half its share to 17, giving 1/4. The stencil from the fixed sitting with four alone also predicts 1/4 for nineteen alone, but Eve was not asked to exchange in that second case. The decision depends on what she sees, so the fixed stencil is not the right conditional account. The meter must be in front of Eve's decision, and the hand must be allowed to choose again after that reading.

## Put the names back

I used the four ambiguous reference films AAA, ABA, BAB and BBB, the 540 sites in the Foot of the rock window, and exact RGB bytes. The two independent swaps are AAA/ABA and BAB/BBB. One opening of one book can inform only its own pair, so the first binder needs at least one reading in each pair. At the first impression (frame 1), one penny per reading suffices: for example, read AAA at site index 51745, coordinates (289,117), and BAB at site index 52130, coordinates (290,116). Their RGB counts at those sites are:

| Reading | First candidate | RGB | Second candidate | RGB |
| --- | --- | --- | --- | --- |
| AAA book, frame 1, site 51745 | AAA | (188,186,176) | ABA | (190,188,178) |
| BAB book, frame 1, site 52130 | BAB | (201,196,179) | BBB | (209,204,188) |

These two replies settle both swaps for 2 pennies total. No cheaper sure list exists: any single first-impression reading names at most one book and can leave the other independent pair reversed; readings at frame 15 and 60 cost at least 2 pennies apiece.

For the second binder, a single opening has to separate both pairs at its one site. At frame 1 there is no site in the 540-site window where both pairs differ, so a 1-penny opening cannot settle the job. At frame 15, site index 51735 (coordinates (279,117)) separates both. Opening all four books there returns one of these four RGB triples per pair:

| Book | RGB at frame 15, site 51735 |
| --- | --- |
| AAA | (230,229,223) |
| ABA | (229,228,222) |
| BAB | (191,182,162) |
| BBB | (190,186,169) |

Each pair has distinct readings, so the one 2-penny opening settles the job. The second binder's cheapest cost is 2 pennies.

### Check

I used the reader's definitions of the window and saved film residuals. To repeat the exact site search from the repository root with Node 24: load `passages` and `windowSites` from `site/studies/deal.js`, take `windowSites(passages['the-ledge'][0])`, gunzip `join-0.bin` and `join-1.bin`, and for each studio/reading load its `studio + look + '-' + frame + '.bin'` residual and add it modulo 256 to its corresponding join film. Compare RGB triples at the listed sites. At frame 1, intersect the two sets of sites where AAA differs from ABA and BAB differs from BBB; the intersection is empty. At frame 15 it is nonempty; index 51735 is a witness. I initially had to distinguish frame 1 (the first impression, 1 penny) from frame 15 (the later one-second reading, 2 pennies); the values above use those frame numbers as written in the archive. I found no incorrect numerical step.
