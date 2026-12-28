import Water.Travel
import Water.Fifth

/-! A time average at one fixed face. M, S, Q are discharges just after
the kicks, with Q = h*q the coefficient retained by the release study.
The physical travel is the mean velocity times the physical duration. -/
namespace RedSky.Travel
open APulso Water Water.Travel Water.Surface Real
open Toromi Toromi.GlobalControl Toromi.SuccessorProcedure Toromi.TorusSeries
noncomputable section

def top (M S Q t : ℝ) :=
  surfaceMean π (√2) (weight t) (weight (9*t)) M S +
    Q * (3 * weight (9*t) + 5 * weight (25*t))

theorem ordinary (m s t : ℝ) (ht : 0 ≤ t) :
    top m s 0 t = ∫ r in (0:ℝ)..1, columnVelocity (t*r) ![0,0,0] m s := by
  simpa [top, weights] using integrated m s t ht

/-- The three cosine amplitudes in the adjusted profile are a, b+3q, 5q.
Integrate the same attained flow even when the fifth coordinate is nonzero. -/
theorem adjusted_mean (m s q t : ℝ) (ht : 0 ≤ t) :
    let p := amplitudes m s
    let u := adjusted p.1 p.2 q
    top m s q t = ∫ r in (0:ℝ)..1,
      (velocity (PeriodicIVP.flow.value u (t*r)).val 2 ![0,0,0]).re := by
  intro p u
  have read (r : ℝ) (hr : r ∈ Set.uIcc (0:ℝ) 1) :
      (velocity (PeriodicIVP.flow.value u (t*r)).val 2 ![0,0,0]).re =
        (p.1 * exp (-t*r) + (p.2+3*q) * exp (-(9*t)*r)) + 5*q * exp (-(25*t)*r) := by
    rw [Set.uIcc_of_le zero_le_one] at hr
    unfold u
    rw [(Fifth.coast _ _ _ _ (mul_nonneg ht hr.1)).2, Surface.read, Column.read_profile]
    simp [Fifth.decay, angle, Fin.sum_univ_three, neg_mul, mul_assoc]
    ring
  rw [intervalIntegral.integral_congr read,
    intervalIntegral.integral_add (Continuous.intervalIntegrable (by fun_prop) _ _)
      (Continuous.intervalIntegrable (by fun_prop) _ _),
    intervalIntegral.integral_add (Continuous.intervalIntegrable (by fun_prop) _ _)
      (Continuous.intervalIntegrable (by fun_prop) _ _)]
  simp only [intervalIntegral.integral_const_mul, ← weight_eq, top, surfaceMean, p, amplitudes]
  ring

theorem discharge (M S Q t h : ℝ) (hh : 0 < h) (ht : 0 ≤ t) :
    let p := amplitudes (M/h) (S/h)
    let u := adjusted p.1 p.2 (Q/h)
    top M S Q t / h = ∫ r in (0:ℝ)..1,
      (velocity (PeriodicIVP.flow.value u (t*r)).val 2 ![0,0,0]).re := by
  dsimp only
  rw [← adjusted_mean (M/h) (S/h) (Q/h) t ht]
  simp only [top, surfaceMean, reconstruct]
  field_simp

end
end RedSky.Travel
