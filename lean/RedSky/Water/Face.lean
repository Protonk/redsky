import Water.Fifth

/-! Red Sky's staggered face, in real arithmetic. The face carries the
depth-weighted mean and half-difference, one component at a time.
The two neighbouring cells have common area. 'other' already includes
the effects of all faces except the one under observation. -/
namespace RedSky
noncomputable section

def flow (m s stress head t : ℝ) : ℝ :=
  (Water.step t (m + stress - head, s + stress)).1

def receive (other ratio m s stress head t : ℝ) : ℝ :=
  other + ratio * flow m s stress head t

/-- With the other faces fixed, one downstream height after mixing
distinguishes every change to this face's initial layer contrast. -/
theorem detects (other ratio m s r stress head t : ℝ) (ht : 0 < t) (hr : ratio ≠ 0) :
    receive other ratio m s stress head t = receive other ratio m r stress head t ↔ s = r := by
  simp only [receive, flow, add_right_inj, mul_right_inj' hr,
    Water.mean_detects _ _ _ _ ht, add_left_inj]

/-- The signal before rounding, with both impulses and the other faces fixed.
This form avoids subtracting two nearly equal elevations. -/
theorem signal (other ratio m s r stress head t : ℝ) :
    receive other ratio m r stress head t - receive other ratio m s stress head t =
      ratio * Water.crossWeight (Real.sqrt 2) (Water.slow Real.exp t)
        (Water.fast Real.exp t) * (r - s) := by
  simp only [receive, flow, Water.step, Water.meanStep]
  ring

/-- A sufficient separation for *any* two readings with known absolute
errors. Establishing those errors for a particular machine is separate. -/
theorem separates (other ratio m s r stress head t x y ex ey : ℝ)
    (hx : |receive other ratio m s stress head t - x| ≤ ex)
    (hy : |receive other ratio m r stress head t - y| ≤ ey)
    (margin : ex + ey < |ratio * Water.crossWeight (Real.sqrt 2) (Water.slow Real.exp t)
        (Water.fast Real.exp t) * (r - s)|) :
    x ≠ y := by
  intro eq
  subst y
  rw [← signal other ratio m s r stress head t] at margin
  have bound := abs_sub_le (receive other ratio m r stress head t) x
    (receive other ratio m s stress head t)
  rw [abs_sub_comm x, add_comm] at bound
  exact (not_le.mpr margin) (bound.trans (add_le_add hx hy))

/-- The same discharge enters with opposite signs. Allow an independently
measured exterior change to the receiving cell, in units of height. -/
theorem balance (a b area ratio m s stress head t exterior : ℝ) :
    area * (a - ratio * flow m s stress head t) +
      area * (receive b ratio m s stress head t + exterior) =
    area * (a + b) + area * exterior := by
  unfold receive
  ring

/-- A single pigment, including the material still on the heel of the brush. -/
theorem contact (film cup heel stock lift retained fresh recovered : ℝ) :
    (film - lift + heel + fresh + recovered) +
      (cup + (lift - retained) - recovered) + retained + (stock - fresh) =
    film + cup + heel + stock := by
  ring

end
end RedSky

namespace RedSky
open APulso Water.Fifth Water.Surface Toromi Toromi.Sobolev Toromi.PeriodicStability
open Toromi.SuccessorProcedure Toromi.GlobalControl Toromi.TorusSeries Toromi.Lifetime

/-- At fixed face depth h, the equal-energy fifth-mode alternative
    has the same two initial averages but changes the receiving height
    after any positive coast, provided the original third mode was present.
    This concerns one shared face, with the rest of the divergence fixed. -/
theorem hidden (a b h ratio other t : ℝ) (hb : b ≠ 0) (hh : 0 < h)
    (hr : 0 < ratio) (ht : 0 < t) :
    Column.measure (adjusted a b (reflect b)) = Column.moments a b ∧
    square (adjusted a b (reflect b)) = square (Column.profile a b) ∧
    other + ratio * h *
      (Column.measure (PeriodicIVP.flow.value (adjusted a b (reflect b)) t)).1 ≠
    other + ratio * h *
      (Column.measure (PeriodicIVP.flow.value (Column.profile a b) t)).1 := by
  obtain ⟨h₁, h₂⟩ := equal_initial a b
  refine ⟨h₁, h₂, ?_⟩
  have hn : ratio * h ≠ 0 := (mul_pos hr hh).ne'
  simp only [ne_eq, add_right_inj, mul_right_inj' hn, detected a b _ _ ht]
  simp [reflect, hb]

-- The example on the front page, with unit h and ratio and zero background rise.
example (a b t : ℝ)
    (hb : b ≠ 0) (ht : 0 < t) :
    let u := adjusted a b (reflect b)
    let v := Column.profile a b
    let rise := fun w =>
      let z := PeriodicIVP.flow.value w t
      (Column.measure z).1
    Column.measure u = Column.measure v ∧
    square u = square v ∧
    rise u ≠ rise v := by
  simpa [Column.moments] using
    hidden a b 1 1 0 t hb
      one_pos one_pos ht

end RedSky
