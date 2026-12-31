# A closed tide pool

## What work reaches the assembled basin?

[Work.lean](../lean/RedSky/Water/Work.lean) defines a finite graph of wet cells joined by oriented faces. A reflecting wall is an absent edge. Each face carries its own resting depth $h>0$, mean discharge $m$ and half-difference discharge $s$, both in m²/s. All cells have the same area. Write $r=Δt/Δx$, gravitational acceleration $g$ and surface displacement $η$. A pressure kick is negative in the uphill direction.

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

Run [the numerical check](../checks/work.mjs) with `node checks/work.mjs --long`. It observes 7,200 steps in each ordinary basin, restoring the common cell area to report volume in m³ and energy per unit density in m⁵/s². It checks the identity, bound, dissipation and water at **each** step. In the run with the world at [a6fb358](https://github.com/Protonk/redsky/tree/a6fb358), the largest ratio of absolute splitting remainder to bound was 0.0834 in firline and 0.1216 in monkey’s birthday. The largest absolute one-step energy error was below 3 × 10⁻²¹. These figures depend on the wind history.

For the Lean check follow [the build instructions](studio.md#lean) using [A pulso at f1e2d3f](https://github.com/Protonk/a-pulso/tree/f1e2d3f00cea4cfe21f1516064a7610ccad00d84). The [surface reading over that same step](coasts.md) supplies the drift and the tracer. The proof covers the real-arithmetic graph. The browser’s arrays, graph traversal and floating-point arithmetic are tested separately.

## Does the water go the right way?

In [Direction.lean](../lean/RedSky/Water/Direction.lean) a proposed output passes two quadratic readings and two sign tests. Each reading is for the fitted two-mode column. For input coefficients $(a,b)$ and clock $τ$, let $A=a e^{-τ}$ and $B=b e^{-9τ}$. An output with coefficients $(x,y)$ must satisfy

$$
x^2+y^2=A^2+B^2,\qquad x^2+9y^2=A^2+9B^2,\qquad xa\ge0,\quad yb\ge0.
$$

The first sum is proportional to the integrated squared speed of the fitted profile. The second is proportional to the integrated squared vertical gradient, a measure of enstrophy for this parallel shear. Common depth and normalization factors cancel in each comparison. These are distinct from the kinetic energy of two uniform layers.

Subtract the quadratic identities to recover $y^2$, and the first then gives $x^2$. The signs distinguish reflected amplitudes even when a modal coefficient vanishes. The Lean theorem `identifies` proves both directions. In real arithmetic, the proposed output passes exactly when it equals `Water.step` for the given input and clock. This is a check of the stipulated two-cosine closure. It cannot rule out a third, hidden mode in a physical pool.

Let a fraudulent solver rotate the output pair in mean and contrast by a small angle. It preserves the two-layer kinetic energy and hence the mixing loss for this input. A recomputed height field can still satisfy the graph identity. The theorem `rotation` proves that a rotation with nonzero sine fails the directional test on any nonzero output. In [the numerical check](../checks/direction.mjs) this rotation is applied only to a copy of each candidate output. [The transport trial](pollen.md) instead lets the altered outputs enter the next pressure calculation.

The script independently integrates the two cosines over each layer and inverts those two measurements. It also repeats the measurement with an unequal division. The cosine of the angle between the two mode vectors, weighted by layer thickness, is approximately −0.056, +0.018, 0, −0.091 and −0.467 at splits of 25%, 40%, 50%, 60% and 75%. Orthogonality in the layer energy depends on the measurement. The two amplitudes can be recovered from the static example at each of these five divisions. Only the equal division undergoes the check through time.

## What about many consecutive steps?

Take the sequence of signed wind impulses $J$ and pressure impulses $P$ actually delivered to one face of fixed depth $h>0$. Before each coast the velocity increment is $((J+P)/h, J/h)$. The theorem `replay` proves that dividing the final discharges by $h$ gives the velocity pair returned by [Water.Station.play](https://github.com/Protonk/a-pulso/blob/f1e2d3f/examples/Water/Station.lean) on this record. The definition `history` uses `Station.extend` to realize the finite record as an [A pulso history](https://github.com/Protonk/a-pulso/blob/f1e2d3f/APulso/Pulse.lean) of kicks and attained periodic coasts. The time of a coast is the dimensionless local clock. This realization says nothing about the future of the coupled basin or about the physical cause of the supplied impulses.

On the deepest east face, the numerical recorder separately evolves the initial contribution, wind contribution and pressure contribution. Their sum reconstructs both signed amplitudes throughout the run. The pressure record is held fixed during the separation. Running the pool again without wind would produce a different pressure record.

Run `lake env lean -DwarningAsError=true lean/RedSky/Water/Direction.lean` from the Red Sky root after [the Lean build](studio.md#lean), then `node checks/direction.mjs --long`. Over 120 s with the original default wind, the signed checks rejected all 13,039,200 rotated updates in firline and all 7,610,400 on the island. Their relative change in layer energy was below 9 × 10⁻¹⁶. No original update failed. The largest modal discrepancy at either recorder was below 5 × 10⁻¹⁷ m/s. Finite-precision tolerances, including the threshold on sign products near zero, are explicit in the script.
