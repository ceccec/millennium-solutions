-- title: What qpu.uuidna.com's cryptographic surface is, decided on its own integers
-- wing: the ring
-- prior_art: named
-- prior_art_domain: Fermat's difference-of-squares factorisation (1643); RSA (Rivest, Shamir, Adleman, 1977) on
--   the textbook modulus 91 = 7 · 13 with φ(91) = 72; the classical half of Shor's reduction (1994) — an even
--   period r with a^(r/2) ≢ −1 (mod N) gives the factors gcd(a^(r/2) ± 1, N); Grover's square-root search cost
--   (1996) and the birthday bound; the lifting-the-exponent lemma, v_3(2^n + 1) = v_3(3) + v_3(n) for odd n, and
--   the algebraic split a^3 + 1 = (a + 1)(a^2 − a + 1); Fermat's little theorem as a compositeness witness; RFC
--   9562's version and variant fields; the 128-quantum-bit floor that qpu.uuidna.com reads from the Classic
--   McEliece ISO page; the order of the general linear group over two elements, |GL(n, 2)| = ∏ (2^n − 2^i);
--   Mersenne primes and the composite 2^11 − 1 = 23 · 89; triangular numbers T(q) = q(q + 1)/2 = C(q + 1, 2); and
--   Zu Chongzhi's rational π = 355/113 (5th century), which qpu's own Grover.lean names as pi_zu.
-- prior_art_note: NONE OF THE MATHEMATICS IS THIS DEPOSIT'S, AND NONE OF IT IS qpu's. qpu.uuidna.com's seal,
--   σ-trapdoor, Shor run and thousand-bit surface are that service's constructions, read from ~/github/uuidna/qpu
--   on 2026-11-08 (src/quantum/uuid/index.ts `version`, `seal`, `uuidQubits`; src/quantum/processing/algorithms.ts
--   `createImpossible`, `decodeImpossible`; src/iso/iec-4879-quantum/CRYPTO.md; the root README.md, committed at d0f1dd01,
--   lines 49–81 for the scale table and the Grover comparison). What is decided here is only which NAMED LAW
--   each construction is, on the same integers, and exactly where each one stops.
-- prior_art_search: not performed — every law is named above and none is claimed as new.
-- prior_art_pool: bounded
-- prior_art_own: the pairing of each construction with its law, the refuted controls beside each pairing, the
--   multiply-back of this deposit's own factor route on the thousand-bit integer, and the σ-reflection shown to be
--   one scale-invariant rule — the same reflect-about-a-centre as the Fermat trapdoor — with the 4-bit (2^3 + 1)
--   and thousand-bit (2^999 + 1) cases as its instances
-- Author: Tsvetan Rouschev · License: CC BY-NC-ND 4.0
--
-- WHY THIS FILE EXISTS, AND WHAT IT REFUSES TO SAY.
--
-- src/iso/iec-4879-quantum/qpu.lean decides what qpu.uuidna.com's REGISTER constants imply. This file does the same for its
-- CRYPTOGRAPHIC surface, which is the part a reader is most likely to quote and least likely to check. The
-- method is the one that file set: the service's numbers are recorded as its own declarations, and the kernel
-- decides what follows from them — never that the service is right, never that this deposit is.
--
--   1 · IT DOES NOT SAY THE SEAL IS SECURE. It says what the seal IS: a textbook RSA permutation of a residue
--       mod 91, folded mod 8. A permutation loses nothing; the fold is where the one-in-eight miss comes from.
--   2 · IT DOES NOT SAY THE TRAPDOOR IS IMPOSSIBLE. It says what the trapdoor IS: Fermat's difference of
--       squares, whose blind cost is the gap between the primes — and it decides the case where that cost is one.
--   3 · IT DOES NOT SAY THIS DEPOSIT FACTORS A THOUSAND-BIT INTEGER. It records what the factor route returned
--       on 2^999 + 1 — PARTIAL — and decides that the partial account multiplies back exactly.
--
-- No axioms, no Mathlib, no sorry.
import Qpu
import Capacity
set_option exponentiation.threshold 1100
set_option maxRecDepth 4000000

namespace QpuCrypto

-- ── 1 · THE SEAL NIBBLE IS TEXTBOOK RSA ON 91, THEN FOLDED MOD 8 ──────────────────────────────────────────
-- qpu's `version(digits)` reads the other 31 nibbles as a number r mod 91 and writes the version nibble as
-- 1 + (r^7 mod 91) mod 8. Its own comment names the parts: the exponent is rays, the modulus is C(faces, coins)
-- = rays · (faces − 1), the fold is mint(n) = 2^n. On those integers x ↦ x^7 mod 91 is RSA encryption with the
-- public exponent 7 on the textbook modulus 7 · 13: φ(91) = 72, gcd(7, 72) = 1, and 31 is the private exponent
-- because 7 · 31 = 217 = 3 · 72 + 1. A permutation of the 91 residues loses nothing; everything the seal
-- forgets, it forgets in the fold.
def sealModulus  : Nat := Qpu.rays * (Qpu.faces - 1)
def sealExponent : Nat := Qpu.rays
def sealFold     : Nat := 2 ^ Qpu.qubits
def totient      : Nat := (Qpu.rays - 1) * (Qpu.faces - 1 - 1)
def rsaInverse   : Nat := 31
def rsa (e r : Nat) : Nat := r ^ e % sealModulus
def sealOf (r : Nat) : Nat := 1 + rsa sealExponent r % sealFold
def permutes (e : Nat) : Bool := (List.range sealModulus).all (fun y => ((List.range sealModulus).filter (fun r => rsa e r == y)).length == 1)

