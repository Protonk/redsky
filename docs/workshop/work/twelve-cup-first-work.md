# Red cup puzzle — first pass

No false start on this pass.

Let a move send each red fraction half to its current cup and half to the shifted cup. Starting at cup 1, after moves 3 and 5 the red is distributed equally over cups 1, 4, 6, and 9. The two moves commute, so the final palette is identical in either order. Cup 4's final fraction is 1/4.

## A

The final palette alone rules out neither order. A half-spoon draw from cup 4 contains 1/8 spoonful of original red. If the clerk's slip was delivered, the half-spoonful stock top-up has red fraction 1/2 (order 3 then 5) or 0 (order 5 then 3). If lost, the fallback fraction is 1/4. Thus possible full-brush amounts are:

| Case | Original red | New-stock red |
|---|---:|---:|
| 3 then 5, slip delivered | 1/8 | 1/4 |
| 5 then 3, slip delivered | 1/8 | 0 |
| either order, slip lost | 1/8 | 1/8 |

The zero is a genuine intermediate cup-4 reading when 5 is first: cup 1 splits to cups 1 and 6, leaving cup 4 clear. The draw itself is always from the final palette, so its original-red amount remains 1/8.

## B

A zero intermediate reading at cup 4 identifies 5 then 3. It does not identify whether the slip arrived. If it arrived, the top-up fraction is zero; if lost, the fallback is 1/4, so the brush gets 1/8 spoonful of new-stock red. “We bought more of that red” can assert that more stock was purchased, but by itself says nothing about delivery or use in this brush. “That” might refer to red pigment/stock, or loosely to the red mixture/color being discussed; the caption does not specify its composition.

## C

At cup 6 the intermediate reading is 0 after move 3 and 1/2 after move 5. Final cup 6 is still 1/4 in either order. So a known zero reading now identifies 3 then 5, reversing the order inference from B. The brush quantities and delivery ambiguity are otherwise unchanged: original red 1/8; new-stock red 1/4 if delivered, 1/8 if lost. Evidence roles: the final palette gives the draw fraction but cannot settle order; the intermediate reading settles order; a delivery record settles which top-up fraction was used. The caption can say stock was bought, but cannot settle the brush's contents.

## Trick for a successor

Track the red as a vector and treat each move as an operator `T_s = (I + shift_s)/2`. The two operators commute, so the final palette cannot encode their order. Then compute the clerk's reading after only the first operator; that can distinguish the orders. Limit: this commutation shortcut applies to these linear, simultaneous mixing moves; it does not mean intermediate readings or other nonlinear operations are order-independent.
