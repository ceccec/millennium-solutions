-- title: Shor inverse-QFT T-synthesis costing and physical QPU handoff boundary beyond baby-step giant-step
-- wing: the floor
-- prior_art: named
-- prior_art_domain: Ross and Selinger optimal Clifford+T grid synthesis for single-qubit Rz rotations (Quantum Information & Computation 2016, 3 log2(1/eps) + O(log log(1/eps))); Shanks baby-step giant-step order-finding bound m^2 (1971); Beauregard 2n + 3 qubit Shor architecture (2003); ISO/IEC 4879:2024 §3.4.8 (quantum processor) and §3.4.22 (quantum simulator).
-- prior_art_note: none of the synthesis or order-finding bounds are new. Decided here over exact natural numbers are the 21 inverse-QFT controlled-phase rotations of the Shor N=15, a=7 circuit, their 42 single-qubit Rz synthesis T-counts added to the exact 91-T base, the babySteps = 2049 (m^2 = 4,198,401) routing threshold to a physical QPU handoff, and the ISO/IEC 4879 simulator-rejection control.
-- prior_art_search: not performed — every synthesis bound and standard clause is named above and none is claimed as new.
-- prior_art_pool: named
-- prior_art_own: exact decidable arithmetic coupling the 91-T base, 21 inverse-QFT rotations, BSGS m^2 = 4,198,401 threshold, non-coprime classical GCD short-circuit, and physical-processor acceptance gate.
-- Author: Tsvetan Rouschev · License: CC BY-NC-ND 4.0
--
-- Exact natural-number arithmetic combining the 91-T Shor N=15 base with the 42 single-qubit Rz rotations from 21 inverse-QFT controlled-phase gates via Ross-Selinger synthesis, alongside the Shanks baby-step giant-step bound m^2 = 4,198,401 separating classical order finding from a physical QPU handoff and the ISO/IEC 4879 simulator-rejection control. No axioms, no Mathlib, no sorry.

set_option maxRecDepth 100000

namespace ShorHandoff

def babySteps : Nat := 2049
def bsgsWindow (m : Nat) : Nat := m * m
def bsgsBound : Nat := bsgsWindow babySteps
def iqftCounts : List Nat := [6, 5, 4, 3, 2, 1]
def shor15BaseT : Nat := 91
def rossSelingerSingleRzT (precBits : Nat) : Nat := 3 * precBits + 10
def shor15TotalT (precBits : Nat) : Nat :=
  shor15BaseT + 2 * (iqftCounts.foldl (· + ·) 0) * rossSelingerSingleRzT precBits
def beauregardQubits (bits : Nat) : Nat := 2 * bits + 3

inductive HandoffRoute
  | classicalGcd
  | classicalBsgs
  | awaitingPhysicalQpu
  | verifiedPhysicalRun

def routeEq : HandoffRoute → HandoffRoute → Bool
  | .classicalGcd, .classicalGcd => true
  | .classicalBsgs, .classicalBsgs => true
  | .awaitingPhysicalQpu, .awaitingPhysicalQpu => true
  | .verifiedPhysicalRun, .verifiedPhysicalRun => true
  | _, _ => false

instance : BEq HandoffRoute := ⟨routeEq⟩

def routeOrder (gcdSplits exceedsBsgs hasVerifiedPhysical : Bool) : HandoffRoute :=
  if gcdSplits then .classicalGcd
  else if !exceedsBsgs then .classicalBsgs
  else if hasVerifiedPhysical then .verifiedPhysicalRun
  else .awaitingPhysicalQpu

def acceptsPhysicalHandoff (isPhysicalDevice chshAboveClassical orderVerified : Bool) : Bool :=
  isPhysicalDevice && chshAboveClassical && orderVerified

def gcdFuel : Nat → Nat → Nat → Nat
  | 0, a, _ => a
  | _, a, 0 => a
  | k + 1, a, b => gcdFuel k b (a % b)

