import Freeboard

/-! Signed and absolute surface travel on a fixed, isolated mixing clock.
Multiply both by h²/rate to convert local time to seconds at positive rate. -/
namespace RedSky.Turn
open Water.Fifth Real intervalIntegral
noncomputable section

def reversal := log 2 / 8

private theorem regular {a b : ℝ} (ha : 0 ≤ a) (hab : a ≤ b) :
    ContinuousOn (surfaceAt turns) (Set.uIcc a b) ∧
    ContinuousOn (surfaceAt forward) (Set.uIcc a b) := by
  rw [Set.uIcc_of_le hab]
  have read (t : ℝ) (ht : t ∈ Set.Icc a b) := (pair_readings t (ha.trans ht.1)).2.2
  constructor
  · exact (Continuous.continuousOn (f := fun t : ℝ => 1/2 * exp (-t) - exp (-9*t))
      (by fun_prop)).congr fun t ht => (read t ht).1
  · exact (Continuous.continuousOn (f := fun t : ℝ =>
      1/2 * exp (-t) - 8/17 * exp (-9*t) + 15/17 * exp (-25*t))
      (by fun_prop)).congr fun t ht => (read t ht).2

/-- Split the attained surface trace at its zero. Both legs have positive
length, even when their signed sum is small. -/
theorem crossing {a b : ℝ} (ha : 0 ≤ a) (hl : a < reversal) (hr : reversal < b) :
    let back := -(∫ t in a..reversal, surfaceAt turns t)
    let forth := ∫ t in reversal..b, surfaceAt turns t
    0 < back ∧ 0 < forth ∧
      (∫ t in a..b, surfaceAt turns t) = forth - back ∧
      (∫ t in a..b, |surfaceAt turns t|) = forth + back ∧
      |∫ t in a..b, surfaceAt turns t| < forth + back := by
  have left := (regular ha hl.le).1
  have right := (regular (ha.trans hl.le) hr.le).1
  have neg (t : ℝ) (ht : t ∈ Set.Ioo a reversal) : surfaceAt turns t < 0 :=
    (pair_signs t (ha.trans ht.1.le)).1.mpr ht.2
  have pos (t : ℝ) (ht : t ∈ Set.Ioo reversal b) : 0 < surfaceAt turns t :=
    (pair_signs t (ha.trans (hl.trans ht.1).le)).2.2.1.mpr ht.1
  intro back forth
  have hb : 0 < back := by
    unfold back
    rw [← integral_neg]
    exact intervalIntegral_pos_of_pos_on left.neg.intervalIntegrable
      (fun t ht => neg_pos.mpr (neg t ht)) hl
  have hf : 0 < forth := intervalIntegral_pos_of_pos_on right.intervalIntegrable pos hr
  have net : (∫ t in a..b, surfaceAt turns t) = forth - back := by
    rw [← integral_add_adjacent_intervals left.intervalIntegrable right.intervalIntegrable]
    unfold forth back
    ring
  refine ⟨hb, hf, net, ?_, ?_⟩
  · rw [← integral_add_adjacent_intervals left.abs.intervalIntegrable right.abs.intervalIntegrable,
      integral_congr_Ioo_of_le hl.le (g := fun t => -surfaceAt turns t)
        (fun t ht => abs_of_neg (neg t ht)),
      integral_congr_Ioo_of_le hr.le (g := surfaceAt turns) (fun t ht => abs_of_pos (pos t ht)),
      integral_neg, add_comm]
  · rw [net, abs_lt]
    constructor <;> linarith

/-- With the same initial layer readings and square, the other profile
travels in just one direction. -/
theorem one_way {a b : ℝ} (ha : 0 ≤ a) (hab : a < b) :
    0 < (∫ t in a..b, surfaceAt forward t) ∧
    (∫ t in a..b, |surfaceAt forward t|) = ∫ t in a..b, surfaceAt forward t := by
  have pos (t : ℝ) (ht : t ∈ Set.Ioo a b) : 0 < surfaceAt forward t := by
    have h := (pair_signs t (ha.trans ht.1.le)).2.2.2
    exact pos_of_mul_pos_right (lt_of_lt_of_le (by norm_num : (0:ℝ) < 1/34) h) (exp_pos t).le
  exact ⟨intervalIntegral_pos_of_pos_on (regular ha hab.le).2.intervalIntegrable pos hab,
    integral_congr_Ioo_of_le hab.le (fun t ht => abs_of_pos (pos t ht))⟩

end
end RedSky.Turn
