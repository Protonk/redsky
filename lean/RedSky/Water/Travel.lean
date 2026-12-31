import RedSky.Water.SurfaceTrace

/-! A time average at one fixed face. M, S, Q are discharges just after
the kicks, with Q = h*q the coefficient retained by the release study.
The physical travel is the mean velocity times the physical duration. -/
namespace RedSky.Travel
open APulso Water Water.Travel Water.Surface Real
open Toromi Toromi.GlobalControl Toromi.SuccessorProcedure Toromi.TorusSeries
section Arithmetic
variable {R : Type} [Add R] [Div R] [OfNat R 2]

/-- The two positive resting face depths may differ. At a wall use
zero for the missing normal discharge. -/
def center (left hLeft right hRight : R) := middle (left/hLeft) (right/hRight)

variable [Mul R] [OfNat R 3] [OfNat R 5]

def mix (first third fifth a b q : R) :=
  a * first + b * third + q * (3 * third + 5 * fifth)

def topMean [Sub R] [OfNat R 1] [OfNat R 4] (pi root first third fifth M S Q : R) :=
  let p := reconstruct pi root M S
  mix first third fifth p.1 p.2 Q

def polynomial (a b q y : R) := a + y * ((b + 3*q) + 5*q*y*y)
end Arithmetic

noncomputable section

/-- Factor out the strictly positive slow mode before testing direction. -/
theorem factored (a b q t : ℝ) (ht : 0 ≤ t) :
    Fifth.surfaceAt (adjusted a b q) t = exp (-t) * polynomial a b q (exp (-8*t)) := by
  rw [SurfaceTrace.observed a b q t ht]
  unfold SurfaceTrace.reading polynomial
  rw [show -9*t = -t + -8*t by ring, show -25*t = -t + -8*t + -8*t + -8*t by ring]
  simp only [exp_add]
  ring

/-- The endpoint of an ordinary coast on depth-weighted readings. -/
theorem endpoint (M S h rate dt : ℝ) (hh : 0 < h) (hr : 0 ≤ rate) (hd : 0 ≤ dt) :
    let t := Water.clock rate dt h
    let p := step t (M, S)
    let u := Freeboard.state (M/h, S/h)
    t ∈ (Toromi.Lifetime.flowPrefix u).attained ∧
      (velocity (PeriodicIVP.flow.value u t).val 2 ![0,0,0]).re =
        surfaceVelocity π (√2) p.1 p.2 / h := by
  obtain ⟨live, _, _, top⟩ := Freeboard.coast (M/h, S/h) h rate dt hh hr hd
  refine ⟨live, top.trans ?_⟩
  simp only [surfaceVelocity, Water.step, meanStep, shearStep]
  ring

theorem center_surface (M S h N T k : ℝ) :
    surfaceVelocity π (√2) (center M h N k) (center S h T k) =
      center (surfaceVelocity π (√2) M S) h (surfaceVelocity π (√2) N T) k := by
  simp only [surfaceVelocity, center, middle]
  ring

def weighted (M S Q t d : ℝ) :=
  exp (-d) * topMean π (√2) (weight (t-d)) (weight (9*t-d)) (weight (25*t-d)) M S Q

def top (M S Q t : ℝ) := weighted M S Q t 0

theorem ordinary (m s t : ℝ) (ht : 0 ≤ t) :
    top m s 0 t = ∫ r in (0:ℝ)..1, columnVelocity (t*r) ![0,0,0] m s := by
  simpa [top, weighted, topMean, mix, surfaceMean, weights] using integrated m s t ht

/-- An arbitrary leg of the same coast, starting at local time l.
d = 0 gives the three weights used to measure travel between turns.
A zero width gives a point reading when d = 0. -/
theorem segment (a b q l t d : ℝ) (hl : 0 ≤ l) (ht : 0 ≤ t) :
    exp (-d) * mix (exp (-l) * weight (t-d)) (exp (-9*l) * weight (9*t-d))
      (exp (-25*l) * weight (25*t-d)) a b q =
    ∫ r in (0:ℝ)..1, exp (-d*(1-r)) * Fifth.surfaceAt (adjusted a b q) (l+t*r) := by
  have factor (n r : ℝ) :
      exp (-d*(1-r)) * exp (-n*(l+t*r)) =
        exp (-d) * (exp (-n*l) * exp (-(n*t-d)*r)) := by
    simp only [← exp_add]
    congr 1
    ring
  have read (r : ℝ) (hr : r ∈ Set.uIcc (0:ℝ) 1) :
      exp (-d*(1-r)) * Fifth.surfaceAt (adjusted a b q) (l+t*r) =
        exp (-d) * ((a * exp (-l) * exp (-(t-d)*r) +
          (b+3*q) * exp (-9*l) * exp (-(9*t-d)*r)) +
          5*q * exp (-25*l) * exp (-(25*t-d)*r)) := by
    rw [Set.uIcc_of_le zero_le_one] at hr
    rw [SurfaceTrace.observed _ _ _ _ (add_nonneg hl (mul_nonneg ht hr.1)), SurfaceTrace.reading]
    have first := factor 1 r
    simp only [neg_one_mul, one_mul] at first
    linear_combination a * first + (b + 3*q) * factor 9 r + 5*q * factor 25 r
  rw [intervalIntegral.integral_congr read, intervalIntegral.integral_const_mul,
    intervalIntegral.integral_add (Continuous.intervalIntegrable (by fun_prop) _ _)
      (Continuous.intervalIntegrable (by fun_prop) _ _),
    intervalIntegral.integral_add (Continuous.intervalIntegrable (by fun_prop) _ _)
      (Continuous.intervalIntegrable (by fun_prop) _ _)]
  simp only [intervalIntegral.integral_const_mul, ← weight_eq, mix]
  ring

