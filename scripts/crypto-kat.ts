#!/usr/bin/env node
// CRYPTO-KAT — the primitives against their PUBLISHED vectors, on every run.
//
// A hand-written cryptographic primitive that has not been checked against someone else's numbers is a
// primitive nobody has checked. These vectors are not this deposit's: they are FIPS 180-4 for SHA-512 and
// RFC 8032 §7.1 for Ed25519, and they are the only reason to believe either implementation does what its
// name says. The deposit's own FNV is pinned by the kernel in fnv.lean instead, which is stronger and is
// possible there because FNV is small enough to decide.
//
// The container is checked here too, and its two questions are kept apart deliberately:
//   INTACT — the checksum still covers the payload. Catches accident; catches nothing deliberate.
//   SIGNED — an Ed25519 signature over the uuid verifies against a public key. Catches an author.
// A run that proved only the first and reported "verified" would be the overclaim this tree exists to stop,
// so the negative cases are checked as hard as the positive ones: an altered message, an altered signature
// and another party's key must each be REFUSED.
import { readFileSync } from 'node:fs'
import { sha512, hex, unhex } from '../src/iso/iec-18033-cryptography/hash/sha512.ts'
import { publicKey, sign, verify, PUBLIC_KEY_BYTES, SIGNATURE_BYTES } from '../src/iso/iec-18033-cryptography/sign/ed25519.ts'
import { encode, decode, signContainer, verifyContainer, PROGRAM_BITS, MESSAGE_BITS, CHECK_BITS } from '../src/iso/iec-18033-cryptography/container/program.ts'
import { factor, millerRabin } from '../src/iso/iec-18033-cryptography/factor/index.ts'
import { verifyFactors } from '../src/iso/iec-18033-cryptography/factor/verify.ts'
import {
  BABY_STEP_LIMIT,
  BABY_STEP_BOUND_SQ,
  SHOR_15_BASE_T_COUNT,
  SHOR_15_IQFT_ROTATIONS,
  rossSelingerRzTCount,
  shor15TotalTCount,
  evaluateOrderHandoff,
  type OrderHandoffRoute,
  type PhysicalQpuHandoffSpec,
} from '../src/iso/iec-4879-quantum/hardware/handoff.ts'
import {
  CNSA2_PROFILE,
  PQC_SPEC,
  generateMlKemKeyPair,
  mlKemEncapsulate,
  mlKemDecapsulate,
  mlKemSeal,
  mlKemOpen,
  generateMlDsaKeyPair,
  mlDsaSign,
  mlDsaVerify,
  generateSlhDsaKeyPair,
  slhDsaSign,
  slhDsaVerify,
  pqcAddress,
  sha384,
  sha384Hex,
  signContainerHybrid,
  verifyContainerHybrid,
  SP800_208_SPEC,
  createLmsSigner,
  lmsVerify,
  createXmssSigner,
  xmssVerify,
  sealFirmwareArtifact,
  verifyArtifactTamper,
  NSA_PROHIBITED_ALGORITHMS,
  evaluateCbomEntry,
  runShardedCbom,
  getRfc6962InclusionProof,
  verifyRfc6962InclusionProof,
  detectWeakCryptoEvents,
  evaluateCloudflareZoneTls,
  createLegacyWaiver,
  signCnsa2Dossier,
  verifyCnsa2Dossier,
  exportAkpPublicJwk,
  exportAkpPrivateJwk,
  importAkpPublicKey,
  importAkpPrivateKey,
  createAkpKeyRing,
  verifyAkpRotationCertificate,
  rotateAkpKey,
  revokeAkpKey,
  verifyWithAkpKeyRing,
  exportAkpJwks,
  type CbomEntry,
  type MlKemVariant,
  type MlDsaVariant,
  type SlhDsaVariant,
  type LmsVariant,
} from '../src/iso/iec-18033-cryptography/pqc/index.ts'

let bad = 0
const check = (ok: boolean, what: string, detail = '') => {
  console.log(`  ${ok ? '✓' : '✗'} ${what}${detail && !ok ? ' — ' + detail : ''}`)
  if (!ok) bad++
}

// ── SHA-512, FIPS 180-4 ──────────────────────────────────────────────────────────────────────────────────
const SHA: [string, string][] = [
  ['', 'cf83e1357eefb8bdf1542850d66d8007d620e4050b5715dc83f4a921d36ce9ce47d0d13c5d85f2b0ff8318d2877eec2f63b931bd47417a81a538327af927da3e'],
  ['abc', 'ddaf35a193617abacc417349ae20413112e6fa4e89a97ea20a9eeee64b55d39a2192992a274fc1a836ba3c23a3feebbd454d4423643ce80e2a9ac94fa54ca49f'],
  ['abcdefghbcdefghicdefghijdefghijkefghijklfghijklmghijklmnhijklmnoijklmnopjklmnopqklmnopqrlmnopqrsmnopqrstnopqrstu',
   '8e959b75dae313da8cf4f72814fc143f8f7779c6eb9f7fa17299aeadb6889018501d289e4900f7e4331b99dec4b5433ac7d329eeb6dd26545e96e55b874be909'],
]
console.log('SHA-512 — FIPS 180-4:')
for (const [msg, want] of SHA)
  check(hex(sha512([...msg].map((c) => c.charCodeAt(0)))) === want, `"${msg.slice(0, 12)}${msg.length > 12 ? '…' : ''}" (${msg.length} bytes)`)

// ── SHA-384, FIPS 180-4 (CNSA 2.0 minimum hash) ──────────────────────────────────────────────────────────
const SHA384: [string, string][] = [
  ['', '38b060a751ac96384cd9327eb1b1e36a21fdb71114be07434c0cc7bf63f6e1da274edebfe76f65fbd51ad2f14898b95b'],
  ['abc', 'cb00753f45a35e8bb5a03d699ac65007272c32ab0eded1631a8b605a43ff5bed8086072ba1e7cc2358baeca134c825a7'],
  ['abcdefghbcdefghicdefghijdefghijkefghijklfghijklmghijklmnhijklmnoijklmnopjklmnopqklmnopqrlmnopqrsmnopqrstnopqrstu',
   '09330c33f71147e83d192fc782cd1b4753111b173b3b05d22fa08086e3b0f712fcc7c71a557e2db966c3e9fa91746039'],
]
console.log('\nSHA-384 — FIPS 180-4 (CNSA 2.0 minimum hash):')
for (const [msg, want] of SHA384)
  check(sha384Hex(msg) === want, `"${msg.slice(0, 12)}${msg.length > 12 ? '…' : ''}" (${msg.length} bytes)`)
