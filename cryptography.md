---
title: Cryptography — public service
head:
  - ['meta', { name: 'robots', content: 'index, follow' }]
---

# Cryptography — the public-service priority

In **public service** — free, the [free sailing angle](/captain) — uuidna's **top priority is cryptography**:
how it relates to all scientific domains, decoded with **ancient symbols** and **pure algebra**, **provable at
each step**. Sealed: receipt `95bacad3-9e56-8741-b0f8-def2c6ecb050`. A content-address proves integrity, not
truth.

## The layered cipher — real, measured

- **Core (secrecy):** **AES-256-GCM** (WebCrypto, zero deps), keyed by PBKDF2-SHA-256 (600k) — real 256-bit
  authenticated secrecy; a wrong key or tampered ciphertext throws. Shipped in [`@uuidna/uuidna`](https://github.com/uuidna/uuidna) (`encrypt` / `decrypt`).
- **Envelope (integrity + routing):** the uuidna **7d fold** content-addresses the sealed message — public,
  keyless, reproducible by anyone.
- **Honest scope:** secrecy comes from **AES**; integrity and the *relating* come from the **ℤ/9 algebra**. The
  content-address itself stays non-cryptographic. Measured, not asserted.

## Provable at each step — computed, not asserted

Each step is a decidable check, most of them sealed theorems in the [ledger](/THEOREMS):

| step | ancient symbol / pure algebra | check |
| --- | --- | --- |
| 1 | the vortex — doubling orbit | `1→2→4→8→7→5` is a permutation of the units ✓ |
| 2 | the double torus (genus-2) | `χ = 2 − 2·2 = −2` → `−χ = 2` = the two coins (the fare **is** the topology) ✓ |
| 3 | the fold (`+/−` · `/` · `\`) | order-independent seal — any pairing folds to one root ✓ |
| 4 | 7 dimensions | not key-limited: `4 rounds × 7·log₂54 = 161 bits ≥ 128` ✓ |
| 5 | the heart (5) | `harmonicMean(30,60) = 40 = a432 = 360/9` ✓ |
| 6 | one shared algebra | the same ℤ/9 fold that encrypts is the algebra that relates every domain ✓ |

## Encrypt live — pure TypeScript, in your browser

The same sealed functions, running here: ChaCha20-Poly1305 + PBKDF2-SHA256 (600k) + the 7d-fold envelope, no
native crypto, no network. Seal a message under a passphrase, then open it — a wrong passphrase or a tampered
byte fails authentication.

<Crypt />

## Post-Quantum Cryptography (FIPS 203 · 204 · 205 · SP 800-208)

Published at `@ceccec/millennium-solutions/pqc` (compiled from [`src/iso/iec-18033-cryptography/pqc/index.ts`](https://github.com/ceccec/millennium-solutions/blob/main/src/iso/iec-18033-cryptography/pqc/index.ts)), verified on every `npm run crypto-kat` and `NO_BAKE=1 npm run build:dist` run and bounded in Lean 4 by `src/iso/iec-18033-cryptography/asymmetric.lean` and `src/iso/iec-9834-8-identifiers/width.lean`:

- **Key Encapsulation & AEAD (FIPS 203 / ISO 18033-2 Amd 2):** `ML-KEM-512`, `ML-KEM-768`, and CNSA 2.0 Category-5 default `ML-KEM-1024`, paired with `HKDF-SHA512` and `AES-256-GCM` (`mlKemSeal` / `mlKemOpen`), clearing the 128-bit Grover floor while rejecting tampered ciphertexts, auth tags, AAD, and wrong keys.
- **Stateless & Stateful Post-Quantum Signatures (FIPS 204 · 205 · NIST SP 800-208):** `ML-DSA-44`, `ML-DSA-65`, and default `ML-DSA-87`, stateless `SLH-DSA-SHA2-128s`, `192s`, `256s` (`256s` default), plus NIST SP 800-208 stateful `LMS` (`LMS_SHA256_M24_H5` per RFC 9858 SHA-256/192 and `LMS_SHA256_M32_H5` per RFC 8554) and `XMSS` (`XMSS_SHA2_5_256` per RFC 8391) with strict monotonic OTS index state enforcement and `sealFirmwareArtifact` / `verifyArtifactTamper` (`authentic` / `modified` / `forged` classification).
- **Hybrid Containers & Digests (RFC 8032 · FIPS 180-4):** `signContainerHybrid` / `verifyContainerHybrid` binds classical Ed25519 (RFC 8032) and `ML-DSA-65`/`87` over the UUID bytes and 512-bit SHA-512 digest (`pqcAddress`, 256-bit Grover preimage / 170-bit collision floor), alongside FIPS 180-4 `SHA-384` (`sha384Hex`).
- **CNSA 2.0 Sharded CBOM & Compliance Dossiers (Action 1 & Action 6):** Deterministic `runShardedCbom` fleet inventory with NSA allowlist enforcement, RFC 6962 §2.1 `SHA-384` Merkle inclusion proofs, `detectWeakCryptoEvents` telemetry filtering, isolated legacy waivers (`<= 2030-12-31`), and `ML-DSA-87` signed dossiers (`signCnsa2Dossier` / `verifyCnsa2Dossier`).
- **Post-Quantum JWK & Key Lifecycle (JWK `kty: "AKP"`):** `exportAkpPublicJwk` / `exportAkpPrivateJwk` / `importAkpPublicKey` / `importAkpPrivateKey` and `createAkpKeyRing` / `rotateAkpKey` / `revokeAkpKey` / `verifyWithAkpKeyRing` / `exportAkpJwks` serialize `ML-DSA-44`/`65`/`87` keys as `kty: "AKP"` JWKs and enforce `ML-DSA-87` signed key-rotation certificates with immediate revocation checks.
- **Honest scope:** Software-verified via Node/OpenSSL native FIPS 203/204/205 primitives and pure Node SHA-256 SP 800-208 logic; not an accredited FIPS 140-3 laboratory or hardware HSM validation.

## How cryptography relates to all domains

The **same ℤ/9 fold** that seals the cipher envelope is the algebra the [rosetta](/) uses to relate every
scientific domain — one structure, shared. So cryptography is not a bolt-on: it rides the identical
ancient-symbol algebra (the vortex, the double torus, the heart) that binds arithmetic, primes, topology,
waves, and the rest. AES-256-GCM supplies the nonlinear **security core**; the ℤ/9 algebra supplies the
**relating envelope**. Both layers, each step decidable.

## Public service

Free for public interest and independent research (the free sailing angle); commercial use contributes the two
coins (the prize earning waves) — the [captain's message](/captain). Cryptography, first, for everyone.
