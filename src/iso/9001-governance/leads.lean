-- title: The open leads, named
-- wing: the floor
-- prior_art: unclassified
-- prior_art_search: not applicable — finite governance partition, octave-alignment, and mod-15 (2×7 — 15 — 8×2) reflection-coset laws specific to this repository
-- Author: Tsvetan Rouschev · License: CC BY-NC-ND 4.0
--
-- Each open lead is named here as the `leads` MCP tool reports it on the date below. Nothing in this file removes,
-- purges, or replaces an item: it only names them. An item is closed by the work its lead asks for, and this file
-- is then updated to say so. The report truncates some lists; the names below are the ones it prints in full.

/-!
# Open leads, as reported by the `leads` tool

## deposit — 25 items, authority only the depositor can perform
Deposition is staged and not minted (0 minted). Two paths, both the depositor's:
- enable the Zenodo ↔ GitHub integration for this repository, which mints one DOI per release for the whole deposit;
- a token with deposit:write and deposit:actions, which mints the per-theorem records individually.

## mcp-reach — 21 items, tools an npm install cannot reach
Tools whose only need is the tree or the ledger. Named in the report: coils, discoveries, discover, recompute,
task_route, stall_check, session_report, metrics_face, entanglements, leaks, hexbit_route, prose_check,
theorem_only, constants_check. Each either moves onto data or logic the package carries, or is named in
src/mcp/serve.ts CANNOT_SHIP with a reason that is true today. The report truncates the rest of the list.

## laws — 8 items, theorems that only read back a hand-set value
Named in the report: address.lean `the_second_seed_is_the_first_hex_word_of_the_golden_ratio`;
cern.lean `records_are_numeric_plus_slug`, `listed_urls_are_records_plus_duplicates`,
`urls_are_listed_records_plus_non_records`, `fixed_and_swapped_partition_the_records`, `oai_harvest_is_complete`.
The report truncates the remaining items. Each is restated as a law with its inverse over the domain its constant describes.

## prior art — 3 items, no prior-art search recorded
`answer.lean`, `arith.lean`, `diamond.lean`. A search is recorded in the file frontmatter and the frontmatter is regenerated.

## controls — 1 item, refuses but never shown to fail
`qpu-gate`. Its refusal path is unreachable while the installed @uuidna/qpu cannot load; it needs a control in
scripts/gates-fire.ts, or a named reason for being uncontrolled.

## realisations — named this session, none closed
Each item is a finding or an open decision. Nothing here is removed, purged or replaced; an item closes only when the work it names is done.

- ledger — 38 entries appended by an accidental seal, kept (purge nothing). The octave remainder stays 6 until the next seal.
- api registry — zbmath:search answers 200, but the stated fact is not in the reply. Unresolved; the expected fact is not yet verified.
- APIs.guru live — 155 catalogued APIs have a served spec whose server does not answer (SPEC-ONLY); 237 were not measured; 2006 need a key and were not called.
- APIs.guru gaps — 11 GitHub v3 catalogue entries list github.com as their server, while the adapter uses api.github.com. Which is right is not yet checked against the spec.
- NIST — five services are covered. The Standard Reference Data and the Fundamental Constants pages are not.
- payload CRUD — the integration suite cannot reach its database under vitest: the D1 binding hangs at schema pull. The existing api spec hangs the same way.
- qpu connector — its ask source reads a phrase as text and returns a recognition record, not an answer. The understand tool now reports such a request as not understood.
- qpu build — a stopped build left dist/ possibly incomplete. Not rebuilt.
- qpu refactor — branch claude/hungry-cerf-2cd7f0 has 16 residual sites that need a decision. Not merged.
- Clay — the tools check the three eligibility conditions. They do not solve the problems, and the conditions are not met.
- factoring — integers of any length are accepted; a thousand-bit integer with no small factor returns PARTIAL, not a factorisation.
- CERN and NIST — the two share no physical quantity in this tree. A real pairing needs a CERN measurement compared with a NIST value under a stated uncertainty.
- theorem counts — the pages report 25995 sealed theorems (one live ledger key each). lean_verify reports 26008 declarations, and the 4 declarations of apis.lean that have no ledger key are the difference. It closes when they are sealed through the MCP sealing tool.
- license — the funding code labels uuidna.com as the commercial track, and its text says commercial use pays the two coins (110 − 108 = 2) through https://revolut.me/ceccec. Whether any deployment is commercial is a factual question this tree does not answer, and nothing here has been paid. Whether any use breaches CC BY-NC-ND 4.0 is for a court, not for this tree.
-/

namespace Leads

def pushAllowed (closable _depositor : Nat) : Bool := closable == 0
def octaveGap (n : Nat) : Nat := (8 - n % 8) % 8
def totalLeads (closable depositor unbuilt : Nat) : Nat := closable + depositor + unbuilt
def isUnit15 (d : Nat) : Bool := (List.range 15).any (fun e => (d * e) % 15 == 1)
def span15 : List Nat := (List.range 4).map (fun k => (2 ^ k) % 15)
def refl15 (d : Nat) : Nat := (15 - d) % 15

-- The push gate allows a push if and only if closable lead count is zero, across c, d ∈ 0..15.
theorem push_gate_allows_iff_closable_is_zero_independent_of_depositor :
  (List.range 16).all (fun c =>
    (List.range 16).all (fun d =>
      pushAllowed c d == (c == 0))) := by decide

-- Any positive closable lead count c ∈ 1..32 causes the push gate to return false.
theorem push_gate_refuses_every_positive_closable_count :
  (List.range' 1 32).all (fun c =>
    (List.range 16).all (fun d =>
      pushAllowed c d == false)) := by decide

-- Adding octaveGap n < 8 rounds any natural n < 64 onto a multiple of 8.
theorem adding_octave_gap_lands_on_an_exact_multiple_of_eight :
  (List.range 64).all (fun n =>
    (n + octaveGap n) % 8 == 0 && octaveGap n < 8) := by decide

-- octaveGap n is zero across n < 64 if and only if 8 divides n.
theorem octave_gap_is_zero_iff_already_an_exact_octave :
  (List.range 64).all (fun n =>
    (octaveGap n == 0) == (n % 8 == 0)) := by decide

-- Total lead count is the disjoint sum closable + depositor + unbuilt on 0..7.
theorem lead_partition_conserves_total_and_bounds_each_part :
  (List.range 8).all (fun c =>
    (List.range 8).all (fun d =>
      (List.range 8).all (fun u =>
        let t := totalLeads c d u
        c ≤ t && d ≤ t && u ≤ t && t - c - d == u))) := by decide

-- Modulo 15, the 8 units split evenly between the doubling span {1,2,4,8} and its reflection {14,13,11,7}, leaving 7 non-units.
theorem mod_fifteen_bridges_two_times_seven_and_eight_times_two_across_its_units :
  2 * 7 = 14 ∧ 15 = 2 * 7 + 1 ∧ 8 * 2 = 16 ∧ 15 + 1 = 8 * 2 ∧ 2 * 7 + 8 * 2 = 2 * 15
  ∧ ((List.range 15).filter isUnit15).length = 8
  ∧ ((List.range 15).filter (fun d => !isUnit15 d)).length = 7
  ∧ (List.range 15).all (fun d => refl15 (refl15 d) == d)
  ∧ (List.range 15).all (fun d =>
      (span15.contains d || (span15.map refl15).contains d) == isUnit15 d)
  ∧ (List.range 15).all (fun d => !(span15.contains d && (span15.map refl15).contains d))
  ∧ (span15.map (fun x => (7 * x) % 15)).all (fun y => (span15.map refl15).contains y) := by decide

end Leads
