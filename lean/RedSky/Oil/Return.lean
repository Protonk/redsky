import RedSky.Oil.Binding
import RedSky.Oil.Yield

/-! When can a single pressure reading distinguish two deposits
after a common rest? No paint is supplied between departure and the
test. The rate, cutoff, mobile volume and spare capacity are common.
Once the layer sets, none of it can return to the brush. -/
namespace RedSky.Oil
open RedSky.Binding
noncomputable section

def afterRest (h room k c t f p : ℝ) :=
  if c < decay k t f then pickup h room (decay k t f) p else 0

/-- One possible pressure test on two independent specimens. -/
def separatesAt (h room k c a b t : ℝ) :=
  ∃ p : ℝ, 0 ≤ p ∧ p ≤ 1 ∧
    afterRest h room k c t a p = 0 ∧ 0 < afterRest h room k c t b p

theorem available_lt {h x y : ℝ} (hh : 0 < h) (hx : 0 ≤ x)
    (hxy : x < y) (hs : x < 0.35 * h) : available h x < available h y := by
  have pos : 0 < 0.35 * h := by linarith
  unfold available clip
  rw [max_eq_right (div_nonneg hx pos.le), min_eq_right ((div_lt_one pos).mpr hs).le]
  exact lt_min ((div_lt_one pos).mpr hs)
    (lt_max_of_lt_right (div_lt_div_of_pos_right hxy pos))

/-- The window opens as soon as the less oily layer leaves saturation.
It closes at the instant the other one sets. The earlier layer may
already be set. Use nonnegative t for a physical rest. -/
theorem window {h room k c a b t : ℝ}
    (hh : 0 < h) (hr : 0 < room) (hk : 0 < k) (hc : 0 < c)
    (ha : 0 < a) (hab : a < b) (hs : c < 0.35 * h) :
    separatesAt h room k c a b t ↔ crossing k (0.35 * h) a < t ∧ t < crossing k c b := by
  have order := strict k t hab
  rw [← below hk (hc.trans hs) ha, ← above hk hc (ha.trans hab)]
  constructor
  · rintro ⟨p, hp, hp', off, on⟩
    unfold afterRest at off on
    constructor
    · by_contra! hsat
      have live := hs.trans_le hsat
      rw [if_pos live] at off
      rw [if_pos (live.trans order),
        ← saturated _ _ _ _ hh hr hsat (hsat.trans order.le) p hp hp', off] at on
      exact (lt_irrefl _ on)
    · by_contra! set
      rw [if_neg (not_lt_of_ge set)] at on
      exact lt_irrefl _ on
  · rintro ⟨unsat, live⟩
    have hx : 0 < decay k t a := mul_pos ha (Real.exp_pos _)
    have sep := available_lt hh hx.le order unsat
    have low : threshold (available h (decay k t b)) < threshold (available h (decay k t a)) := by
      unfold threshold
      linarith
    have bound : 0 ≤ available h (decay k t a) ∧ available h (decay k t a) ≤ 1 :=
      ⟨le_min zero_le_one (le_max_left _ _), min_le_left _ _⟩
    refine ⟨threshold (available h (decay k t a)), ?_, ?_, ?_⟩
    · unfold threshold
      linarith
    · unfold threshold
      linarith
    · obtain ⟨off, on⟩ := distinguish _ _ _ room room _ hh hr low (le_refl _)
      unfold afterRest
      rw [if_pos live, off, ite_self]
      exact ⟨rfl, on⟩

/-- Films indistinguishable by every immediate pressure test at saturation
can be separated by *waiting* and then using just one pressure. -/
theorem wait_and_test {h room k c a b : ℝ}
    (hh : 0 < h) (hr : 0 < room) (hk : 0 < k) (hc : 0 < c)
    (hs : c < 0.35 * h) (ha : 0.35 * h ≤ a) (hab : a < b) :
    (∀ p : ℝ, 0 ≤ p → p ≤ 1 → afterRest h room k c 0 a p = afterRest h room k c 0 b p) ∧
    ∃ t : ℝ, 0 < t ∧ separatesAt h room k c a b t := by
  have la := hs.trans_le ha
  have lb := la.trans hab
  constructor
  · intro p hp hp'
    simpa [afterRest, decay, la, lb] using saturated h room a b hh hr ha (ha.trans hab.le) p hp hp'
  · have pos := hc.trans la
    have left : 0 ≤ crossing k (0.35 * h) a :=
      div_nonneg (Real.log_nonneg ((one_le_div (hc.trans hs)).mpr ha)) hk.le
    have order : crossing k (0.35 * h) a < crossing k c b := by
      apply div_lt_div_of_pos_right _ hk
      apply Real.log_lt_log (div_pos pos (hc.trans hs))
      exact (div_lt_div_of_pos_right hab (hc.trans hs)).trans
        (div_lt_div_of_pos_left (hc.trans lb) hc hs)
    obtain ⟨t, lo, hi⟩ := exists_between order
    exact ⟨t, left.trans_lt lo, (window hh hr hk hc pos hab hs).mpr ⟨lo, hi⟩⟩

end
end RedSky.Oil
