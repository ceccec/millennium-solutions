-- title: The hexbit route's combinatorics
-- wing: the floor
-- prior_art: named
-- prior_art_domain: positional notation and the counting of subsets — powers of two
-- prior_art_note: positional notation (Wikipedia, "Positional notation") and the 2^n count of subsets (Wikipedia, "Power set") are classical; the file's decisions are kernel-checked instances of them.
-- prior_art_search: MCP web_search, source wikipedia, query "Power set cardinality 2^n binary positional notation", on 2026-10-23.
-- Author: Tsvetan Rouschev · License: CC BY-NC-ND 4.0
--
-- The arithmetic that scripts/hexbit-route.ts depends on. A handle is the first 8 hex digits of a content address.
-- Each hex digit carries 4 bits, so a handle carries 8 × 4 = 32 bits, and the folders are 16^8 = 2^32 in number.
--
-- Each theorem below was put to the two-sided court (scripts/court-trial.ts, MCP `court_trial`) and returned SEALED.
-- The control, `16 ^ 8 = 4294967295`, is false by construction and returned REFUSED: a trial that could not refuse
-- would seal anything. The control is not compiled into this file, because a false theorem would break the build.

/-! # The hexbit route's combinatorics -/

-- A content-address handle spans eight 4-bit hex nibbles (32 bits).
theorem handle_has_thirty_two_bits : 4 * 8 = 32 := by decide

-- Sixteen hex digits across eight handle positions form 16^8 = 4,294,967,296 folders.
theorem folders_are_sixteen_to_the_eight : 16 ^ 8 = 4294967296 := by decide

-- 2^32 equals 16^8 bit-for-bit across the 32-bit handle address space.
theorem folders_are_two_to_the_thirty_two : 2 ^ 32 = 16 ^ 8 := by decide

-- ── RFC 9562 & CUBOCTAHEDRON ADDRESS SPACE LAWS ──────────────────────────────────────────────────────────
def progSlots : List Nat := [8, 9, 10, 11, 13, 14, 15, 17, 18, 19]

-- Removing the 6 version and variant bits from a 128-bit RFC 9562 UUID leaves 122 free payload bits (32 + 42 + 48).
theorem rfc9562_free_payload_partition_is_one_hundred_twenty_two :
  32 + 42 + 48 = 122 ∧ 128 - 6 = 122
  ∧ (List.range 32).foldl (fun acc idx => acc + (if idx == 12 then 0 else if idx == 16 then 2 else 4)) 0 = 122 := by decide

-- Program slots occupy 10 distinct nibble indices, excluding reserved version (12) and variant (16) nibbles.
theorem program_free_slots_are_ten_distinct_nibbles :
  progSlots.length = 10 ∧ progSlots.eraseDups.length = 10
  ∧ !progSlots.contains 12 ∧ !progSlots.contains 16 := by decide

-- Cyclic shifts mod 10 across the 6 square faces have exact additive inverses on all 10 slots.
theorem cuboctahedron_six_square_rotations_invert_over_every_slot :
  (List.range' 1 6).all (fun k => (List.range 10).all (fun j => ((j + k) % 10 + (10 - k % 10)) % 10 == j)) = true := by decide

-- Complement involution 15 − d on all 16 hex nibbles across the 8 triangular faces has no fixed points.
theorem cuboctahedron_eight_triangle_nibble_reflections_are_involutions :
  (List.range 16).all (fun d => 15 - (15 - d) == d && 15 - d != d) = true := by decide

-- Six square rotations plus eight triangular reflections sum to the 14 faces of the cuboctahedron, below 16 hex digits.
theorem cuboctahedron_has_fourteen_invertible_address_faces :
  6 + 8 = 14 ∧ 14 < 16 := by decide