/-- The three cosine amplitudes in the adjusted profile are a, b+3q, 5q.
Integrate the same attained flow even when the fifth coordinate is nonzero. -/
theorem weighted_mean (m s q t d : ℝ) (ht : 0 ≤ t) :
    let p := amplitudes m s
    let u := adjusted p.1 p.2 q
    weighted m s q t d = ∫ r in (0:ℝ)..1, exp (-d*(1-r)) *
      (velocity (PeriodicIVP.flow.value u (t*r)).val 2 ![0,0,0]).re := by
  let p := amplitudes m s
  simpa [Fifth.surfaceAt, weighted, topMean, p, amplitudes] using
    segment p.1 p.2 q 0 t d le_rfl ht

/-- Depth-weighted face data. For the memory equation d = Δt/T.
Multiply the integral by Δt and add the surviving old displacement. -/
theorem fading_discharge (M S Q t h d : ℝ) (hh : 0 < h) (ht : 0 ≤ t) :
    let p := amplitudes (M/h) (S/h)
    let u := adjusted p.1 p.2 (Q/h)
    weighted M S Q t d / h = ∫ r in (0:ℝ)..1, exp (-d*(1-r)) *
      (velocity (PeriodicIVP.flow.value u (t*r)).val 2 ![0,0,0]).re := by
  dsimp only
  rw [← weighted_mean (M/h) (S/h) (Q/h) t d ht]
  simp only [weighted, topMean, mix, reconstruct]
  field_simp

theorem discharge (M S Q t h : ℝ) (hh : 0 < h) (ht : 0 ≤ t) :
    let p := amplitudes (M/h) (S/h)
    let u := adjusted p.1 p.2 (Q/h)
    top M S Q t / h = ∫ r in (0:ℝ)..1,
      (velocity (PeriodicIVP.flow.value u (t*r)).val 2 ![0,0,0]).re := by
  simpa [top] using fading_discharge M S Q t h 0 hh ht

/-- Time r runs from 0 to 1. D is displacement in metres, V is the
cell current in m/s and d is the physical step dt divided by memory time.
The face weights above can be combined linearly inside this integral. -/
theorem memory_step (D V : ℝ → ℝ) (dt d : ℝ) (c : ContinuousOn V (Set.Icc 0 1))
    (ode : ∀ r ∈ Set.uIcc (0:ℝ) 1, HasDerivAt D (dt * V r - d * D r) r) :
    D 1 = exp (-d) * D 0 + dt * ∫ r in (0:ℝ)..1, exp (-d*(1-r)) * V r := by
  let H := fun r => exp (-d*(1-r))
  have diff (r : ℝ) (hr : r ∈ Set.uIcc (0:ℝ) 1) :
      HasDerivAt (fun x => H x * D x) (dt * (H r * V r)) r := by
    have dh : HasDerivAt H (H r * d) r := by
      simpa [H] using ((((hasDerivAt_id' r).const_sub 1).const_mul (-d)).exp)
    apply (dh.mul (ode r hr)).congr_deriv
    ring
  have ch : Continuous H := by unfold H; fun_prop
  have ci : ContinuousOn (fun r => dt * (H r * V r)) (Set.Icc 0 1) :=
    continuousOn_const.mul (ch.continuousOn.mul c)
  have step := intervalIntegral.integral_eq_sub_of_hasDerivAt diff
    (ci.intervalIntegrable_of_Icc zero_le_one)
  rw [intervalIntegral.integral_const_mul, show H 1 = 1 by simp [H],
    show H 0 = exp (-d) by simp [H], one_mul] at step
  exact (sub_eq_iff_eq_add'.mp step.symm)

end
end RedSky.Travel
