import Mathlib.Data.Real.Basic
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.Ring

/-! A diffuse patch repeatedly exchanges light with an interface.
All terms are for one band. The incoming and returning coefficients
can be obtained from any quadrature satisfying the stated bounds. -/
namespace RedSky.Optics
noncomputable section

structure Cavity where
  rock : ℝ
  sky : ℝ
  back : ℝ
  rock₀ : 0 ≤ rock
  rock₁ : rock ≤ 1
  sky₀ : 0 ≤ sky
  back₀ : 0 ≤ back
  escape : back < 1
  passive : sky + back ≤ 1

namespace Cavity
variable (c : Cavity)

def step (x : ℝ) := c.rock * (c.sky + c.back * x)
def response := c.rock * c.sky / (1 - c.rock * c.back)

theorem gap : 0 < 1 - c.rock * c.back := by
  have h := mul_le_mul_of_nonneg_right c.rock₁ c.back₀
  linarith [c.escape]

theorem fixed : c.step c.response = c.response := by
  have h := c.gap.ne'
  unfold step response
  field_simp
  ring

theorem unique {x : ℝ} (h : c.step x = x) : x = c.response := by
  unfold step at h
  apply (eq_div_iff c.gap.ne').mpr
  linarith

theorem bounded : 0 ≤ c.response ∧ c.response ≤ c.rock := by
  refine ⟨div_nonneg (mul_nonneg c.rock₀ c.sky₀) c.gap.le, ?_⟩
  apply (div_le_iff₀ c.gap).mpr
  apply mul_le_mul_of_nonneg_left _ c.rock₀
  linarith [c.passive, mul_le_mul_of_nonneg_right c.rock₁ c.back₀]

theorem white (hr : c.rock = 1) (h : c.sky + c.back = 1) : c.response = 1 := by
  symm
  apply c.unique
  simp [step, hr, h]

/-- Exact residual after any finite number of returns from darkness. -/
theorem residual (n : ℕ) :
    c.response - c.step^[n] 0 = (c.rock * c.back)^n * c.response := by
  induction n with
  | zero => simp
  | succ n ih =>
    rw [Function.iterate_succ_apply', pow_succ]
    calc
      _ = c.step c.response - c.step (c.step^[n] 0) := by rw [c.fixed]
      _ = c.rock * c.back * (c.response - c.step^[n] 0) := by unfold step; ring
      _ = _ := by rw [ih]; ring

end Cavity
end
end RedSky.Optics