check(sha384('abc').length === 48, 'SHA-384 digest length is 48 bytes (384 bits)')

// ── Ed25519, RFC 8032 §7.1 ───────────────────────────────────────────────────────────────────────────────
const ED: [string, string, string, string][] = [
  ['9d61b19deffd5a60ba844af492ec2cc44449c5697b326919703bac031cae7f60', 'd75a980182b10ab7d54bfed3c964073a0ee172f3daa62325af021a68f707511a', '',
   'e5564300c360ac729086e2cc806e828a84877f1eb8e5d974d873e065224901555fb8821590a33bacc61e39701cf9b46bd25bf5f0595bbe24655141438e7a100b'],
  ['4ccd089b28ff96da9db6c346ec114e0f5b8a319f35aba624da8cf6ed4fb8a6fb', '3d4017c3e843895a92b70aa74d1b7ebc9c982ccf2ec4968cc0cd55f12af4660c', '72',
   '92a009a9f0d4cab8720e820b5f642540a2b27b5416503f8fb3762223ebdb69da085ac1e43e15996e458f3613d0f11d8c387b2eaeb4302aeeb00d291612bb0c00'],
  ['c5aa8df43f9f837bedb7442f31dcb7b166d38535076f094b85ce3a2e0b4458f7', 'fc51cd8e6218a1a38da47ed00230f0580816ed13ba3303ac5deb911548908025', 'af82',
   '6291d657deec24024827e69c3abe01a30ce548a284743a445e3680d7db5ac3ac18ff9b538d16f290ae67f760984dc6594a7c15e9716ed28dc027beceea1ec40a'],
]
console.log('\nEd25519 — RFC 8032 §7.1:')
for (const [seed, pub, msg, sig] of ED) {
  check(hex(publicKey(unhex(seed))) === pub, `public key for seed ${seed.slice(0, 8)}…`)
  check(hex(sign(unhex(seed), unhex(msg))) === sig, `signature over a ${unhex(msg).length}-byte message`)
  check(verify(unhex(pub), unhex(msg), unhex(sig)), 'the published signature verifies')
}

console.log('\nand what it must REFUSE — a check that only passes is not a check:')
{
  const seed = unhex(ED[1][0]), pub = publicKey(seed), msg = [1, 2, 3, 4], sig = sign(seed, msg)
  check(verify(pub, msg, sig), 'the honest signature verifies (the control for the three below)')
  check(!verify(pub, [1, 2, 3, 5], sig), 'an altered message is refused')
  check(!verify(pub, msg, [...sig.slice(0, 63), sig[63] ^ 1]), 'an altered signature is refused')
  check(!verify(publicKey(unhex(ED[0][0])), msg, sig), "another party's key is refused")
  check(!verify(pub.slice(0, 31), msg, sig), 'a truncated key is refused')
}

