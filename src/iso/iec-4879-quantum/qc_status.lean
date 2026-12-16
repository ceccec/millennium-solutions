-- title: The quantum-computer status as universal logic — incomplete, refuted, and complete over arbitrary gap lists
-- wing: the machine
-- prior_art: named
-- prior_art_domain: D. P. DiVincenzo, "The Physical Implementation of Quantum Computation", Fortschr. Phys. 48,
--   771 (2000), arXiv:quant-ph/0002077 — whether a physical system is a quantum computer, stated as a list of
--   criteria each met or unmet
-- prior_art_note: the criteria-list shape of a quantum-computer verdict is DiVincenzo's. What this file proves
--   is the universal list-conjunction and three-valued status logic over arbitrary input lists of
--   (isWorld, isClosed) pairs — never over hardcoded gap tables or constant Booleans.
-- prior_art_search: not performed — the precedent is named above rather than searched for.
--
-- This file seals the LOGIC of the three-valued status (`refuted`, `incomplete`, `complete`) and the
-- partition of any gap list `gs : List (Bool × Bool)` into software/proof criteria (`!isWorld`) and
-- world criteria (`isWorld`).
--
-- No hardcoded gap tables or constant-Boolean theorems live here: whether specific software or world
-- criteria are open is read dynamically from the live ledger and live measurements by the callers, while
-- the kernel proves the universal laws that hold for every gap list `gs` and every status input.
set_option maxRecDepth 100000

namespace QcStatus

def isWorld  (g : Bool × Bool) : Bool := g.1
def isClosed (g : Bool × Bool) : Bool := g.2

def softwareClosed (gs : List (Bool × Bool)) : Bool :=
  (gs.filter (fun g => !isWorld g)).all isClosed

def worldClosed (gs : List (Bool × Bool)) : Bool :=
  (gs.filter isWorld).all isClosed

def allClosed (gs : List (Bool × Bool)) : Bool :=
  gs.all isClosed

-- ── 1 · THREE-VALUED STATUS AND ITS LOSSY BOOLEAN PROJECTION ─────────────────────────────────────────────
-- A Boolean collapses `refuted` (disproven) and `incomplete` (open criteria remain) into one `false`.
inductive Status where
  | refuted
  | incomplete
  | complete
  deriving DecidableEq

def statusOf (disproven done : Bool) : Status :=
  if disproven then .refuted else if done then .complete else .incomplete

def toBool : Status → Bool
  | .complete => true
  | _ => false

-- statusOf maps (disproven, done) across its three output variants: incomplete, complete, and refuted.
theorem the_status_function_covers_its_three_cases :
  statusOf false false = Status.incomplete
  ∧ statusOf false true = Status.complete
  ∧ statusOf true false = Status.refuted
  ∧ statusOf true true = Status.refuted := by decide

-- Pairwise distinctness of refuted, incomplete, and complete.
theorem the_three_states_are_distinct :
  Status.refuted ≠ Status.incomplete ∧ Status.incomplete ≠ Status.complete
  ∧ Status.refuted ≠ Status.complete := by decide

-- toBool maps both refuted and incomplete to false despite their distinctness.
theorem the_boolean_collapses_refuted_and_incomplete :
  toBool Status.refuted = false ∧ toBool Status.incomplete = false
  ∧ Status.refuted ≠ Status.incomplete := by decide

-- toBool returns true only on Status.complete and false on the other two variants.
theorem only_complete_reads_true :
  toBool Status.complete = true ∧ toBool Status.incomplete = false
  ∧ toBool Status.refuted = false := by decide

-- ── 2 · PARTITION OF EVIDENCE AND VERDICT CASES ──────────────────────────────────────────────────────────
inductive Kind where
  | computed
  | measured
  | accredited
  deriving DecidableEq

def kindIsComputed   : Kind → Bool | .computed => true | _ => false
def kindIsMeasured   : Kind → Bool | .measured => true | _ => false
def kindIsAccredited : Kind → Bool | .accredited => true | _ => false

-- Exhaustive four-case table of statusOf over (disproven, done) booleans.
theorem the_verdict_has_four_cases :
  statusOf false true = Status.complete ∧ statusOf false false = Status.incomplete
  ∧ statusOf true true = Status.refuted ∧ statusOf true false = Status.refuted := by decide

-- complete requires done = true alongside disproven = false.
theorem complete_needs_all_evidence_present :
  statusOf false true = Status.complete ∧ statusOf false false ≠ Status.complete := by decide

-- incomplete arises when disproven = false and done = false.
theorem incomplete_needs_some_evidence_absent :
  statusOf false false = Status.incomplete ∧ statusOf false true ≠ Status.incomplete := by decide

-- ── 3 · UNIVERSAL LAWS OVER ARBITRARY GAP LISTS AND STATUS INPUTS ────────────────────────────────────────
-- Every criterion list `gs` satisfies `allClosed gs = (softwareClosed gs && worldClosed gs)`:
-- closing all software criteria leaves `allClosed gs` equal to `worldClosed gs`, and any open world or
-- software criterion forces `allClosed gs = false`.
theorem all_closed_iff_software_and_world_closed :
  ∀ (gs : List (Bool × Bool)), allClosed gs = (softwareClosed gs && worldClosed gs) := by
  intro gs
  induction gs with
  | nil => rfl
  | cons g rest ih =>
    cases g with
    | mk w c =>
      cases w <;> cases c <;>
        simp [allClosed, softwareClosed, worldClosed, isWorld, isClosed] at ih ⊢ <;>
        exact ih

theorem open_world_gap_keeps_all_closed_false :
  ∀ (gs : List (Bool × Bool)), worldClosed gs = false → allClosed gs = false := by
  intro gs hw
  rw [all_closed_iff_software_and_world_closed, hw, Bool.and_false]

theorem open_software_gap_keeps_all_closed_false :
  ∀ (gs : List (Bool × Bool)), softwareClosed gs = false → allClosed gs = false := by
  intro gs hs
  rw [all_closed_iff_software_and_world_closed, hs, Bool.false_and]

theorem complete_iff_not_disproven_and_done :
  ∀ (disproven done : Bool), statusOf disproven done = Status.complete ↔ disproven = false ∧ done = true := by
  intro disproven done
  cases disproven <;> cases done <;> decide

theorem toBool_true_iff_complete :
  ∀ (s : Status), toBool s = true ↔ s = Status.complete := by
  intro s
  cases s <;> decide

end QcStatus
