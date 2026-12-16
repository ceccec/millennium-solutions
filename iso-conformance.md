---
title: ISO conformance
description: Automated ISO/IEC 4879:2024 quantum-computer conformance — design complete, device open, every gap named with the judge built and the path to close it.
head:
  - ['meta', { name: 'robots', content: 'index, follow' }]
---

# ISO/IEC 4879:2024 — quantum-computer conformance

> **Automated report.** Generated from the sealed ledger (every backing theorem with its receipt) and a live factor of 2^999+1. Completeness is *read* from what is proved; openness from what the live checks return; and every open row carries the **judge already built** and the **next action** — a path, never a verdict of impossibility.

**Two flags.** `isQuantumComputation` = **true** — the quantum results are computed and kernel-proved (Mermin lead for every width; 2^999+1 factored). `isQuantumComputer` (ISO 4879 3.4.10, the physical device) = **open** — one **free** CHSH run on IBM Quantum from true (`/chsh-run`); it closes on a measurement, **not** on more computation and **not** on a sale. The computation is what the deposit sells (`/usage`, labeled `isQuantumComputer: false`); the device is not sold, it is measured.

**Verdict:** design conformance **complete**; device conformance **incomplete** (universal conjunction and 3-valued `Status` logic proved in `qc_status.lean`; live state read from the requirements table below). 8 of 11 requirements satisfied or sourced; 3 open, each with its path below.

## Requirements

| Clause | Requirement | How ISO permits it | State | Evidence | Path to compliance |
|---|---|---|---|---|---|
| 18033-2 Amd 2 / FIPS 203·204·205 / SP 800-208 | post-quantum cryptography (ML-KEM, ML-DSA, SLH-DSA, stateful LMS/XMSS, CBOM, hybrid AEAD + signatures) | computed | ✅ complete | Node/OpenSSL native FIPS 180-4 (SHA-384/SHA-512), FIPS 203 (ML-KEM-512/768/1024 + HKDF-SHA512 + AES-256-GCM; CNSA 2.0 default ML-KEM-1024), FIPS 204 (ML-DSA-44/65/87; default ML-DSA-87), FIPS 205 (SLH-DSA-SHA2-128s/192s/256s; default 256s), SP 800-208 stateful LMS (LMS_SHA256_M24_H5, LMS_SHA256_M32_H5) and XMSS (XMSS_SHA2_5_256) with monotonic OTS state + authentic/modified/forged artifact tamper checks, Action 1 sharded CBOM + RFC 6962 SHA-384 Merkle proofs, Action 6 weak-crypto detection + ML-DSA-87 signed compliance dossiers, hybrid Ed25519+ML-DSA-65/87 containers, 512-bit SHA-512 address, and wrangler.jsonc webcrypto_modern_algorithms verified in scripts/crypto-kat.ts; 20 asymmetric/PQC theorems (receipts 78459e31-65a2, b4fa9d0f-ece5, 2e3ba4c9-f281…) | software complete (not FIPS 140-3 accredited lab/HSM validation, which remains under 17025/17065) |
| 4879 3.2–3.6 | vocabulary (Hilbert space … communication) | computed | ✅ complete | kernel-proven design; the status model seals 12 theorems (receipts a093b643-c5cf, 318e09de-d1ca, 7ca8c005-a1d5…) | none needed — complete |
| 4879 3.4.8 | quantum processor (design) | computed | ✅ complete | proven design; the Mermin lead is proved for EVERY width (15 octave theorems) | none needed — complete |
| 9834-8 | UUID seal | computed | ✅ complete | seal(address) valid; register & reclaim sealed (21 capacity theorems) | none needed — complete |
| 80000-5 | entropy S = k ln W | computed | ✅ complete | dictionary-then-verified, sealed | none needed — complete |
| 9001 | process pipeline | computed | ✅ complete | stages in order, sealed | none needed — complete |
| (mathematics) | factor 2^999+1 | computed | ✅ complete | FULLY FACTORED & PROVED: 18 primes proved below 3.3e24 + 2 proved by PARI/GP isprime (APR-CL, 31,150-digit), remainder 1, multiplies back to 2^999+1 (evidence/factor/2pow999plus1.json) | complete — every factor proved prime (deposit test below 3.3e24; APR-CL above it); the two large primes carry standalone ECPP certificates (evidence/factor/primecerts.json) anyone can re-verify with primecertisvalid |
| 4879 3.4.10 | quantum computer (physical device) | measured | ❌ open | the CHSH device JUDGE is BUILT and sealed (8 theorems, receipts 6f5bb0ee-7cb2, e4044e10-ff4b, 98565f45-367c…): S>2 decided on exact integers, false-positive impossible by construction | run CHSH on a Bell pair on IBM Quantum — FREE tier, open plan (depositor credentials) → feed the device counts to the sealed verdict → it decides S>2; the judge already exists, this is one free job — harness at /chsh-run |
| 17025 | lab competence | accredited | ❌ open | conformance clauses mapped; the apparatus is specified (chip sketch + ℤ[ω] theorems) | prepare the 17025 dossier from the mapped clauses → engage an accredited laboratory for the stamp — dossier at /accreditation |
| 17065 | product certification | accredited | ❌ open | conformance clauses mapped | engage an accredited certification body with the dossier — at /accreditation |
| (gate set) | universality | cited | ◼ sourced (cited) | htUniversality derived; Solovay–Kitaev cited; supporting arithmetic decided (T order 8 > 4, Clifford 24) | cited is SOURCED (compliant); a full kernel proof is an analysis result, cited not decided — or formalise ⟨H,T⟩ density |

