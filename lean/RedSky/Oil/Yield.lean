import Mathlib.Data.Real.Basic
import Mathlib.Tactic.Linarith

/-! One contact in Film.movable and Film.contact (site/lib/oil/paint.js).
    Compare two indistinguishable colours at fixed mobile volume h.
    The free part of the oil is absent from the diffuse optical reading.
    Room is the spare capacity *after* the incoming paint is released.
    All volumes may be in nL or in the same coat units. -/
namespace RedSky.Oil
noncomputable section

def clip (x : ℝ) := min 1 (max 0 x)
def available (h free : ℝ) := clip (free / (0.35 * h))
def threshold (u : ℝ) := 0.08 + 0.58 * (1 - u)

def pickup (h room free pressure : ℝ) :=
  let u := available h free
  let y := threshold u
  max 0 (min (h * clip ((pressure - y) / (1 - y)) * (0.18 + 0.82 * u)) room)

private theorem bounds (h free : ℝ) :
    0 ≤ available h free ∧ available h free ≤ 1 :=
  ⟨le_min zero_le_one (le_max_left _ _), min_le_left _ _⟩

private theorem range (h free : ℝ) :
    0 < threshold (available h free) ∧ threshold (available h free) < 1 := by
  obtain ⟨hu, hv⟩ := bounds h free
  unfold threshold
  constructor <;> linarith

/-- Between the yield points, including the upper endpoint, only the
more mobile film gives up paint. Only that contact needs spare capacity. -/
theorem distinguish (h a b ra rb p : ℝ) (hh : 0 < h) (hb : 0 < rb)
    (low : threshold (available h b) < p) (high : p ≤ threshold (available h a)) :
    pickup h ra a p = 0 ∧ 0 < pickup h rb b p := by
  constructor
  · have off : clip ((p - threshold (available h a)) / (1 - threshold (available h a))) = 0 := by
      have ht := sub_pos.mpr (range h a).2
      rw [clip, max_eq_left (div_nonpos_of_nonpos_of_nonneg (sub_nonpos.mpr high) ht.le),
        min_eq_right zero_le_one]
    simp only [pickup, off, mul_zero, zero_mul, max_eq_left (min_le_left (0 : ℝ) ra)]
  · have on : 0 < clip ((p - threshold (available h b)) / (1 - threshold (available h b))) := by
      exact lt_min zero_lt_one (lt_max_of_lt_right
        (div_pos (sub_pos.mpr low) (sub_pos.mpr (range h b).2)))
    have hu := (bounds h b).1
    have pos : 0 < 0.18 + 0.82 * available h b := by linarith
    exact lt_max_of_lt_right (lt_min (mul_pos (mul_pos hh on) pos) hb)

/-- Take a pigment with a positive amount in each film and none on the
incoming hairs. The returned load contains the picked fraction of that
pigment. A second stroke releasing the entire load would deliver it. -/
theorem pigment (h a b ra rb p qa qb : ℝ) (hh : 0 < h) (hb : 0 < rb) (hq : 0 < qb)
    (low : threshold (available h b) < p) (high : p ≤ threshold (available h a)) :
    qa * (pickup h ra a p / h) = 0 ∧ 0 < qb * (pickup h rb b p / h) := by
  obtain ⟨off, on⟩ := distinguish h a b ra rb p hh hb low high
  exact ⟨by rw [off, zero_div, mul_zero], mul_pos hq (div_pos on hh)⟩

/-- At fixed positive mobile volume and spare capacity, two films agree
under every pressure experiment exactly when their *clipped* fractions
agree. Free oil above saturation cannot be recovered by this experiment. -/
theorem all_pressures (h room a b : ℝ) (hh : 0 < h) (hr : 0 < room) :
    (∀ p : ℝ, 0 ≤ p → p ≤ 1 → pickup h room a p = pickup h room b p) ↔
      available h a = available h b := by
  constructor
  · intro agree
    have order (x y : ℝ) (hlt : available h x < available h y)
        (same : ∀ p : ℝ, 0 ≤ p → p ≤ 1 → pickup h room x p = pickup h room y p) : False := by
      have sep : threshold (available h y) < threshold (available h x) := by
        unfold threshold
        linarith
      obtain ⟨off, on⟩ := distinguish h x y room room _ hh hr sep (le_refl _)
      obtain ⟨lo, hi⟩ := range h x
      rw [← same _ lo.le hi.le, off] at on
      exact (lt_irrefl _ on)
    exact le_antisymm (le_of_not_gt fun hlt => order b a hlt fun p l u => (agree p l u).symm)
      (le_of_not_gt fun hlt => order a b hlt agree)
  · intro eq p _ _
    simp only [pickup, eq]

/-- Both deposits can carry more free oil than a single stroke can
discriminate. This says nothing about what further drying will reveal. -/
theorem saturated (h room a b : ℝ) (hh : 0 < h) (hr : 0 < room)
    (ha : 0.35 * h ≤ a) (hb : 0.35 * h ≤ b) :
    ∀ p : ℝ, 0 ≤ p → p ≤ 1 → pickup h room a p = pickup h room b p := by
  have hc (x : ℝ) (hx : 0.35 * h ≤ x) : available h x = 1 := by
    have pos : 0 < 0.35 * h := by linarith
    exact min_eq_left (le_trans ((one_le_div pos).mpr hx) (le_max_right _ _))
  exact (all_pressures h room a b hh hr).mpr ((hc a ha).trans (hc b hb).symm)

end
end RedSky.Oil
