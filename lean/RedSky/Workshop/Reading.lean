/-! One component of a weighted colour reading between resets.

Each pair is (value, weight). The three channels use the same weights.
This model uses exact natural numbers and returns an unreduced fraction.
It makes no claim about the rounding of a browser's running sums. -/
namespace RedSky.Reading

structure Memory where
  sum : Nat
  weight : Nat
  deriving Repr, DecidableEq

def enter (m : Memory) (value weight : Nat) : Memory :=
  ⟨m.sum + value * weight, m.weight + weight⟩

/-- Newest observation first. -/
def remember : List (Nat × Nat) → Memory
  | [] => ⟨0, 0⟩
  | (value, weight) :: rest => enter (remember rest) value weight

theorem enter_zero (m : Memory) (value : Nat) : enter m value 0 = m := by
  simp [enter]

/-- Dividing an observation of one value leaves both sums unchanged. -/
theorem split_reading (m : Memory) (value a b : Nat) :
    enter (enter m value a) value b = enter m value (a + b) := by
  simp [enter, Nat.mul_add, Nat.add_assoc]

theorem remember_bound (xs : List (Nat × Nat)) (bound : Nat)
    (samples : ∀ r ∈ xs, r.1 ≤ bound) :
    (remember xs).sum ≤ bound * (remember xs).weight := by
  induction xs with
  | nil => simp [remember]
  | cons r rest ih =>
    rcases r with ⟨value, weight⟩
    have hv : value ≤ bound := samples (value, weight) (by simp)
    have hr := ih (fun x hx => samples x (List.mem_cons_of_mem _ hx))
    simp only [remember, enter, Nat.mul_add]
    exact Nat.add_le_add hr (Nat.mul_le_mul_right weight hv)

/-- Offer one part memory to d parts aim. The last argument is the total
number of parts, d + 1. Zero disables the offer. -/
def offer (m : Memory) (aim : Nat) : Nat → Nat × Nat
  | 0 => (aim, 1)
  | d + 1 =>
    if m.weight = 0 then (aim, 1)
    else (m.sum + aim * (d * m.weight), (d + 1) * m.weight)

theorem offer_empty (m : Memory) (aim denominator : Nat) (h : m.weight = 0) :
    offer m aim denominator = (aim, 1) := by
  cases denominator <;> simp [offer, h]

theorem offer_bound (m : Memory) (aim denominator bound : Nat)
    (hm : m.sum ≤ bound * m.weight) (ha : aim ≤ bound) :
    0 < (offer m aim denominator).2 ∧
    (offer m aim denominator).1 ≤ bound * (offer m aim denominator).2 := by
  cases denominator with
  | zero => simp [offer, ha]
  | succ d =>
    by_cases hz : m.weight = 0
    · simp [offer, hz, ha]
    · simp only [offer, if_neg hz]
      constructor
      · exact Nat.mul_pos (Nat.succ_pos _) (Nat.pos_of_ne_zero hz)
      · rw [Nat.succ_mul, Nat.add_comm (d * m.weight), Nat.mul_add]
        exact Nat.add_le_add hm (Nat.mul_le_mul_right _ ha)

end RedSky.Reading
