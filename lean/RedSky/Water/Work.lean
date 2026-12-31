import Water

/- One Red Sky face. All energies per unit area and density. The pressure identity
   assumes fixed resting depth. The assembled graph follows below.
   All results concern real arithmetic. -/
namespace RedSky
noncomputable section
open Real

def kinetic (h m s : ℝ) := (m^2 + s^2) / (2*h)

def upperWork (h m s j : ℝ) :=
  Water.work j ((m+s)/h) 2 (j/h)

def surfaceWork (h m s j : ℝ) :=
  j * Water.surfaceVelocity π (√2) ((m+j/2)/h) ((s+j/2)/h)

/-- The implemented impulse is work against the mean upper-half velocity.
    The value at the middle of the impulse gives the exact quadratic change. -/
theorem wind (h m s j : ℝ) (hh : h ≠ 0) :
    kinetic h (m+j) (s+j) - kinetic h m s = upperWork h m s j := by
  unfold kinetic upperWork Water.work
  field_simp
  ring

/-- An algebraic witness. Mid-impulse moments are (2,-1) at unit depth.
    The upper half moves with the wind and the very top moves against it. -/
theorem disagree :
    0 < upperWork 1 (3/2) (-3/2) 1 ∧ surfaceWork 1 (3/2) (-3/2) 1 < 0 := by
  constructor
  · norm_num [upperWork, Water.work]
  · unfold surfaceWork Water.surfaceVelocity Water.tilt
    have small : √2 < 2 := by nlinarith [Real.sq_sqrt (by norm_num : (0:ℝ) ≤ 2)]
    have eq : (√2 - 1) * (((3:ℝ)/2 + 1/2)/1) + √2 * ((-3/2 + 1/2)/1) =
        √2 - 2 := by ring
    rw [eq, one_mul]
    exact mul_neg_of_pos_of_neg (by positivity) (sub_neg.mpr small)

/-- For pressure impulse p following wind j, subtract the linear part of
    the potential exchange p*next/h. The remainder is explicit even when
    the new discharge next has undergone column damping. To sum this over
    the grid, still add g/2 times the squared elevation increments. -/
theorem pressure (h m s j p next : ℝ) (hh : h ≠ 0) :
    kinetic h (m+j+p) (s+j) - kinetic h (m+j) (s+j) - p*next/h =
    p*(m+j+p/2-next)/h := by
  unfold kinetic
  field_simp
  ring

end
end RedSky

/-! A finite closed wet graph, with fixed resting depths. Cells have equal
area, divided out of every term. The two-layer kinetic energy is stored on
oriented faces, the surface potential on cells. Incoming discharge is
positive. Edges to dry cells are absent. -/
namespace RedSky
noncomputable section
open Finset

structure Basin (Cell Face : Type) where
  src : Face → Cell
  dst : Face → Cell
  h : Face → ℝ
  m : Face → ℝ
  s : Face → ℝ
  j : Face → ℝ
  η : Cell → ℝ
  g : ℝ
  r : ℝ
  depth : ∀ e, 0 < h e
  gravity : 0 ≤ g

namespace Basin
variable {Cell Face : Type} (w : Basin Cell Face)
variable [Fintype Cell] [Fintype Face] [DecidableEq Cell]

/-- One shared face value for each horizontal or vertical pair of wet
cells. m and s are discharges. The ratio r is dt/dx. -/
def rise (q : Face → ℝ × ℝ) (i : Cell) :=
  w.r * ∑ e, ((if w.dst e = i then (q e).1 else 0) -
               (if w.src e = i then (q e).1 else 0))

def jump (v : Cell → ℝ) (e : Face) := v (w.dst e) - v (w.src e)

/-- Summation by parts needs no regularity of the shoreline. -/
theorem by_parts (v : Cell → ℝ) (q : Face → ℝ × ℝ) :
    ∑ i, v i * w.rise q i = w.r * ∑ e, w.jump v e * (q e).1 := by
  simp only [rise, mul_sum]
  rw [sum_comm]
  refine sum_congr rfl fun e _ => ?_
  simp [mul_sub, mul_ite, sum_sub_distrib, jump, sub_mul]
  ring

theorem closed (q : Face → ℝ × ℝ) : ∑ i, w.rise q i = 0 := by
  simpa [jump] using w.by_parts (fun _ => 1) q

