-- title: Oriented unitary transitions — (referrer, U_t, next_superposition) determines direction and U_t† U_t = I recovers the referrer
-- wing: the floor
-- prior_art: named
-- prior_art_domain: unitary evolution and adjoint reversibility in quantum mechanics (Dirac 1930; Nielsen & Chuang 2000 §2.2.2) and multiplicative inverses in (ℤ/9)×.
-- prior_art_note: unitary reversibility (U†U = I) and modular inverses are textbook. Decided here over exact ℤ[ω] single-qubit gates {I, X, Y, Z, S, T, H} and the ℤ/9 unit orbit so the deposit's oriented (referrer, next_superposition) -> direction invariant stands on the Lean 4 kernel beside a non-unitary projection control.
-- prior_art_search: not performed — unitary adjoints and modular inverses are named above and none is claimed as new.
-- prior_art_pool: named
-- prior_art_own: exact ℤ[ω] decidable verification of the (referrer, U_t, next_superposition) -> direction chain, reverse-order two-step recovery, and the projection control.
-- Author: Tsvetan Rouschev · License: CC BY-NC-ND 4.0
--
-- Exact ℤ[ω] (ω = e^{iπ/4}) single-qubit state transitions and (ℤ/9)× unit steps, decided over finite domains without axioms, Mathlib, or sorry: each next superposition comes from its referrer under U_t, determines an antisymmetric direction vector (next − prev), and reverses back to the exact referrer under U_t†, while non-unitary projection P₀ collapses distinct referrers and fails recovery.

set_option maxRecDepth 100000

namespace Transition

abbrev Zw := Int × Int × Int × Int

def zadd (x y : Zw) : Zw := (x.1 + y.1, x.2.1 + y.2.1, x.2.2.1 + y.2.2.1, x.2.2.2 + y.2.2.2)
def zneg (x : Zw) : Zw := (-x.1, -x.2.1, -x.2.2.1, -x.2.2.2)
def zsub (x y : Zw) : Zw := zadd x (zneg y)
def zmul (x y : Zw) : Zw :=
  let (a, b, c, d) := x; let (e, f, g, h) := y
  (a * e - b * h - c * g - d * f, a * f + b * e - c * h - d * g, a * g + b * f + c * e - d * h, a * h + b * g + c * f + d * e)
def zconj (x : Zw) : Zw := (x.1, -x.2.2.2, -x.2.2.1, -x.2.1)

def z0 : Zw := (0, 0, 0, 0)
def z1 : Zw := (1, 0, 0, 0)
def zi : Zw := (0, 0, 1, 0)
def w1 : Zw := (0, 1, 0, 0)

abbrev M2 := Zw × Zw × Zw × Zw
abbrev Vec2 := Zw × Zw

def mul2 (p q : M2) : M2 :=
  let (a, b, c, d) := p; let (e, f, g, h) := q
  (zadd (zmul a e) (zmul b g), zadd (zmul a f) (zmul b h), zadd (zmul c e) (zmul d g), zadd (zmul c f) (zmul d h))

def adj2 (p : M2) : M2 := (zconj p.1, zconj p.2.2.1, zconj p.2.1, zconj p.2.2.2)

def apply2 (m : M2) (v : Vec2) : Vec2 :=
  (zadd (zmul m.1 v.1) (zmul m.2.1 v.2), zadd (zmul m.2.2.1 v.1) (zmul m.2.2.2 v.2))

def scaleVec (s : Zw) (v : Vec2) : Vec2 := (zmul s v.1, zmul s v.2)

def direction (prev next : Vec2) : Vec2 := (zsub next.1 prev.1, zsub next.2 prev.2)

def I2 : M2 := (z1, z0, z0, z1)
def X2 : M2 := (z0, z1, z1, z0)
def Y2 : M2 := (z0, zneg zi, zi, z0)
def Z2 : M2 := (z1, z0, z0, zneg z1)
def S2 : M2 := (z1, z0, z0, zi)
def T2 : M2 := (z1, z0, z0, w1)
def H2 : M2 := (z1, z1, z1, zneg z1)
def P0 : M2 := (z1, z0, z0, z0)

