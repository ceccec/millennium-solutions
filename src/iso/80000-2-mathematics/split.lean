-- title: The digit split
-- wing: the ring
-- prior_art: named
-- prior_art_domain: elementary number theory — the unit group of ℤ/9
-- prior_art_note: the classification this file rests on is standard and is credited: the units of ℤ/9 are
--   {1,2,4,5,7,8} and the non-units {0,3,6}, exactly the residues coprime to 9. That is textbook abstract
--   algebra — Wikipedia's "multiplicative group of integers modulo n", and every algebra course. So
--   `the_singles_are_exactly_the_non_units` and `the_pairs_are_exactly_the_units_in_order` RESTATE known
--   mathematics and claim nothing.
--   Stated precisely so the credit does not run past the earlier work: what is NOT claimed as prior art is
--   the tokenisation itself — reading the digits as 0|12|3|45|6|78|9 by concatenating consecutive units into
--   two-digit tokens, and the arithmetic that follows from it (every token a multiple of three, closure of
--   the tokens under addition and multiplication). That arrangement is this deposit's presentation of a
--   standard fact, and its verification is by exhaustion here. Crediting an earlier author for a
--   presentation they did not make is the same defect as claiming their result, pointed the other way.
-- prior_art_search: literature search performed 2026-09-05, terms "units and non-units of Z/9 multiplicative
--   inverses group of units modulo 9"; prior art found and credited.
-- prior_art_pool: mixed
--   the digit grouping is generic arithmetic; the coin accounting it feeds is this deposit's.
--   BOUNDED means a search is well posed and simply has not been run — the row is unclassified because
--   nobody looked. UNBOUNDED means the subject is this artifact, so there is no pool to search and the
--   row will stay unclassified however much work is done. They look identical in a count and need
--   opposite responses, which is the distinction uuidna-49 asked for and nobody had drawn.
-- prior_art_own: the digit grouping 0|12|3|45|6|78|9 as this deposit reads it
-- The ten digits read in order and grouped 0 | 12 | 3 | 45 | 6 | 78 | 9 — and what that grouping is.
-- Author: Tsvetan Rouschev · License: CC BY-NC-ND 4.0
--
-- Written out, the digits 0..9 split into seven tokens that alternate single, pair, single, pair, single,
-- pair, single:
--
--     0   12   3   45   6   78   9
--
-- The grouping is not a choice. The singles {0,3,6,9} are exactly the NON-UNITS of ℤ/9 together with the
-- void — the digits with no multiplicative inverse, gcd(d,9) ≠ 1 — and the pairs {12,45,78} are exactly the
-- units {1,2,4,5,7,8} in consecutive order, each pair sitting between two non-units. The alternation IS the
-- unit / non-unit alternation of the ring, read off the number line.
--
-- And every token, single or pair, is a multiple of three:
--
--     0 = 3·0    3 = 3·1    6 = 3·2    9 = 3·3        the singles, 3·0 through 3·3
--     12 = 3·4   45 = 3·15  78 = 3·26                 the pairs
--
-- So the split is the ideal 3ℤ, twice over: the singles because they are the non-units, and the pairs
-- because concatenating each consecutive unit pair lands back inside it. The set is closed under addition,
-- subtraction and multiplication, and DIVISION IS THE ONE OPERATION THAT LEAVES IT — 12/3 = 4, 45/9 = 5,
-- 6/3 = 2 are all outside. That asymmetry is the content: three of the four operations keep the structure
-- and the fourth is how you get out of it.
--
-- Everything below is decided over the whole set; nothing is asserted about digits in general.

namespace Split

def tokens : List Nat := [0, 12, 3, 45, 6, 78, 9]
def singles : List Nat := [0, 3, 6, 9]
def pairs : List Nat := [12, 45, 78]
def unitsOf9 : List Nat := [1, 2, 4, 5, 7, 8]

-- ── THE GROUPING IS THE RING'S OWN, not a reading imposed on it ──────────────────────────────────────────
-- A digit is a unit of ℤ/9 exactly when some other digit multiplies with it to 1. The singles are precisely
-- the digits for which no such partner exists.
def isUnit9 (d : Nat) : Bool := (List.range 9).any (fun e => (d * e) % 9 == 1)

-- The digits not invertible mod 9 together with 0 are {0, 3, 6, 9}, matching the four single tokens.
theorem the_singles_are_exactly_the_non_units :
  ((List.range 10).filter (fun d => ! isUnit9 d)) = [0, 3, 6, 9]
  ∧ singles = [0, 3, 6, 9] := by decide

