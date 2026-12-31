import RedSky.Oil.Return
import Mathlib.Tactic.NormNum

open RedSky.Oil RedSky.Binding

-- One coat, half binder. The first deposit has a two-minute lead.
-- Assume the common positive rate of this mixture and room for eight
-- coats. This describes real pressures independently of hand resolution.
-- The first deposit must still be mobile when the second lands.
example (k t : ℝ) (hk : 0 < k) (live : 0.05 * 0.5 < decay k 120 0.5) :
    separatesAt 1 8 k (0.05 * 0.5) (decay k 120 0.5) 0.5 t ↔
      crossing k 0.35 (decay k 120 0.5) < t ∧
      t < crossing k (0.05 * 0.5) 0.5 := by
  have earlier : decay k 120 0.5 < 0.5 := by
    unfold decay
    exact mul_lt_of_lt_one_right (by norm_num) (Real.exp_lt_one_iff.mpr (by linarith))
  have positive : 0 < decay k 120 0.5 := lt_trans (by norm_num) live
  rw [window (h := 1) (room := 8) (by norm_num) (by norm_num) hk (by norm_num)
    positive earlier (by norm_num), mul_one]