def kick (e : Face) := -w.g * w.r * w.h e * w.jump w.η e
def U (e : Face) := w.m e + w.j e + w.kick e
def V (e : Face) := w.s e + w.j e
def mixed (τ : Face → ℝ) (e : Face) := Water.step (τ e) (w.U e, w.V e)

def input (e : Face) := upperWork (w.h e) (w.m e) (w.s e) (w.j e)
def loss (q : Face → ℝ × ℝ) (e : Face) :=
  kinetic (w.h e) (w.U e) (w.V e) - kinetic (w.h e) (q e).1 (q e).2

def residual (q : Face → ℝ × ℝ) (e : Face) :=
  w.kick e * (w.m e + w.j e + w.kick e / 2 - (q e).1) / w.h e

def split (q : Face → ℝ × ℝ) :=
  (∑ e, w.residual q e) + (∑ i, w.g * (w.rise q i)^2 / 2)

def energy (q : Face → ℝ × ℝ) (z : Cell → ℝ) :=
  (∑ e, kinetic (w.h e) (q e).1 (q e).2) + (∑ i, w.g * (z i)^2 / 2)

omit [Fintype Cell] [Fintype Face] [DecidableEq Cell] in
theorem face_work (q : Face → ℝ × ℝ) (e : Face) :
    kinetic (w.h e) (q e).1 (q e).2 - kinetic (w.h e) (w.m e) (w.s e)
    = w.input e - w.loss q e + w.residual q e - w.g * w.r * (w.jump w.η e * (q e).1) := by
  have depth := (w.depth e).ne'
  have term : w.kick e * (q e).1 / w.h e = -w.g * w.r * (w.jump w.η e * (q e).1) := by
    unfold kick
    field_simp
  have hp := pressure (w.h e) (w.m e) (w.s e) (w.j e) (w.kick e) (q e).1 depth
  rw [term] at hp
  unfold input loss U V residual
  linear_combination hp + wind (w.h e) (w.m e) (w.s e) (w.j e) depth

/-- Balance holds for *any* pair of output discharges per face.
It does not identify the column motion. -/
theorem balance (q : Face → ℝ × ℝ) :
    w.energy q (fun i => w.η i + w.rise q i) -
    w.energy (fun e => (w.m e, w.s e)) w.η =
    (∑ e, w.input e) - (∑ e, w.loss q e) + w.split q := by
  have hf := sum_congr (s₁ := Finset.univ) rfl (fun e _ => w.face_work q e)
  have hv : ∑ i, (w.g * (w.η i + w.rise q i)^2 / 2 - w.g * (w.η i)^2 / 2) =
      ∑ i, (w.g * (w.η i * w.rise q i) + w.g * (w.rise q i)^2 / 2) := by
    refine sum_congr rfl fun i _ => ?_
    ring
  simp only [sum_sub_distrib, sum_add_distrib, ← mul_sum, w.by_parts] at hf hv
  unfold energy split
  dsimp only
  linear_combination hf + hv

omit [Fintype Cell] [DecidableEq Cell] in
theorem nonnegative (τ : Face → ℝ) (ht : ∀ e, 0 ≤ τ e) :
    0 ≤ ∑ e, w.loss (w.mixed τ) e := by
  refine sum_nonneg fun e _ => sub_nonneg.mpr ?_
  exact div_le_div_of_nonneg_right (Water.dissipates (w.U e) (w.V e) (τ e) (ht e))
    (mul_nonneg (by norm_num) (w.depth e).le)

open APulso Real Water

private theorem decay_bound (a x t : ℝ) (hx : 0 ≤ x) (ht : x ≤ 9*t) :
    (a - a * exp (-x))^2 ≤ (9*t)^2 * a^2 := by
  have low : 0 ≤ 1 - exp (-x) := sub_nonneg.mpr (exp_le_one_iff.mpr (by linarith))
  have high : 1 - exp (-x) ≤ 9*t := by linarith [add_one_le_exp (-x)]
  calc
    _ = (1 - exp (-x))^2 * a^2 := by ring
    _ ≤ _ := mul_le_mul_of_nonneg_right (pow_le_pow_left₀ low high 2) (sq_nonneg _)

