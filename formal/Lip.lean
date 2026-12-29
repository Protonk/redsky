import Mathlib.Data.Real.Basic
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-! In one vertical plane a point of the bed, a flat interface and the
eye lie at (0, -d), (a, 0) and (a+b, h). The ratio of the lower index
of refraction to the upper one is n > 1. Distances are positive, so we
can square the equality of tangential optical momenta without sign loss.
We assume a crossing and compare heights, independent of brightness. -/

namespace RedSky.Optics
noncomputable section

structure Crossing where
  a : ℝ
  b : ℝ
  d : ℝ
  h : ℝ
  n : ℝ
  a₀ : 0 < a
  b₀ : 0 < b
  d₀ : 0 < d
  h₀ : 0 < h
  denser : 1 < n
  snell : n^2 * a^2 * (b^2 + h^2) = b^2 * (a^2 + d^2)

namespace Crossing
variable (c : Crossing)

def direct (x : ℝ) := (c.h + c.d) * x / (c.a + c.b) - c.d

def bent (x : ℝ) :=
  if x ≤ c.a then c.d * x / c.a - c.d else c.h * (x - c.a) / c.b

/-- The crossing lies closer to the bed point in plan than the
intersection of the straight chord with the waterline. -/
theorem nearer : c.a * c.h < c.b * c.d := by
  have ha := c.a₀
  have hb := c.b₀
  have hd := c.d₀
  have hh := c.h₀
  have hn : 1 < c.n^2 := by nlinarith [c.denser, sq_nonneg (c.n - 1)]
  have hp : 0 < c.a^2 * (c.b^2 + c.h^2) := by positivity
  have hs : (c.a * c.h)^2 < (c.b * c.d)^2 := by
    linarith only [c.snell, mul_lt_mul_of_pos_right hn hp]
  by_contra! h
  have hh' : 0 ≤ c.a * c.h + c.b * c.d := by positivity
  linarith only [hs, mul_nonneg (sub_nonneg.mpr h) hh']

/-- The gain in clearance has a triangular profile, with its peak at
the crossing. It is independent of the shape of the intervening rim. -/
theorem gain (x : ℝ) :
    c.bent x - c.direct x = (c.b * c.d - c.a * c.h) / (c.a + c.b) *
      (if x ≤ c.a then x / c.a else (c.a + c.b - x) / c.b) := by
  have ha := c.a₀
  have hb := c.b₀
  unfold bent direct
  split_ifs <;> field_simp <;> ring

theorem above {x : ℝ} (hx : 0 < x) (hl : x < c.a + c.b) :
    c.direct x < c.bent x := by
  rw [← sub_pos, c.gain]
  refine mul_pos (div_pos (sub_pos.mpr c.nearer) (add_pos c.a₀ c.b₀)) ?_
  split
  · exact div_pos hx c.a₀
  · exact div_pos (sub_pos.mpr hl) c.b₀

def clears (bed path : ℝ → ℝ) :=
  ∀ x, 0 < x → x < c.a + c.b → bed x < path x

/-- For a height field with no overhangs a flat filling cannot cost a
previously clear geometric path. The reflected sky can still bury it. -/
theorem preserves (bed : ℝ → ℝ) (h : c.clears bed c.direct) : c.clears bed c.bent := by
  intro x hx hl
  exact lt_trans (h x hx hl) (c.above hx hl)

end Crossing
end
end RedSky.Optics
