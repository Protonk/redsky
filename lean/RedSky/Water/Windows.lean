import RedSky.Water.Travel

/-! Three signed readings at one fixed face, on the same unforced coast.
The windows have the same width. They may overlap or shrink to points.
Exact identifiability gives no lower bound on a detectable difference. -/
namespace RedSky.Windows
open Real Water Water.Travel Water.Surface intervalIntegral
noncomputable section

def read (a b q width start : ℝ) :=
  ∫ r in (0:ℝ)..1, Fifth.surfaceAt (adjusted a b q) (start + width*r)

private def cubic (a b c x : ℝ) := a + b*x + c*x^3

private theorem formula (a b q w s : ℝ) (hw : 0 ≤ w) (hs : 0 ≤ s) :
    read a b q w s = exp (-s) *
      cubic (a*weight w) ((b+3*q)*weight (9*w)) (5*q*weight (25*w)) (exp (-8*s)) := by
  have h := Travel.segment a b q s w 0 hs hw
  simp only [neg_zero, exp_zero, sub_zero, zero_mul, one_mul] at h
  unfold read
  rw [← h]
  unfold Travel.mix cubic
  rw [show -9*s = -s + -8*s by ring, show -25*s = -s + -8*s + -8*s + -8*s by ring]
  simp only [exp_add]
  ring

private theorem positive (t : ℝ) : 0 < weight t := by
  rw [weight_eq]
  exact intervalIntegral_pos_of_pos_on (Continuous.intervalIntegrable (by fun_prop) _ _)
    (fun _ _ => exp_pos _) zero_lt_one

/-- The missing quadratic term matters. Three positive zeros force
the difference to vanish, by comparing two divided differences. -/
private theorem three {a b c x y z : ℝ} (hz : 0 < z) (zy : z < y) (yx : y < x)
    (X : cubic a b c x = 0) (Y : cubic a b c y = 0) (Z : cubic a b c z = 0) :
    a = 0 ∧ b = 0 ∧ c = 0 := by
  unfold cubic at X Y Z
  have first : b + c*(x^2 + x*y + y^2) = 0 := by
    apply (mul_eq_zero.mp (show (x-y)*(b+c*(x^2+x*y+y^2)) = 0 by linear_combination X - Y)).resolve_left
    exact sub_ne_zero.mpr yx.ne'
  have second : b + c*(y^2 + y*z + z^2) = 0 := by
    apply (mul_eq_zero.mp (show (y-z)*(b+c*(y^2+y*z+z^2)) = 0 by linear_combination Y - Z)).resolve_left
    exact sub_ne_zero.mpr zy.ne'
  have prod : c*((x-z)*(x+y+z)) = 0 := by linear_combination first - second
  have hc := (mul_eq_zero.mp prod).resolve_right
    (ne_of_gt (mul_pos (sub_pos.mpr (zy.trans yx)) (by linarith)))
  rw [hc] at first X
  simp at first
  simp [first] at X
  exact ⟨X, first, hc⟩

/-- For any two proposed windows a nonzero hidden coordinate can
agree with rest on both. The third root in y is negative. -/
theorem two_can_miss (w s t : ℝ) (hw : 0 ≤ w) (hs : 0 ≤ s) (ht : 0 ≤ t) :
    ∃ a b, read a b 1 w s = read 0 0 0 w s ∧ read a b 1 w t = read 0 0 0 w t := by
  let x := exp (-8*s)
  let y := exp (-8*t)
  let c := 5 * weight (25*w)
  let a := c*x*y*(x+y) / weight w
  let b := -c*(x^2 + x*y + y^2) / weight (9*w) - 3
  have leaf (r : ℝ) (hr : 0 ≤ r) :
      read a b 1 w r - read 0 0 0 w r =
      exp (-r) * c * (exp (-8*r) - x) * (exp (-8*r) - y) * (exp (-8*r) + x + y) := by
    rw [formula _ _ _ _ _ hw hr, formula _ _ _ _ _ hw hr]
    have hw1 := (positive w).ne'
    have hw3 := (positive (9*w)).ne'
    unfold cubic a b c
    simp only [mul_one, sub_add_cancel, div_mul_cancel₀ _ hw1, div_mul_cancel₀ _ hw3]
    ring
  exact ⟨a,b,sub_eq_zero.mp (by rw [leaf s hs]; simp [x]),
    sub_eq_zero.mp (by rw [leaf t ht]; simp [y])⟩

theorem identifies {a b q A B Q w s t u : ℝ}
    (hw : 0 ≤ w) (hs : 0 ≤ s) (st : s < t) (tu : t < u)
    (S : read a b q w s = read A B Q w s)
    (T : read a b q w t = read A B Q w t)
    (U : read a b q w u = read A B Q w u) :
    a = A ∧ b = B ∧ q = Q := by
  have test (l : ℝ) (hl : 0 ≤ l) (h : read a b q w l = read A B Q w l) :
      cubic ((a-A)*weight w) (((b+3*q)-(B+3*Q))*weight (9*w))
        ((5*q-5*Q)*weight (25*w)) (exp (-8*l)) = 0 := by
    rw [formula _ _ _ _ _ hw hl, formula _ _ _ _ _ hw hl] at h
    have eq := mul_left_cancel₀ (exp_pos (-l)).ne' h
    unfold cubic at eq ⊢
    linear_combination eq
  have ht := hs.trans st.le
  obtain ⟨ha,hb,hq⟩ := three (exp_pos (-8*u))
    (exp_lt_exp.mpr (by linarith : -8*u < -8*t))
    (exp_lt_exp.mpr (by linarith : -8*t < -8*s))
    (test s hs S) (test t ht T) (test u (ht.trans tu.le) U)
  have equalQ : q = Q := by
    linarith only [(mul_eq_zero.mp hq).resolve_right (positive _).ne']
  exact ⟨sub_eq_zero.mp ((mul_eq_zero.mp ha).resolve_right (positive _).ne'),
    by linarith only [equalQ, (mul_eq_zero.mp hb).resolve_right (positive _).ne'], equalQ⟩

end
end RedSky.Windows
