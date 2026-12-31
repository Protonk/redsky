import Mathlib.Data.Real.Basic
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-! One channel of the requested colour. Each look contributes a block of
misses with a common nonnegative scalar. Consequences for a service depend
on which blocks survive in the register. No statement about the planner,
floating point or which services are actually accepted. -/
namespace RedSky.Offers
noncomputable section

def request (aim share total weight : ℝ) : ℝ :=
  if weight = 0 then aim else aim + share * (total / weight - aim)

/-- Multiplying all weights in a nonempty block by a common positive
factor preserves the request, even when that factor is very small. -/
theorem common (aim share total count k : ℝ) (hc : 0 < count) (hk : 0 < k) :
    request aim share (k * total) (k * count) = request aim share total count := by
  simp only [request, if_neg (mul_pos hk hc).ne', if_neg hc.ne']
  rw [mul_div_mul_left _ _ hk.ne']

/-- Zero weight has a separate meaning, even with a positive count. -/
theorem absent (aim share total count : ℝ) :
    request aim share (0 * total) (0 * count) = aim := by
  simp [request]

/-- A and B are total block weights, including multiplicity.
x and y are the block means. -/
def pair (aim share x y A B : ℝ) :=
  request aim share (A * x + B * y) (A + B)

/-- The contrast factors into a colour difference and a change of ratio.
It is independent of the common aim. Either test can omit one block. -/
theorem contrast (aim share x y A B C D : ℝ)
    (h : 0 < A + B) (k : 0 < C + D) :
    pair aim share x y A B - pair aim share x y C D =
      share * (x - y) * (A * D - B * C) / ((A + B) * (C + D)) := by
  simp only [pair, request, if_neg h.ne', if_neg k.ne']
  field_simp
  ring

theorem agree_iff (aim share x y A B C D : ℝ)
    (h : 0 < A + B) (k : 0 < C + D) (hs : share ≠ 0) :
    pair aim share x y A B = pair aim share x y C D ↔ x = y ∨ A * D = B * C := by
  rw [← sub_eq_zero, contrast _ _ _ _ _ _ _ _ h k]
  simp [div_eq_zero_iff, (mul_pos h k).ne', hs, sub_eq_zero]

/- Put the aim at the origin. Take L from aim to load and M from aim
to memory. Along the line of requests t M the brush's squared colour
distance has coefficients A = ⟨L,L⟩, B = ⟨L,M⟩ and C = ⟨M,M⟩.
The same calculation works for any weights in the inner product. -/
def distanceAt (A B C t : ℝ) := A - 2 * t * B + t^2 * C

/-- The projection of the load has to pass the halfway point between
the two requests. No division by the length of M is needed. -/
theorem closer_iff (A B C t : ℝ) (ht : 0 < t) :
    distanceAt A B C t < distanceAt A B C 0 ↔ t * C < 2 * B := by
  rw [← sub_lt_zero, show distanceAt A B C t - distanceAt A B C 0 =
    t * (t * C - 2 * B) by unfold distanceAt; ring]
  simpa only [mul_zero, sub_neg] using
    (mul_lt_mul_iff_right₀ ht : t * (t * C - 2 * B) < t * 0 ↔ t * C - 2 * B < 0)

theorem quarter_closer (A B C : ℝ) :
    distanceAt A B C (1/4) < distanceAt A B C 0 ↔ C < 8 * B := by
  rw [closer_iff _ _ _ _ (by norm_num)]
  constructor <;> intro h <;> linarith

end
end RedSky.Offers