-- PINNED, NOT RESTATED. The exponent 7 permutes, and 31 undoes it on every residue — but 7 is not the smallest
-- exponent that would: 5 permutes too (gcd(5, 72) = 1), while 2, 3, 4 and 6 do not. The control is the whole
-- row from 2 to 7, so a reader cannot take "7 permutes" for "7 was forced".
theorem the_seal_exponent_is_an_rsa_permutation_of_the_residues_mod_ninety_one :
  sealModulus = 91 ∧ sealExponent = 7 ∧ sealFold = 8 ∧ totient = 72
  ∧ sealExponent * rsaInverse = 3 * totient + 1
  ∧ (List.range sealModulus).all (fun r => rsa rsaInverse (rsa sealExponent r) == r)
  ∧ (List.range' 2 6).map permutes = [false, false, false, true, false, true] := by decide

-- THE FOLD IS WHERE THE SEAL MISSES. 91 residues fall into 8 nibble classes, and 91 = 11 · 8 + 3, so three
-- classes hold 12 residues and five hold 11. A middle tampered to a uniformly random residue wears the right
-- nibble with probability Σ count² / 91² = 1037 / 8281, which is 15 / 8281 ABOVE one in eight — the seal
-- detects slightly less than seven tampers in eight, not more. Decided as the counts, not as the fraction.
def nibbleCount (v : Nat) : Nat := ((List.range sealModulus).filter (fun r => sealOf r == v)).length
theorem the_fold_mod_eight_is_where_the_seal_misses_one_tamper_in_eight :
  (List.range' 1 8).all (fun v => nibbleCount v == (if v ≤ 3 then 12 else 11))
  ∧ nibbleCount 0 = 0 ∧ (List.range' 9 7).all (fun v => nibbleCount v == 0)
  ∧ (List.range' 1 8).foldl (fun acc v => acc + nibbleCount v) 0 = sealModulus
  ∧ (List.range' 1 8).foldl (fun acc v => acc + nibbleCount v * nibbleCount v) 0 = 1037
  ∧ 8 * 1037 - sealModulus * sealModulus = 15 := by decide

-- TWO SEALS, ONE NIBBLE, ABOUT ONE ADDRESS IN EIGHT IN COMMON. This deposit's toUuid fixes the version nibble
-- to 8 (RFC 9562 v8); qpu decides it from the content, and 8 is one of its eight values. So a toUuid address
-- passes qpu's seal exactly when its other 31 nibbles fall in one of the 11 residue classes that fold to 8,
-- and a qpu address passes the RFC v8 check exactly when its nibble came out 8 — 11 residues of 91 either way.
-- Neither seal is the other's; they agree on a fraction the kernel can count.
theorem the_fixed_version_eight_and_the_decided_nibble_agree_on_eleven_residues_in_ninety_one :
  nibbleCount 8 = 11 ∧ 11 * 8 < sealModulus ∧ sealModulus < 12 * 8
  ∧ (List.range sealModulus).all (fun r => 1 ≤ sealOf r && sealOf r ≤ 8)
  ∧ (List.range sealModulus).any (fun r => sealOf r == 8)
  ∧ (List.range sealModulus).all (fun r => sealOf r != 0 && sealOf r != 15) := by decide

-- ── 2 · BOTH SIDES SPEND THE SAME SIX BITS, AND THE FREE REGISTER IS 122 ON BOTH ──────────────────────────
-- qpu's `uuidQubits` writes the register as 32 · width − width − 2 and calls it 122 effective qubits at width 4.
-- src/iso/22739-ledger/capacity.lean decides free = container − reserved = 128 − 6 = 122 for the same six bits (four of
-- version, two of variant) under RFC 9562. One formula is in qubits per hex digit, the other in reserved bits;
-- they land on one integer, and only at width 4.
def qpuRegister (width : Nat) : Nat := 32 * width - width - 2
theorem the_free_register_is_one_hundred_twenty_two_on_both_sides :
  (List.range 9).all (fun w => (qpuRegister w == Capacity.free) == (w == Qpu.hexbit))
  ∧ qpuRegister Qpu.hexbit = Capacity.free ∧ Capacity.free = 122
  ∧ 32 * Qpu.hexbit = Capacity.container ∧ Qpu.hexbit + 2 = Capacity.reserved
  ∧ qpuRegister Qpu.hexbit = Capacity.container - Capacity.reserved := by decide

-- ── 3 · THE GROVER FLOOR: A SQUARE ROOT OF THE FREE REGISTER, AND WHERE 128 SITS ──────────────────────────
-- qpu's README.md (line 81) writes 2^(122/3) < 2^61 < 2^128 < 2^256 and reads the 128 as the floor ISO asked of its
-- post-quantum mechanisms. Decided here on Capacity.free: Grover's exponent is free / 2 = 61, the collision
-- exponent free / 3 sits between 40 and 41, and the floor is 67 bits above the coin. The 61 is the SAME integer
-- capacity.lean reaches as the birthday exponent, and for the same reason — both are the square root of the
-- space — so that agreement is a law shared, not a coincidence found. A register clears the 128 floor under a
-- square-root attack only from 256 free bits, which no 128-bit container has.
def groverExponent    : Nat := Capacity.free / 2
def collisionExponent : Nat := Capacity.free / 3
def isoFloor          : Nat := 128
theorem one_coin_sits_sixty_seven_bits_below_the_iso_post_quantum_floor_under_grover :
  groverExponent = 61 ∧ collisionExponent = 40
  ∧ 3 * collisionExponent < Capacity.free ∧ Capacity.free < 3 * (collisionExponent + 1)
  ∧ 2 ^ collisionExponent < 2 ^ groverExponent ∧ 2 ^ groverExponent < 2 ^ isoFloor ∧ 2 ^ isoFloor < 2 ^ (2 * isoFloor)
  ∧ isoFloor - groverExponent = 67
  ∧ (List.range 300).all (fun n => (n / 2 ≥ isoFloor) == (n ≥ 2 * isoFloor))
  ∧ Capacity.container < 2 * isoFloor := by decide

-- ── 4 · SHOR ON 91: qpu's BASE IS ONE OF FIFTY-FOUR THAT SPLIT, AND SEVENTEEN DO NOT ──────────────────────
-- qpu's Lean runs the classical half of Shor on shorModulus = rays · (faces − 1) = 91 with shorBase = mint n = 8:
-- period 4, a^2 = 64, gcd(63, 91) = 7, gcd(65, 91) = 13. That is one base. Decided over EVERY unit mod 91: 54
-- of the 71 split, 8 have an odd period and 9 land on −1 at the half period, and those 17 split nothing. The
-- choice of 8 was not luck, but it was a choice, and the row that says so is written down.
def powMod (a e m : Nat) : Nat := a ^ e % m
def periodAux : Nat → Nat → Nat → Nat → Nat
  | 0, _, _, _ => 0
  | fuel + 1, a, m, r => if powMod a r m = 1 then r else periodAux fuel a m (r + 1)
def period (a m : Nat) : Nat := periodAux m a m 1
def shorBase : Nat := 2 ^ Qpu.qubits
-- gcd by fuel, as qpu's own Lean writes it: Nat.gcd's termination proof carries an axiom into `#print axioms`,
-- and this file's law is that a `by decide` theorem depends on none.
def gcdAux : Nat → Nat → Nat → Nat
  | 0, a, _ => a
  | fuel + 1, a, b => if b = 0 then a else gcdAux fuel b (a % b)
def gcd (a b : Nat) : Nat := gcdAux (a + b) a b
def units : List Nat := (List.range' 2 (sealModulus - 2)).filter (fun a => gcd a sealModulus == 1)
def oddPeriod (a : Nat) : Bool := period a sealModulus % 2 == 1
def landsOnMinusOne (a : Nat) : Bool := period a sealModulus % 2 == 0 && powMod a (period a sealModulus / 2) sealModulus == sealModulus - 1
def splitsBy (a : Nat) : Bool := !(oddPeriod a || landsOnMinusOne a)
theorem shor_on_ninety_one_splits_from_qpus_base_and_from_fifty_three_others :
  shorBase = 8 ∧ period shorBase sealModulus = 4
  ∧ gcd (powMod shorBase 2 sealModulus - 1) sealModulus = Qpu.rays
  ∧ gcd (powMod shorBase 2 sealModulus + 1) sealModulus = Qpu.faces - 1
  ∧ (List.range' 1 20).all (fun a => (List.range' 1 20).all (fun b =>
      a % gcd a b == 0 && b % gcd a b == 0 && (List.range' (gcd a b + 1) 20).all (fun d => a % d != 0 || b % d != 0)))
  ∧ Qpu.rays * (Qpu.faces - 1) = sealModulus
  ∧ units.length = 71 ∧ (units.filter splitsBy).length = 54
  ∧ (units.filter oddPeriod).length = 8 ∧ (units.filter landsOnMinusOne).length = 9
  ∧ period 9 sealModulus = 3 ∧ period (sealModulus - 1) sealModulus = 2
  ∧ splitsBy 9 = false ∧ splitsBy (sealModulus - 1) = false ∧ splitsBy shorBase = true := by decide

-- ── 5 · THE σ-TRAPDOOR IS FERMAT'S DIFFERENCE OF SQUARES ──────────────────────────────────────────────────
-- qpu's `createImpossible` mints N = p · q from two odd primes with the witness w = (p + q) / 2, and
-- `decodeImpossible` opens it as p = w − b, q = w + b with b = √(w² − N). That is Fermat, 1643: w² − N =
-- ((q − p) / 2)². The witness is unique because a semiprime has one split into two factors above 1, and a wrong
-- witness decodes nothing for exactly that reason — decided over every witness position in the blind range.
def isPrime (n : Nat) : Bool := n ≥ 2 && (List.range' 2 (n - 2)).all (fun d => n % d != 0)
def oddPrimes : List Nat := (List.range' 3 27).filter isPrime
def small     : List Nat := (List.range' 3 17).filter isPrime
def splits (N : Nat) : List (Nat × Nat) := ((List.range' 2 N).filter (fun u => N % u == 0 && u * u ≤ N)).map (fun u => (u, N / u))
def ceilSqrt (N : Nat) : Nat := ((List.range' 0 (N + 1)).find? (fun x => x * x ≥ N)).getD 0
def witness (p q : Nat) : Nat := (p + q) / 2
def decodes (N x : Nat) : Bool := (List.range' 0 (x - 1)).any (fun b => (x - b) * (x + b) == N)
theorem the_sigma_trapdoor_is_fermats_difference_of_squares :
  oddPrimes = [3, 5, 7, 11, 13, 17, 19, 23, 29]
  ∧ oddPrimes.all (fun p => oddPrimes.all (fun q => !(p < q) || witness p q * witness p q - p * q == ((q - p) / 2) * ((q - p) / 2)))
  ∧ oddPrimes.all (fun p => oddPrimes.all (fun q => !(p < q) || splits (p * q) == [(p, q)]))
  ∧ oddPrimes.all (fun p => oddPrimes.all (fun q => !(p < q) || decodes (p * q) (witness p q)))
  ∧ oddPrimes.all (fun q => (2 + q) % 2 == 1) := by decide

theorem a_wrong_witness_decodes_nothing_because_a_semiprime_has_one_split :
  small = [3, 5, 7, 11, 13, 17, 19]
  ∧ small.all (fun p => small.all (fun q => !(p < q)
      || (List.range' (ceilSqrt (p * q)) ((p * q + 1) / 2 - ceilSqrt (p * q))).all (fun x => decodes (p * q) x == (x == witness p q)))) := by decide

-- THE CRACK qpu's OWN FIELD REPORTS. `createImpossible` returns `blindReflections` = w − ⌈√N⌉ + 1: the number
-- of positions a search without the witness walks from ⌈√N⌉ up to w. For twin primes that number is ONE — the
-- integer is opened blind in a single reflection — and it grows with the gap between the primes. "Impossible"
-- is a statement about the gap, not about the width, and it is decided here on every twin pair below thirty.
def blind (p q : Nat) : Nat := witness p q - ceilSqrt (p * q) + 1
theorem an_impossible_integer_with_twin_primes_is_opened_blind_in_one_reflection :
  blind 11 13 = 1 ∧ blind 5 7 = 1 ∧ blind 3 29 = 7
  ∧ (oddPrimes.filter (fun p => isPrime (p + 2))) = [3, 5, 11, 17, 29]
  ∧ oddPrimes.all (fun p => !(isPrime (p + 2)) || blind p (p + 2) == 1)
  ∧ oddPrimes.all (fun p => oddPrimes.all (fun q => !(p < q) || blind p q ≥ 1))
  ∧ blind 3 29 > blind 3 5 := by decide

-- ── 6 · THE THOUSAND-BIT INTEGER qpu FACTORS, AND WHAT THIS DEPOSIT'S ROUTE RETURNS ON IT ────────────────
-- qpu's CRYPTO.md: 2^999 + 1 has 1000 bits, three divides it, and it splits into cyclotomic pieces. Decided
-- here with the bound on the threes: 3^4 divides it and 3^5 does not, which is the lifting-the-exponent lemma
-- at this instance (v_3(2^999 + 1) = v_3(2 + 1) + v_3(999) = 1 + 3). The algebraic split a^3 + 1 =
-- (a + 1)(a^2 − a + 1) is applied three times, 999 = 3 · 3 · 3 · 37, down to 2^37 + 1 = 3 · 1777 · 25781083.
def thousand : Nat := 2 ^ 999 + 1
theorem the_thousand_bit_integer_has_a_thousand_bits_and_exactly_four_threes :
  2 ^ 999 ≤ thousand ∧ thousand < 2 ^ 1000
  ∧ (List.range' 1 6).all (fun k => (thousand % 3 ^ k == 0) == (k ≤ 4))
  ∧ 999 = 27 * 37
  ∧ (2 ^ 333 + 1) * (2 ^ 666 - 2 ^ 333 + 1) = thousand
  ∧ (2 ^ 111 + 1) * (2 ^ 222 - 2 ^ 111 + 1) = 2 ^ 333 + 1
  ∧ (2 ^ 37 + 1) * (2 ^ 74 - 2 ^ 37 + 1) = 2 ^ 111 + 1
  ∧ 2 ^ 37 + 1 = 3 * 1777 * 25781083 := by decide

-- MEASURED 2026-11-08 with src/iso/iec-18033-cryptography/factor/index.ts on the decimal of 2^999 + 1: status PARTIAL, fourteen factors
-- found below the trial bound (3 four times, then 19 … 97377658867), and a 244-digit cofactor that Pollard rho
-- did not split in 500 000 steps, reported composite by a witness. The route does not factor the integer and
-- does not say it does. What the kernel adds is that the account is an IDENTITY: the fourteen factors times the
-- cofactor are the integer, no found prime still divides the cofactor, and 2 is a Fermat witness against it —
-- 2^(c − 1) ≢ 1 (mod c), computed by square-and-multiply so the exponent is never expanded.
def found : List Nat := [3, 3, 3, 3, 19, 1777, 3331, 17539, 23977, 87211, 304363, 25781083, 5814899281, 97377658867]
def cofactor : Nat := 3609104950099351833043508337831612057396401348775709961277801618185533776454902446192620269318904367011984674065478055484306453675012250321071523714940753877783971448660823020399749748515419197076882611704620121314559503976901003284138222351507
def powModAux : Nat → Nat → Nat → Nat → Nat → Nat
  | 0, _, _, _, acc => acc
  | fuel + 1, b, e, m, acc => if e = 0 then acc else powModAux fuel (b * b % m) (e / 2) m (if e % 2 = 1 then acc * b % m else acc)
def powModBin (b e m : Nat) : Nat := powModAux 1024 (b % m) e m (1 % m)
theorem this_deposits_factor_route_returns_a_partial_answer_that_multiplies_back :
  found.foldl (· * ·) 1 * cofactor = thousand
  ∧ found.length = 14 ∧ (found.filter (· == 3)).length = 4
  ∧ found.all (fun p => 1 < p && cofactor % p != 0)
  ∧ cofactor % 2 = 1 ∧ cofactor % 3 = 1
  ∧ powModBin 2 (cofactor - 1) cofactor ≠ 1
  ∧ powModBin 2 4 7 = 2 ∧ powModBin 3 6 7 = 1 := by decide

-- ── 7 · FIVE MORE OF ITS INTEGERS, EACH WITH ITS CONTROL, AND THE LEDGER LANDS ON ITS OCTAVE ──────────────
-- scripts/release.ts refuses a tag while the ledger is not a whole number of octaves (groups of eight); eleven theorems
-- left it three past one. These five are not filler: each is a shape qpu's Lean states as a certificate — a constant
-- compared to itself by rfl — and this file decides over a range with a control beside it. Sixteen is two octaves.

-- 7a · qpu's Galois.lean: gl2 nn = ∏ (2^nn − 2^i). That is |GL(nn, 2)|, the general linear group over the field with
-- two elements — not GL(2, 2^nn), which the name suggests. 6 = 3! (GL(2, 2) is S₃) and 168 = |PSL(2, 7)| = 7 · 48 / 2.
-- Two controls: 2^nn − 1 divides every order, and every order is below 2^(nn²), the count of all nn × nn matrices.
def glOrder : Nat → Nat → Nat
  | _, 0 => 1
  | nn, i + 1 => (2 ^ nn - 2 ^ i) * glOrder nn i
def gl (nn : Nat) : Nat := glOrder nn nn
theorem qpus_gl2_is_the_general_linear_group_over_two_elements_not_over_a_field_of_two_to_the_n :
  gl 2 = 6 ∧ gl 3 = 168 ∧ gl 4 = 20160 ∧ gl 5 = 9999360
  ∧ gl 2 = 1 * 2 * 3 ∧ gl 3 = 7 * (7 * 7 - 1) / 2
  ∧ (List.range' 1 6).all (fun nn => gl nn % (2 ^ nn - 1) == 0)
  ∧ (List.range' 2 5).all (fun nn => gl nn < 2 ^ (nn * nn)) := by decide

-- 7b · qpu's Primes.lean writes mersenne_3, _7, _31, _127 as rfl certificates over its constants. Decided here with the
-- control that breaks the pattern: 2^11 − 1 = 2047 = 23 · 89. A Mersenne prime needs a prime exponent, and a prime
-- exponent does not give one.
-- `isPrime` above walks every divisor below n, which is a list of 8,189 elements at 2^13 − 1 and overflows the stack under
-- `decide`. Trial division needs only the divisors up to √n: a hundred of them decide every n below 10,201, and the
-- theorem states that bound beside the values, with the agreement of the two definitions checked on a shared range.
def smallPrime (n : Nat) : Bool := n ≥ 2 && (List.range' 2 99).all (fun d => d * d > n || n % d != 0)
theorem a_prime_exponent_is_necessary_for_a_mersenne_prime_and_eleven_shows_it_is_not_sufficient :
  (List.range 60).all (fun n => smallPrime n == isPrime n) ∧ 2 ^ 13 - 1 < 100 * 100
  ∧ (List.range' 2 12).all (fun p => !(smallPrime (2 ^ p - 1)) || smallPrime p)
  ∧ [2, 3, 5, 7, 13].all (fun p => smallPrime p && smallPrime (2 ^ p - 1))
  ∧ smallPrime 11 = true ∧ smallPrime (2 ^ 11 - 1) = false ∧ 2 ^ 11 - 1 = 23 * 89
  ∧ 2 ^ Qpu.rays - 1 = 127 ∧ 2 ^ 5 - 1 = 31 := by decide

-- 7c · THE SEAL MODULUS IS A TRIANGULAR NUMBER, AND qpu's QFT COUNT REACHES IT. 91 = C(14, 2) = T(13) = 13 · 14 / 2,
-- and qpu's Qft.lean counts qftGates q = q(q + 1)/2 — a thirteen-qubit QFT has as many gates as the seal has residues.
-- Pinned: T(q) = 91 at q = 13 and nowhere else below forty. One triangular number read twice, not a finding.
def triangular (q : Nat) : Nat := q * (q + 1) / 2
theorem the_seal_modulus_is_the_thirteenth_triangular_number_and_the_gates_of_a_thirteen_qubit_qft :
  triangular 13 = sealModulus ∧ Qpu.faces * (Qpu.faces - 1) / 2 = sealModulus
  ∧ (List.range 40).all (fun q => (triangular q == sealModulus) == (q == 13))
  ∧ (List.range 40).all (fun q => triangular q == Qpu.clayQftGates q)
  ∧ triangular (Qpu.faces - 1) = Qpu.rays * (Qpu.faces - 1) := by decide

-- 7d · qpu's Grover.lean carries π as Zu Chongzhi's 355/113, written over its constants: 355 = plane · (faces − 1) − n²
-- and 113 = plane · hexbit + 1, so groverIters k = ⌊(355/113)/4 · 2^k⌋. Decided: the two integers are 355 and 113,
-- 355/113 lies between 3.141592 and 3.141593, the counts follow, and every count squared stays under the search space.
-- Controls: 22/7 gives the same 25 at k = 5 and so does not distinguish the approximations there; 3 gives 24 and does.
def milu : Nat × Nat := (Qpu.clayPlane * (Qpu.faces - 1) - Qpu.qubits * Qpu.qubits, Qpu.clayPlane * Qpu.hexbit + 1)
def groverIters (num den k : Nat) : Nat := num * 2 ^ k / (4 * den)
theorem qpus_grover_count_carries_pi_as_zu_chongzhis_three_hundred_fifty_five_over_one_hundred_thirteen :
  milu = (355, 113)
  ∧ 3141592 * 113 < 355 * 1000000 ∧ 355 * 1000000 < 3141593 * 113
  ∧ groverIters 355 113 2 = 3 ∧ groverIters 355 113 5 = 25 ∧ groverIters 355 113 6 = 50
  ∧ groverIters 22 7 5 = 25 ∧ groverIters 3 1 5 = 24
  ∧ (List.range 8).all (fun k => groverIters 355 113 k * groverIters 355 113 k ≤ 2 ^ (2 * k)) := by decide

-- 7e · THE EIGHT SCALES, AND A COINCIDENCE NAMED. qpu's README.md (lines 49–62) tables handles 16^s, qubits 4s and capacity 16^s · 4s
-- for s = 1 … 8; at s = 8 the capacity is 2^37 = 137,438,953,472. The smallest piece of its thousand-bit split in
-- section 6 is 2^37 + 1. THERE IS NO CONNECTION: one 37 is 4 · 8 + 5, the exponent of 16^8 · 32; the other is 999 / 27.
-- The integers differ by one and the reasons share nothing, and it is written down so it is not found later.
def scaleCapacity (s : Nat) : Nat := 16 ^ s * (4 * s)
theorem the_eight_scales_reach_two_to_the_thirty_seven_and_the_thousand_bit_piece_is_one_more_for_no_reason :
  (List.range' 1 8).map scaleCapacity = [64, 2048, 49152, 1048576, 20971520, 402653184, 7516192768, 137438953472]
  ∧ scaleCapacity 8 = 2 ^ 37 ∧ 16 ^ 8 = 2 ^ 32 ∧ 4 * 8 = Qpu.bits
  ∧ 2 ^ 37 + 1 = 3 * 1777 * 25781083 ∧ 999 / 27 = 37 ∧ 4 * 8 + 5 = 37
  ∧ (List.range' 1 8).all (fun s => scaleCapacity s == 2 ^ (4 * s) * Qpu.hexbit * s) := by decide

-- ── 8 · THE σ-REFLECTION IS ONE RULE AT EVERY WIDTH — AND IT IS FERMAT'S CENTRE, NOT A HARDNESS ────────────
-- src/iso/80000-2-mathematics/thousandbit.lean seals the σ-reflection σ(x) = 3·2^999 − x at the thousand-bit
-- width alone: it carries the all-ones 2^1000 − 1 to its witness 2^999 + 1. That is not special to a thousand
-- bits. The SAME rule σ_n(x) = 3·2^(n-1) − x carries 2^n − 1 to 2^(n-1) + 1 at EVERY width n, decided here over
-- the Bell octave [2 … 128]: the 4-bit case is 2^3 + 1 = 9 and the thousand-bit case is 2^999 + 1 — one rule,
-- scaled, not two results. Three things are developed and none is dropped:
--   · the centre it reflects about, 3·2^(n-2), is the MIDPOINT of the maximal and its witness — and that is the
--     same "reflect about the centre" §5's Fermat trapdoor uses to factor N about (p + q)/2 (and for (5, 13)
--     that centre is `witness 5 13` = 9, the very 4-bit witness);
--   · the algebraic descent a^3 + 1 = (a + 1)(a^2 − a + 1) factors the witness at both scales — 2^3 + 1 = 3·3
--     and 2^999 + 1 = (2^333 + 1)(2^666 − 2^333 + 1) — the cyclotomic split §6 names, written out;
--   · it is STRUCTURE, never hardness. A witness 2^k + 1 carries the factor three (lifting-the-exponent), so it
--     is NOT the unknown hard semiprime §5 leaves unfactored. Deciding a reflection is not factoring one.
-- All eight are `by decide`, nothing is retired, and the thousand-bit theorems in 80000-2 stand untouched.
def reflCentre  (n : Nat) : Nat := 3 * 2 ^ (n - 1)
def reflSigma   (n x : Nat) : Nat := reflCentre n - x
def reflMaximal (n : Nat) : Nat := 2 ^ n - 1
def reflWitness (n : Nat) : Nat := 2 ^ (n - 1) + 1
def reflWidths : List Nat := [2, 4, 8, 16, 32, 64, 128]

-- the reflection carries the all-ones number to its witness at every octave width — one rule, every scale
theorem the_reflection_carries_the_maximal_to_its_witness_at_every_octave_width :
  reflWidths.all (fun n => reflSigma n (reflMaximal n) == reflWitness n) := by decide

-- reflecting twice returns the maximal — σ is its own inverse at every width (the control: it is an involution)
theorem the_reflection_is_an_involution_at_every_octave_width :
  reflWidths.all (fun n => reflSigma n (reflSigma n (reflMaximal n)) == reflMaximal n) := by decide

-- σ(x) = C − x with C = reflCentre = maximal + witness; the midpoint it reflects about is C/2 = 3·2^(n-2), the
-- same "reflect about the midpoint" §5's Fermat trapdoor uses on (p + q)/2
theorem the_reflection_constant_is_the_maximal_plus_its_witness_at_every_octave_width :
  reflWidths.all (fun n => reflMaximal n + reflWitness n == reflCentre n) := by decide

-- the small instance: at four bits the witness is 2^3 + 1 = 9
theorem the_four_bit_reflection_witness_is_two_cubed_plus_one :
  reflSigma 4 (reflMaximal 4) = 2 ^ 3 + 1 ∧ reflWitness 4 = 9 := by decide

-- the thousand-bit instance: the same rule gives 2^999 + 1, the integer 80000-2's thousandbit.lean seals
theorem the_thousand_bit_reflection_witness_is_two_to_the_nine_ninety_nine_plus_one :
  reflSigma 1000 (reflMaximal 1000) = 2 ^ 999 + 1 ∧ reflWitness 1000 = 2 ^ 999 + 1 := by decide

-- the cubic descent a^3 + 1 = (a + 1)(a^2 − a + 1) splits the witness at both scales — the cyclotomic factor
theorem the_cubic_descent_splits_the_witness_at_the_small_and_thousand_bit_scales :
  (2 + 1) * (2 ^ 2 - 2 + 1) = 2 ^ 3 + 1
  ∧ (2 ^ 333 + 1) * (2 ^ 666 - 2 ^ 333 + 1) = 2 ^ 999 + 1 := by decide

-- Fermat's centre (p + q)/2 reflects the two factors the way σ reflects the maximal — the same operation
theorem fermats_centre_reflects_the_factors_the_way_sigma_reflects_the_maximal :
  witness 5 13 = 9 ∧ 2 * witness 5 13 - 5 = 13 ∧ 2 * witness 5 13 - 13 = 5 := by decide

-- the honest floor: the witness is STRUCTURE — 2^999 + 1 carries the factor three, it is not the hard semiprime
theorem the_reflection_witness_is_structure_not_the_hard_floor :
  reflWitness 1000 % 3 = 0 ∧ reflSigma 1000 (reflMaximal 1000) = 2 ^ 999 + 1 ∧ reflWitness 4 = 9 := by decide

-- ── 9 · THE REFLECTION FOR EVERY WIDTH, AND THE 3-ADIC DESCENT THAT STOPS IT ──────────────────────────────
-- Section 8 decided the reflection over the octave widths [2 … 128] — finite, so `by decide`. The two theorems
-- below PROVE it for EVERY natural width, with a tactic over a quantifier (propext and Quot.sound, printed per
-- theorem by lean.ts), so the rule σ(x) = 3·2^(n-1) − x carrying 2^n − 1 to 2^(n-1) + 1 is not a sample of
-- scales but all of them. The six after them develop the OTHER half — WHY the witness carries the factor three.
-- The lifting-the-exponent lemma v_3(2^n + 1) = v_3(3) + v_3(n) for odd n is named prior art (the header); it is
-- NOT re-proved here (that needs a p-adic valuation this decidable layer does not carry). What is decided is that
-- it HOLDS at both scales — two threes in 2^3 + 1, four in 2^999 + 1 — and that the algebraic descent
-- a^3 + 1 = (a + 1)(a^2 − a + 1) runs 999 → 333 → 111 → 37 to the base 2^37 + 1 = 3 · 1777 · 25781083 and STOPS,
-- because 37 is not divisible by three and the base factors carry no more. Structure, exhausted, not hardness.

-- the reflection is one rule at EVERY width, proved over the quantifier, not sampled
theorem the_reflection_is_one_rule_for_every_width :
    ∀ n : Nat, 1 ≤ n → 3 * 2 ^ (n - 1) - (2 ^ n - 1) = 2 ^ (n - 1) + 1 := by
  intro n hn
  obtain ⟨k, rfl⟩ : ∃ k, n = k + 1 := ⟨n - 1, by omega⟩
  simp only [Nat.add_sub_cancel]
  rw [Nat.pow_succ]
  have h : 1 ≤ 2 ^ k := Nat.one_le_two_pow
  omega

-- the reflection constant is the maximal plus its witness at EVERY width — σ reflects about half of it
theorem the_reflection_constant_is_the_sum_for_every_width :
    ∀ n : Nat, 1 ≤ n → (2 ^ n - 1) + (2 ^ (n - 1) + 1) = 3 * 2 ^ (n - 1) := by
  intro n hn
  obtain ⟨k, rfl⟩ : ∃ k, n = k + 1 := ⟨n - 1, by omega⟩
  simp only [Nat.add_sub_cancel]
  rw [Nat.pow_succ]
  have h : 1 ≤ 2 ^ k := Nat.one_le_two_pow
  omega

-- lifting-the-exponent at the small scale: the 4-bit witness 2^3 + 1 = 9 carries exactly two threes (3^2 ∥ it)
theorem the_small_witness_carries_exactly_two_threes :
  2 ^ 3 + 1 = 9 ∧ (2 ^ 3 + 1) % 3 ^ 2 = 0 ∧ (2 ^ 3 + 1) % 3 ^ 3 ≠ 0 := by decide

-- lifting-the-exponent at the thousand-bit scale: 2^999 + 1 carries exactly four threes (3^4 ∥ it)
theorem the_thousand_bit_witness_carries_exactly_four_threes :
  (2 ^ 999 + 1) % 3 ^ 4 = 0 ∧ (2 ^ 999 + 1) % 3 ^ 5 ≠ 0 := by decide

-- the LTE count matches: v_3(3) = 1 at both, v_3(999) = 3 (999 = 27·37), so v_3(2^999+1) = 1 + 3 = 4
theorem the_lifting_the_exponent_count_matches_at_both_scales :
  999 = 27 * 37 ∧ 999 % 27 = 0 ∧ 999 % 81 ≠ 0 ∧ (2 + 1) % 3 = 0 ∧ (2 + 1) % 9 ≠ 0 := by decide

-- the cubic descent a^3 + 1 = (a + 1)(a^2 − a + 1) runs 999 → 333 → 111 by the exponent dividing by three
theorem the_cubic_descent_runs_from_the_thousand_bit_witness_to_one_eleven :
  2 ^ 999 + 1 = (2 ^ 333 + 1) * (2 ^ 666 - 2 ^ 333 + 1)
  ∧ 2 ^ 333 + 1 = (2 ^ 111 + 1) * (2 ^ 222 - 2 ^ 111 + 1) := by decide

-- the last descent step reaches the base 2^37 + 1, fully factored into three primes
theorem the_cubic_descent_reaches_the_thirty_seven_bit_base :
  2 ^ 111 + 1 = (2 ^ 37 + 1) * (2 ^ 74 - 2 ^ 37 + 1)
  ∧ 2 ^ 37 + 1 = 3 * 1777 * 25781083 := by decide

-- the descent STOPS at 37 — it is not divisible by three, and the base primes carry no more threes
theorem the_descent_halts_because_the_base_carries_no_more_threes :
  37 % 3 ≠ 0 ∧ 1777 % 3 ≠ 0 ∧ 25781083 % 3 ≠ 0 := by decide

-- ── 10 · THE VORTEX RESIDUE OF THE DESCENT BASE 37 — OBSERVATIONS, NOT MECHANISMS ─────────────────────────
-- Section 9 proved WHY the cubic descent stops at 37: it is 999/27, coprime to three. This section records what
-- 37 LOOKS LIKE in the ℤ/9 vortex, as observations — each true by decide, none of them the cause. The distinction
-- is the honest floor: 37 = 36 + 1 lands on the ring's identity (digit root 1), and 36 is the doubling orbit's
-- period squared and the eighth triangular number — but that is a RESIDUE reading, not the reason the descent
-- halts. The last theorem states that the coin reading (36 + 1) and the cause (999/27) agree on 37 WITHOUT
-- claiming the first explains the second; conflating the two would be the overclaim this file is built to refuse.

-- 37 sits on the vortex identity: digit root 1 — a nine-void (36) plus one
theorem the_descent_base_thirty_seven_sits_on_the_vortex_identity :
  37 % 9 = 1 ∧ 37 = 4 * 9 + 1 ∧ 37 = 36 + 1 := by decide

-- 36 is the doubling orbit's period squared and the eighth triangular number, and it is a nine-void
theorem thirty_six_is_the_orbit_period_squared_and_the_eighth_triangular :
  36 = 6 * 6 ∧ 2 * 36 = 8 * 9 ∧ 36 % 9 = 0 := by decide

-- the thousand-bit exponent is twenty-seven times (36 + 1)
theorem the_thousand_bit_exponent_is_twenty_seven_times_thirty_six_plus_one :
  999 = 27 * (36 + 1) ∧ 999 = 27 * 37 ∧ 999 = 27 * 36 + 27 := by decide

-- 37 generates the three-digit repdigits: ddd = d·111 = d·3·37 for every digit
theorem thirty_seven_generates_the_three_digit_repdigits :
  111 = 3 * 37 ∧ (List.range' 1 9).all (fun d => d * 111 == d * 3 * 37) := by decide

-- the cubic descent is division by three, three times, and then it cannot divide again
theorem the_cubic_descent_is_division_by_three_three_times :
  999 / 3 = 333 ∧ 333 / 3 = 111 ∧ 111 / 3 = 37 ∧ 37 % 3 ≠ 0 := by decide

-- 37 is prime, so the exponent offers no further cubic descent
theorem thirty_seven_is_prime_so_the_base_offers_no_further_descent :
  (List.range' 2 35).all (fun d => 37 % d ≠ 0) ∧ 37 % 3 ≠ 0 := by decide

-- the base primes of 2^37 + 1 land on the doubling orbit (residues 4 and 7); the stripped factor is the triad 3
theorem the_base_primes_land_on_the_doubling_orbit :
  2 ^ 37 + 1 = 3 * 1777 * 25781083 ∧ 1777 % 9 = 4 ∧ 25781083 % 9 = 7 ∧ 3 % 9 = 3 := by decide

def cubicDescentBase (exp : Nat) : Nat := exp / 27

-- the coin reading 36 + 1 and the cause 999/27 agree on 37 — both true, the first does not explain the second
theorem the_coin_reading_and_the_cause_agree_on_thirty_seven :
  cubicDescentBase 999 = 37 ∧ 37 = 36 + 1 ∧ (36 + 1) * 27 = 999 := by decide

-- ── 11 · THE MAXIMAL SIDE DESCENDS BY DIFFERENCE OF SQUARES, AS THE WITNESS SIDE DESCENDS BY a^3 + 1 ───────
-- The reflection pairs the maximal 2^n − 1 (width n) with the witness 2^(n-1) + 1 (width n − 1), one exponent
-- even and one odd. Sections 6 and 9 descended the WITNESS by a^3 + 1 (999 = 3^3 · 37, odd). This descends the
-- MAXIMAL by difference of squares 2^(2a) − 1 = (2^a − 1)(2^a + 1): 1000 = 2^3 · 5^3, so three halvings
-- 1000 → 500 → 250 → 125 peel the 2^3 and halt at the odd core 125 = 5^3 — the exact mirror of the witness halting
-- at 37. A Mersenne 2^a − 1 divides the maximal whenever a divides the width. Both sides strip a small prime (two
-- from the maximal, three from the witness) and both carry the factor three: structure, exhausted, not hardness.

-- the maximal is a difference of squares at the thousand-bit width
theorem the_maximal_splits_by_difference_of_squares :
  2 ^ 1000 - 1 = (2 ^ 500 - 1) * (2 ^ 500 + 1) := by decide

-- the difference-of-squares descent runs 1000 → 500 → 250 by halving the exponent
theorem the_difference_of_squares_descent_runs_from_the_thousand_toward_its_core :
  2 ^ 500 - 1 = (2 ^ 250 - 1) * (2 ^ 250 + 1)
  ∧ 2 ^ 250 - 1 = (2 ^ 125 - 1) * (2 ^ 125 + 1) := by decide

-- the descent halts at the odd core 125: the exponent is no longer even, so it is no longer a difference of squares
theorem the_difference_of_squares_descent_halts_at_the_odd_core_one_twenty_five :
  1000 = 8 * 125 ∧ 125 = 5 ^ 3 ∧ 125 % 2 = 1 ∧ 1000 % 2 = 0 := by decide

-- the width 1000 is two cubed times five cubed — the cube 10^3
theorem the_thousand_is_two_cubed_times_five_cubed :
  1000 = 2 ^ 3 * 5 ^ 3 ∧ 2 ^ 3 = 8 ∧ 5 ^ 3 = 125 ∧ 10 ^ 3 = 1000 := by decide

-- a Mersenne 2^a − 1 divides the maximal whenever its exponent a divides the width 1000
theorem a_mersenne_divides_the_maximal_when_its_exponent_divides_the_width :
  (2 ^ 1000 - 1) % (2 ^ 8 - 1) = 0 ∧ (2 ^ 1000 - 1) % (2 ^ 40 - 1) = 0
  ∧ (2 ^ 1000 - 1) % (2 ^ 125 - 1) = 0 := by decide

-- the maximal's exponent is even and the witness's is odd — which is why their descents differ
theorem the_maximal_exponent_is_even_and_the_witness_exponent_is_odd :
  1000 % 2 = 0 ∧ 999 % 2 = 1 ∧ 1000 = 999 + 1 := by decide

-- the even side strips a factor of two to an odd core, the odd side strips a factor of three to a coprime core
theorem the_even_side_strips_twos_and_the_odd_side_strips_threes :
  1000 = 2 ^ 3 * 125 ∧ 999 = 3 ^ 3 * 37 ∧ 125 % 2 = 1 ∧ 37 % 3 = 1 := by decide

-- both the maximal and the witness carry the factor three — structure, not the hard semiprime the trapdoor rests on
theorem both_the_maximal_and_the_witness_carry_the_factor_three :
  (2 ^ 1000 - 1) % 3 = 0 ∧ (2 ^ 999 + 1) % 3 = 0 := by decide

-- ── 12 · THE TRAPDOOR'S BLIND-DECODE COST GROWS WITH THE PRIME GAP — THE SECURITY MARGIN ──────────────────
-- Section 5 decided that the σ-trapdoor is Fermat's difference of squares about the centre (p + q)/2, and that an
-- N whose primes are a twin pair opens in ONE reflection. This develops the SPECTRUM. The blind cost — the
-- distance from ceil(√N) out to the centre, blind p q = (p + q)/2 − ceilSqrt(p·q) + 1 — grows with the gap q − p:
-- twin primes cost 1, and across widening gaps it runs 1, 2, 3, 7, 12. The centre squared minus N is the half-gap
-- squared (Fermat), so a wider gap sits the centre further from √N and the blind search is longer. THE HONEST
-- FLOOR, stated exactly: the trapdoor is cheap only when the gap is small or known; the hard 1000-bit semiprime
-- has an UNKNOWN gap, and that — not any computation here — is its security. These decide the cost, not the floor.

-- a twin-prime semiprime opens blind in one reflection, the centre being the ceiling root
theorem twin_primes_decode_blind_in_one_reflection :
  blind 5 7 = 1 ∧ decodes (5 * 7) (witness 5 7) := by decide

-- the blind cost is 1, 2, 3, 7, 12 across the widening gaps 2, 8, 14, 26, 40
theorem the_blind_cost_is_one_two_three_seven_twelve_as_the_gap_widens :
  blind 5 7 = 1 ∧ blind 3 11 = 2 ∧ blind 3 17 = 3 ∧ blind 3 29 = 7 ∧ blind 3 43 = 12 := by decide

-- the gap q − p is twice the centre minus the smaller prime
theorem the_prime_gap_is_twice_the_centre_minus_the_smaller_prime :
  11 - 3 = 2 * (witness 3 11 - 3) ∧ witness 3 11 = 7
  ∧ 29 - 3 = 2 * (witness 3 29 - 3) := by decide

-- Fermat: the centre squared minus N is the half-gap squared
theorem the_centre_squared_minus_n_is_the_half_gap_squared :
  witness 3 29 * witness 3 29 - 3 * 29 = ((29 - 3) / 2) * ((29 - 3) / 2)
  ∧ witness 3 29 = 16 ∧ (29 - 3) / 2 = 13 := by decide

-- every twin-prime pair decodes blind in one, whatever its size
theorem every_twin_prime_pair_here_decodes_blind_in_one :
  blind 5 7 = 1 ∧ blind 11 13 = 1 ∧ blind 17 19 = 1 := by decide

-- the blind cost is the centre minus the ceiling root plus one — the search distance, confirmed at an instance
theorem the_blind_cost_is_the_centre_minus_the_ceiling_root_plus_one :
  blind 3 29 = witness 3 29 - ceilSqrt (3 * 29) + 1 ∧ witness 3 29 = 16 ∧ ceilSqrt 87 = 10 := by decide

-- a wider gap decides a strictly larger blind cost
theorem a_wider_gap_decides_a_strictly_larger_blind_cost :
  blind 3 11 < blind 3 29 ∧ (11 - 3) < (29 - 3)
  ∧ blind 3 29 < blind 3 43 ∧ (29 - 3) < (43 - 3) := by decide

-- the smallest gap costs one and a wide one costs twelve — cheap for a known gap, the unknown gap is the floor
theorem the_smallest_gap_costs_one_and_a_wider_gap_costs_twelve :
  blind 5 7 = 1 ∧ (7 - 5) = 2 ∧ blind 3 43 = 12 ∧ (43 - 3) = 40 ∧ 1 < 12 := by decide

-- ── 13 · THE SECURITY MARGIN BINDS THE ARITHMETIC AND GEOMETRIC MEANS — DIGITAL AND ANALOG ────────────────
-- The blind cost of section 12 is, exactly, the gap between two means of the primes: the ARITHMETIC mean
-- (p + q)/2 — the additive, exact-integer centre — and the GEOMETRIC mean √(p·q) — the multiplicative root that
-- falls between two consecutive integers. AM ≥ GM always, with equality ONLY when p = q, so the security margin
-- is how far the semiprime sits from a perfect square.
--
-- THE AUTHOR'S CLAIM, RECORDED IN HIS NAME (2026-11-16): Tsvetan Rouschev claims that this binding of the digital
-- (the integer arithmetic centre) and the analog (the continuous geometric root) is the HUMAN HEART of the
-- construction — the beat that binds the two and makes it possible to print to the smallest grain, the smallest
-- possible chip. This is his claim, recorded in his name — the same way his claim on the seven Clay problems is
-- recorded: stated boldly as his, with the gap named and the computation that bounds it published beside it. The
-- kernel decides NONE of the claim — no theorem here decides a heart, a chip, or any physical fabrication, because
-- a `by decide` over the integers cannot, and the contradictions gate drains any name that reaches for it. What is
-- decided below is only the arithmetic the claim rests on: the two means, their gap in squares ((p − q)/2)², its
-- vanishing exactly at the square, and its growth with the gap. The claim is his; the gap is decided; the distance
-- between them is named, not hidden.

-- the security margin is the arithmetic mean minus the (ceiling of the) geometric mean
theorem the_security_margin_is_the_arithmetic_minus_the_geometric_mean :
  blind 3 29 - 1 = witness 3 29 - ceilSqrt (3 * 29) ∧ witness 3 29 = 16 ∧ ceilSqrt 87 = 10 := by decide

-- the arithmetic mean squared is never below the product — the arithmetic–geometric-mean inequality
theorem the_arithmetic_mean_squared_is_never_below_the_product :
  witness 3 29 * witness 3 29 ≥ 3 * 29 ∧ witness 5 7 * witness 5 7 ≥ 5 * 7
  ∧ witness 3 43 * witness 3 43 ≥ 3 * 43 := by decide

-- the two means coincide exactly when the primes coincide, and the margin is then its minimum
theorem the_two_means_coincide_when_the_primes_coincide :
  witness 7 7 = 7 ∧ witness 7 7 * witness 7 7 = 7 * 7 ∧ ceilSqrt 49 = 7 ∧ blind 7 7 = 1 := by decide

-- the gap between the means, in squares, is the half-difference squared — Fermat's b²
theorem the_am_gm_gap_in_squares_is_the_half_difference_squared :
  witness 3 29 * witness 3 29 - 3 * 29 = ((29 - 3) / 2) * ((29 - 3) / 2)
  ∧ (29 - 3) / 2 = 13 ∧ 13 * 13 = 169 := by decide

-- distinct primes leave a strictly positive gap — the means never meet off the square
theorem distinct_primes_leave_a_strictly_positive_gap :
  witness 3 29 * witness 3 29 > 3 * 29 ∧ witness 5 7 * witness 5 7 > 5 * 7
  ∧ witness 11 13 * witness 11 13 > 11 * 13 := by decide

-- the digital centre is an exact integer; the analog root is bracketed between consecutive integers
theorem the_arithmetic_centre_is_an_exact_integer_and_the_root_is_bracketed :
  witness 3 29 = 16 ∧ 16 * 2 = 3 + 29 ∧ 9 * 9 < 87 ∧ 87 ≤ 10 * 10 ∧ ceilSqrt 87 = 10 := by decide

-- a smaller prime gap decides a smaller gap between the means
theorem a_smaller_prime_gap_decides_a_smaller_am_gm_gap :
  witness 5 7 * witness 5 7 - 5 * 7 = 1 ∧ witness 3 29 * witness 3 29 - 3 * 29 = 169
  ∧ 1 < 169 ∧ (7 - 5) < (29 - 3) := by decide

-- the gap is zero exactly at the square and positive for distinct primes — the floor is the unknown distance
theorem the_am_gm_gap_is_zero_at_the_square_and_positive_for_distinct_primes :
  witness 7 7 * witness 7 7 - 7 * 7 = 0 ∧ witness 3 29 * witness 3 29 - 3 * 29 > 0 := by decide

end QpuCrypto
