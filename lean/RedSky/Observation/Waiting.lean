import Mathlib.Algebra.Order.Archimedean.Real.Basic
import Mathlib.Tactic.Linarith

/-! The attainable readings are distances after permitted continuations.
The prefix hypothesis includes both the accounting and the ability
to run the later test after waiting, with the same observations. -/

namespace RedSky.Waiting
noncomputable section

theorem paid (readings : ℝ → ℝ → Set ℝ) (t s b cost : ℝ)
    (possible : (readings (t+s) b).Nonempty)
    (bounded : BddAbove (readings t (b+cost)))
    (waitFirst : readings (t+s) b ⊆ readings t (b+cost)) :
    sSup (readings (t+s) b) ≤ sSup (readings t (b+cost)) :=
  csSup_le_csSup bounded possible waitFirst

theorem free (readings : ℝ → ℝ → Set ℝ) (b : ℝ)
    (possible : ∀ t, (readings t b).Nonempty)
    (bounded : ∀ t, BddAbove (readings t b))
    (waitFirst : ∀ t s, 0 ≤ s → readings (t+s) b ⊆ readings t b) :
    Antitone (fun t => sSup (readings t b)) := by
  intro t u h
  apply csSup_le_csSup (bounded t) (possible u)
  simpa using waitFirst t (u-t) (sub_nonneg.mpr h)

/-- Contact at either end of the open window fails. Waiting exactly
the budget is permitted, as is testing immediately. -/
theorem opportunity {t b l r : ℝ} (budget : 0 ≤ b) (window : l < r) :
    (∃ s : ℝ, 0 ≤ s ∧ s ≤ b ∧ l < t+s ∧ t+s < r) ↔ l < t+b ∧ t < r := by
  constructor
  · rintro ⟨s, hs, hb, lo, hi⟩
    constructor <;> linarith
  · rintro ⟨lo, hi⟩
    by_cases h : l < t
    · exact ⟨0, le_rfl, budget, by linarith, by linarith⟩
    obtain ⟨u, hu, hu'⟩ := exists_between (lt_min lo window)
    obtain ⟨endTime, endWindow⟩ := lt_min_iff.mp hu'
    exact ⟨u-t, by linarith, by linarith, by linarith, by linarith⟩

/-- Given the first admissible tick strictly past the left endpoint,
all later ticks cost at least as much and reach at least as far. -/
theorem clock {t b l r step : ℝ} {k : ℕ} (rate : 0 < step)
    (first : l < t+k*step) (earliest : ∀ j : ℕ, l < t+j*step → k ≤ j) :
    (∃ j : ℕ, j*step ≤ b ∧ l < t+j*step ∧ t+j*step < r) ↔ k*step ≤ b ∧ t+k*step < r := by
  constructor
  · rintro ⟨j, cost, lo, hi⟩
    have h := mul_le_mul_of_nonneg_right (Nat.cast_le.mpr (earliest j lo) : (k:ℝ) ≤ j) rate.le
    exact ⟨h.trans cost, by linarith⟩
  · rintro ⟨cost, hi⟩
    exact ⟨k, cost, first, hi⟩

end
end RedSky.Waiting
