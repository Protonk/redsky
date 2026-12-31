import Water.Travel

/-! Travel throughout a section of an attained parallel flow. The first
Toromi coordinate is k*z, where z measures depth down from the surface.
The third component carries the dye. D is elapsed time in seconds and t
is elapsed time on the viscous clock. -/
namespace RedSky.Bearing
open APulso Water Water.Travel Real
open Toromi Toromi.GlobalControl Toromi.SuccessorProcedure Toromi.TorusSeries
noncomputable section

def travel (m s t D k z : ℝ) :=
  D * surfaceMean π (√2) (weight t * cos (k*z)) (weight (9*t) * cos (3*k*z)) m s

theorem attained (m s t D k z : ℝ) (ht : 0 ≤ t) :
    travel m s t D k z =
      D * ∫ r in (0:ℝ)..1, columnVelocity (t*r) ![k*z,0,0] m s := by
  let ab := amplitudes m s
  have read (r : ℝ) (hr : r ∈ Set.uIcc (0:ℝ) 1) :
      columnVelocity (t*r) ![k*z,0,0] m s =
        ab.1 * (exp (-t*r) * cos (k*z)) +
        ab.2 * (exp (-(9*t)*r) * cos (3*k*z)) := by
    rw [Set.uIcc_of_le zero_le_one] at hr
    unfold columnVelocity
    dsimp only
    rw [(Column.coast _ _ _ (mul_nonneg ht hr.1)).2, Column.read_profile]
    have last : ![k*z,0,0] (2 : Fin 3) = 0 := rfl
    norm_num [angle, Nine.xMode, Column.third, Sobolev.vector, last, Fin.sum_univ_three,
      ab, mul_assoc]
  rw [intervalIntegral.integral_congr read,
    intervalIntegral.integral_add (Continuous.intervalIntegrable (by fun_prop) _ _)
      (Continuous.intervalIntegrable (by fun_prop) _ _),
    intervalIntegral.integral_const_mul, intervalIntegral.integral_const_mul,
    intervalIntegral.integral_mul_const, intervalIntegral.integral_mul_const,
    ← weight_eq, ← weight_eq]
  rfl

def inclination (m s t D k z : ℝ) :=
  let ab := amplitudes m s
  (-D)*k * (ab.1 * weight t * sin (k*z) + 3 * ab.2 * weight (9*t) * sin (3*k*z))

/-- Horizontal travel per unit depth. Its negative is the horizontal
component of the tangent pointing up the picture. -/
theorem tangent (m s t D k z : ℝ) :
    HasDerivAt (travel m s t D k) (inclination m s t D k z) z := by
  let ab := amplitudes m s
  have term (a u f : ℝ) :=
    ((((hasDerivAt_id' z).const_mul f).cos.const_mul (weight u)).const_mul a)
  apply (((term ab.1 t k).add (term ab.2 (9*t) (3*k))).const_mul D).congr_deriv
  dsimp [inclination, ab]
  ring

/-- For a differentiable dye profile f(x - travel z), a small movement
(dx,dz) changes its value to first order by g*(dx - inclination*dz).
No claim about optics is required. -/
theorem stripe (m s t D k z x dx dz g : ℝ) (f : ℝ → ℝ)
    (hf : HasDerivAt f g (x - travel m s t D k z)) :
    HasDerivAt (fun r => f ((x + r*dx) - travel m s t D k (z + r*dz)))
      (g * (dx - inclination m s t D k z * dz)) 0 := by
  have along (a v : ℝ) : HasDerivAt (fun r : ℝ => a + r*v) v 0 := by
    simpa using (((hasDerivAt_id' (0:ℝ)).mul_const v).const_add a)
  have move := (along x dx).sub ((show HasDerivAt (travel m s t D k)
      (inclination m s t D k z) (z + 0*dz) by simpa using tangent m s t D k z).comp 0 (along z dz))
  exact (show HasDerivAt f g ((x + 0*dx) - travel m s t D k (z + 0*dz)) by simpa using hf).comp 0 move

/-- For parallel gradients gᵢ(1,-b), the sum of squared directional
changes identifies an axis whenever any weighted evidence remains.
Opposite signs can cancel in the mean gradient, but cannot here. -/
theorem axis {ι : Type} (sites : Finset ι) (g : ι → ℝ) (b x z : ℝ)
    (signal : 0 < ∑ i ∈ sites, (g i)^2) :
    (∑ i ∈ sites, (g i * x - b * g i * z)^2) = 0 ↔ x = b*z := by
  have factor : (∑ i ∈ sites, (g i * x - b * g i * z)^2) =
      (∑ i ∈ sites, (g i)^2) * (x - b*z)^2 := by
    rw [Finset.sum_mul]
    exact Finset.sum_congr rfl (fun i _ => by ring)
  simp [factor, signal.ne', sub_eq_zero]

end
end RedSky.Bearing