// ── the container ────────────────────────────────────────────────────────────────────────────────────────
console.log('\nthe container — checksum, program, message:')
{
  const prog = '101010'.repeat(7), msg = '1100'.repeat(12)
  const uuid = encode(prog, msg)
  const d = decode(uuid)
  check(d.program === prog && d.message === msg, 'the fields read back exactly')
  check(d.intact, 'the checksum covers what is there')
  check(/^[0-9a-f]{8}-[0-9a-f]{4}-8[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(uuid),
    'it is a version-8 variant-10 uuid', uuid)
  check(CHECK_BITS + PROGRAM_BITS + MESSAGE_BITS + 6 === 128, 'the fields and the reserved six are the whole uuid')

  // EVERY single-bit flip of the free bits, not a sample: 122 of them
  const hexs = uuid.replace(/-/g, '')
  const RES = new Set([48, 49, 50, 51, 64, 65])
  let flips = 0, caught = 0
  for (let i = 0; i < 32; i++) for (let b = 0; b < 4; b++) {
    const pos = i * 4 + (3 - b)
    if (RES.has(pos)) continue
    const n = (parseInt(hexs[i], 16) ^ (1 << b)).toString(16)
    const h = hexs.slice(0, i) + n + hexs.slice(i + 1)
    flips++
    if (!decode(`${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`).intact) caught++
  }
  check(flips === 122 && caught === 122, `every one of the ${flips} single-bit flips is caught`, `${caught}/${flips}`)

  const signed = signContainer(unhex(ED[0][0]), uuid)
  const v = verifyContainer(signed)
  check(v.intact && v.signed, 'the signed container is both undamaged and attributable')
  check(signed.publicKey.length === PUBLIC_KEY_BYTES && signed.signature.length === SIGNATURE_BYTES,
    'the key is 32 bytes and the signature 64 — neither fits in the 16-byte uuid, so both travel beside it')
}

// ── factoring — the tool GENERATES its own vectors, decodes them, and verifies ──────────────────────────────
// A factoriser checked only against stored answers is a factoriser checked against its author. So the test MAKES
// its integers: it grows primes from fixed seeds and multiplies them, then factors the product and checks the
// pieces ARE those primes — the originals are in memory, so the decode is verified against them, nothing stored.
// The DEFAULT integer carries no primes in this file: finding its factors cold and the multiply-back on the
// integer is the real test. And 2^999 + 1 is the saved, sealed case — PARTIAL, because its 244-digit cofactor is
// proved composite (not factored), exactly as src/iso/iec-18033-cryptography/qpu_crypto.lean decides it. Deterministic, so it repeats.
console.log('\nfactoring — generated from primes, decoded back, and a default integer found cold:')
{
  const nextPrime = (from: bigint): bigint => { let p = from | 1n; while (millerRabin(p) !== 'PRIME') p += 2n; return p }
  const asc = (a: bigint, b: bigint) => (a < b ? -1 : a > b ? 1 : 0)
  // both seeds above the trial bound, so trial division misses the primes and Pollard rho must find them
  const SEEDS: [bigint, bigint][] = [[2_000_003n, 5_000_011n], [10_000_019n, 70_000_027n], [1_500_000_001n, 3_000_000_019n]]
  for (const [sa, sb] of SEEDS) {
    const p = nextPrime(sa), q = nextPrime(sb), N = p * q
    const f = factor(N.toString())
    const got = (f.status === 'FACTORED' ? f.factors.map(BigInt) : []).sort(asc)
    const want = [p, q].sort(asc)
    check(f.status === 'FACTORED' && got.length === 2 && got[0] === want[0] && got[1] === want[1],
      `generated ${p} × ${q}: decoded back to its primes (both > 10^6, so rho found them)`, f.status)
    check(verifyFactors(N.toString(), [p.toString(), q.toString()]).status === 'VERIFIED',
      'the verifier confirms the original primes on the integer')
  }
  // THE DEFAULT INTEGER — no primes written here; finding them and the multiply-back is the real test
  const DEFAULT = '10000037000033'
  const d = factor(DEFAULT)
  const prod = d.status === 'FACTORED' ? d.factors.reduce((a, x) => a * BigInt(x), 1n) : 0n
  check(d.status === 'FACTORED' && prod.toString() === DEFAULT, `the default integer ${DEFAULT} is found cold and multiplies back`, d.status)
  check(d.status === 'FACTORED' && verifyFactors(DEFAULT, d.factors).status === 'VERIFIED', 'the verifier confirms the factors found cold')
  // THE SAVED CASE — 2^999 + 1, sealed PARTIAL in qpu_crypto.lean
  const s = factor((2n ** 999n + 1n).toString())
  check(s.status === 'PARTIAL' && s.factors.length === 14,
    '2^999 + 1 returns the sealed PARTIAL — 14 factors and a cofactor proved composite, not a factorisation', s.status)
}

// ── post-quantum cryptography — FIPS 203 (ML-KEM), FIPS 204 (ML-DSA), FIPS 205 (SLH-DSA), hybrid ─────────
console.log('\npost-quantum — PQC_SPEC cross-checked against Lean 4 asymmetric.lean:')
{
  const asymLean = readFileSync('src/iso/iec-18033-cryptography/asymmetric.lean', 'utf8')
  const parseTuples = (name: string): number[][] => {
    const m = asymLean.match(new RegExp(`def ${name}\\s*:[^\\n]*:=\\s*\\[([^\\]]+)\\]`))
    if (!m) return []
    return [...m[1]!.matchAll(/\(([^)]+)\)/g)].map((t) => t[1]!.split(',').map((s) => Number(s.trim())))
  }
  const leanKem = parseTuples('mlKemSizes')
  const leanDsa = parseTuples('mlDsaSizes')
  const leanSlh = parseTuples('slhDsaSizes')
  check(leanKem.length === 3 && leanDsa.length === 3 && leanSlh.length === 3,
    'asymmetric.lean defines all 9 ML-KEM / ML-DSA / SLH-DSA tuple entries')
  for (const [bits, cat, pk, ct, ss] of leanKem) {
    const s = PQC_SPEC.kem[`ml-kem-${bits}` as MlKemVariant]
    check(Boolean(s) && s.category === cat && s.publicKeyBytes === pk && s.ciphertextBytes === ct && s.sharedKeyBytes === ss,
      `ml-kem-${bits} matches Lean 4 asymmetric.lean (cat=${cat}, pk=${pk}B, ct=${ct}B, ss=${ss}B)`)
  }
  for (const [v, cat, pk, sig] of leanDsa) {
    const s = PQC_SPEC.dsa[`ml-dsa-${v}` as MlDsaVariant]
    check(Boolean(s) && s.category === cat && s.publicKeyBytes === pk && s.signatureBytes === sig,
      `ml-dsa-${v} matches Lean 4 asymmetric.lean (cat=${cat}, pk=${pk}B, sig=${sig}B)`)
  }
  for (const [bits, cat, pk, sig] of leanSlh) {
    const s = PQC_SPEC.slhDsa[`slh-dsa-sha2-${bits}s` as SlhDsaVariant]
    check(Boolean(s) && s.category === cat && s.publicKeyBytes === pk && s.signatureBytes === sig,
      `slh-dsa-sha2-${bits}s matches Lean 4 asymmetric.lean (cat=${cat}, pk=${pk}B, sig=${sig}B)`)
  }
}

console.log('\npost-quantum — FIPS 203 ML-KEM + HKDF-SHA512 + AES-256-GCM AEAD:')
{
  const kemVariants = Object.keys(PQC_SPEC.kem) as MlKemVariant[]
  for (const variant of kemVariants) {
    const spec = PQC_SPEC.kem[variant]
    const kp = generateMlKemKeyPair(variant)
    const wrongKp = generateMlKemKeyPair(variant)
    const { ciphertext, sharedKey } = mlKemEncapsulate(kp.publicKey)
    const recovered = mlKemDecapsulate(kp.privateKey, ciphertext)
    const badCt = Buffer.from(ciphertext)
    badCt[0] ^= 1
    const rejected = mlKemDecapsulate(kp.privateKey, badCt)
    const wrongSecret = mlKemDecapsulate(wrongKp.privateKey, ciphertext)
    check(ciphertext.length === spec.ciphertextBytes && sharedKey.length === spec.sharedKeyBytes,
      `${variant} matches FIPS 203 sizes (ct=${spec.ciphertextBytes}B, ss=${spec.sharedKeyBytes}B)`)
    check(sharedKey.equals(recovered) && !sharedKey.equals(rejected) && !sharedKey.equals(wrongSecret),
      `${variant} round-trips shared secret & implicitly rejects tampered ciphertext and wrong key`)
  }

  const kp1024 = generateMlKemKeyPair('ml-kem-1024')
  const wrong1024 = generateMlKemKeyPair('ml-kem-1024')
  const aad = Buffer.from('iso-18033-pqc-aad')
  const plain = Buffer.from('post-quantum authenticated payload over ML-KEM-1024 + AES-256-GCM')
  const env = mlKemSeal(kp1024.publicKey, plain, aad)
  const opened = mlKemOpen(kp1024.privateKey, env, aad)
  check(opened.equals(plain), 'ML-KEM-1024 + HKDF-SHA512 + AES-256-GCM decrypts intact')
  const fails = (fn: () => void) => { try { fn(); return false } catch { return true } }
  const badKem = { ...env, kemCiphertext: Buffer.from(env.kemCiphertext) }; badKem.kemCiphertext[0] ^= 1
  const badCt = { ...env, ciphertext: Buffer.from(env.ciphertext) }; badCt.ciphertext[0] ^= 1
  const badTag = { ...env, authTag: Buffer.from(env.authTag) }; badTag.authTag[0] ^= 1
  check(fails(() => mlKemOpen(kp1024.privateKey, badKem, aad))
    && fails(() => mlKemOpen(kp1024.privateKey, badCt, aad))
    && fails(() => mlKemOpen(kp1024.privateKey, badTag, aad))
    && fails(() => mlKemOpen(kp1024.privateKey, env, Buffer.from('wrong-aad')))
    && fails(() => mlKemOpen(wrong1024.privateKey, env, aad)),
    'ML-KEM-1024 AEAD refuses tampered KEM ciphertext, ciphertext, tag, wrong AAD, and wrong private key')
}

