import Water

/- One Red Sky face. All energies per unit area and density. The pressure identity
   assumes fixed resting depth. No theorem about the assembled grid or JavaScript. -/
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
