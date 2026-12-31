# How recently did this row do work?

[A pulso, §§1.20.18–20](https://github.com/Protonk/a-pulso/blob/f1e2d3f00cea4cfe21f1516064a7610ccad00d84/paper/A-PULSO.md#12018-how-recently-did-the-same-row-do-positive-work) · [The Lean proof](../lean/RedSky/Air/WorkWindow.lean) · [Run it](studio.md#lean)

A surface current can travel left over a [pool step](coasts.md) and be moving right at its end. This led us to ask what a single Fourier row of the unforced periodic flow had done before an observation. The distinction between an instantaneous reading and a signed integral applies to both problems. The theorem here assumes a hypothetical finite stop of that periodic flow. It makes no prediction of a stop in our numerical pool.

## Which row?

Write $E_k(t)=|u_k(t)|^2$, $\lambda_k=|k|^2$ and $w_k$ for nonlinear work. At a selected rapid rise at time $s$, deleting a pair of frequencies can lower nonlinear production. This positive redistribution alone gives no sign for $w_k(s)$. In [WindWork](https://github.com/Protonk/a-pulso/blob/f1e2d3f00cea4cfe21f1516064a7610ccad00d84/APulso/WindWork.lean), even knowing the whole history of a shear coefficient and its zero work leaves opposite effects of deletion possible.

Suppose the flow stops at finite $H$. Fix an earlier observation $r\in[0,H)$ and $L\ge1$. For all sufficiently large $N$, [RecentWork](https://github.com/Protonk/a-pulso/blob/f1e2d3f00cea4cfe21f1516064a7610ccad00d84/APulso/RecentWork.lean) gives a visit $s$ near $H$. Choose nonnegative scales for work, then a sufficiently small positive tolerance. You can now exclude any list of at most $N$ signed keys and choose any earlier date $b\ge0$ and integer $m\ge1$ satisfying

$$
s-b\ge 2/m^2,\qquad (2L)^2\,104m\min\{m^2 E(b),Y(b)\}\le N .
$$

Here $E$ is total energy and $Y$ the squared slope. The same tolerance works for every admissible list and window at this visit. The witnessing key can change.

## Two readings on the same key

[Our corollary](../lean/RedSky/Air/WorkWindow.lean) retains a signed integral on the very key selected by A pulso. Outside the list, the key has positive redistribution at $s$, amplitude greater than $\sqrt N$ times its amplitude at $r$, and work magnitude above the scaled tolerance. On that same key,

$$
2\int_b^s e^{-2\lambda_k(s-t)}w_k(t)\,dt>\tfrac12 E_k(s).
$$

Also, for some $t\in[b,s)$,

$$
w_k(t)>\lambda_k\left(\tfrac12 E_k(t)+\tfrac14 E_k(s)\right)
\quad\text{and}\quad E_k(z)>E_k(s)/2\quad(t\le z\le s).
$$

The whole final interval matters. Between that positive work and the visit, the row never drops to half its final squared amplitude.

[WorkTail](https://github.com/Protonk/a-pulso/blob/f1e2d3f00cea4cfe21f1516064a7610ccad00d84/APulso/WorkTail.lean) integrates $E'_k=2w_k-2\lambda_k E_k$. The signed integral equals $E_k(s)-e^{-2\lambda_k(s-b)}E_k(b)$. The selected key already passes the stricter half-rate test $e^{-\lambda_k(s-b)}E_k(b)<E_k(s)/2$. This gives the integral inequality in `retained_half`.

## How short a window?

Our [earlier argument](https://github.com/Protonk/redsky/blob/abaae68/formal/WorkWindow.lean) charged $106m^3 E(0)$, using only launch energy. The new [budget](https://github.com/Protonk/a-pulso/blob/f1e2d3f00cea4cfe21f1516064a7610ccad00d84/APulso/WindowBudget.lean) lets us use the cheaper of two measurements at $b$. Energy alone still gives a window of order $N^{-2/3}$. With $Y(b)\le K\sqrt N$ at $b=s-2/m^2$, one can take $m=\lfloor c\sqrt N\rfloor$ for sufficiently small fixed $c>0$ and get order $1/N$.

Can we get that shorter window without the extra slope hypothesis? This is the question left by §1.20.20. A uniform tolerance at the visit would be a further conclusion.

The [last question in §1.42.17](https://github.com/Protonk/a-pulso/blob/f1e2d3f00cea4cfe21f1516064a7610ccad00d84/paper/A-PULSO.md#14217-how-much-of-the-hand-must-stay-together) points in another direction. Several rows can give together. When did they receive? Even if every row has a receipt in a common interval, the individual dates may all differ. The common start here and the shared dates in our [three-reading experiment](coasts.md#two-readings-of-still-water) are different requirements.