console.log('\npost-quantum — FIPS 204 ML-DSA & FIPS 205 SLH-DSA signatures:')
{
  const msg = Buffer.from('millennium-solutions:post-quantum-signature-kat')
  const alteredMsg = Buffer.from('millennium-solutions:post-quantum-signature-tampered')
  for (const variant of Object.keys(PQC_SPEC.dsa) as MlDsaVariant[]) {
    const spec = PQC_SPEC.dsa[variant]
    const kp = generateMlDsaKeyPair(variant)
    const wrongKp = generateMlDsaKeyPair(variant)
    const sig = mlDsaSign(kp.privateKey, msg)
    const badSig = Buffer.from(sig); badSig[0] ^= 1
    check(sig.length === spec.signatureBytes && mlDsaVerify(kp.publicKey, msg, sig),
      `${variant} (${spec.signatureBytes}B) signs and verifies`)
    check(!mlDsaVerify(kp.publicKey, alteredMsg, sig) && !mlDsaVerify(kp.publicKey, msg, badSig) && !mlDsaVerify(wrongKp.publicKey, msg, sig),
      `${variant} refuses altered message, altered signature, and wrong key`)
  }
  for (const variant of Object.keys(PQC_SPEC.slhDsa) as SlhDsaVariant[]) {
    const spec = PQC_SPEC.slhDsa[variant]
    const kp = generateSlhDsaKeyPair(variant)
    const wrongKp = generateSlhDsaKeyPair(variant)
    const sig = slhDsaSign(kp.privateKey, msg)
    const badSig = Buffer.from(sig); badSig[0] ^= 1
    check(sig.length === spec.signatureBytes && slhDsaVerify(kp.publicKey, msg, sig),
      `${variant} (${spec.signatureBytes}B) signs and verifies`)
    check(!slhDsaVerify(kp.publicKey, alteredMsg, sig) && !slhDsaVerify(kp.publicKey, msg, badSig) && !slhDsaVerify(wrongKp.publicKey, msg, sig),
      `${variant} refuses altered message, altered signature, and wrong key`)
  }
}

console.log('\npost-quantum — SHA-512 content address & Hybrid Ed25519 + ML-DSA-65/87 containers:')
{
  const addr = pqcAddress('millennium:pqc-container')
  check(addr.bits === 512 && addr.sha512.length === 128 && addr.preimageGroverBits === 256 && addr.collisionBhtBits === 170 && addr.clearsIso128Floor,
    'pqcAddress pairs 128-bit UUID with 512-bit SHA-512 digest (256-bit Grover preimage / 170-bit collision floor)')
  const prog = '101010'.repeat(7), msgBits = '1100'.repeat(12)
  const uuid = encode(prog, msgBits)
  const mlDsa = generateMlDsaKeyPair('ml-dsa-65')
  const hybrid = signContainerHybrid(unhex(ED[0][0]), mlDsa.privateKey, mlDsa.publicKey, uuid)
  const hv = verifyContainerHybrid(hybrid)
  check(hv.intact && hv.digestMatches && hv.classicalSigned && hv.pqcSigned && hv.hybridValid,
    'hybrid container verifies checksum + SHA-512 digest + Ed25519 + ML-DSA-65')
  const forgedEd = { ...hybrid, edSignature: [...hybrid.edSignature.slice(0, -1), hybrid.edSignature[hybrid.edSignature.length - 1]! ^ 1] }
  const forgedPqc = { ...hybrid, mlDsaSignature: Buffer.from(hybrid.mlDsaSignature) }; forgedPqc.mlDsaSignature[0] ^= 1
  const forgedDigest = { ...hybrid, sha512Digest: Uint8Array.from(hybrid.sha512Digest) }; forgedDigest.sha512Digest[0] ^= 1
  check(!verifyContainerHybrid(forgedEd).hybridValid && !verifyContainerHybrid(forgedPqc).hybridValid && !verifyContainerHybrid(forgedDigest).hybridValid,
    'hybrid container refuses classical Ed25519 forgery, PQC ML-DSA forgery, and SHA-512 digest mismatch')

  check(
    generateMlKemKeyPair().variant === CNSA2_PROFILE.kem
      && generateMlDsaKeyPair().variant === CNSA2_PROFILE.dsa
      && generateSlhDsaKeyPair().variant === CNSA2_PROFILE.slhDsa,
    `CNSA 2.0 Category-5 defaults (${CNSA2_PROFILE.kem}, ${CNSA2_PROFILE.dsa}, ${CNSA2_PROFILE.slhDsa})`,
  )

  const mlDsa87 = generateMlDsaKeyPair()
  const hybrid87 = signContainerHybrid(unhex(ED[0][0]), mlDsa87.privateKey, mlDsa87.publicKey, uuid)
  const hv87 = verifyContainerHybrid(hybrid87)
  const forgedEd87 = { ...hybrid87, edSignature: [...hybrid87.edSignature.slice(0, -1), hybrid87.edSignature[hybrid87.edSignature.length - 1]! ^ 1] }
  const forgedPqc87 = { ...hybrid87, mlDsaSignature: Buffer.from(hybrid87.mlDsaSignature) }; forgedPqc87.mlDsaSignature[0] ^= 1
  const forgedDigest87 = { ...hybrid87, sha512Digest: Uint8Array.from(hybrid87.sha512Digest) }; forgedDigest87.sha512Digest[0] ^= 1
  check(
    hybrid87.mlDsaSignature.length === PQC_SPEC.dsa['ml-dsa-87'].signatureBytes
      && hv87.intact && hv87.digestMatches && hv87.classicalSigned && hv87.pqcSigned && hv87.hybridValid,
    `Hybrid Ed25519 + ML-DSA-87 (CNSA 2.0 Category 5, ${PQC_SPEC.dsa['ml-dsa-87'].signatureBytes}B signature) verifies`,
  )
  check(
    !verifyContainerHybrid(forgedEd87).hybridValid
      && !verifyContainerHybrid(forgedPqc87).hybridValid
      && !verifyContainerHybrid(forgedDigest87).hybridValid,
    'Hybrid Ed25519 + ML-DSA-87 refuses classical forgery, PQC forgery, and SHA-512 digest mismatch',
  )
}