def exactGates : List M2 := [I2, X2, Y2, Z2, S2, T2]
def allUnitaries : List M2 := [I2, X2, Y2, Z2, S2, T2, H2]
def chainGates : List M2 := [I2, X2, Z2, S2, T2]

def ket0 : Vec2 := (z1, z0)
def ket1 : Vec2 := (z0, z1)
def ketPlus : Vec2 := (z1, z1)
def ketMinus : Vec2 := (z1, zneg z1)
def probeStates : List Vec2 := [ket0, ket1, ketPlus, ketMinus]

def nextStep (u : Nat) : Nat := (2 * u) % 9
def prevStep (u : Nat) : Nat := (5 * u) % 9
def z9Units : List Nat := [1, 2, 4, 8, 7, 5]

-- Applying the adjoint of any exact gate in {I, X, Y, Z, S, T} to the next superposition recovers the referrer across all 24 pairs.
theorem unitary_adjoint_recovers_referrer_for_paulis_s_and_t :
  exactGates.all (fun g => probeStates.all (fun v => apply2 (adj2 g) (apply2 g v) == v)) = true := by decide

-- Applying H† after unnormalized H scales every referrer state by 2, preserving the referrer ray across all 4 states.
theorem hadamard_adjoint_recovers_referrer_up_to_norm_scale :
  probeStates.all (fun v => apply2 (adj2 H2) (apply2 H2 v) == scaleVec (2, 0, 0, 0) v) = true := by decide

-- Chaining two unitaries (g1 then g2) on a referrer equals applying their matrix product (g2 * g1) across all 100 combinations.
theorem next_superposition_chains_deterministically_from_referrer :
  chainGates.all (fun g1 => chainGates.all (fun g2 => probeStates.all (fun v =>
    apply2 g2 (apply2 g1 v) == apply2 (mul2 g2 g1) v))) = true := by decide

-- Reversing a two-step transition (g1 then g2) walks back via adj2 g1 after adj2 g2 to recover the original referrer state.
theorem reversing_a_two_step_chain_walks_back_in_reverse_order :
  chainGates.all (fun g1 => chainGates.all (fun g2 => probeStates.all (fun v =>
    apply2 (adj2 g1) (apply2 (adj2 g2) (apply2 g2 (apply2 g1 v))) == v))) = true := by decide

-- Every single-qubit gate in {I, X, Y, Z, S, T, H} is injective on distinct referrer vectors in [ket0, ket1, ketPlus, ketMinus].
theorem distinct_referrers_yield_distinct_next_superpositions :
  allUnitaries.all (fun g => (List.range 4).all (fun i => (List.range 4).all (fun j =>
    let vi := probeStates.getD i ket0
    let vj := probeStates.getD j ket0
    (apply2 g vi == apply2 g vj) == (i == j)))) = true := by decide

-- The difference vector from referrer v to next superposition n is the exact negation of the reverse direction vector from n to v.
theorem oriented_direction_is_antisymmetric_between_forward_and_reverse :
  exactGates.all (fun g => probeStates.all (fun v =>
    let n := apply2 g v
    let fwd := direction v n
    let rev := direction n v
    rev == (zneg fwd.1, zneg fwd.2) && zadd fwd.1 rev.1 == z0 && zadd fwd.2 rev.2 == z0)) = true := by decide

-- On the 6 units of ℤ/9, doubling (2u mod 9) and multiplying by 5 (5u mod 9) are mutual inverses forming a closed bidirectional chain.
theorem doubling_chain_on_z9_units_comes_from_next_and_goes_to_next :
  z9Units.all (fun u =>
    prevStep (nextStep u) == u
    && nextStep (prevStep u) == u
    && z9Units.contains (nextStep u)
    && z9Units.contains (prevStep u)) = true := by decide

-- Control: non-unitary projection P0 collides distinct referrers (ket0 and ketPlus) and fails adjoint recovery on ket1.
theorem control_projection_destroys_reversibility_and_referrer :
  (apply2 P0 ket0 == apply2 P0 ketPlus && apply2 (adj2 P0) (apply2 P0 ket1) != ket1) = true := by decide

end Transition
