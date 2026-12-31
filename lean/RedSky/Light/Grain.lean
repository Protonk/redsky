import Mathlib.Analysis.Real.Sqrt
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-! The opaque Kubelka–Munk relation in a single band. This applies to
any granular layer. Scattering and absorption need no absolute scale.
The wetting law supplying the relative scattering is a separate model. -/

namespace RedSky.Grain
noncomputable section

def remission (r : ℝ) := (1 - r)^2 / (2*r)

def reflectance (x : ℝ) := 1 / (1 + x + Real.sqrt (x * (x + 2)))

theorem range {x : ℝ} (hx : 0 ≤ x) : 0 < reflectance x ∧ reflectance x ≤ 1 := by
  have h := Real.sqrt_nonneg (x * (x + 2))
  unfold reflectance
  exact ⟨by positivity, (div_le_iff₀ (by positivity)).mpr (by linarith)⟩

theorem inverse {x : ℝ} (hx : 0 ≤ x) : remission (reflectance x) = x := by
  have hs := Real.sq_sqrt (show 0 ≤ x * (x + 2) by positivity)
  have hp : 0 < 1 + x + Real.sqrt (x * (x + 2)) := by positivity
  unfold remission reflectance
  field_simp
  linarith only [hs]

theorem ordered {a b : ℝ} (ha : 0 < a) (hb : b ≤ 1) (hab : a < b) :
    remission b < remission a := by
  have hp : 0 < b := ha.trans hab
  have h : a*b < 1 := lt_of_le_of_lt (mul_le_of_le_one_right ha.le hb) (hab.trans_le hb)
  unfold remission
  field_simp
  linarith only [mul_pos (sub_pos.mpr hab) (sub_pos.mpr h)]

/-- At fixed absorption, less scattering darkens the layer. Excludes
perfectly reflecting white and the singular black endpoint. -/
theorem darker {r s : ℝ} (hr : 0 < r) (hw : r < 1) (hs : 0 < s) (hl : s < 1) :
    reflectance (remission r / s) < r := by
  have hx : 0 < remission r := by
    have : 0 < 1-r := by linarith
    unfold remission
    positivity
  have hi := inverse (div_pos hx hs).le
  have hp : remission r < remission r / s :=
    (lt_div_iff₀ hs).mpr (mul_lt_of_lt_one_right hx hl)
  rcases lt_trichotomy (reflectance (remission r / s)) r with h|h|h
  · exact h
  · rw [h] at hi
    exact (hp.ne hi).elim
  · have ht := ordered hr (range (div_pos hx hs).le).2 h
    exact (ht.not_ge (by rw [hi]; exact hp.le)).elim

/-- Filling a fraction of the pores changes only the scatterers
assigned to grain interfaces. -/
def scatter (share filled residual : ℝ) := 1 - share*filled*(1-residual)

theorem scatter_bounds {a u q : ℝ} (ha : 0 ≤ a) (ha' : a < 1)
    (hu : 0 ≤ u) (hu' : u ≤ 1) (hq : 0 ≤ q) (hq' : q ≤ 1) :
    0 < scatter a u q ∧ scatter a u q ≤ 1 := by
  have h := mul_le_of_le_one_right ha hu'
  have k := mul_le_of_le_one_right (mul_nonneg ha hu) (sub_le_self 1 hq)
  have l := mul_nonneg (mul_nonneg ha hu) (sub_nonneg.mpr hq')
  unfold scatter
  constructor <;> linarith

end
end RedSky.Grain