console.log('\npost-quantum — NIST SP 800-208 stateful LMS (SHA-256/192 & SHA-256/256) and XMSS:')
{
  const throwCode = (fn: () => unknown): string => {
    try {
      fn()
      return ''
    } catch (err) {
      return (err as Error).message
    }
  }

  for (const variant of Object.keys(SP800_208_SPEC.lms) as LmsVariant[]) {
    const spec = SP800_208_SPEC.lms[variant]
    const seedA = Buffer.alloc(32, 0x42)
    const idA = Buffer.alloc(16, 0x24)
    const signerA1 = createLmsSigner(variant, { seed: seedA, I: idA })
    const signerA2 = createLmsSigner(variant, { seed: seedA, I: idA })
    const wrongSigner = createLmsSigner(variant, { seed: Buffer.alloc(32, 0x99), I: idA })

    check(
      signerA1.publicKey.root.length === spec.m
        && Buffer.from(signerA1.publicKey.root).equals(Buffer.from(signerA2.publicKey.root)),
      `${variant} derives deterministic ${spec.m}B root (typecode 0x${spec.lmsType.toString(16).padStart(8, '0')})`,
    )

    const fw = Buffer.from('millennium-solutions:firmware-release:v10')
    const sig0 = signerA1.sign(fw)
    const badPath = { ...sig0, authPath: [Uint8Array.from(sig0.authPath[0]!, (b, i) => (i === 0 ? b ^ 1 : b)), ...sig0.authPath.slice(1)] }
    const badOts = { ...sig0, otsY: [Uint8Array.from(sig0.otsY[0]!, (b, i) => (i === 0 ? b ^ 1 : b)), ...sig0.otsY.slice(1)] }
    check(
      lmsVerify(signerA1.publicKey, fw, sig0)
        && !lmsVerify(signerA1.publicKey, 'tampered-firmware', sig0)
        && !lmsVerify(signerA1.publicKey, fw, badPath)
        && !lmsVerify(signerA1.publicKey, fw, badOts)
        && !lmsVerify(wrongSigner.publicKey, fw, sig0),
      `${variant} verifies authentic firmware and refuses altered payload, auth path, OTS chain, and wrong key`,
    )

    check(
      throwCode(() => signerA1.sign('reuse-zero', 0)).includes('SP800_208_STATE_REUSE')
        && throwCode(() => signerA1.sign('oob', spec.maxSignatures)).includes('SP800_208_STATE_EXHAUSTED'),
      `${variant} enforces monotonic OTS state (refuses leaf reuse and out-of-range index)`,
    )
  }

  const xSeed = Buffer.alloc(32, 0x51)
  const xPub = Buffer.alloc(32, 0x15)
  const xmss1 = createXmssSigner({ seed: xSeed, pubSeed: xPub })
  const xmss2 = createXmssSigner({ seed: xSeed, pubSeed: xPub })
  const wrongXmss = createXmssSigner({ seed: Buffer.alloc(32, 0x77), pubSeed: xPub })
  check(
    xmss1.publicKey.root.length === 32 && Buffer.from(xmss1.publicKey.root).equals(Buffer.from(xmss2.publicKey.root)),
    'XMSS_SHA2_5_256 derives deterministic 32B Merkle root',
  )
  const xMsg = Buffer.from('millennium-solutions:xmss-firmware:v10')
  const xSig = xmss1.sign(xMsg)
  const xBadPath = { ...xSig, authPath: [Uint8Array.from(xSig.authPath[0]!, (b, i) => (i === 0 ? b ^ 1 : b)), ...xSig.authPath.slice(1)] }
  const xBadOts = { ...xSig, wotsSig: [Uint8Array.from(xSig.wotsSig[0]!, (b, i) => (i === 0 ? b ^ 1 : b)), ...xSig.wotsSig.slice(1)] }
  check(
    xmssVerify(xmss1.publicKey, xMsg, xSig)
      && !xmssVerify(xmss1.publicKey, 'tampered-xmss', xSig)
      && !xmssVerify(xmss1.publicKey, xMsg, xBadPath)
      && !xmssVerify(xmss1.publicKey, xMsg, xBadOts)
      && !xmssVerify(wrongXmss.publicKey, xMsg, xSig),
    'XMSS_SHA2_5_256 verifies authentic firmware and refuses altered payload, auth path, WOTS+, and wrong key',
  )
  check(
    throwCode(() => xmss1.sign('reuse-zero', 0)).includes('SP800_208_STATE_REUSE')
      && throwCode(() => xmss1.sign('oob', 32)).includes('SP800_208_STATE_EXHAUSTED'),
    'XMSS_SHA2_5_256 enforces monotonic OTS state (refuses leaf reuse and exhaustion)',
  )

  const lmsArtifactSigner = createLmsSigner('LMS_SHA256_M24_H5', { seed: Buffer.alloc(32, 0x33), I: Buffer.alloc(16, 0x11) })
  const payload = Buffer.from('firmware-image-binary-payload-v10')
  const modifiedPayload = Buffer.from('firmware-image-binary-payload-v11')
  const lmsBundle = sealFirmwareArtifact(lmsArtifactSigner, 'qpu-firmware.bin', payload)
  const xmssBundle = sealFirmwareArtifact(xmss1, 'qpu-firmware-xmss.bin', payload)
  const forgedWrongKey = createLmsSigner('LMS_SHA256_M24_H5', { seed: Buffer.alloc(32, 0x88), I: Buffer.alloc(16, 0x11) }).publicKey
  check(
    verifyArtifactTamper(lmsArtifactSigner.publicKey, lmsBundle, payload).status === 'authentic'
      && verifyArtifactTamper(lmsArtifactSigner.publicKey, lmsBundle, modifiedPayload).status === 'modified'
      && verifyArtifactTamper(forgedWrongKey, lmsBundle, payload).status === 'forged'
      && verifyArtifactTamper(xmss1.publicKey, xmssBundle, payload).status === 'authentic'
      && verifyArtifactTamper(xmss1.publicKey, xmssBundle, modifiedPayload).status === 'modified'
      && verifyArtifactTamper(wrongXmss.publicKey, xmssBundle, payload).status === 'forged',
    'sealFirmwareArtifact + verifyArtifactTamper classify authentic, modified, and forged bundles across LMS (SHA-256/192) and XMSS',
  )
}