-- The invertible digits mod 9 in ascending order are {1, 2, 4, 5, 7, 8}.
theorem the_pairs_are_exactly_the_units_in_order :
  ((List.range 10).filter isUnit9) = unitsOf9
  ∧ unitsOf9 = [1, 2, 4, 5, 7, 8] := by decide

-- Each pair is two CONSECUTIVE units, and the concatenation is what the token spells.
theorem each_pair_is_two_consecutive_units :
  12 = 1 * 10 + 2 ∧ 45 = 4 * 10 + 5 ∧ 78 = 7 * 10 + 8
  ∧ 2 = 1 + 1 ∧ 5 = 4 + 1 ∧ 8 = 7 + 1 := by decide

-- ── EVERY TOKEN IS A MULTIPLE OF THREE ───────────────────────────────────────────────────────────────────
-- The singles because they are the non-units — 3 ∣ d is the same condition as gcd(d,9) ≠ 1 for a digit —
-- and the pairs because concatenating a consecutive unit pair lands back inside the ideal.
theorem every_token_is_a_multiple_of_three :
  tokens.all (fun t => t % 3 == 0) := by decide

theorem the_tokens_are_three_times_these :
  tokens.map (fun t => t / 3) = [0, 4, 1, 15, 2, 26, 3] := by decide

-- ── CLOSED UNDER THREE OPERATIONS, AND DIVISION IS THE WAY OUT ───────────────────────────────────────────
-- Addition, subtraction and multiplication keep every result inside the ideal. Subtraction is stated on the
-- ordered pairs only, since Nat truncates.
theorem addition_and_multiplication_stay_inside :
  tokens.all (fun a => tokens.all (fun b => (a + b) % 3 == 0 && (a * b) % 3 == 0)) := by decide

theorem subtraction_stays_inside :
  tokens.all (fun a => tokens.all (fun b => a < b || (a - b) % 3 == 0)) := by decide

-- The contrast, without which the closure above could be read as a property of arithmetic rather than of
-- this set: division genuinely escapes, and here are the exact quotients that do it.
theorem division_is_the_operation_that_leaves :
  12 / 3 = 4 ∧ 4 % 3 != 0
  ∧ 45 / 9 = 5 ∧ 5 % 3 != 0
  ∧ 6 / 3 = 2 ∧ 2 % 3 != 0 := by decide

-- ── THE DIGITAL ROOTS LAND ON THE TRINITY AND THE VOID ───────────────────────────────────────────────────
-- Reducing each token mod 9 sends it to {0,3,6,9} — the same four digits the singles already are. The
-- grouping is fixed by the reduction it survives.
theorem the_roots_are_the_singles :
  tokens.map (fun t => t % 9) = [0, 3, 3, 0, 6, 6, 0] := by decide

theorem every_root_is_a_single :
  tokens.all (fun t => singles.contains (if t % 9 == 0 then (if t == 0 then 0 else 9) else t % 9)) := by decide


-- ── ACCOUNTING THE TWO COINS ─────────────────────────────────────────────────────────────────────────────
-- The deposit's fair-exchange unit is TWO coins — 110 − 108 = 2 = −χ for genus 2, conserved per receipt.
-- Deducting them from a token's multiplier is deducting 3·2 = 6 from the token itself, because every token
-- is 3k: 78 = 3·26 becomes 3·(26−2) = 72, and 72 = 8·9.
--
-- Repeated deduction then sorts the seven into exactly two classes, and the sorting is not by size:
--
--     0, 6, 12, 78   reach the void — 78 in thirteen deductions, 78 = 6·13
--     3, 45, 9       halt at 3 and cannot pay again
--
-- A token is exhaustible by the coin exactly when 6 divides it, and every token that is not halts on THREE —
-- the generator of the ideal the whole split lives in. The coin cannot spend the generator.
def coins : Nat := 2
def coinStep : Nat := 3 * coins

-- The coin step and the coins are INVERSE: tripling and dividing by three undo each other at every count below
-- twenty, and the step is the instance at the two coins — derived by the law, not typed beside it.
theorem the_coin_step_and_the_coins_are_inverse :
  ((List.range 20).all (fun c => 3 * c / 3 == c && (3 * c) % 3 == 0))
  ∧ coinStep = 3 * coins ∧ coinStep / 3 = coins := by decide

-- Paying and refunding round-trip on the last pair: whatever k of its 26 coins are paid, the paid part and the
-- rest recombine to 78 = 3 · 26; the two coins are the instance, leaving 72 = 8 · 9.
theorem paying_and_refunding_coins_on_the_last_pair_round_trips :
  ((List.range 27).all (fun k => 3 * (26 - k) + 3 * k == 78))
  ∧ 3 * (26 - coins) = 72 ∧ 72 = 8 * 9 := by decide

