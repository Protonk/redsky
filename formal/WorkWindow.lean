import APulso.VisibleWork
import APulso.BrocotLattice

/-! A question for A pulso, §1.20.17. Measure signed work during a
window ending at a selected rise. Each Fourier row has its own heat
rate. The same start time is used for every row. -/
namespace RedSky.WorkWindow
open APulso APulso.Brocot Toromi Toromi.Sobolev Toromi.PeriodicStability
open Toromi.SuccessorProcedure Toromi.GlobalControl Toromi.Lifetime Filter Set Topology
noncomputable section

variable {a : State} {b s H L : ℝ}

/-- Twice the signed work still represented in the row's squared amplitude. -/
def retained (a : State) (b s : ℝ) (k : Lattice) : ℝ :=
  ∫ r in b..s, Real.exp ((r-s) * (2 * length k ^ 2)) *
    (2 * rowWork (PeriodicIVP.flow.value a r) k)

/-- Multiply the squared-amplitude equation by its integrating factor.
Use only the attained prefix, including the two observations. -/
theorem two_dates (hb : 0 ≤ b) (bs : b ≤ s) (live : s ∈ (flowPrefix a).attained)
    (k : Lattice) :
    let u := PeriodicIVP.flow.value a
    retained a b s k = ‖(u s).val k‖ ^ 2 -
      Real.exp (-(length k ^ 2 * (s-b))) ^ 2 * ‖(u b).val k‖ ^ 2 := by
  intro u
  let heat := fun r : ℝ => Real.exp ((r-s) * (2 * length k ^ 2))
  let E := fun r => ‖(u r).val k‖ ^ 2
  have sub : Icc b s ⊆ Icc 0 s := Icc_subset_Icc_left hb
  have ch : Continuous heat := by unfold heat; fun_prop
  have ce : ContinuousOn E (Icc b s) := ((coefficient_cont live k).norm.pow 2).mono sub
  have cw : ContinuousOn (fun r => heat r * (2 * rowWork (u r) k)) (Icc b s) :=
    ch.continuousOn.mul (continuousOn_const.mul ((work_continuousOn live k).mono sub))
  have d (r : ℝ) (hr : r ∈ Ioo b s) :
      HasDerivWithinAt (fun x => heat x * E x)
        (heat r * (2 * rowWork (u r) k)) (Ioi r) r := by
    have dh : HasDerivAt heat (heat r * (2 * length k ^ 2)) r := by
      simpa [heat] using (((hasDerivAt_id' r).sub_const s).mul_const (2 * length k ^ 2)).exp
    have de := gain_rate a k (hb.trans hr.1.le) (fun m hm => hr.2.trans (live.2 m hm))
    apply (dh.hasDerivWithinAt.mul (de.mono Ioi_subset_Ici_self)).congr_deriv
    simp only [gain, u]
    ring
  have h := intervalIntegral.integral_eq_sub_of_hasDeriv_right_of_le
    (f' := fun r => heat r * (2 * rowWork (u r) k)) bs (ch.continuousOn.mul ce)
    d (cw.intervalIntegrable_of_Icc bs)
  refine h.trans ?_
  simp only [Pi.mul_apply,heat,E,sub_self,zero_mul,Real.exp_zero,one_mul, sq (Real.exp _), ← Real.exp_add]
  rw [show (b-s) * (2 * length k ^ 2) =
    -(length k ^ 2 * (s-b)) + -(length k ^ 2 * (s-b)) by ring]

/-- The central cube costs 27m³. Outside, the inverse fourth powers
are summable with the explicit remainder in A pulso's lattice bound. -/
private theorem heat_budget (F : Finset Lattice) {d : ℝ} {m : ℕ} (hm : 0 < m)
    (lag : 1 / (m:ℝ)^2 ≤ d) :
    (∑ k ∈ F, Real.exp (-(length k ^ 2 * d)) ^ 2) ≤ 53 * (m:ℝ)^3 := by
  have one : 1 ≤ (m:ℝ) := by exact_mod_cast hm
  have hd : 0 ≤ d := (by positivity : (0:ℝ) ≤ 1/(m:ℝ)^2).trans lag
  let W := fun k => Real.exp (-(length k ^ 2 * d))
  have low : (∑ k ∈ F ∩ cube m, W k ^ 2) ≤ 27 * (m:ℝ)^3 := by
    calc
      _ ≤ ∑ _k ∈ F ∩ cube m, (1:ℝ) := by
        refine Finset.sum_le_sum fun k _ => pow_le_one₀ (Real.exp_pos _).le ?_
        exact Real.exp_le_one_iff.mpr (neg_nonpos.mpr (by positivity))
      _ ≤ ((cube m).card : ℝ) := by
        rw [Finset.sum_const, nsmul_eq_mul, mul_one]
        exact Nat.cast_le.mpr (Finset.card_le_card Finset.inter_subset_right)
      _ ≤ 27 * (m:ℝ)^3 := by
        rw [card_cube, show 27 * (m:ℝ)^3 = (3 * (m:ℝ))^3 by ring]
        push_cast
        exact pow_le_pow_left₀ (by positivity) (by linarith) 3
  have out : ∀ k ∈ F \ cube m, k ∉ cube m := fun _ hk => (Finset.mem_sdiff.mp hk).2
  have high : (∑ k ∈ F \ cube m, W k ^ 2) ≤ 26 * (m:ℝ)^3 := by
    calc
      _ ≤ (m:ℝ)^4 * (∑ k ∈ F \ cube m, 1 / length k ^ 4) := by
        rw [Finset.mul_sum]
        refine Finset.sum_le_sum fun k hk => ?_
        have nz : k ≠ 0 := fun e => out k hk (by simp [e,cube])
        have pos : 0 < length k := zero_lt_one.trans_le (frequency_gap nz)
        have h : length k^2 / (m:ℝ)^2 ≤ Real.exp (length k^2 * d) := by
          rw [← mul_one_div]
          exact (mul_le_mul_of_nonneg_left lag (sq_nonneg _)).trans
            (by linarith only [Real.add_one_le_exp (length k^2*d)])
        have w : W k ≤ (m:ℝ)^2 / length k^2 := by
          unfold W
          rw [Real.exp_neg, ← one_div]
          exact (one_div_le_one_div_of_le (by positivity) h).trans_eq (by field_simp)
        exact (pow_le_pow_left₀ (Real.exp_pos _).le w 2).trans_eq (by rw [div_pow]; ring)
      _ ≤ (m:ℝ)^4 * (26 / (m:ℝ)) :=
        mul_le_mul_of_nonneg_left (high_sum m hm _ out) (by positivity)
      _ = 26 * (m:ℝ)^3 := by field_simp
  rw [← Finset.sum_inter_add_sum_sdiff F (cube m)]
  exact (add_le_add low high).trans_eq (by ring)

/-- Use half the viscous exponent for the test. This makes the earlier
work comparable both to the dissipation then and to the scale at s. -/
def carried (a : State) (b s : ℝ) : Set Lattice :=
  {k | ‖(PeriodicIVP.flow.value a s).val k‖ ^ 2 / 2 ≤
    Real.exp ((b-s) * length k ^ 2) * ‖(PeriodicIVP.flow.value a b).val k‖ ^ 2}

/-- The two conclusions concern the same row. The second compares its
work at an earlier time with the two squared amplitudes. -/
theorem earlier_work (hb : 0 ≤ b) (bs : b ≤ s) (live : s ∈ (flowPrefix a).attained)
    {k : Lattice} (outside : k ∉ carried a b s) :
    let u := PeriodicIVP.flow.value a
    ‖(u s).val k‖ ^ 2 / 2 < retained a b s k ∧
    ∃ t ∈ Ico b s, length k ^ 2 * (‖(u t).val k‖ ^ 2 / 2 + ‖(u s).val k‖ ^ 2 / 4)
      < rowWork (u t) k := by
  intro u
  let E := fun t => ‖(u t).val k‖ ^ 2
  let heat := fun t => Real.exp ((t-s) * length k ^ 2)
  have h : heat b * E b < E s / 2 := lt_of_not_ge outside
  constructor
  · have light : heat b ≤ 1 :=
      Real.exp_le_one_iff.mpr (mul_nonpos_of_nonpos_of_nonneg (sub_nonpos.mpr bs) (sq_nonneg _))
    have less : heat b ^ 2 * E b ≤ heat b * E b :=
      mul_le_mul_of_nonneg_right (sq_le (Real.exp_pos _).le light) (sq_nonneg _)
    rw [two_dates hb bs live k, show -(length k ^ 2 * (s-b)) = (b-s) * length k ^ 2 by ring]
    change E s / 2 < E s - heat b ^ 2 * E b
    linarith only [h,less]
  -- If the claimed lower bound fails everywhere then this product decreases.
  let f := fun t => heat t * (E t - E s/2)
  let d := fun t => heat t * (2 * rowWork (u t) k - length k ^ 2 * (E t + E s/2))
  have ch : Continuous heat := by unfold heat; fun_prop
  have ce : ContinuousOn E (Icc b s) :=
    ((coefficient_cont live k).norm.pow 2).mono (Icc_subset_Icc_left hb)
  have cf : ContinuousOn f (Icc b s) := ch.continuousOn.mul (ce.sub continuousOn_const)
  have df (t : ℝ) (ht : t ∈ Ico b s) : HasDerivWithinAt f (d t) (Ici t) t := by
    have dh : HasDerivAt heat (heat t * length k ^ 2) t := by
      simpa [heat] using (((hasDerivAt_id' t).sub_const s).mul_const (length k ^ 2)).exp
    have de := gain_rate a k (hb.trans ht.1) (fun n hn => ht.2.trans (live.2 n hn))
    apply (dh.hasDerivWithinAt.mul (de.sub_const (E s/2))).congr_deriv
    simp only [d,E,u,gain]
    ring
  by_contra! no
  have nonpos (t : ℝ) (ht : t ∈ Ico b s) : d t ≤ 0 := by
    apply mul_nonpos_of_nonneg_of_nonpos (Real.exp_pos _).le
    unfold E
    linarith only [no t ht]
  have le := SlowMode.decrease bs cf df nonpos
  have hs : heat s = 1 := by simp [heat]
  unfold f at le
  rw [hs] at le
  have pos : 0 ≤ heat b * (E s / 2) := mul_nonneg (Real.exp_pos _).le (by unfold E; positivity)
  linarith only [pos,h,le]

/-- A common earlier date allows Cauchy–Schwarz against the total energy
at that date. It may depend on the visit. -/
theorem carried_budget (hb : 0 ≤ b) (live : s ∈ (flowPrefix a).attained)
    {m : ℕ} (hm : 0 < m) (lag : 2 / (m:ℝ)^2 ≤ s-b) :
    amplitudeSum (PeriodicIVP.flow.value a s) (carried a b s) ^ 2 ≤
      106 * energy a * (m:ℝ)^3 := by
  classical
  let u := PeriodicIVP.flow.value a
  let S := carried a b s
  let W := fun k => Real.exp (-(length k ^ 2 * ((s-b)/2)))
  have bs := sub_nonneg.mp ((by positivity : (0:ℝ) ≤ 2 / (m:ℝ)^2).trans lag)
  have half : 1 / (m:ℝ)^2 ≤ (s-b)/2 := by
    rw [show 1 / (m:ℝ)^2 = (2 / (m:ℝ)^2) / 2 by ring]
    exact div_le_div_of_nonneg_right lag (by norm_num)
  have earlier : b ∈ (flowPrefix a).attained :=
    ⟨hb,fun v hv => bs.trans_lt (live.2 v hv)⟩
  have drop : energy (u b) ≤ energy a := pow_le_pow_left₀ (Real.sqrt_nonneg _)
    (FlowEnergy.nonincrease a hb earlier.2) 2
  have e : HasSum (fun k => ‖(u b).val k‖ ^ 2) (energy (u b)) := by
    simpa [profile,energy_eq] using squares (u b) 0 (by decide)
  have paid (k : Lattice) (hk : k ∈ S) :
      ‖(u s).val k‖ ≤ W k * (Real.sqrt 2 * ‖(u b).val k‖) := by
    change ‖(u s).val k‖ ^ 2 / 2 ≤ Real.exp ((b-s) * length k ^ 2) * ‖(u b).val k‖ ^ 2 at hk
    have id : W k ^ 2 = Real.exp ((b-s) * length k ^ 2) := by
      unfold W
      rw [sq, ← Real.exp_add]
      congr 1
      ring
    apply le_of_sq_le_sq _ (mul_nonneg (Real.exp_pos _).le (by positivity))
    rw [mul_pow,mul_pow,Real.sq_sqrt (by norm_num : (0:ℝ) ≤ 2)]
    rw [id]
    linarith only [hk]
  have en := energy_nn a
  apply (Real.le_sqrt (tsum_nonneg fun _ => norm_nonneg _) (by positivity)).mp
  change (∑' k : S, ‖(u s).val k‖) ≤ _
  rw [_root_.tsum_subtype S (fun k => ‖(u s).val k‖)]
  apply Real.tsum_le_of_sum_le (fun k => indicator_nonneg (fun _ _ => norm_nonneg _) k)
  intro F
  refine le_trans (b := ∑ k ∈ F, W k * (Real.sqrt 2 * ‖(u b).val k‖)) ?_ ?_
  · refine Finset.sum_le_sum fun k _ => ?_
    by_cases h : k ∈ S
    · rw [indicator_of_mem h]
      exact paid k h
    rw [indicator_of_notMem h]
    exact mul_nonneg (Real.exp_pos _).le (by positivity)
  apply (Real.le_sqrt (Finset.sum_nonneg fun _ _ =>
    mul_nonneg (Real.exp_pos _).le (by positivity)) (by positivity)).mpr
  apply (Finset.sum_mul_sq_le_sq_mul_sq F W (fun k => Real.sqrt 2 * ‖(u b).val k‖)).trans
  have total : (∑ k ∈ F, (Real.sqrt 2 * ‖(u b).val k‖)^2) ≤ 2 * energy a := by
    simp only [mul_pow, Real.sq_sqrt (by norm_num : (0:ℝ) ≤ 2), ← Finset.mul_sum]
    exact mul_le_mul_of_nonneg_left (((e.summable.sum_le_tsum F fun _ _ => sq_nonneg _).trans
      e.tsum_eq.le).trans drop) (by norm_num)
  exact (mul_le_mul (heat_budget F hm half) total (by positivity) (by positivity)).trans_eq (by ring)

/-- Subadditivity for two arbitrary sets, following the indicator
argument in A pulso's VisibleWork. -/
private theorem union_cost (u : State) (S T : Set Lattice) :
    absoluteRedistribution u (S ∪ T) ≤
      absoluteRedistribution u S + absoluteRedistribution u T := by
  classical
  let d := fun k => |redistribution u k|
  have sum : Summable d := (redistribution_sum u).summable.abs
  change (∑' k : (S ∪ T : Set Lattice), d k) ≤ (∑' k : S, d k) + ∑' k : T, d k
  rw [tsum_subtype (S ∪ T) d, tsum_subtype S d, tsum_subtype T d,
    ← (sum.indicator S).tsum_add (sum.indicator T)]
  apply (sum.indicator _).tsum_le_tsum _ ((sum.indicator S).add (sum.indicator T))
  intro k
  by_cases h : k ∈ S <;> by_cases e : k ∈ T <;> simp [h,e,d]

/-- At the visits of §1.20.17, the instantaneous tolerance can still
depend on the visit and scales. The signed integral threshold is always
half the present squared amplitude. One tolerance works simultaneously
for all admissible windows and lists. The witnessing row may vary. -/
theorem late_window {r : ℝ} (stop : PeriodicIVP.flow.limit a = some H)
    (hr : r ∈ Ico 0 H) (hL : 1 ≤ L) :
    ∀ᶠ N : ℕ in atTop, ∃ s ∈ Ioo (opening H N) (start H N),
      s ∈ (flowPrefix a).attained ∧ r < s ∧ InteriorZeros a s ∧
      let w := PeriodicIVP.flow.value a
      let u := w s
      slopeSize u < (N:ℝ)/16384 ∧ (N:ℝ) * (1 + slopeSize u) < production u - loss u ∧
      ∀ c : Lattice → ℝ, (∀ k, 0 ≤ c k) → ∀ᶠ δ in 𝓝[>] (0:ℝ),
        ∀ F : Finset Lattice, F.card ≤ N →
        ∀ m : ℕ, 0 < m → (2*L)^2 * (106 * energy a * (m:ℝ)^3) ≤ N →
        ∀ b : ℝ, 0 ≤ b → 2 / (m:ℝ)^2 ≤ s-b →
          2 * L * absoluteRedistribution u
            ((coveredKeys u (w r) N F ∪ {k | |rowWork u k| ≤ δ * c k}) ∪ carried a b s)
              < 6 * production u ∧
          ∃ k ∉ F, Real.sqrt N * ‖(w r).val k‖ < ‖u.val k‖ ∧
            0 < redistribution u k ∧ δ * c k < |rowWork u k| ∧
            ‖u.val k‖ ^ 2 / 2 < retained a b s k ∧
            ∃ t ∈ Ico b s, length k ^ 2 * (‖(w t).val k‖ ^ 2 / 2 + ‖u.val k‖ ^ 2 / 4)
              < rowWork (w t) k := by
  filter_upwards [late_visible_work stop hr (show 1 ≤ 2*L by linarith)] with n h
  obtain ⟨s,hs,live,rs,zeros,cap,rise,all⟩ := h
  let w := PeriodicIVP.flow.value a
  let u := w s
  refine ⟨s,hs,live,rs,zeros,cap,rise,?_⟩
  intro c hc
  filter_upwards [all c hc] with δ tol
  intro F card m hm budget b hb lag
  let S := coveredKeys u (w r) n F ∪ {k | |rowWork u k| ≤ δ * c k}
  let T := carried a b s
  have first : 2 * (2*L) * absoluteRedistribution u S < 6 * production u := (tol F card).1
  have second : 2 * (2*L) * absoluteRedistribution u T < 6 * production u := by
    have cost : (2*L)^2 * amplitudeSum u T ^ 2 ≤ n :=
      (mul_le_mul_of_nonneg_left (carried_budget hb live hm lag) (sq_nonneg _)).trans budget
    have price := redistribution_price u T (show 0 ≤ 2*L by linarith)
    have paid := mul_le_mul_of_nonneg_right cost (show 0 ≤ slopeSize u from sq_nonneg _)
    change (n:ℝ) * (1 + slopeSize u) < production u - loss u at rise
    linarith only [price,paid,rise,Nat.cast_nonneg (α := ℝ) n]
  have both : 2 * L * absoluteRedistribution u (S ∪ T) < 6 * production u := by
    apply (mul_le_mul_of_nonneg_left (union_cost u S T) (by linarith : 0 ≤ 2*L)).trans_lt
    linarith only [first,second]
  have nn : 0 ≤ absoluteRedistribution u (S ∪ T) := tsum_nonneg fun _ => abs_nonneg _
  obtain ⟨k,outside,pos⟩ := positive_outside u (S ∪ T)
    ((le_mul_of_one_le_left nn (by linarith : 1 ≤ 2*L)).trans_lt both)
  obtain ⟨other,share⟩ := not_or.mp outside
  obtain ⟨uncovered,work⟩ := not_or.mp other
  obtain ⟨absent,larger⟩ := not_or.mp uncovered
  have bs := sub_nonneg.mp ((by positivity : (0:ℝ) ≤ 2 / (m:ℝ)^2).trans lag)
  exact ⟨both,k,absent,lt_of_not_ge larger,pos,lt_of_not_ge work,earlier_work hb bs live share⟩

end
end RedSky.WorkWindow
