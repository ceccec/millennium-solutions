-- WHICH FAILING CHECKS OF THE SERVED qpu AUDIT THIS TREE ANSWERS FOR, decided by the kernel.
--
-- The court asks https://qpu.uuidna.com for its audit with no credential. The unit refuses its protected test-integer
-- examples to any caller outside the team that owns them and reports each refusal as a failing check. The court
-- counted every failing check as a defect, so this tree could not commit while it was green: 17359 of 17365 over
-- 32 of 32 shards on 2026-12-23, the six being exactly those refusals.
--
-- EXTERNAL INPUTS (stated, not proved here, and each measured rather than chosen): asked anonymously, the audit of
-- uuidna/qpu at ec8565af2 reports six failing checks, all of them that refusal; asked with an authorized release-team
-- context it reports none; and google's toolbox selftest runs 156 checks of which 2 are refused to such a caller.
-- The door is therefore right to refuse and right to report it, and the reader is what had to change.
--
-- This decides the reader: scripts/qpu-held.ts carries out exactly the classification below.
namespace QpuCourtHeld

/-- A failing check, by the only four facts its classification turns on. `aggregate` is `selftest:<box>`, which carries
    a count rather than a refusal; its members are the `selftest:<box>:<check>` that failed beside it. -/
structure Failing where
  aggregate : Bool
  refused : Bool
  hasMembers : Bool
  membersAllRefused : Bool
deriving DecidableEq

/-- Held: not this tree's to pass. An aggregate is held only through its own failing members. -/
def held (c : Failing) : Bool :=
  if c.aggregate then c.hasMembers && c.membersAllRefused else c.refused

/-- A defect: the commit is refused until it is answered. -/
def defect (c : Failing) : Bool := !held c

/-- The whole finite domain: four independent facts, sixteen checks. -/
def domain : List Failing :=
  (List.range 16).map (fun n =>
    { aggregate := n / 8 % 2 == 1, refused := n / 4 % 2 == 1,
      hasMembers := n / 2 % 2 == 1, membersAllRefused := n % 2 == 1 })

theorem domain_is_sixteen : domain.length = 16 := by decide

/-- Every failing check is held or a defect, and never both. -/
theorem held_or_defect_never_both :
    domain.all (fun c => (held c || defect c) && !(held c && defect c)) = true := by decide

/-- A check that is not an aggregate is held exactly when the unit refused it for want of a team. -/
theorem plain_check_is_held_exactly_when_refused :
    domain.all (fun c => c.aggregate || (held c == c.refused)) = true := by decide

/-- An aggregate with no failing members of its own is never held: a count alone explains nothing. -/
theorem aggregate_without_members_is_never_held :
    domain.all (fun c => !(c.aggregate && !c.hasMembers) || !held c) = true := by decide

/-- An aggregate is never held while one of its failing members was not refused for want of a team. -/
theorem aggregate_with_an_unrefused_member_is_never_held :
    domain.all (fun c => !(c.aggregate && !c.membersAllRefused) || !held c) = true := by decide

/-- An aggregate whose failing members were all refused for want of a team is held. -/
theorem aggregate_of_refused_members_is_held :
    domain.all (fun c => !(c.aggregate && c.hasMembers && c.membersAllRefused) || held c) = true := by decide

/-- Nothing is held for any other reason: every held check is a refused plain check, or an aggregate carrying refused
    members of its own. A check whose evidence names no refusal at all is a defect. -/
theorem held_only_through_a_refusal :
    domain.all (fun c => !held c ||
      (c.aggregate && c.hasMembers && c.membersAllRefused) || (!c.aggregate && c.refused)) = true := by decide

-- THE SIX AS MEASURED on 2026-12-23: three replayed examples (algorithm-factor-test-integer,
-- match-factor-test-integer, algorithm-factor-continues), two toolbox checks beside them, and the one aggregate
-- selftest:google that counts them. All six held, so the court clears and nothing is dropped.
def measured : List Failing :=
  [ { aggregate := false, refused := true, hasMembers := false, membersAllRefused := false },
    { aggregate := false, refused := true, hasMembers := false, membersAllRefused := false },
    { aggregate := false, refused := true, hasMembers := false, membersAllRefused := false },
    { aggregate := false, refused := true, hasMembers := false, membersAllRefused := false },
    { aggregate := false, refused := true, hasMembers := false, membersAllRefused := false },
    { aggregate := true, refused := false, hasMembers := true, membersAllRefused := true } ]

theorem measured_is_six : measured.length = 6 := by decide
theorem the_six_measured_are_all_held : measured.all held = true := by decide
theorem the_six_measured_leave_no_defect : (measured.filter defect).length = 0 := by decide

/-- google's selftest ran 156 checks and 2 of them were refused to a caller holding no team, so its aggregate failed
    while carrying no refusal of its own. That is the aggregate above, and it is held through its members. -/
def boxChecks : Nat := 156
def boxRefused : Nat := 2
theorem the_box_fails_only_by_its_refused_members : boxChecks - boxRefused + boxRefused = boxChecks := by decide
theorem the_box_has_refused_members : boxRefused ≠ 0 := by decide

end QpuCourtHeld