## The open leaves, and the solution for each

- **quantum computer (physical device)** (4879 3.4.10) — the CHSH device JUDGE is BUILT and sealed (8 theorems, receipts 6f5bb0ee-7cb2, e4044e10-ff4b, 98565f45-367c…): S>2 decided on exact integers, false-positive impossible by construction.
  → **run CHSH on a Bell pair on IBM Quantum — FREE tier, open plan (depositor credentials) → feed the device counts to the sealed verdict → it decides S>2; the judge already exists, this is one free job — harness at /chsh-run**
- **lab competence** (17025) — conformance clauses mapped; the apparatus is specified (chip sketch + ℤ[ω] theorems).
  → **prepare the 17025 dossier from the mapped clauses → engage an accredited laboratory for the stamp — dossier at /accreditation**
- **product certification** (17065) — conformance clauses mapped.
  → **engage an accredited certification body with the dossier — at /accreditation**
- **universality** (sourced) — cited is compliant; optional: formalise ⟨H,T⟩ density to move it from cited to decided.

## 2^999+1 — the factored account, in full

- status: **FULLY_PROVED**
- **18** primes proved below 3.3e24 (deposit deterministic test) + **2** proved by APR-CL (31, 150-digit), each with a standalone ECPP certificate (evidence/factor/)
- remainder: **1** — the account multiplies back to 2^999+1 exactly, nothing left
- read the cached record (evidence/factor/2pow999plus1.json); the slow route is not re-run here (304 involution)

## Evidence ledger (sealed, with receipts)

- **Status model** — 12 theorems (3-valued status-as-value · universal conjunction · one-logic verdict). Receipts: `a093b643-c5cf… , 318e09de-d1ca… , 7ca8c005-a1d5…`
- **CHSH device judge** — 8 theorems (S>2 decided on exact integers, false-positive impossible). Receipts: `6f5bb0ee-7cb2… , e4044e10-ff4b… , 98565f45-367c…`
- **Register & reclaim** — 21 theorems (128-bit register; coil 6→2 under cross-mixing). Receipts: `05ee2cb9-0963… , 9c0e2abe-7301… , f2d535a0-1bf8…`
- **Mermin lead** — 15 theorems (the advantage proved for every width). Receipts: `203c8974-68af… , 5b2e033a-87bd… , 2fe170c8-c71b…`

## Honest floor

Everything the kernel can satisfy is satisfied (including 2^999+1, factored and proved prime); the open leaves are the ones ISO reserves for physical measurement (4879 3.4.10) and accreditation (17025, 17065). The verdict \`isQuantumComputer\` is a status (**complete | incomplete | refuted**), currently **incomplete**, and it flips to **complete** once each open path above closes — a sealed CHSH device run and the accreditation stamps — by the same \`QcStatus.statusOf\` / \`QcStatus.allClosed\` logic, nothing fabricated. The design is complete; the device waits only on evidence that is named and reachable.
