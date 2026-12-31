import RedSky.Water.Face
import RedSky.Light.Immersion

-- Uphill by one centimetre. The positive head enters flow by subtraction.
-- Both trials use the same clock (rate × dt / depth²) and zero other height.
noncomputable def head : ℝ := 9.81 * (1 / 60) * 0.5 * (0.01 / 0.08)
noncomputable def clock : ℝ := 0.0026 * (1 / 60) / (0.5 ^ 2)

example :
    RedSky.receive 0 ((1 / 60) / 0.08) 0 0.1 0 head clock ≠
    RedSky.receive 0 ((1 / 60) / 0.08) 0 0 0 head clock := by
  intro same
  have ht : 0 < clock := by unfold clock; norm_num
  rw [RedSky.detects _ _ _ _ _ _ _ _ ht (by norm_num)] at same
  norm_num at same

-- Conditional on exact passive coefficients supplied by the caller.
-- This does not certify the midpoint integration or floating point errors.
example (c : RedSky.Optics.Cavity) (white : c.rock = 1)
    (clear : c.sky + c.back = 1) : c.response = 1 :=
  c.white white clear

example (c : RedSky.Optics.Cavity) : c.back ≠ 1 := c.escape.ne
