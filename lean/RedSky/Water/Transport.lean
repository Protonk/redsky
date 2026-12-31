import Mathlib.Algebra.Order.BigOperators.Ring.Finset
import Mathlib.Data.Real.Basic
import Mathlib.Tactic.Ring

/-! A passive tracer on a finite set of wet cells with an optional
absorbing bin. Replace each wet face by two directed edges carrying
the positive and negative parts of its signed Courant number. -/
namespace RedSky
noncomputable section
open Finset

structure Transport (Cell Edge : Type) [Fintype Edge] [DecidableEq Cell] where
  src : Edge → Cell
  dst : Edge → Cell
  part : Edge → ℝ
  positive : ∀ e, 0 ≤ part e
  limit : ∀ i, (∑ e, if src e = i then part e else 0) ≤ 1

namespace Transport
variable {Cell Edge : Type} [Fintype Cell] [Fintype Edge] [DecidableEq Cell]
variable (T : Transport Cell Edge)

/-- The material left behind and the material received. -/
def keep (i : Cell) := 1 - ∑ e, if T.src e = i then T.part e else 0
def receive (m : Cell → ℝ) (i : Cell) (e : Edge) :=
  if T.dst e = i then T.part e * m (T.src e) else 0
def move (m : Cell → ℝ) (i : Cell) := T.keep i * m i + ∑ e, T.receive m i e

omit [Fintype Cell] in
theorem positive_move (m : Cell → ℝ) (hm : ∀ i, 0 ≤ m i) (i : Cell) :
    0 ≤ T.move m i := by
  refine add_nonneg (mul_nonneg (sub_nonneg.mpr (T.limit i)) (hm i)) (sum_nonneg ?_)
  intro e _
  unfold receive
  split
  · exact mul_nonneg (T.positive e) (hm _)
  exact le_rfl

/-- Total area includes any stranded material. -/
theorem closed (m : Cell → ℝ) : ∑ i, T.move m i = ∑ i, m i := by
  have left : ∑ i, ((∑ e, if T.src e = i then T.part e else 0) * m i) =
      ∑ e, T.part e * m (T.src e) := by
    simp only [sum_mul]
    rw [sum_comm]
    simp [ite_mul]
  have right : ∑ i, ∑ e, T.receive m i e = ∑ e, T.part e * m (T.src e) := by
    rw [sum_comm]
    simp [receive]
  simp only [move, sum_add_distrib, keep, sub_mul, one_mul, sum_sub_distrib, left, right, sub_add_cancel]

omit [Fintype Cell] in
private theorem linear (m n : Cell → ℝ) (i : Cell) :
    T.move m i - T.move n i = T.move (fun j => m j - n j) i := by
  have sub : ∀ e, T.receive (fun j => m j - n j) i e =
      T.receive m i e - T.receive n i e := by
    intro e
    unfold receive
    split <;> simp [mul_sub]
  simp only [move, sub, sum_sub_distrib, mul_sub]
  ring

omit [Fintype Cell] in
private theorem dominates (m : Cell → ℝ) (i : Cell) :
    |T.move m i| ≤ T.move (fun j => |m j|) i := by
  unfold move
  refine le_trans (abs_add_le _ _) (add_le_add ?_ ?_)
  · rw [abs_mul, abs_of_nonneg (show 0 ≤ T.keep i from sub_nonneg.mpr (T.limit i))]
  refine le_trans (abs_sum_le_sum_abs _ _) (sum_le_sum ?_)
  intro e _
  unfold receive
  split <;> simp [abs_mul, abs_of_nonneg (T.positive e)]

/-- For identical currents, the discrepancy can grow only through
unequal sources. This applies again at every subsequent substep. -/
theorem contract (m n a b : Cell → ℝ) :
    (∑ i, |(T.move m i + a i) - (T.move n i + b i)|) ≤
    (∑ i, |m i - n i|) + ∑ i, |a i - b i| := by
  rw [← T.closed (fun i => |m i - n i|), ← sum_add_distrib]
  refine sum_le_sum fun i _ => ?_
  rw [add_sub_add_comm, T.linear]
  exact le_trans (abs_add_le _ _) (add_le_add (T.dominates _ _) le_rfl)

/-- The two runs use the same transport at each step, but it can change
over time. Include stranding as a separate pass into the absorbing bin. -/
theorem account (steps : ℕ → Transport Cell Edge) (m n a b : ℕ → Cell → ℝ)
    (N : ℕ) (hm : ∀ k < N, ∀ i, m (k+1) i = (steps k).move (m k) i + a k i)
    (hn : ∀ k < N, ∀ i, n (k+1) i = (steps k).move (n k) i + b k i) :
    (∑ i, |m N i - n N i|) ≤
    (∑ i, |m 0 i - n 0 i|) + ∑ k ∈ range N, ∑ i, |a k i - b k i| := by
  induction N with
  | zero => simp
  | succ t ih =>
    simp only [hm t (Nat.lt_succ_self t), hn t (Nat.lt_succ_self t)]
    rw [sum_range_succ, ← add_assoc]
    refine le_trans ((steps t).contract (m t) (n t) (a t) (b t)) (add_le_add ?_ le_rfl)
    exact ih (fun k hk => hm k (Nat.lt_succ_of_lt hk)) (fun k hk => hn k (Nat.lt_succ_of_lt hk))

end Transport
end
end RedSky