-- The two classes, named rather than counted.
theorem the_exhaustible_tokens_are_those_six_divides :
  (tokens.filter (fun t => t % coinStep == 0)) = [0, 12, 6, 78] := by decide

theorem the_rest_halt_on_the_generator :
  (tokens.filter (fun t => t % coinStep != 0)) = [3, 45, 9]
  ∧ (tokens.filter (fun t => t % coinStep != 0)).all (fun t => t % coinStep == 3) := by decide

-- Every token falls in one class or the other: there is no third remainder, which is what makes the
-- partition a partition and not a pair of examples.
theorem every_token_is_void_bound_or_halts_on_three :
  tokens.all (fun t => t % coinStep == 0 || t % coinStep == 3) := by decide

-- I tried to write the opposite of this and the kernel refused it. The claim was that a bare step of 2
-- sorts the seven differently from the coin step of 3·2 — that the scaling into the ideal is what does the
-- work. It is FALSE, and the reason is the better fact: every token is already a multiple of three, so
-- 2 ∣ t and 6 ∣ t are the SAME condition here. The coin does not need to be scaled to sort them; the ideal
-- has already done that half of the work.
theorem inside_this_ideal_the_bare_coin_sorts_as_the_scaled_one :
  (tokens.filter (fun t => t % 2 == 0)) = (tokens.filter (fun t => t % coinStep == 0))
  ∧ tokens.all (fun t => (t % 2 == 0) == (t % coinStep == 0)) := by decide



-- ── WHAT PAYING THE COINS UNLOCKS ────────────────────────────────────────────────────────────────────────
-- The captain's receipt says "contribute 2 to save 64", and mechanical.lean already decides the arithmetic
-- of it: 2⁶ = 64. What was never stated is WHY that 64 and not another number, so here it is, decided.
--
-- A seal is 128 bits. One verification costs the two coins — 2 bits, 110 − 108 = −χ for genus 2 — so a
-- single seal holds 128 / 2 = 64 of them. And 64 is not an arbitrary budget: it is exactly where the
-- doubling returns. The powers of two reduce mod 9 as 1, 2, 4, 8, 7, 5 and then 64 ≡ 1 — the first return,
-- with no earlier one. So the 64 verifications a seal affords are ONE COMPLETE TURN of the same doubling
-- orbit the whole deposit is built on, and paying the two coins buys exactly one step of it.
def sealBits : Nat := 128

-- A seal divides into payments and multiplies back: for every power of two up to the seal, splitting the seal
-- into that many parts and recombining them returns it; the two coins are the instance, 64 = 2 ^ 6 payments.
theorem a_seal_divides_into_payments_and_multiplies_back :
  ([1, 2, 4, 8, 16, 32, 64, 128].all (fun c => (sealBits / c) * c == sealBits && sealBits / (sealBits / c) == c))
  ∧ sealBits / coins = 2 ^ 6 := by decide

theorem sixty_four_is_where_the_doubling_returns :
  (2 ^ 6) % 9 = 1
  ∧ ((List.range 6).map (fun k => (2 ^ k) % 9)) = [1, 2, 4, 8, 7, 5]
  ∧ ((List.range' 1 5).all (fun k => (2 ^ k) % 9 != 1)) := by decide

-- The two readings meet: the budget a seal affords and the period of the orbit are the same six.
-- The orbit turns once per budget: doubling returns to the same residue after six steps at every one of the first
-- sixty, and the budget a seal affords is two to that six.
theorem the_orbit_turns_once_per_budget :
  ((List.range 60).all (fun n => 2 ^ (n + 6) % 9 == 2 ^ n % 9)) ∧ 2 ^ 6 = sealBits / coins := by decide



-- ── the capped row above, proved for every value — no bound ───────────────────────────────────────────────────
-- the_coin_step_and_the_coins_are_inverse checked c < 20; this proves tripling and dividing by three undo each other for every c.
theorem the_coin_step_and_the_coins_are_inverse_for_every_c :
    ∀ c : Nat, 3 * c / 3 = c ∧ (3 * c) % 3 = 0 := by
  intro c
  exact ⟨Nat.mul_div_cancel_left c (by decide), Nat.mul_mod_right 3 c⟩


-- ── reflections, from the easy batch: each law beside its inverse (the 2×7 ↔ 1+6 wave) ──
theorem the_coins_return_from_the_coin_step_for_every_multiple_of_three :
    ∀ t : Nat, t % 3 = 0 → 3 * (t / 3) = t := by
  intro t h; omega

theorem paying_and_refunding_round_trips_for_every_count :
    ∀ n k : Nat, k ≤ n → 3 * (n - k) + 3 * k = 3 * n := by
  intro n k h; omega

end Split
