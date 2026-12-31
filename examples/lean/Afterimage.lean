import RedSky.Oil.Return

open RedSky.Oil RedSky.Binding

-- A single pressure can distinguish these films strictly inside the window.
-- At either endpoint every admissible pressure fails the test.
example (t : ℝ) :
    separatesAt 10 2 1 1 4 6 t ↔ Real.log (4 / 3.5) < t ∧ t < Real.log 6 := by
  rw [window (by norm_num) (by norm_num) (by norm_num) (by norm_num)
    (by norm_num) (by norm_num) (by norm_num)]
  norm_num [crossing]
