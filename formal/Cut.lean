import Mathlib.Data.Real.Basic
import Mathlib.Tactic.Ring

/-! An imaginary surface must pass the complete boundary state both ways.
The first result doesn't assume linearity, finite directions or unicity.
A port may include absorption, a source, and internal reflections. -/
namespace RedSky.Cut

variable {X : Type}
abbrev Port (X : Type) := X → X → X → X → Prop

/-- Inputs from above and below, then outputs to the top and bottom. -/
def join (a b : Port X) : Port X := fun sky floor outTop outBottom =>
  ∃ down up, a sky up outTop down ∧ b down floor up outBottom

theorem move (a b c : Port X) : join (join a b) c = join a (join b c) := by
  funext sky floor lo hi
  apply propext
  constructor
  · rintro ⟨d, u, ⟨x, y, ha, hb⟩, hc⟩
    exact ⟨x, y, ha, d, u, hb, hc⟩
  · rintro ⟨x, y, ha, d, u, hb, hc⟩
    exact ⟨d, u, ⟨x, y, ha, hb⟩, hc⟩

def empty : Port X := fun sky floor up down => up = floor ∧ down = sky

theorem insert (a : Port X) : join empty a = a ∧ join a empty = a := by
  constructor <;> funext sky floor up down <;> simp [join, empty]

noncomputable section

/-- Solve for the diffuse streams on the cut. The constants include all
incident light independent of the opposite returning stream. -/
def down (a b r s : ℝ) := (a + r * b) / (1 - r * s)
def up (a b r s : ℝ) := (b + s * a) / (1 - r * s)

theorem interface {a b r s : ℝ} (h : 1 - r * s ≠ 0) (d u : ℝ) :
    (d = a + r * u ∧ u = b + s * d) ↔ (d = down a b r s ∧ u = up a b r s) := by
  unfold down up
  constructor
  · rintro ⟨hd, hu⟩
    have ha : a = d - r * u := by rw [hd]; ring
    have hb : b = u - s * d := by rw [hu]; ring
    rw [ha, hb]
    constructor <;> rw [eq_div_iff h] <;> ring
  · rintro ⟨rfl, rfl⟩
    constructor <;> rw [div_eq_iff h, add_mul, mul_assoc, div_mul_cancel₀ _ h] <;> ring

/-- Along a final sightline with fixed source, subdivision is exact
when the two survival fractions multiply to the original one. -/
def pass (t source incoming : ℝ) := t * incoming + (1 - t) * source

theorem subdivide (a b s l : ℝ) :
    pass a s (pass b s l) = pass (a * b) s l := by
  unfold pass
  ring

end
end RedSky.Cut
