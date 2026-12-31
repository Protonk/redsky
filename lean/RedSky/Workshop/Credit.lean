/-! Signed time accounts for brushes that carry saved time or debt.

`grantIn` and `grantOut` describe transfers between brushes. They are signed
only so algebra stays uniform; a physical grant will normally be nonnegative.
`brought` and `carried` are signed balances and may be negative. An interval
can exceed its fresh allowance when it brings credit or receives a grant. The
account does not assert that a stroke's path is physically feasible. -/
namespace RedSky.Credit

structure Account where
  fresh : Int
  worked : Int
  idle : Int
  brought : Int
  carried : Int
  grantIn : Int
  grantOut : Int
  deriving Repr, DecidableEq

def incoming (a : Account) : Int := a.fresh + a.brought + a.grantIn
def outgoing (a : Account) : Int := a.worked + a.idle + a.carried + a.grantOut
def error (a : Account) : Int := incoming a - outgoing a
def near (x y tolerance : Int) : Prop := -tolerance ≤ x - y ∧ x - y ≤ tolerance

/-- The reader's one-tick closure tolerance, expressed in the units supplied. -/
def closes (a : Account) (tolerance : Int) : Prop :=
  -tolerance ≤ error a ∧ error a ≤ tolerance

def total (f : Account → Int) : List Account → Int
  | [] => 0
  | a :: rest => f a + total f rest

theorem local_funding_bound (a : Account) (tolerance : Int)
    (h : closes a tolerance) :
    a.worked ≤ a.fresh + a.brought + a.grantIn - a.carried - a.grantOut - a.idle + tolerance := by
  unfold closes error incoming outgoing at h
  omega

theorem total_add (f g : Account → Int) (xs : List Account) :
    total (fun a => f a + g a) xs = total f xs + total g xs := by
  induction xs with
  | nil => simp [total]
  | cons a rest ih => simp [total, ih, Int.add_assoc, Int.add_left_comm]

/-- Every signed balance closes into one exact aggregate identity. -/
theorem aggregate_accounting (xs : List Account) :
    total (fun a => a.worked + a.idle + a.carried + a.grantOut) xs +
        total (fun a => error a) xs =
      total (fun a => a.fresh + a.brought + a.grantIn) xs := by
  induction xs with
  | nil => simp [total]
  | cons a rest ih =>
      simp only [total]
      rw [← ih]
      unfold error incoming outgoing
      omega

/-- A paired grant changes who can spend time, not the room's total supply. -/
theorem grants_cancel (xs : List Account)
    (paired : total (fun a => a.grantIn) xs = total (fun a => a.grantOut) xs) :
    total (fun a => a.worked + a.idle + a.carried) xs + total (fun a => error a) xs =
      total (fun a => a.fresh + a.brought) xs := by
  have h := aggregate_accounting xs
  have hs := total_add (fun a => a.worked + a.idle + a.carried) (fun a => a.grantOut) xs
  have hi := total_add (fun a => a.fresh + a.brought) (fun a => a.grantIn) xs
  rw [hs, hi, paired] at h
  omega

/-- Per-agent closure tolerances add; signed debt does not disappear when
accounts are summed. -/
theorem sum_error_within (xs : List Account) (tolerance : Account → Int)
    (closed : ∀ a ∈ xs, -tolerance a ≤ error a ∧ error a ≤ tolerance a) :
    -total tolerance xs ≤ total error xs ∧ total error xs ≤ total tolerance xs := by
  induction xs with
  | nil => simp [total]
  | cons a rest ih =>
      have ha := closed a (by simp)
      have hr := ih (fun x hx => closed x (List.mem_cons_of_mem a hx))
      simp only [total]
      omega

/-- If work exceeds fresh time plus all incoming balances beyond tolerance,
then some outgoing signed credit is debt, assuming idle and grants out are
nonnegative. -/
theorem overspend_is_debt (a : Account) (tolerance : Int)
    (h : closes a tolerance) (idle_lower : -tolerance ≤ a.idle)
    (grant_nonnegative : 0 ≤ a.grantOut)
    (overspend : a.fresh + a.brought + a.grantIn + 2 * tolerance < a.worked) :
    a.carried < 0 := by
  unfold closes error incoming outgoing at h
  omega

end RedSky.Credit
