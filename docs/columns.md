# A closed tide pool

## What work reaches the assembled basin?

[Work.lean](../formal/Work.lean) defines a finite graph of wet cells joined by oriented faces. A reflecting wall is an absent edge. Each face carries its own resting depth $h>0$, mean discharge $m$ and half-difference discharge $s$, both in m²/s. All cells have the same area. Write $r=Δt/Δx$, gravitational acceleration $g$ and surface displacement $η$. A pressure kick is negative in the uphill direction.

$$
J=Δt \, \text{wind stress per unit density},\quad
P=-g r h (η_{\mathrm{dst}}-η_{\mathrm{src}}),\quad
(U,V)=(m+J+P,s+J).
$$

Wind is applied to the upper half. This is a modelling decision. Under the layer kinetic energy $K=(m^2+s^2)/(2h)$, the work is $J(m+s+J)/h$. Replacing the midpoint upper-half reading by the surface velocity can even reverse the sign, as shown in `disagree`.

Call the final pair of discharges $(m',s')$. The change $δη$ at each cell is $r$ times the sum of incoming final means minus the outgoing ones. The theorem `Basin.by_parts` exchanges this sum with a sum of jumps over all faces. Taking a constant test function gives `closed`, conservation of water. Taking $η$ gives the cancellation between the work against the final mean and the first-order part of the change in gravitational potential.

For $E=\sum_{\rm faces}K+\sum_{\rm cells}gη^2/2$, the remaining terms give `Basin.balance`.

$$
ΔE=\sum_{\rm faces}\frac{J(m+s+J)}h-\sum_{\rm faces}\left[K(h,U,V)-K(h,m',s')\right]+R
$$

$$
R=\sum_{\rm faces}\frac{P(m+J+P/2-m')}h+
\sum_{\rm cells}\frac{g(δη)^2}2.
$$

The balance holds for **any** final pair. It can hold even when the vertical mixing law is wrong. For Red Sky’s ordinary two-mode pool, $τ=0.0026\,Δt/h^2$ and the pair is `Water.step τ (U,V)`. Then `Basin.nonnegative` proves the summed loss is nonnegative. `Basin.moves` uses the attained A pulso column and orthogonality in the two-layer energy to bound the squared discharge change by $(9τ)^2(U^2+V^2)$. Completing squares in the pressure remainder gives `Basin.split_bound`.

$$
|R|\le \sum_{\rm faces}\frac{2P^2+(9τ)^2(U^2+V^2)}{2h}
+\sum_{\rm cells}\frac{g(δη)^2}{2}.
$$

This is an a posteriori, one-step estimate using the actual cell rises. At fixed inputs, positive depths and mesh spacing, both contributions are quadratic in the time step as it goes to zero. The estimate does not establish stability over arbitrarily many steps. It excludes the hidden fifth coordinate, the inlet, short waves and paint. The balance and volume identities alone still apply to any final face pair in the closed graph.

Run [the numerical check](../experiments/work.mjs) with `node experiments/work.mjs --long`. It observes 7,200 steps in each ordinary basin, restoring the common cell area to report volume in m³ and energy per unit density in m⁵/s². It checks the identity, bound, dissipation and water at **each** step. In the run with the world at [a6fb358](https://github.com/Protonk/redsky/tree/a6fb358), the largest ratio of absolute splitting remainder to bound was 0.0834 in firline and 0.1216 in monkey’s birthday. The largest absolute one-step energy error was below 3 × 10⁻²¹. These figures depend on the wind history.

For the Lean check follow [the build instructions](studio.md#lean) using [A pulso at 345a532](https://github.com/Protonk/a-pulso/tree/345a532f2d41fb0109f202e8490c39d2c5792111). The local check used a compiled Water library with the same Water and Column sources. The proof covers the real-arithmetic graph. The browser’s arrays, graph traversal and floating-point arithmetic are tested separately.
