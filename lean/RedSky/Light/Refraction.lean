import RedSky.Water.Transport

/-! Two sides of a flat interface in a planar light field. Bin widths
are measured in tangential optical momentum p = n sin θ. The common
weight of two bins is the integral of power transmission over their
overlap. The hypotheses also apply to a reciprocal quadrature rule.
No approximation to the Fresnel equations is proved here. -/

namespace RedSky.Optics
noncomputable section
open Finset

variable {I J : Type} [Fintype I] [Fintype J]

structure Interface (I J : Type) [Fintype I] [Fintype J] where
  air : I → ℝ
  water : J → ℝ
  weight : I → J → ℝ
  nonneg : ∀ i j, 0 ≤ weight i j
  left : ∀ i, ∑ j, weight i j ≤ air i
  right : ∀ j, ∑ i, weight i j ≤ water j

namespace Interface
variable (f : Interface I J)

/-- Flux leaving on the air side. Inputs are densities per unit p. -/
def up (a : I → ℝ) (b : J → ℝ) (i : I) : ℝ :=
  (f.air i - ∑ j, f.weight i j) * a i + ∑ j, f.weight i j * b j

def down (a : I → ℝ) (b : J → ℝ) (j : J) : ℝ :=
  (f.water j - ∑ i, f.weight i j) * b j + ∑ i, f.weight i j * a i

theorem positive (a : I → ℝ) (b : J → ℝ) (ha : ∀ i, 0 ≤ a i) (hb : ∀ j, 0 ≤ b j) :
    (∀ i, 0 ≤ f.up a b i) ∧ (∀ j, 0 ≤ f.down a b j) := by
  constructor
  · intro i
    exact add_nonneg (mul_nonneg (sub_nonneg.mpr (f.left i)) (ha i))
      (sum_nonneg fun j _ => mul_nonneg (f.nonneg i j) (hb j))
  · intro j
    exact add_nonneg (mul_nonneg (sub_nonneg.mpr (f.right j)) (hb j))
      (sum_nonneg fun i _ => mul_nonneg (f.nonneg i j) (ha i))

theorem balance (a : I → ℝ) (b : J → ℝ) :
    (∑ i, f.up a b i) + (∑ j, f.down a b j) =
    (∑ i, f.air i * a i) + ∑ j, f.water j * b j := by
  simp only [up, down, sub_mul, sum_mul, sum_add_distrib, sum_sub_distrib]
  rw [sum_comm (f := fun i j => f.weight i j * a i),
      sum_comm (f := fun i j => f.weight i j * b j)]
  ring

/-- No angular pattern can be created from equal incident density. -/
theorem equilibrium (c : ℝ) :
    (∀ i, f.up (fun _ => c) (fun _ => c) i = f.air i * c) ∧
    (∀ j, f.down (fun _ => c) (fun _ => c) j = f.water j * c) := by
  constructor <;> intro k <;> simp only [up, down, ← sum_mul] <;> ring

/-- A water bin beyond the critical angle sends all its energy back. -/
theorem trapped (a : I → ℝ) (b : J → ℝ) (j : J) (h : ∀ i, f.weight i j = 0) :
    f.down a b j = f.water j * b j := by
  simp [down, h]

end Interface

/-- Include absorption and escape among the destinations. No assumption
that the same transport or illumination holds at successive steps. -/
theorem inventory {Cell Edge : Type} [Fintype Cell] [Fintype Edge] [DecidableEq Cell]
    (steps : ℕ → Transport Cell Edge) (m sky : ℕ → Cell → ℝ) (N : ℕ)
    (evolve : ∀ k < N, ∀ i, m (k+1) i = (steps k).move (m k) i + sky k i) :
    (∑ i, m N i) = (∑ i, m 0 i) + ∑ k ∈ range N, ∑ i, sky k i := by
  induction N with
  | zero => simp
  | succ t ih =>
    simp only [evolve t (Nat.lt_succ_self t), sum_add_distrib, Transport.closed]
    rw [ih (fun k hk => evolve k (Nat.lt_succ_of_lt hk)), sum_range_succ, add_assoc]

end
end RedSky.Optics