private theorem norm_moments (a b : ℝ) :
    (Column.moments a b).1^2 + (Column.moments a b).2^2 =
      (1 + (√2-1)^2) * (2/π)^2 * a^2 + (1 + (√2+1)^2) * (2/(3*π))^2 * b^2 := by
  rw [Column.moments_eq]
  have root : (√2)^2 = 2 := sq_sqrt (by norm_num)
  dsimp only
  ring_nf
  rw [root]
  ring

/-- The rate 9 is fixed by the faster vertical mode. This controls
the pressure work against the difference in pre/post mixing discharge. -/
theorem moves (m s t : ℝ) (ht : 0 ≤ t) :
    (m - (step t (m,s)).1)^2 + (s - (step t (m,s)).2)^2 ≤ (9*t)^2 * (m^2+s^2) := by
  obtain ⟨a,b,h⟩ := spans m s
  have d : (m - (step t (m,s)).1, s - (step t (m,s)).2) =
      Column.moments (a - a * exp (-t)) (b - b * exp (-(9*t))) := by
    rw [← h, (column a b t ht).2.2]
    have hm := congrArg Prod.fst h
    have hs := congrArg Prod.snd h
    rw [Column.moments_eq] at hm hs
    rw [Column.moments_eq, Column.moments_eq, ← show _ = m from hm, ← show _ = s from hs]
    apply Prod.ext <;> simp only [slow,fast,neg_mul] <;> ring
  have energy := norm_moments a b
  rw [h] at energy
  have denergy := norm_moments (a - a * exp (-t)) (b - b * exp (-(9*t)))
  rw [← d] at denergy
  dsimp only at energy denergy
  rw [denergy, energy, mul_add]
  apply add_le_add
  · rw [mul_left_comm ((9*t)^2)]
    exact mul_le_mul_of_nonneg_left (decay_bound a t t ht (by linarith)) (by positivity)
  rw [mul_left_comm ((9*t)^2)]
  exact mul_le_mul_of_nonneg_left (decay_bound b (9*t) t (by positivity) le_rfl) (by positivity)

def allowance (τ : Face → ℝ) (e : Face) :=
  (2 * (w.kick e)^2 + (9 * τ e)^2 * ((w.U e)^2 + (w.V e)^2)) / (2 * w.h e)

omit [Fintype Cell] [Fintype Face] [DecidableEq Cell] in
theorem local_bound (τ : Face → ℝ) (e : Face) (ht : 0 ≤ τ e) :
    |w.residual (w.mixed τ) e| ≤ w.allowance τ e := by
  let p := w.kick e
  let d := w.U e - (w.mixed τ e).1
  have h := w.depth e
  have eq : w.residual (w.mixed τ) e = (2*p*d - p^2) / (2 * w.h e) := by
    dsimp only [residual, p, d, U]
    ring
  have fd : d^2 ≤ (9*τ e)^2 * ((w.U e)^2 + (w.V e)^2) :=
    le_trans (le_add_of_nonneg_right (sq_nonneg _)) (moves (w.U e) (w.V e) (τ e) ht)
  rw [eq, abs_div, abs_of_pos (by positivity : 0 < 2 * w.h e)]
  refine div_le_div_of_nonneg_right ?_ (by positivity)
  change |2*p*d - p^2| ≤ 2*p^2 + _
  exact abs_le.mpr ⟨by nlinarith [sq_nonneg (p+d)], by nlinarith [sq_nonneg (p-d)]⟩

/-- A one-step, a posteriori bound. With inputs, depths, mesh and
viscosity fixed the two terms scale quadratically with the time step.
The cell term uses the measured height increments. -/
theorem split_bound (τ : Face → ℝ) (ht : ∀ e, 0 ≤ τ e) :
    |w.split (w.mixed τ)| ≤
    (∑ e, w.allowance τ e) + (∑ i, w.g * (w.rise (w.mixed τ) i)^2 / 2) := by
  have h := w.gravity
  refine le_trans (abs_add_le _ _) (add_le_add ?_ ?_)
  · exact le_trans (abs_sum_le_sum_abs _ _) (sum_le_sum fun e _ => w.local_bound τ e (ht e))
  exact le_of_eq (abs_of_nonneg (sum_nonneg fun _ _ => by positivity))

end Basin
end
end RedSky
