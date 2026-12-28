import Mathlib.Analysis.SpecialFunctions.Log.Basic
import Mathlib.Tactic.Linarith

/-! A fixed mixture left undisturbed. The rate is constant between
contacts. Crossing the cutoff immobilizes the remaining free fraction.
No brush, colour model or numerical time step enters these statements. -/
namespace RedSky.Binding
noncomputable section

def decay (k t f : ℝ) := f * Real.exp (-(t * k))
def rest (k c t f : ℝ) := if c < decay k t f then decay k t f else 0

theorem decay_add (k t u f : ℝ) :
    decay k (t + u) f = decay k u (decay k t f) := by
  simp only [decay, add_mul, neg_add, Real.exp_add, mul_assoc]

theorem strict (k t : ℝ) : StrictMono (decay k t) :=
  fun _ _ h => mul_lt_mul_of_pos_right h (Real.exp_pos _)

/-- A late reading cannot undo setting. The endpoint free amount is
independent of how a rest is subdivided. The observation date of the
first zero can still differ. -/
theorem rest_add (k c t u f : ℝ) (hk : 0 ≤ k) (hc : 0 ≤ c) (hu : 0 ≤ u) :
    rest k c (t + u) f = rest k c u (rest k c t f) := by
  unfold rest
  rw [decay_add]
  by_cases live : c < decay k t f
  · rw [if_pos live]
  · have down : decay k u c ≤ c := by
      exact mul_le_of_le_one_right hc (Real.exp_le_one_iff.mpr (neg_nonpos.mpr (mul_nonneg hu hk)))
    have stop := ((strict k u).monotone (le_of_not_gt live)).trans down
    rw [if_neg (not_lt_of_ge stop), if_neg live]
    simp [decay, not_lt_of_ge hc]

/-- The instant the uncut curve reaches a positive level. It may lie
before zero if the deposit already started below this level. -/
def crossing (k level f : ℝ) := Real.log (f / level) / k

theorem above {k level t f : ℝ} (hk : 0 < k) (hl : 0 < level) (hf : 0 < f) :
    level < decay k t f ↔ t < crossing k level f := by
  rw [decay, Real.exp_neg, ← div_eq_mul_inv, lt_div_iff₀ (Real.exp_pos _),
    crossing, lt_div_iff₀ hk, Real.lt_log_iff_exp_lt (div_pos hf hl), lt_div_iff₀ hl,
    mul_comm level]

theorem below {k level t f : ℝ} (hk : 0 < k) (hl : 0 < level) (hf : 0 < f) :
    decay k t f < level ↔ crossing k level f < t := by
  rw [decay, Real.exp_neg, ← div_eq_mul_inv, div_lt_iff₀ (Real.exp_pos _),
    crossing, div_lt_iff₀ hk, Real.log_lt_iff_lt_exp (div_pos hf hl), div_lt_iff₀ hl,
    mul_comm level]

end
end RedSky.Binding
