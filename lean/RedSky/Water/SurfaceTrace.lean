import APulso.HeatMoments
import Freeboard

/-! Exact identification from a signed surface trace on an open interval.
The three amplitudes are separated by the distinct heat rates 1, 9 and 25.
This is an exact real statement. It gives no finite or noisy observation
claim. -/

namespace RedSky.SurfaceTrace

open Water Water.Fifth Real Set
open Toromi Toromi.PeriodicStability Toromi.SuccessorProcedure Toromi.TorusSeries

noncomputable section

/-- The signed surface component carried by the three cosine amplitudes. -/
def reading (a b q t : ℝ) : ℝ :=
  a * exp (-t) + (b + 3*q) * exp (-9*t) + 5*q * exp (-25*t)

/-- The expression is the actual signed surface reading of the attained
`Water.Surface.adjusted` coast. -/
theorem observed (a b q t : ℝ) (ht : 0 ≤ t) :
    Fifth.surfaceAt (Water.Surface.adjusted a b q) t = reading a b q t := by
  unfold Fifth.surfaceAt
  rw [(Fifth.coast a b q t ht).2, Surface.read, APulso.Column.read_profile]
  simp [Fifth.decay, angle, Fin.sum_univ_three]
  rw [show -(9 * t) = -9*t by ring, show -(25 * t) = -25*t by ring]
  unfold reading
  ring

private def difference (a b q a' b' q' : ℝ) (n : ℕ) : ℝ :=
  if n = 1 then a-a' else if n = 9 then (b+3*q)-(b'+3*q')
  else if n = 25 then 5*(q-q') else 0

private theorem difference_summable (a b q a' b' q' : ℝ) :
    Summable (difference a b q a' b' q') := by
  apply summable_of_ne_finset_zero (s := ({1, 9, 25} : Finset ℕ))
  intro n hn
  simp only [Finset.mem_insert, Finset.mem_singleton, not_or] at hn
  simp [difference, hn]

private theorem difference_trace (a b q a' b' q' t : ℝ) :
    (∑' n : ℕ, exp (-(n:ℝ)*t) * difference a b q a' b' q' n) =
      reading a b q t - reading a' b' q' t := by
  classical
  have finite : HasSum
      (fun n : ℕ => exp (-(n:ℝ)*t) * difference a b q a' b' q' n)
      (∑ n ∈ ({1, 9, 25} : Finset ℕ), exp (-(n:ℝ)*t) * difference a b q a' b' q' n) := by
    apply hasSum_sum_of_ne_finset_zero
    intro n hn
    simp only [Finset.mem_insert, Finset.mem_singleton, not_or] at hn
    simp [difference, hn]
  rw [finite.tsum_eq]
  simp [difference, reading]
  ring

/-- Equality of the actual signed surface trace throughout any nonempty
open interval of nonnegative local times identifies all three amplitudes.
The proof uses the distinct integer heat rates 1, 9 and 25. -/
theorem identifies_on_interval {a b q a' b' q' lo hi : ℝ}
    (hlo : 0 ≤ lo) (hinterval : lo < hi)
    (same : ∀ t ∈ Ioo lo hi,
      Fifth.surfaceAt (Water.Surface.adjusted a b q) t =
        Fifth.surfaceAt (Water.Surface.adjusted a' b' q') t) :
    a = a' ∧ b = b' ∧ q = q' := by
  have zero : ∀ t ∈ Ioo lo hi,
      (∑' n : ℕ, exp (-(n:ℝ)*t) • difference a b q a' b' q' n) = 0 := by
    intro t ht
    have ht0 : 0 ≤ t := hlo.trans (le_of_lt ht.1)
    rw [show (∑' n : ℕ, exp (-(n:ℝ)*t) • difference a b q a' b' q' n) =
      ∑' n : ℕ, exp (-(n:ℝ)*t) * difference a b q a' b' q' n by simp [smul_eq_mul]]
    rw [difference_trace]
    rw [← observed a b q t ht0, ← observed a' b' q' t ht0, same t ht]
    ring
  have coeff := APulso.HeatMoments.unique
    (difference_summable a b q a' b' q') hlo hinterval zero
  have ha := coeff 1
  have hb := coeff 9
  have hq := coeff 25
  simp [difference] at ha hb hq
  refine ⟨sub_eq_zero.mp ha, ?_, ?_⟩
  · have qeq : q = q' := by nlinarith [hq]
    linarith [hb, qeq]
  · nlinarith [hq]

end
end RedSky.SurfaceTrace