console.log('\npost-quantum — NSA PP-26-4956 Action 1 (Sharded CBOM + RFC 6962 SHA-384 proofs) & Action 6 (Weak-Crypto + ML-DSA-87 Dossier):')
{
  const throwMsg = (fn: () => unknown): string => {
    try {
      fn()
      return ''
    } catch (err) {
      return (err as Error).message
    }
  }

  const allProhibitedFlagged = NSA_PROHIBITED_ALGORITHMS.every((alg) => {
    const isTls = alg.startsWith('TLSv1.')
    const ev = evaluateCbomEntry({
      host: `prohibited-${alg.toLowerCase()}.example`,
      tlsVersion: isTls ? alg : 'TLSv1.3',
      algorithms: isTls ? ['ML-KEM-1024', 'AES-256-GCM'] : ['ML-KEM-1024', alg],
    })
    return !ev.compliant && ev.prohibited.includes(alg) && ev.violations.some((v) => v.includes(alg))
  })
  check(
    allProhibitedFlagged,
    `evaluateCbomEntry flags every one of ${NSA_PROHIBITED_ALGORITHMS.length} NSA-prohibited algorithms & weak TLS versions`,
  )

  const transitionalEval = evaluateCbomEntry({
    host: 'transitional.example',
    tlsVersion: 'TLSv1.3',
    algorithms: ['ECDSA-P384', 'SHA-384', 'AES-256-GCM'],
  })
  check(
    !transitionalEval.compliant && transitionalEval.cnsa1TransitionalOnly && transitionalEval.transitional.includes('ECDSA-P384'),
    'evaluateCbomEntry distinguishes CNSA 1.0 P-384 transitional profile from full CNSA 2.0 compliance',
  )

  const cleanFleet: CbomEntry[] = [
    { host: 'alpha.example', tlsVersion: 'TLSv1.3', algorithms: ['ML-KEM-1024', 'ML-DSA-87', 'AES-256-GCM', 'SHA-384'] },
    { host: 'beta.example', tlsVersion: 'TLSv1.3', algorithms: ['ML-DSA-87', 'SHA-512', 'LMS_SHA256_M24_H5'] },
    { host: 'gamma.example', tlsVersion: 'TLSv1.3', algorithms: ['ML-KEM-1024', 'XMSS_SHA2_5_256', 'AES-256-GCM'] },
    { host: 'delta.example', tlsVersion: 'TLSv1.3', algorithms: ['ML-KEM-1024', 'ML-DSA-87', 'SHA-384'] },
    { host: 'epsilon.example', tlsVersion: 'TLSv1.3', algorithms: ['ML-KEM-1024', 'LMS', 'AES-256-GCM', 'SHA-512'] },
  ]
  const cbomCache = new Map()
  const run1 = runShardedCbom(cleanFleet, 3, cbomCache)
  const run2 = runShardedCbom(cleanFleet, 3, cbomCache)
  check(
    run1.ok && run1.totalHosts === 5 && run1.recomputed === 5 && run1.cacheHits === 0
      && run2.ok && run2.totalHosts === 5 && run2.cacheHits === 5 && run2.recomputed === 0
      && run1.merkleRoot === run2.merkleRoot && run1.merkleRoot.length === 96,
    'runShardedCbom covers 5 hosts once across 3 shards and hits 100% content-addressed cache on re-run',
  )

  const allProofsValid = run1.leaves.every((leaf, idx) =>
    verifyRfc6962InclusionProof(leaf, getRfc6962InclusionProof(run1.tree, idx), run1.merkleRoot))
  const proof0 = getRfc6962InclusionProof(run1.tree, 0)
  const badSiblingProof = {
    ...proof0,
    steps: proof0.steps.map((s, i) => (i === 0 ? { ...s, siblingHash: (s.siblingHash[0] === '0' ? '1' : '0') + s.siblingHash.slice(1) } : s)),
  }
  const secondPreimageAttack = run1.tree.rootNode?.left && run1.tree.rootNode?.right
    ? Buffer.concat([Uint8Array.of(0x01), run1.tree.rootNode.left.hash, run1.tree.rootNode.right.hash])
    : new Uint8Array(0)
  check(
    allProofsValid
      && !verifyRfc6962InclusionProof('tampered-leaf', proof0, run1.merkleRoot)
      && !verifyRfc6962InclusionProof(run1.leaves[0]!, badSiblingProof, run1.merkleRoot)
      && !verifyRfc6962InclusionProof(
        secondPreimageAttack,
        { leafIndex: 0, totalLeaves: 1, leafHash: run1.merkleRoot, steps: [] },
        run1.merkleRoot,
      ),
    'RFC 6962 §2.1 SHA-384 inclusion proofs verify all 5 leaves & refuse altered leaf, sibling, and 0x00/0x01 forgery',
  )

  const telemetryClean = detectWeakCryptoEvents([
    { host: 'alpha.example', tlsVersion: 'TLSv1.3', cipherSuite: 'TLS_AES_256_GCM_SHA384', keyExchange: 'ML-KEM-1024' },
  ])
  const telemetryWeak = detectWeakCryptoEvents([
    { host: 'alpha.example', tlsVersion: 'TLSv1.3', cipherSuite: 'TLS_AES_256_GCM_SHA384', keyExchange: 'ML-KEM-1024' },
    { host: 'legacy-tls.example', tlsVersion: 'TLSv1.2', cipherSuite: 'TLS_RSA_WITH_AES_128_CBC_SHA', keyExchange: 'secp256k1' },
  ])
  check(
    telemetryClean.clean && telemetryClean.flaggedCount === 0 && !telemetryWeak.clean && telemetryWeak.flaggedCount === 1,
    'detectWeakCryptoEvents clears clean TLSv1.3/AES-256-GCM telemetry and flags residual TLSv1.2/CBC/secp256k1',
  )

  const uuidnaZone = evaluateCloudflareZoneTls('uuidna.com', [
    { clientSslProtocol: 'TLSv1.3', requests: 30675 },
    { clientSslProtocol: 'none', requests: 111 },
  ])
  const psgZonePrePatch = evaluateCloudflareZoneTls('psg.bg', [
    { clientSslProtocol: 'TLSv1.3', requests: 12802 },
    { clientSslProtocol: 'TLSv1.2', requests: 7 },
    { clientSslProtocol: 'none', requests: 721 },
  ])
  check(
    uuidnaZone.clean
      && uuidnaZone.legacyTlsRequests === 0
      && uuidnaZone.tls13Requests === 30675
      && !psgZonePrePatch.clean
      && psgZonePrePatch.legacyTlsRequests === 7
      && psgZonePrePatch.legacyProtocols['TLSv1.2'] === 7,
    'evaluateCloudflareZoneTls clears TLSv1.3-only zone traffic and flags residual TLSv1.2 buckets',
  )

  const waiver = createLegacyWaiver({
    host: 'legacy-evm.example',
    algorithm: 'secp256k1',
    isolationControl: 'network-isolated-settlement-vlan',
    replacementDeadline: '2030-12-31',
    owner: 'platform-security',
  })
  const evmWaiver = createLegacyWaiver({
    host: 'x402-evm-settlement.example',
    algorithm: '@noble/curves secp256k1 (@x402/evm)',
    isolationControl: 'src/mcp/server.ts payment-boundary only (AST verified)',
    replacementDeadline: '2030-12-31',
    owner: 'platform-security',
  })
  check(
    waiver.status === 'isolated' && waiver.id.length === 36
      && evmWaiver.status === 'isolated' && evmWaiver.id.length === 36
      && throwMsg(() => createLegacyWaiver({
        host: 'late.example', algorithm: 'RSA-2048', isolationControl: 'vlan', replacementDeadline: '2031-01-01', owner: 'ops',
      })).includes('LEGACY_WAIVER_DEADLINE_EXCEEDED')
      && throwMsg(() => createLegacyWaiver({
        host: 'unisolated.example', algorithm: 'RSA-2048', isolationControl: '   ', replacementDeadline: '2030-06-01', owner: 'ops',
      })).includes('LEGACY_WAIVER_UNISOLATED'),
    'createLegacyWaiver validates isolated legacy waivers (<= 2030-12-31) and refuses late or unisolated systems',
  )

  const dossierKp = generateMlDsaKeyPair('ml-dsa-87')
  const wrongDossierKp = generateMlDsaKeyPair('ml-dsa-87')
  const signedDossier = signCnsa2Dossier(dossierKp.privateKey, dossierKp.publicKey, {
    generatedAt: '2026-12-16T00:00:00Z',
    cbomSummary: { ok: run1.ok, totalHosts: run1.totalHosts, compliantHosts: 5, nonCompliantHosts: 0 },
    cbomMerkleRoot: run1.merkleRoot,
    weakCryptoSummary: telemetryClean,
    waivers: [waiver, evmWaiver],
    nvdCveAlerts: [],
  })
  const tamperedRootDossier = { ...signedDossier, payload: { ...signedDossier.payload, cbomMerkleRoot: '0'.repeat(96) } }
  const tamperedSigDossier = { ...signedDossier, signature: Buffer.from(signedDossier.signature) }
  tamperedSigDossier.signature[0] ^= 1
  check(
    signedDossier.algorithm === 'ml-dsa-87'
      && signedDossier.signature.length === PQC_SPEC.dsa['ml-dsa-87'].signatureBytes
      && verifyCnsa2Dossier(dossierKp.publicKey, signedDossier).valid
      && !verifyCnsa2Dossier(dossierKp.publicKey, tamperedRootDossier).valid
      && !verifyCnsa2Dossier(dossierKp.publicKey, tamperedSigDossier).valid
      && !verifyCnsa2Dossier(wrongDossierKp.publicKey, signedDossier).valid,
    'signCnsa2Dossier + verifyCnsa2Dossier (ML-DSA-87 + SHA-384) verifies dossier & refuses payload/signature/key forgery',
  )
}

