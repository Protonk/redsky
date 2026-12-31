import Mathlib.Analysis.SpecialFunctions.Sqrt
import Mathlib.Analysis.Calculus.Deriv.Inv
import Mathlib.Analysis.Calculus.Deriv.Mul
import Mathlib.Analysis.Calculus.Deriv.Add
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-! From a tangent of the angle in air to horizontal range on a bed.
In a vertical section, n is the water/air index ratio, h the height
of the eye and d the depth. All lengths have the same units. -/
namespace RedSky.PlanarLens
noncomputable section

def radicand (n t : ℝ) := n^2 + (n^2 - 1) * t^2
def q (n t : ℝ) := Real.sqrt (radicand n t)
def slope (n t : ℝ) := t / q n t
def reach (n h d t : ℝ) := h*t + d*slope n t

variable {n : ℝ} (hn : 1 < n)
include hn

theorem lower (t : ℝ) : 1 < radicand n t := by
  have h : 1 < n^2 := by nlinarith
  unfold radicand
  linarith [mul_nonneg (sub_nonneg.mpr h.le) (sq_nonneg t)]

theorem q_gt (t : ℝ) : 1 < q n t := by
  have h := lower hn t
  have hs : q n t ^ 2 = radicand n t := Real.sq_sqrt (by linarith)
  have hq : 0 ≤ q n t := Real.sqrt_nonneg _
  nlinarith

/-- The squared Snell relation, with the sign of the incoming
tangent preserved by the positive denominator. -/
theorem snell (t : ℝ) :
    n^2 * (slope n t)^2 * (1+t^2) = t^2 * (1+(slope n t)^2) := by
  have hq : 0 < q n t := by linarith [q_gt hn t]
  have hs : q n t ^ 2 = radicand n t := Real.sq_sqrt (by linarith [lower hn t])
  unfold slope
  field_simp
  rw [hs]
  unfold radicand
  ring

theorem slope_derivative (t : ℝ) :
    HasDerivAt (slope n) (n^2 / q n t ^ 3) t := by
  have hp : 0 < radicand n t := by linarith [lower hn t]
  have hq : 0 < q n t := by linarith [q_gt hn t]
  have hs : q n t ^ 2 = radicand n t := Real.sq_sqrt hp.le
  have ht : HasDerivAt (fun x : ℝ => x) 1 t := hasDerivAt_id' t
  have hr : HasDerivAt (radicand n) ((n^2-1) * (2*t)) t := by
    simpa only [Nat.cast_ofNat, Nat.reduceSub, pow_one, mul_one] using!
      (((ht.pow 2).const_mul (n^2-1)).const_add (n^2))
  have hv : HasDerivAt (q n) (((n^2-1)*(2*t))/(2*q n t)) t := hr.sqrt hp.ne'
  convert! ht.div hv hq.ne' using 1
  field_simp
  unfold radicand at hs
  linarith only [hs]

theorem reach_derivative (h d t : ℝ) :
    HasDerivAt (reach n h d) (h + d * (n^2 / q n t ^ 3)) t := by
  have ht : HasDerivAt (fun x : ℝ => x) 1 t := hasDerivAt_id' t
  simpa only [mul_one] using! (ht.const_mul h).add ((slope_derivative hn t).const_mul d)

/-- The radial and transverse lengths on a horizontal bed per unit
of eye slope are both smaller than in air. Inverting magnifies, in
this chart, without any curvature of the surface. -/
theorem flat {h d : ℝ} (hh : 0 < h) (hd : 0 < d) (t : ℝ) :
    0 < h + d * (n^2 / q n t ^ 3) ∧
    h + d * (n^2 / q n t ^ 3) ≤ h + d / q n t ∧ h + d / q n t < h + d := by
  have hq := q_gt hn t
  have hp : 0 < q n t := by linarith
  have hs : q n t ^ 2 = radicand n t := Real.sq_sqrt (by linarith [lower hn t])
  have hk : n^2 ≤ q n t ^ 2 := by
    rw [hs]
    unfold radicand
    exact le_add_of_nonneg_right (mul_nonneg (by nlinarith) (sq_nonneg _))
  refine ⟨by positivity, add_le_add_right ?_ _, add_lt_add_right (div_lt_self hd hq) _⟩
  field_simp
  exact hk

/-- For a sloping bed the extra factor depends on the change in depth
along the seam. The path parameter and the depth can vary together. -/
theorem varying {t d : ℝ → ℝ} {u v x : ℝ} (h : ℝ)
    (ht : HasDerivAt t u x) (hd : HasDerivAt d v x) :
    HasDerivAt (fun y => reach n h (d y) (t y))
      (u * (h + d x * (n^2 / q n (t x) ^ 3)) + v * slope n (t x)) x := by
  convert! (ht.const_mul h).add (hd.mul ((slope_derivative hn (t x)).comp x ht)) using 1
  rw [Function.comp_apply]
  ring

omit hn in
theorem shore (h t : ℝ) : reach n h 0 t = h*t := by simp [reach]

end
end RedSky.PlanarLens
