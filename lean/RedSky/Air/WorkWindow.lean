import APulso.RecentWork

/-! A question for A pulso, §1.20.17. Measure signed work during a
window ending at a selected rise. Each Fourier row has its own heat
rate. The same start time is used for every row. -/
namespace RedSky.WorkWindow
open APulso APulso.Brocot Toromi Toromi.Sobolev Toromi.PeriodicStability
open Toromi.SuccessorProcedure Toromi.GlobalControl Toromi.Lifetime Filter Set Topology
noncomputable section

variable {a : State} {b s : ℝ}

/-- Twice the signed work still represented in the row's squared amplitude. -/
def retained (a : State) (b s : ℝ) (k : Lattice) : ℝ :=
  2 * (∫ t in b..s, Real.exp (2 * length k ^ 2 * (t-s)) *
    rowWork (PeriodicIVP.flow.value a t) k)

theorem two_dates (hb : 0 ≤ b) (bs : b ≤ s) (live : s ∈ (flowPrefix a).attained)
    (k : Lattice) :
    let u := PeriodicIVP.flow.value a
    retained a b s k = ‖(u s).val k‖ ^ 2 -
      Real.exp (2 * length k ^ 2 * (b-s)) * ‖(u b).val k‖ ^ 2 :=
  work_integral hb bs live k

/-- The full decay leaves at most what the half-rate test allowed. -/
theorem retained_half (hb : 0 ≤ b) (bs : b ≤ s) (live : s ∈ (flowPrefix a).attained)
    {k : Lattice} (fast : k ∉ slowKeys (PeriodicIVP.flow.value a s)
      (PeriodicIVP.flow.value a b) (s-b)) :
    ‖(PeriodicIVP.flow.value a s).val k‖ ^ 2 / 2 < retained a b s k := by
  have decay : Real.exp (2 * length k ^ 2 * (b-s)) ≤ Real.exp (-(length k ^ 2 * (s-b))) := by
    apply Real.exp_le_exp.mpr
    linarith only [mul_nonneg (sq_nonneg (length k)) (sub_nonneg.mpr bs)]
  rw [two_dates hb bs live k]
  have small := (mul_le_mul_of_nonneg_right decay
    (sq_nonneg ‖(PeriodicIVP.flow.value a b).val k‖)).trans_lt (lt_of_not_ge fast)
  linarith only [small]

/-- The very row selected for the whole final interval also retains
more than half its present squared amplitude from this common window. -/
theorem late_window {a : State} {H r L : ℝ} (stop : PeriodicIVP.flow.limit a = some H)
    (hr : r ∈ Ico 0 H) (hL : 1 ≤ L) :
    ∀ᶠ N : ℕ in atTop, ∃ s ∈ Ioo (opening H N) (start H N),
      s ∈ (flowPrefix a).attained ∧ r < s ∧ InteriorZeros a s ∧
      let w := PeriodicIVP.flow.value a
      let u := w s
      slopeSize u < (N:ℝ)/16384 ∧ (N:ℝ) * (1 + slopeSize u) < production u - loss u ∧
      ∀ c : Lattice → ℝ, (∀ k, 0 ≤ c k) → ∀ᶠ δ in 𝓝[>] (0:ℝ),
        ∀ F : Finset Lattice, F.card ≤ N →
        ∀ b : ℝ, 0 ≤ b → ∀ m : ℕ, 0 < m → 2 / (m:ℝ)^2 ≤ s-b →
          (2*L)^2 * (104 * m * min ((m:ℝ)^2 * energy (w b)) (slopeSize (w b))) ≤ N →
          let S := coveredKeys u (w r) N F ∪ {k | |rowWork u k| ≤ δ * c k}
          let T := slowKeys u (w b) (s-b)
          2 * L * absoluteRedistribution u (S ∪ T) < 6 * production u ∧
          ∃ k ∉ F, Real.sqrt N * ‖(w r).val k‖ < ‖u.val k‖ ∧
            0 < redistribution u k ∧ δ * c k < |rowWork u k| ∧ ‖u.val k‖ ^ 2 / 2 < retained a b s k ∧
            ∃ t ∈ Ico b s, (∀ z ∈ Icc t s, ‖u.val k‖ ^ 2 / 2 < ‖(w z).val k‖ ^ 2) ∧
              length k ^ 2 * (‖(w t).val k‖ ^ 2 / 2 + ‖u.val k‖ ^ 2 / 4) < rowWork (w t) k := by
  filter_upwards [late_recent_work stop hr hL] with n visit
  obtain ⟨s,time,live,rs,zeros,cap,rise,tests⟩ := visit
  refine ⟨s,time,live,rs,zeros,cap,rise,?_⟩
  intro c hc
  filter_upwards [tests c hc] with δ tol
  intro F size b hb m hm lag budget S T
  obtain ⟨paid,k,absent,large,pos,visible,fast,tail⟩ := tol F size b hb m hm lag budget
  have bs := sub_nonneg.mp (le_trans (by positivity) lag)
  exact ⟨paid,k,absent,large,pos,visible,retained_half hb bs live fast,tail⟩

end
end RedSky.WorkWindow
