import Mathlib.Data.Real.Basic
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.Ring

/-! Constrained application at a single site. All quantities are in the
same volume units. The first part is independent of contact mechanics. -/

namespace RedSky.Interval
noncomputable section

def project (lo hi x : ℝ) := min hi (max lo x)

theorem feasible {lo hi : ℝ} (order : lo ≤ hi) (x : ℝ) :
    lo ≤ project lo hi x ∧ project lo hi x ≤ hi :=
  ⟨le_min order (le_max_left _ _), min_le_left _ _⟩

/-- A pair of different requests can land in the same place. -/
theorem response {lo hi x y : ℝ} (xy : x < y) :
    project lo hi x < project lo hi y ↔ lo < hi ∧ lo < y ∧ x < hi := by
  unfold project
  constructor
  · intro h
    have a := lt_of_lt_of_le h (min_le_left _ _)
    have b := lt_of_lt_of_le h (min_le_right _ _)
    have c := (min_lt_iff.mp a).resolve_left (lt_irrefl _)
    rw [min_eq_right c.le] at b
    exact ⟨(max_lt_iff.mp c).1,
      (lt_max_iff.mp ((le_max_left _ _).trans_lt b)).resolve_left (lt_irrefl _),
      (max_lt_iff.mp c).2⟩
  · rintro ⟨width, left, right⟩
    have below := max_lt width right
    rw [min_eq_right below.le]
    exact lt_min below ((max_lt left xy).trans_le (le_max_right _ _))

/-- The mean request uniquely minimizes the sum of the two squared errors
after projection. Use the same request twice for the one-goal case. -/
theorem best {lo hi z : ℝ} (lower : lo ≤ z) (upper : z ≤ hi) (a b : ℝ)
    (different : z ≠ project lo hi ((a + b) / 2)) :
    let q := project lo hi ((a + b) / 2)
    (q - a)^2 + (q - b)^2 < (z - a)^2 + (z - b)^2 := by
  let x := (a + b) / 2
  have sign : 0 ≤ (z - project lo hi x) * (project lo hi x - x) := by
    unfold project
    by_cases left : x ≤ lo
    · rw [max_eq_left left, min_eq_right (lower.trans upper)]
      exact mul_nonneg (sub_nonneg.mpr lower) (sub_nonneg.mpr left)
    rw [max_eq_right (le_of_not_ge left)]
    rcases le_total hi x with right | inside
    · rw [min_eq_left right]
      exact mul_nonneg_of_nonpos_of_nonpos (sub_nonpos.mpr upper) (sub_nonpos.mpr right)
    · simp [min_eq_right inside]
  have strict := sq_pos_of_ne_zero (sub_ne_zero.mpr different)
  dsimp only [x] at sign
  dsimp only
  linarith

end
end RedSky.Interval

namespace RedSky.Contact
open RedSky.Interval
noncomputable section

/-- Add potential pickup to the desired net change, then limit delivery
to what is actually on the hairs. -/
def give (load pull x : ℝ) := min load (max 0 (x + pull))
/-- Room is spare capacity *before* release. In the physical case
load, room and pull are nonnegative. -/
def net (load room pull x : ℝ) :=
  let g := give load pull x
  g - min pull (room + g)

def lower (room pull : ℝ) := max (-room) (-pull)
def upper (load room pull : ℝ) := max (-room) (load - pull)

theorem ordered {load : ℝ} (h : 0 ≤ load) (room pull : ℝ) :
    lower room pull ≤ upper load room pull :=
  max_le_max (le_refl _) (by linarith)

/-- The existing exchange computes a projection, even when freeing room
on the brush is what limits pickup. No assumption that pull fits. -/
theorem is_projection (load room pull x : ℝ) :
    net load room pull x = project (lower room pull) (upper load room pull) x := by
  have diff (a : ℝ) : a - min pull (room + a) = max (-room) (a - pull) := by
    rcases le_total pull (room + a) with h | h
    · rw [min_eq_left h, max_eq_right (by linarith : -room ≤ a - pull)]
    · rw [min_eq_right h, max_eq_left (by linarith : a - pull ≤ -room)]
      ring
  unfold net
  dsimp only
  rw [diff, give, ← min_sub_sub_right, ← max_sub_sub_right, zero_sub, add_sub_cancel_right,
    max_min_distrib_left, ← max_assoc]
  rfl

theorem sensitive {load room pull x y : ℝ} (xy : x < y) :
    net load room pull x < net load room pull y ↔
      lower room pull < upper load room pull ∧ lower room pull < y ∧ x < upper load room pull := by
  rw [is_projection, is_projection, response xy]

theorem delivery {load pull x y : ℝ} (xy : x < y) :
    give load pull x < give load pull y ↔ 0 < load ∧ 0 < y + pull ∧ x + pull < load :=
  response (add_lt_add_left xy pull)

/-- If the set paint alone meets every target above the primer,
even lifting the entire mobile layer cannot make room for delivery.
The bound persists for as long as the set layer can only grow. -/
theorem blocked {load pull mobile target limit dry : ℝ} (hl : 0 ≤ load)
    (hp : pull ≤ mobile) (ht : target ≤ limit) (hd : limit ≤ dry) :
    give load pull (target - mobile - dry) = 0 := by
  unfold give
  rw [max_eq_left (by linarith : target - mobile - dry + pull ≤ 0), min_eq_right hl]

/-- Mobile fill and the change needed to meet the surrounding surface
can disagree. No other admissible net change has as small a total cost. -/
theorem best_contact {load room pull z : ℝ} (a b : ℝ)
    (lo : lower room pull ≤ z) (hi : z ≤ upper load room pull)
    (ne : z ≠ net load room pull ((a + b) / 2)) :
    let q := net load room pull ((a + b) / 2)
    (q - a)^2 + (q - b)^2 < (z - a)^2 + (z - b)^2 := by
  rw [is_projection] at ne ⊢
  exact best lo hi a b ne

/-- A full brush can exchange paint without changing the height. -/
theorem exchange {load pull x y : ℝ} (xy : x < y) (nonpos : y ≤ 0)
    (start : 0 < x + pull) (fits : y + pull ≤ load) :
    net load 0 pull x = 0 ∧ net load 0 pull y = 0 ∧ give load pull x < give load pull y := by
  have act (z : ℝ) (a : x ≤ z) (b : z ≤ y) : give load pull z = z + pull := by
    unfold give
    rw [max_eq_right (by linarith : 0 ≤ z + pull), min_eq_right (by linarith : z + pull ≤ load)]
  simp only [net, act x le_rfl xy.le, act y xy.le le_rfl, zero_add,
    min_eq_right (by linarith : x + pull ≤ pull), min_eq_right (by linarith : y + pull ≤ pull),
    sub_self]
  exact ⟨trivial, trivial, by linarith⟩

end
end RedSky.Contact
