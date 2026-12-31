import RedSky.Oil.Return

open RedSky.Oil RedSky.Binding

-- A single pressure can distinguish these films strictly inside the window.
-- At either endpoint every admissible pressure fails the test.
example (t : ℝ) :
    separatesAt 10 2 1 1 4 6 t ↔ Real.log (4 / 3.5) < t ∧ t < Real.log 6 := by
  rw [window (by norm_num) (by norm_num) (by norm_num) (by norm_num)
    (by norm_num) (by norm_num) (by norm_num)]
  norm_num [crossing]

-- Ten coats of pure binder set at half a coat of free oil.
-- Keep the measured rate in inverse seconds. The closing time moves.
example (k t : ℝ) (hk : 0 < k) :
    separatesAt 10 2 k (0.05 * 10) 4 6 t ↔
      Real.log (4 / 3.5) / k < t ∧ t < Real.log 12 / k := by
  rw [window (by norm_num) (by norm_num) hk (by norm_num)
    (by norm_num) (by norm_num) (by norm_num)]
  norm_num [crossing]

-- No mixture of ten coats in this painter can set at one coat.
example (pigment binder : ℝ) (hp : 0 ≤ pigment) (h : pigment + binder = 10) :
    0.05 * binder < 1 := by linarith
