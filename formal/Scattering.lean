import Mathlib.Algebra.Order.BigOperators.Ring.Finset
import Mathlib.Data.Real.Basic
import Mathlib.Tactic.Ring

/-! Angular redistribution at one point. The unknown is radiance in
equal solid angle bins, or energy in bins of any size. No geometry,
time step or particular phase function is assumed. -/
namespace RedSky.Scattering
noncomputable section
open Finset

variable {Dir : Type} [Fintype Dir]

structure Phase (Dir : Type) [Fintype Dir] where
  weight : Dir → Dir → ℝ
  positive : ∀ i j, 0 ≤ weight i j
  reciprocal : ∀ i j, weight i j = weight j i
  normalized : ∀ j, ∑ i, weight i j = 1

variable (p : Phase Dir)

def scatter (x : Dir → ℝ) (i : Dir) := ∑ j, p.weight i j * x j

theorem positive (x : Dir → ℝ) (hx : ∀ i, 0 ≤ x i) (i : Dir) :
    0 ≤ scatter p x i :=
  sum_nonneg fun j _ => mul_nonneg (p.positive i j) (hx j)

theorem conserved (x : Dir → ℝ) : ∑ i, scatter p x i = ∑ j, x j := by
  unfold scatter
  rw [sum_comm]
  exact sum_congr rfl fun j _ => by rw [← sum_mul, p.normalized, one_mul]

theorem uniform (a : ℝ) (i : Dir) : scatter p (fun _ => a) i = a := by
  unfold scatter
  have h : (∑ j, p.weight i j) = 1 := by
    calc
      _ = ∑ j, p.weight j i := sum_congr rfl fun j _ => p.reciprocal i j
      _ = 1 := p.normalized i
  rw [← sum_mul, h, one_mul]

/-- Include a separate incident beam distributed by its own column.
All directions have equal measure. The share absorbed is 1 - albedo. -/
theorem with_beam (x b : Dir → ℝ) (beam albedo : ℝ) (hb : ∑ i, b i = 1) :
    (∑ i, albedo * (scatter p x i + beam * b i)) = albedo * ((∑ i, x i) + beam) := by
  rw [← mul_sum, sum_add_distrib, ← mul_sum, hb, mul_one, conserved]

/-- Redistributing a field cannot enlarge any angular contrast
beyond the incident range. -/
theorem bounds (x : Dir → ℝ) {a b : ℝ} (h : ∀ j, a ≤ x j ∧ x j ≤ b) (i : Dir) :
    a ≤ scatter p x i ∧ scatter p x i ≤ b := by
  constructor
  · calc
      a = scatter p (fun _ => a) i := (uniform p a i).symm
      _ ≤ _ := sum_le_sum fun j _ => mul_le_mul_of_nonneg_left (h j).1 (p.positive i j)
  · calc
      _ ≤ scatter p (fun _ => b) i :=
        sum_le_sum fun j _ => mul_le_mul_of_nonneg_left (h j).2 (p.positive i j)
      _ = b := uniform p b i

end
end RedSky.Scattering
