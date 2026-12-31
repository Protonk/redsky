/-! Occupation of a finite workshop between successive events.
The time unit is arbitrary. Waiting outside a place does not occupy it.
Only the counts matter, so the result also applies to changing capacities. -/
namespace RedSky.Hours

structure Span where
  duration : Nat
  places : Nat
  service : Nat
  flight : Nat
  contact : Nat
  fits : service + flight + contact ≤ places

def occupied (s : Span) := s.service + s.flight + s.contact
def idle (s : Span) := s.places - occupied s

def total (count : Span → Nat) : List Span → Nat
  | [] => 0
  | s :: rest => s.duration * count s + total count rest

theorem partition (s : Span) : s.places = occupied s + idle s := by
  have h : occupied s ≤ s.places := s.fits
  unfold idle
  omega

/-- A cut can occur during an operation, including the last one.
No completion event is needed to charge either piece. -/
theorem cut (s : Span) (a b : Nat) (h : a + b = s.duration)
    (count : Span → Nat) (constant : ∀ d, count {s with duration := d} = count s) :
    total count [{s with duration := a}, {s with duration := b}] = total count [s] := by
  simp only [total, constant, Nat.add_zero]
  rw [← Nat.add_mul, h]

theorem inventory (xs : List Span) :
    total Span.places xs =
      total Span.service xs + total Span.flight xs + total Span.contact xs + total idle xs := by
  induction xs with
  | nil => rfl
  | cons s xs ih =>
    simp only [total]
    rw [ih, partition s]
    simp only [occupied, Nat.mul_add]
    omega

theorem balance (xs : List Span) :
    total occupied xs + total idle xs = total Span.places xs := by
  induction xs with
  | nil => rfl
  | cons s xs ih =>
    simp only [total]
    rw [partition s, Nat.mul_add]
    omega

theorem append (f : Span → Nat) (xs ys : List Span) :
    total f (xs ++ ys) = total f xs + total f ys := by
  induction xs with
  | nil => simp [total]
  | cons s xs ih => simp [total, ih, Nat.add_assoc]

/-- An idle prefix lowers the ceiling on all subsequent work even if
every place in the continuation is continuously occupied. -/
theorem no_banking (xs ys : List Span) :
    total occupied (xs ++ ys) + total idle xs ≤ total Span.places (xs ++ ys) := by
  rw [← balance, append idle]
  omega

/-- The exposure hand books a stroke when it can pay for it. In a
    balanced interval, spending beyond the fresh allowance consumes
    credit. All quantities, including the strict error bound, use the
    same unit. This does not assume a feasible list of workshop spans. -/
theorem draws_credit {work idle brought carried fresh tolerance : Nat}
    (funded : work + idle + carried < fresh + brought + tolerance)
    (burst : fresh + tolerance ≤ work) : carried < brought := by
  omega

/-- Even a fractional reading above capacity rules out a schedule of
    that capacity. A tick contains `scale` units of the reading. -/
theorem outside_capacity {work budget scale : Nat} (burst : budget * scale < work)
    (xs : List Span) (h : total Span.places xs = budget) :
    total occupied xs * scale < work := by
  have fits : total occupied xs ≤ budget := by
    rw [← h, ← balance]
    exact Nat.le_add_right _ _
  exact Nat.lt_of_le_of_lt (Nat.mul_le_mul_right scale fits) burst

theorem diagonal :
    30 * 1536 = (46080 : Nat) ∧ 60 * 768 = (46080 : Nat) ∧ 120 * 384 = (46080 : Nat) := by
  decide

/-- Give the painter r looks in the time of one, with one place per
group of r brushes. A partial group still gets a whole place. -/
def allowance (n r : Nat) := r * ((n + (r - 1)) / r)

theorem allowance_bounds (n r : Nat) (hr : 0 < r) :
    n ≤ allowance n r ∧ allowance n r < n + r := by
  unfold allowance
  have := Nat.div_add_mod (n + (r - 1)) r
  have := Nat.mod_lt (n + (r - 1)) hr
  omega

theorem same_budget (n r : Nat) (hr : 0 < r) : allowance n r = n ↔ r ∣ n := by
  constructor
  · exact fun h => ⟨_, h.symm⟩
  · rintro ⟨m, rfl⟩
    unfold allowance
    rw [Nat.mul_add_div hr, Nat.div_eq_of_lt (show r - 1 < r by omega), Nat.add_zero]

end RedSky.Hours
