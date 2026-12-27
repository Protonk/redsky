import Water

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
