import Water.Travel
import Water.Fifth

/-! A time average at one fixed face. M, S, Q are discharges just after
the kicks, with Q = h*q the coefficient retained by the release study.
The physical travel is the mean velocity times the physical duration. -/
namespace RedSky.Travel
open APulso Water Water.Travel Water.Surface Real
open Toromi Toromi.GlobalControl Toromi.SuccessorProcedure Toromi.TorusSeries
noncomputable section

def weighted (M S Q t d : ℝ) :=
  exp (-d) * (surfaceMean π (√2) (weight (t-d)) (weight (9*t-d)) M S +
    Q * (3 * weight (9*t-d) + 5 * weight (25*t-d)))

def top (M S Q t : ℝ) := weighted M S Q t 0

theorem ordinary (m s t : ℝ) (ht : 0 ≤ t) :
    top m s 0 t = ∫ r in (0:ℝ)..1, columnVelocity (t*r) ![0,0,0] m s := by
  simpa [top, weighted, weights] using integrated m s t ht

/-- The three cosine amplitudes in the adjusted profile are a, b+3q, 5q.
Integrate the same attained flow even when the fifth coordinate is nonzero. -/
theorem weighted_mean (m s q t d : ℝ) (ht : 0 ≤ t) :
    let p := amplitudes m s
    let u := adjusted p.1 p.2 q
    weighted m s q t d = ∫ r in (0:ℝ)..1, exp (-d*(1-r)) *
      (velocity (PeriodicIVP.flow.value u (t*r)).val 2 ![0,0,0]).re := by
  intro p u
  have factor (x r : ℝ) :
      exp (-d*(1-r)) * exp (-x*r) = exp (-d) * exp (-(x-d)*r) := by
    rw [← exp_add, ← exp_add]
    congr 1
    ring
  have read (r : ℝ) (hr : r ∈ Set.uIcc (0:ℝ) 1) :
      exp (-d*(1-r)) * (velocity (PeriodicIVP.flow.value u (t*r)).val 2 ![0,0,0]).re =
        exp (-d) * ((p.1 * exp (-(t-d)*r) + (p.2+3*q) * exp (-(9*t-d)*r)) +
          5*q * exp (-(25*t-d)*r)) := by
    have atTop : (velocity (PeriodicIVP.flow.value u (t*r)).val 2 ![0,0,0]).re =
        (p.1 * exp (-t*r) + (p.2+3*q) * exp (-(9*t)*r)) + 5*q * exp (-(25*t)*r) := by
      rw [Set.uIcc_of_le zero_le_one] at hr
      unfold u
      rw [(Fifth.coast _ _ _ _ (mul_nonneg ht hr.1)).2, Surface.read, Column.read_profile]
      simp [Fifth.decay, angle, Fin.sum_univ_three, neg_mul, mul_assoc]
      ring
    rw [atTop]
    linear_combination p.1 * factor t r + (p.2 + 3*q) * factor (9*t) r + 5*q * factor (25*t) r
  rw [intervalIntegral.integral_congr read, intervalIntegral.integral_const_mul,
    intervalIntegral.integral_add (Continuous.intervalIntegrable (by fun_prop) _ _)
      (Continuous.intervalIntegrable (by fun_prop) _ _),
    intervalIntegral.integral_add (Continuous.intervalIntegrable (by fun_prop) _ _)
      (Continuous.intervalIntegrable (by fun_prop) _ _)]
  simp only [intervalIntegral.integral_const_mul, ← weight_eq, weighted, surfaceMean, p, amplitudes]
  ring

/-- Depth-weighted face data. For the memory equation d = Δt/T.
Multiply the integral by Δt and add the surviving old displacement. -/
theorem fading_discharge (M S Q t h d : ℝ) (hh : 0 < h) (ht : 0 ≤ t) :
    let p := amplitudes (M/h) (S/h)
    let u := adjusted p.1 p.2 (Q/h)
    weighted M S Q t d / h = ∫ r in (0:ℝ)..1, exp (-d*(1-r)) *
      (velocity (PeriodicIVP.flow.value u (t*r)).val 2 ![0,0,0]).re := by
  dsimp only
  rw [← weighted_mean (M/h) (S/h) (Q/h) t d ht]
  simp only [weighted, surfaceMean, reconstruct]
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