-- The quadratic BSGS window m ↦ m * m grows strictly across [2045..2053] and evaluates at m = 2049 to exactly 4,198,401 between 2^21 and 2^23.
theorem bsgs_bound_is_four_million_one_hundred_ninety_eight_thousand_four_hundred_one :
  (List.range' 2045 9).all (fun m => bsgsWindow m < bsgsWindow (m + 1)) = true
  ∧ bsgsWindow babySteps = 4198401
  ∧ bsgsBound = bsgsWindow babySteps
  ∧ bsgsBound < 2 ^ 23
  ∧ 2 ^ 21 < bsgsBound := by decide

-- The 21 controlled-phase rotations of the Shor N=15 inverse QFT expand into 42 single-qubit Rz gates (two Rz per controlled rotation).
theorem shor_fifteen_inverse_qft_rotations_decompose_into_forty_two_single_qubit_rz :
  iqftCounts.foldl (· + ·) 0 = 21 ∧ 2 * iqftCounts.foldl (· + ·) 0 = 42 := by decide

-- Adding Ross-Selinger Rz synthesis T-counts at 10, 16, 20, and 32 bits of precision lifts Shor N=15 above its 91-T base to 1771, 2527, 3031, and 4543 T gates.
theorem ross_selinger_t_synthesis_adds_to_exact_base_ninety_one_for_shor_fifteen :
  shor15TotalT 10 = 1771
  ∧ shor15TotalT 16 = 2527
  ∧ shor15TotalT 20 = 3031
  ∧ shor15TotalT 32 = 4543
  ∧ [10, 16, 20, 32].all (fun k => shor15TotalT k > shor15BaseT) := by decide

-- Moduli up to 4,198,401 remain on the classical BSGS route, while 4,198,402 and above route to physical QPU handoff (awaiting or verified).
theorem handoff_boundary_splits_classical_bsgs_from_physical_qpu_at_m_squared :
  Nat.ble 15 bsgsBound = true
  ∧ Nat.ble 4198401 bsgsBound = true
  ∧ Nat.ble 4198402 bsgsBound = false
  ∧ (routeOrder false false false == .classicalBsgs) = true
  ∧ (routeOrder false true false == .awaitingPhysicalQpu) = true
  ∧ (routeOrder false true true == .verifiedPhysicalRun) = true := by decide

-- Non-coprime (N, a) pairs produce a strict non-trivial GCD classically and route to classicalGcd regardless of modulus size.
theorem non_coprime_base_short_circuits_to_classical_gcd_without_qpu_handoff :
  [(15, 3), (15, 5), (21, 7), (35, 5), (77, 11)].all (fun p =>
    let g := gcdFuel 64 p.2 p.1
    1 < g && g < p.1) = true
  ∧ (routeOrder true true false == .classicalGcd) = true
  ∧ (routeOrder true false false == .classicalGcd) = true := by decide

-- Beauregard's 2n + 3 qubit requirement maps 4, 100, 330, 1000, and 2048 bits to 11, 203, 663, 2003, and 4099 logical qubits and grows by 2 per modulus bit.
theorem beauregard_qubit_budget_for_rsa_scales_linearly_as_two_n_plus_three :
  [4, 100, 330, 1000, 2048].map beauregardQubits = [11, 203, 663, 2003, 4099]
  ∧ (List.range' 1 64).all (fun n => beauregardQubits (n + 1) == beauregardQubits n + 2) := by decide

-- Across all eight Boolean flag combinations, routeOrder selects exactly one of the four disjoint handoff states.
theorem shor_handoff_verdict_is_total_and_mutually_exclusive_across_all_boundaries :
  [false, true].all (fun g => [false, true].all (fun e => [false, true].all (fun v =>
    let r := routeOrder g e v
    ([HandoffRoute.classicalGcd, HandoffRoute.classicalBsgs, HandoffRoute.awaitingPhysicalQpu, HandoffRoute.verifiedPhysicalRun].filter (fun c => c == r)).length == 1))) = true := by decide

-- Control: an ISO/IEC 4879 §3.4.22 quantum simulator (isPhysicalDevice = false) never satisfies physical QPU handoff acceptance, even with nominal CHSH and order flags.
theorem control_classical_simulator_never_satisfies_physical_qpu_handoff_acceptance :
  [false, true].all (fun chsh => [false, true].all (fun ord => acceptsPhysicalHandoff false chsh ord == false))
  ∧ acceptsPhysicalHandoff true true true = true := by decide

end ShorHandoff
