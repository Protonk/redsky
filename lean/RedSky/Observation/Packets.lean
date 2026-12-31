import Mathlib.Algebra.BigOperators.Group.Finset.Piecewise
import Mathlib.Algebra.Order.BigOperators.Ring.Finset
import Mathlib.Data.Fintype.BigOperators
import Mathlib.Data.Fintype.Pi
import Mathlib.Data.Real.Basic
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.Positivity

/-! A scalar reading on finitely many binary choices. The signed sum
annihilates any term which ignores one choice. The uniform price of
fitting a zero-contrast reading is exactly the absolute mean contrast. -/

namespace RedSky.Packets
open Finset
noncomputable section

variable {ι : Type} [Fintype ι] [DecidableEq ι]

def weight (x : ι → Bool) : ℝ := ∏ i, if x i then (-1 : ℝ) else 1

def swapAt (i : ι) (x : ι → Bool) (j : ι) := if j = i then !(x j) else x j

omit [Fintype ι] in
theorem twice (i : ι) (x : ι → Bool) : swapAt i (swapAt i x) = x := by
  funext j
  by_cases h : j = i <;> simp [swapAt, h]

theorem opposite (i : ι) (x : ι → Bool) : weight (swapAt i x) = -weight x := by
  unfold weight
  rw [prod_eq_mul_prod_sdiff_singleton_of_mem (mem_univ i),
      prod_eq_mul_prod_sdiff_singleton_of_mem (mem_univ i) (fun j => if x j then (-1 : ℝ) else 1)]
  have rest : (∏ j ∈ univ \ {i}, if swapAt i x j then (-1 : ℝ) else 1) =
      ∏ j ∈ univ \ {i}, if x j then (-1 : ℝ) else 1 := by
    apply prod_congr rfl
    intro j hj
    have h : j ≠ i := by simpa using (mem_sdiff.mp hj).2
    simp [swapAt, h]
  rw [rest]
  cases hx : x i <;> simp [swapAt, hx]

def contrast (f : (ι → Bool) → ℝ) := ∑ x, weight x * f x

theorem cancel (i : ι) (f : (ι → Bool) → ℝ)
    (ignores : ∀ x, f (swapAt i x) = f x) : contrast f = 0 := by
  let reverse : Equiv.Perm (ι → Bool) := ⟨swapAt i, swapAt i, twice i, twice i⟩
  have h := Equiv.sum_comp reverse (fun x => weight x * f x)
  change (∑ x, weight (swapAt i x) * f (swapAt i x)) = contrast f at h
  simp only [opposite, ignores, neg_mul, sum_neg_distrib] at h
  change -contrast f = contrast f at h
  linarith

/-- Different summands can omit different letters. For three letters
these include all the canvas–kit, kit–hand and canvas–hand terms. -/
theorem lower_order {J : Type} [Fintype J] (f : J → (ι → Bool) → ℝ)
    (omits : ∀ j, ∃ i, ∀ x, f j (swapAt i x) = f j x) :
    contrast (fun x => ∑ j, f j x) = 0 := by
  unfold contrast
  simp only [mul_sum]
  rw [sum_comm]
  apply sum_eq_zero
  intro j _
  obtain ⟨i, h⟩ := omits j
  exact cancel i (f j) h

omit [DecidableEq ι] in
theorem unit (x : ι → Bool) : |weight x| = 1 := by
  unfold weight
  rw [Finset.abs_prod]
  apply prod_eq_one
  intro i _
  cases x i <;> simp

theorem least (f g : (ι → Bool) → ℝ) {b : ℝ} (fit : contrast g = 0)
    (cost : ∀ x, |f x - g x| ≤ b) :
    |contrast f| / Fintype.card (ι → Bool) ≤ b := by
  have pos : 0 < (Fintype.card (ι → Bool) : ℝ) := by positivity
  apply (div_le_iff₀ pos).mpr
  calc
    |contrast f| = |∑ x, weight x * (f x - g x)| := by
      simp only [mul_sub, sum_sub_distrib]
      change |contrast f| = |contrast f - contrast g|
      rw [fit, sub_zero]
    _ ≤ ∑ x, |weight x * (f x - g x)| := abs_sum_le_sum_abs _ _
    _ ≤ ∑ _ : ι → Bool, b := sum_le_sum fun x _ => by simpa [abs_mul, unit] using cost x
    _ = b * Fintype.card (ι → Bool) := by simp [mul_comm]

/-- Share the error equally over all corners, with alternating sign. -/
theorem attain (f : (ι → Bool) → ℝ) :
    ∃ g : (ι → Bool) → ℝ, contrast g = 0 ∧
      ∀ x, |f x - g x| = |contrast f| / Fintype.card (ι → Bool) := by
  let c := contrast f / Fintype.card (ι → Bool)
  refine ⟨fun x => f x - weight x * c, ?_, ?_⟩
  · have sq (x : ι → Bool) : weight x * (weight x * c) = c := by
      rw [← mul_assoc, ← sq, ← sq_abs, unit, one_pow, one_mul]
    have pos : 0 < (Fintype.card (ι → Bool) : ℝ) := by positivity
    simp only [contrast, mul_sub, sq, sum_sub_distrib, sum_const, card_univ, nsmul_eq_mul]
    exact sub_eq_zero.mpr (mul_div_cancel₀ (contrast f) pos.ne').symm
  · intro x
    simp [abs_mul, unit, c, abs_div]

end
end RedSky.Packets
