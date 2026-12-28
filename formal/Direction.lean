import Water.Station

/-! Signed response of one fixed-depth face in the two-mode pool.
All records are in temporal order. Wind and pressure are impulses,
fixed by the surrounding calculation before the column is advanced. -/
namespace RedSky.Direction
open APulso Water Real
open scoped NNReal
noncomputable section

abbrev Pair := ℝ × ℝ

def modes (p : Pair) := amplitudes p.1 p.2

/-- Two distinct quadratic readings of the fitted profile. The common
depth, unit and normalization factors have been divided out. -/
def square (p : Pair) := (modes p).1^2 + (modes p).2^2
def gradient (p : Pair) := (modes p).1^2 + 9*(modes p).2^2

theorem coast_modes (p : Pair) (t : ℝ) (ht : 0 ≤ t) :
    modes (step t p) = ((modes p).1 * exp (-t), (modes p).2 * exp (-9*t)) := by
  obtain ⟨a,b,h⟩ := spans p.1 p.2
  rw [Prod.mk.eta] at h
  rw [← h, (column a b t ht).2.2]
  simp only [modes, Station.decode, slow, fast]

/-- The readings determine magnitudes. The sign tests exclude reflected
amplitudes. No instruction to the renderer occurs in this test. -/
def passes (p q : Pair) (t : ℝ) :=
  square q = ((modes p).1 * exp (-t))^2 + ((modes p).2 * exp (-9*t))^2 ∧
  gradient q = ((modes p).1 * exp (-t))^2 + 9*((modes p).2 * exp (-9*t))^2 ∧
  0 ≤ (modes q).1 * (modes p).1 ∧
  0 ≤ (modes q).2 * (modes p).2

private theorem same (u v r : ℝ) (hsq : u^2 = (v * exp r)^2) (hs : 0 ≤ u*v) :
    u = v * exp r := by
  have h : 0 ≤ u * (v * exp r) := by rw [← mul_assoc]; exact mul_nonneg hs (exp_pos _).le
  rcases sq_eq_sq_iff_eq_or_eq_neg.mp hsq with e|e
  · exact e
  rw [e] at h ⊢
  nlinarith [sq_nonneg (v * exp r)]

/-- A complete check for this model in real arithmetic. The converse
does not need the candidate update to be linear. -/
theorem identifies (p q : Pair) (t : ℝ) (ht : 0 ≤ t) :
    passes p q t ↔ q = step t p := by
  constructor
  · rintro ⟨sq,grad,first,third⟩
    unfold square at sq
    unfold gradient at grad
    have read : modes q = modes (step t p) := by
      rw [coast_modes p t ht]
      exact Prod.ext (same _ _ _ (by linarith) first) (same _ _ _ (by linarith) third)
    have h := congrArg (fun x => Column.moments x.1 x.2) read
    simpa only [modes, read_amplitudes, Prod.mk.eta] using h
  rintro rfl
  simp only [passes, square, gradient, coast_modes p t ht, true_and]
  constructor <;> rw [mul_right_comm] <;> exact mul_nonneg (mul_self_nonneg _) (exp_pos _).le

def rotate (a b : ℝ) (q : Pair) := (a*q.1-b*q.2, b*q.1+a*q.2)

/-- The rotation preserves the actual two-layer energy used in Work.lean
while changing the directional response of every nonzero output. -/
theorem rotation (p : Pair) (t a b : ℝ) (ht : 0 ≤ t) (hab : a^2 + b^2 = 1)
    (hb : b ≠ 0) (hne : 0 < (step t p).1^2 + (step t p).2^2) :
    let q := step t p
    (rotate a b q).1^2 + (rotate a b q).2^2 = q.1^2 + q.2^2 ∧
    ¬ passes p (rotate a b q) t := by
  intro q
  constructor
  · simp only [rotate]
    linear_combination (q.1^2 + q.2^2) * hab
  rw [identifies _ _ _ ht]
  intro h
  have x : a*q.1 - b*q.2 = q.1 := congrArg Prod.fst h
  have y : b*q.1 + a*q.2 = q.2 := congrArg Prod.snd h
  have hzero : b * (q.1^2 + q.2^2) = 0 := by linear_combination q.1 * y - q.2 * x
  exact (mul_ne_zero hb hne.ne') hzero

/-- The reading at a station is velocity. The Red Sky face carries
discharge and its reference depth stays fixed throughout a record. -/
def velocity (h : ℝ) (p : Pair) : Pair := (p.1 / h, p.2 / h)

structure Impulse where
  wind : ℝ
  pressure : ℝ
  time : ℝ≥0

def event (h : ℝ) (i : Impulse) : Station.Event :=
  (velocity h (i.wind + i.pressure, i.wind), i.time)

def advance (i : Impulse) (p : Pair) :=
  step i.time (p.1 + i.wind + i.pressure, p.2 + i.wind)

def run : List Impulse → Pair → Pair
  | [], p => p
  | i :: is, p => run is (advance i p)

/-- The exact matrix computation on the finite record of signed pressure
and wind impulses agrees with the velocity station in A pulso. -/
theorem replay (h : ℝ) (is : List Impulse) (p : Pair) :
    velocity h (run is p) = Station.play (is.map (event h)) (velocity h p) := by
  induction is generalizing p with
  | nil => rfl
  | cons i is ih =>
    rw [run, ih, List.map_cons, event, Station.play]
    congr 1
    apply Prod.ext <;>
      simp only [advance, velocity, step, Prod.mk_add_mk, meanStep, shearStep] <;> ring

/-- Lift the recorded face to a history of periodic kicks and attained
coasts. This says nothing about a different face receiving the same
pressure record or about attainment for an entire basin. -/
def history (h : ℝ) (is : List Impulse) (p : Pair) :
    History (Station.state (velocity h p)) (Station.state (velocity h (run is p))) := by
  rw [replay]
  exact Station.extend _ _ History.start

end
end RedSky.Direction
