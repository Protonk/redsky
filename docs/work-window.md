# How recently did this row do work?

[A pulso, §1.20.17](https://github.com/Protonk/a-pulso/blob/28cb2144f168d501e00901691b91caf44f3b2d79/paper/A-PULSO.md#12017-choose-the-tolerance-before-the-list) · [The Lean proof](../formal/WorkWindow.lean) · [Reproduce the checks](studio.md#lean)

In the [pool](coasts.md) a surface current can have one sign at the end of a step and the other sign when integrated over it. That suggested asking about two times in the same Fourier row. The argument below uses the attained unforced periodic flow in A pulso. There are no pressure kicks from our grid, horizontal interpolations or finite precision measurements in the proof.

## What changed upstream

Since [our previous revision](https://github.com/Protonk/a-pulso/tree/345a532), the paper has grown from §1.12 through §1.20. Sections 1.13–1.18 study who supplies a growing row and how removing a pair changes other rows. Sections 1.19–1.20 ask what survives in a history. Three public results are particularly useful here.

* [WindWork](https://github.com/Protonk/a-pulso/blob/28cb2144f168d501e00901691b91caf44f3b2d79/APulso/WindWork.lean) has two global flows with identical histories of one shear coefficient and zero work there. Near launch, deleting its pair has opposite effects on production. We must select a row with a positive deletion effect separately.
* [TimeInterior](https://github.com/Protonk/a-pulso/blob/28cb2144f168d501e00901691b91caf44f3b2d79/APulso/TimeInterior.lean) and [WorkZeros](https://github.com/Protonk/a-pulso/blob/28cb2144f168d501e00901691b91caf44f3b2d79/APulso/WorkZeros.lean) give interior analyticity and a common countable set of exceptional dates. Away from that set a zero of the work in a row forces zero work throughout the coast.
* [VisibleWork](https://github.com/Protonk/a-pulso/blob/28cb2144f168d501e00901691b91caf44f3b2d79/APulso/VisibleWork.lean) selects a rapid rise under a hypothetical finite stop. At that visit one can choose scales, then a sufficiently small positive tolerance, then discard any list of at most $N$ signed keys. The tolerance may shrink with the visit. The paper asks if a single tolerance could serve for the scale $\lambda_k |u_k(s)|^2$.

## A bound with the same row at two times

Write $E_k(t)=|u_k(t)|^2$, $\lambda_k=|k|^2$ and $w_k$ for nonlinear work. Total energy at launch is $E(a)$. Positive redistribution means that deleting the pair would lower the instantaneous nonlinear production $P$. It says nothing by itself about the sign of $w_k$.

Assume the unforced flow stops at finite $H$. Fix an earlier observation $r\in[0,H)$ and $L\ge1$. For all sufficiently large $N$, use the date $s$ of §1.20.17 with $2L$ in place of $L$. At that same visit, after the scales, tolerance and exclusion list have been chosen, choose any positive integer $m$ and any common starting time $b$ satisfying

$$
(2L)^2\,106\,E(a)\,m^3\le N,\qquad 0\le b,\qquad s-b\ge 2/m^2.
$$

[Theorem `late_window`](../formal/WorkWindow.lean#L219) gives a key outside the list with positive redistribution at $s$, amplitude greater than $\sqrt N$ times its amplitude at $r$, and work magnitude above the visit's tolerance. **The same key** also satisfies

$$
2\int_b^s e^{-2\lambda_k(s-t)}w_k(t)\,dt>\tfrac12 E_k(s)
$$

and, for some $t\in[b,s)$,

$$
w_k(t)>\lambda_k\left(\tfrac12 E_k(t)+\tfrac14 E_k(s)\right).
$$

The numerical fractions here are fixed in advance. The witness may depend on the list and window. The theorem also bounds the sum of absolute deletion effects over the enlarged discarded set. All of this is conditional. The finite stop is a hypothesis. A uniform lower bound for the work magnitude at $s$ remains open.

## Why it works

1. [`two_dates`](../formal/WorkWindow.lean#L21) integrates $E'_k=2w_k-2\lambda_k E_k$. The signed integral above is exactly $E_k(s)-e^{-2\lambda_k(s-b)}E_k(b)$.
2. Discard rows with $E_k(s)/2\le e^{-\lambda_k(s-b)}E_k(b)$. The exponent here is **half** the one in the identity. On any remaining row the integral bound follows. Also $e^{\lambda_k(t-s)}(E_k(t)-E_k(s)/2)$ ends higher than it starts. Its right derivative must be positive somewhere before $s$. That gives the second inequality in [`earlier_work`](../formal/WorkWindow.lean#L102).
3. On the discarded set $T$, Cauchy–Schwarz at the common time $b$ gives $(\sum_T |u_k(s)|)^2\le 2E(a)\sum_k e^{-\lambda_k(s-b)}$. The cube of radius $m$ costs at most $27m^3$. Outside, bound each term by $m^4/|k|^4$ and apply [`high_sum`](https://github.com/Protonk/a-pulso/blob/28cb2144f168d501e00901691b91caf44f3b2d79/APulso/BrocotLattice.lean#L45) for another $26m^3$. [`carried_budget`](../formal/WorkWindow.lean#L148) uses finite partial sums throughout.
4. The allowance on $m$ now brings $T$ under [`redistribution_price`](https://github.com/Protonk/a-pulso/blob/28cb2144f168d501e00901691b91caf44f3b2d79/APulso/RedistributionRise.lean). Adding that cost to the one from §1.20.17 leaves a positive contributor outside the union. The earlier work belongs to that very contributor.

## A question for the maintainers

Take $m$ proportional to $N^{1/3}$ with a sufficiently small fixed factor. The interval can shrink like $N^{-2/3}$. The selected date itself is less than $1/(2N)$ from $H$.

**Can the positive work on that same key be located within $C/N$ before the visit, with $C$ independent of the visit and list?** The heat estimate alone would cost order $N^{3/2}$ in squared amplitude sum there. The bound on redistribution allows order $N$. Could the rise, or the distribution of the deletion effects among the rows that survived from $b$, supply the missing factor? Even this shorter interval would leave the question of a uniform instantaneous tolerance open.