console.log('\nJWK kty: "AKP" key rotation & revocation (Action 4):')
{
  const k1 = generateMlDsaKeyPair('ml-dsa-87')
  const k2 = generateMlDsaKeyPair('ml-dsa-87')
  const pub1Jwk = exportAkpPublicJwk(k1.publicKey)
  const priv1Jwk = exportAkpPrivateJwk(k1.privateKey)
  const rtPub1 = importAkpPublicKey(pub1Jwk)
  const rtPriv1 = importAkpPrivateKey(priv1Jwk)
  const msg = Buffer.from('cnsa2-akp-lifecycle-payload', 'utf8')
  const sig1 = mlDsaSign(rtPriv1, msg)
  check(
    pub1Jwk.kty === 'AKP'
      && pub1Jwk.alg === 'ML-DSA-87'
      && pub1Jwk.use === 'sig'
      && priv1Jwk.kty === 'AKP'
      && typeof priv1Jwk.priv === 'string'
      && mlDsaVerify(rtPub1, msg, sig1),
    'AKP JWK export/import round-trips ML-DSA-87 public and private keys with kty="AKP"',
  )

  const ring0 = createAkpKeyRing(k1.publicKey, '2026-12-16T00:00:00Z')
  const ring1 = rotateAkpKey(ring0, k1.privateKey, k2.publicKey, '2026-12-16T01:00:00Z')
  const pub2Jwk = exportAkpPublicJwk(k2.publicKey)
  const rotCert = ring1.keys[pub2Jwk.kid]!.rotationCertificate!
  const sig2 = mlDsaSign(k2.privateKey, msg)
  const tamperedRotCert = { ...rotCert, rotatedAt: '2026-12-16T02:00:00Z' }
  check(
    ring1.activeKid === pub2Jwk.kid
      && ring1.keys[pub1Jwk.kid]!.status === 'retired'
      && ring1.keys[pub1Jwk.kid]!.supersededBy === pub2Jwk.kid
      && verifyAkpRotationCertificate(pub1Jwk, pub2Jwk, rotCert)
      && !verifyAkpRotationCertificate(pub1Jwk, pub2Jwk, tamperedRotCert)
      && verifyWithAkpKeyRing(ring1, pub1Jwk.kid, msg, sig1).valid
      && verifyWithAkpKeyRing(ring1, pub1Jwk.kid, msg, sig1).status === 'retired'
      && verifyWithAkpKeyRing(ring1, pub2Jwk.kid, msg, sig2).valid
      && exportAkpJwks(ring1).keys.length === 2,
    'rotateAkpKey issues signed ML-DSA-87 rotation certificate, retires old key, and exports active+retired JWKS',
  )

  const ring2 = revokeAkpKey(ring1, pub1Jwk.kid, 'routine-key-decommission', '2026-12-16T03:00:00Z')
  const revCheck = verifyWithAkpKeyRing(ring2, pub1Jwk.kid, msg, sig1)
  const jwks2 = exportAkpJwks(ring2)
  check(
    !revCheck.valid
      && revCheck.status === 'revoked'
      && revCheck.reason === 'AKP_KEY_REVOKED'
      && jwks2.keys.length === 1
      && jwks2.keys[0]!.kid === pub2Jwk.kid,
    'revokeAkpKey immediately blocks signature verification and removes revoked key from public JWKS',
  )
}

console.log('\nCloudflare Workers CNSA 2.0 runtime config (wrangler.jsonc):')
{
  const rawWrangler = readFileSync('wrangler.jsonc', 'utf8')
  const cleanJsonc = rawWrangler
    .split('\n')
    .filter((line) => !/^\s*\/\//.test(line))
    .join('\n')
    .replace(/,\s*([}\]])/g, '$1')
  const cfg = JSON.parse(cleanJsonc) as { compatibility_date?: unknown; compatibility_flags?: unknown }
  check(
    typeof cfg.compatibility_date === 'string' && cfg.compatibility_date >= '2026-12-01',
    `wrangler.jsonc compatibility_date >= 2026-12-01 (${String(cfg.compatibility_date)})`,
  )
  check(
    Array.isArray(cfg.compatibility_flags)
      && cfg.compatibility_flags.includes('nodejs_compat')
      && cfg.compatibility_flags.includes('webcrypto_modern_algorithms'),
    'wrangler.jsonc enables nodejs_compat and webcrypto_modern_algorithms',
  )
  check(
    CNSA2_PROFILE.tlsMinVersion === 'TLSv1.3'
      && !/"min_tls_version"\s*:\s*"1\.[012]"/.test(cleanJsonc)
      && ['TLSv1.2', 'TLSv1.1', 'TLSv1.0'].every((weakTls) => {
        const res = evaluateCbomEntry({ host: 'weak-tls-control.example', tlsVersion: weakTls, algorithms: ['ML-KEM-1024', 'AES-256-GCM'] })
        return !res.compliant && res.prohibited.includes(weakTls)
      }),
    'CNSA2_PROFILE requires TLSv1.3, wrangler.jsonc permits no TLS < 1.3, and gate rejects TLSv1.2/1.1/1.0 configs',
  )
}

console.log('\nShor physical QPU handoff contract (ISO/IEC 4879 §3.4.8 vs §3.4.22):')
{
  check(
    BABY_STEP_LIMIT === 2049
      && BABY_STEP_BOUND_SQ === 4_198_401n
      && SHOR_15_BASE_T_COUNT === 91
      && SHOR_15_IQFT_ROTATIONS.reduce((a, b) => a + b, 0) === 21,
    'Shor handoff constants pin babySteps=2049 (m^2=4,198,401), 91-T base, and 21 inverse-QFT rotations',
  )
  check(
    rossSelingerRzTCount(16) === 58
      && shor15TotalTCount(10).totalT === 1771
      && shor15TotalTCount(16).totalT === 2527
      && shor15TotalTCount(20).totalT === 3031
      && shor15TotalTCount(32).totalT === 4543,
    'Ross-Selinger inverse-QFT T synthesis sums to 1771/2527/3031/4543 T gates for 10/16/20/32-bit precision',
  )
  const gcdSpec: PhysicalQpuHandoffSpec = evaluateOrderHandoff({ modulus: 15n, base: 3n })
  check(
    gcdSpec.route === ('classical_gcd' satisfies OrderHandoffRoute)
      && gcdSpec.factor === '3'
      && !gcdSpec.handoffRequired,
    'non-coprime base a=3 mod 15 short-circuits to classical_gcd with factor 3',
  )
  const bsgsSpec = evaluateOrderHandoff({ modulus: 4_198_401n, base: 2n })
  check(
    bsgsSpec.route === ('classical_bsgs' satisfies OrderHandoffRoute)
      && !bsgsSpec.handoffRequired,
    'modulus at BSGS ceiling 4,198,401 routes to classical_bsgs without physical QPU handoff',
  )
  const rsa100 = 1522605027922533360535618378132637429718068114961380688657908494580122963258952897654000350692006139n
  const qpuSpec = evaluateOrderHandoff({ modulus: rsa100, base: 2n })
  check(
    qpuSpec.route === ('physical_qpu_handoff' satisfies OrderHandoffRoute)
      && qpuSpec.bound === 'textbook_rsa_beyond_bound'
      && qpuSpec.targetReduction === 'textbook_shor_reduction'
      && qpuSpec.status === 'AWAITING_PHYSICAL_QPU'
      && qpuSpec.beauregardLogicalQubits === 2 * qpuSpec.bitLength + 3
      && qpuSpec.acceptedBackends.length > 0,
    'RSA-100 modulus routes to physical_qpu_handoff (textbook_shor_reduction, AWAITING_PHYSICAL_QPU)',
  )
}

console.log(bad
  ? `\n✗ crypto-kat: ${bad} check(s) failed — a primitive here does not do what its name says`
  : '\n✓ crypto-kat: SHA-384/SHA-512, Ed25519, FIPS 203 ML-KEM (512/768/1024 + AES-256-GCM AEAD), FIPS 204 ML-DSA (44/65/87), FIPS 205 SLH-DSA (128s/192s/256s), SP 800-208 LMS/XMSS, Action 1 sharded CBOM + RFC 6962 SHA-384 proofs, Action 6 weak-crypto + ML-DSA-87 dossier, hybrid Ed25519+ML-DSA-65/87 containers, and wrangler.jsonc webcrypto_modern_algorithms agree with standards & refuse every forgery.'
    + '\n  Honest: backed by Node/OpenSSL native primitives and published standards (not FIPS 140-3 accredited lab certification), plus a partial integer factoriser on 2^999 + 1.')
process.exit(bad ? 1 : 0)
