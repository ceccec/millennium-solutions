// Action 1 & Action 6 — Sharded CBOM inventory, NSA PP-26-4956 allowlists, RFC 6962 §2.1 SHA-384 Merkle
// inclusion proofs, residual weak-crypto edge telemetry detection, legacy triage waivers, and ML-DSA-87 signed
// CNSA 2.0 compliance dossiers.
//
// HONEST SCOPE. Deterministic pure-software CBOM evaluation, RFC 6962 §2.1 SHA-384 Merkle trees, log-event
// classification, waiver validation, and FIPS 204 ML-DSA-87 dossier signing via Node.js/OpenSSL — not a live
// network port-443 scanner, NIST NVD poller, or FIPS 140-3 accredited lab/HSM validation.
import { createHash, sign as cryptoSign, verify as cryptoVerify, timingSafeEqual, type KeyObject } from 'node:crypto'
import { toUuid } from '../../../0/index.ts'

export const CNSA2_ALLOWLIST = Object.freeze([
  'ML-KEM-1024',
  'ML-DSA-87',
  'LMS',
  'LMS_SHA256_M24_H5',
  'LMS_SHA256_M32_H5',
  'XMSS',
  'XMSS_SHA2_5_256',
  'AES-256-GCM',
  'SHA-384',
  'SHA-512',
] as const)

export const CNSA1_TRANSITIONAL = Object.freeze([
  'ECDH-P384',
  'ECDSA-P384',
  'P-384',
  'ECDH-P521',
  'ECDSA-P521',
  'P-521',
  'RSA-3072',
] as const)

export const NSA_PROHIBITED_ALGORITHMS = Object.freeze([
  'DSA',
  'ECDSA-P256',
  'ECDH-P256',
  'P-256',
  'secp256k1',
  'Ed25519',
  'EdDSA',
  'DH-1024',
  'DH-2048',
  'FFDHE2048',
  'RSA-2048',
  'BLS12-381',
  'BN254',
  'SHA-1',
  'MD5',
  'TLSv1.2',
  'TLSv1.1',
  'TLSv1.0',
] as const)

const CNSA2_SET = new Set<string>(CNSA2_ALLOWLIST)
const TRANSITIONAL_SET = new Set<string>(CNSA1_TRANSITIONAL)
const PROHIBITED_SET = new Set<string>(NSA_PROHIBITED_ALGORITHMS)

export type CbomEntry = {
  host: string
  tlsVersion: string
  algorithms: readonly string[]
  keyExchange?: string
  certificateAlg?: string
  firmwareAlg?: string
}

export type CbomEvaluation = {
  host: string
  tlsVersion: string
  algorithms: string[]
  compliant: boolean
  cnsa1TransitionalOnly: boolean
  cnsa2: string[]
  transitional: string[]
  prohibited: string[]
  unknown: string[]
  violations: string[]
  contentAddress: string
}

export type Rfc6962ProofStep = {
  side: 'left' | 'right'
  siblingHash: string
}

export type Rfc6962InclusionProof = {
  leafIndex: number
  totalLeaves: number
  leafHash: string
  steps: Rfc6962ProofStep[]
}

export type Rfc6962Node = {
  hash: Uint8Array
  start: number
  end: number
  left?: Rfc6962Node
  right?: Rfc6962Node
}

export type Rfc6962MerkleTree = {
  root: string
  leafHashes: string[]
  totalLeaves: number
  rootNode: Rfc6962Node | null
}

export type ShardedCbomResult = {
  ok: boolean
  shardCount: number
  totalHosts: number
  cacheHits: number
  recomputed: number
  merkleRoot: string
  leaves: string[]
  evaluations: CbomEvaluation[]
  tree: Rfc6962MerkleTree
}

export type EdgeTlsEvent = {
  host: string
  tlsVersion: string
  cipherSuite: string
  keyExchange?: string
  timestamp?: string
}

export type WeakCryptoFinding = {
  host: string
  reasons: string[]
}

export type WeakCryptoSummary = {
  totalEvents: number
  flaggedCount: number
  clean: boolean
  findings: WeakCryptoFinding[]
}

export type LegacyWaiverInput = {
  host: string
  algorithm: string
  isolationControl: string
  replacementDeadline: string
  owner: string
}

export type LegacyWaiver = LegacyWaiverInput & {
  id: string
  status: 'isolated'
}

export type NvdCveAlert = {
  cveId: string
  primitive: string
  cvssScore: number
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
}

export type Cnsa2DossierInput = {
  generatedAt: string
  cbomSummary: {
    ok: boolean
    totalHosts: number
    compliantHosts: number
    nonCompliantHosts: number
  }
  cbomMerkleRoot: string
  weakCryptoSummary: WeakCryptoSummary
  waivers: readonly LegacyWaiver[]
  nvdCveAlerts?: readonly NvdCveAlert[]
}

export type Cnsa2DossierPayload = {
  schema: 'cnsa2-compliance-dossier:v1'
  generatedAt: string
  cbomSummary: {
    ok: boolean
    totalHosts: number
    compliantHosts: number
    nonCompliantHosts: number
  }
  cbomMerkleRoot: string
  weakCryptoSummary: WeakCryptoSummary
  waivers: LegacyWaiver[]
  nvdCveAlerts: NvdCveAlert[]
}

export type SignedCnsa2Dossier = {
  payload: Cnsa2DossierPayload
  canonicalJson: string
  sha384: string
  algorithm: 'ml-dsa-87'
  signature: Buffer
}

function asBytes(input: string | Uint8Array): Uint8Array {
  return typeof input === 'string' ? Buffer.from(input, 'utf8') : Uint8Array.from(input)
}

function sha384Raw(...parts: readonly Uint8Array[]): Buffer {
  const h = createHash('sha384')
  for (const p of parts) h.update(p)
  return h.digest()
}

function sha384Hex(input: string | Uint8Array): string {
  return sha384Raw(asBytes(input)).toString('hex')
}

function constantTimeEqualHex(aHex: string, bHex: string): boolean {
  if (aHex.length !== bHex.length) return false
  return timingSafeEqual(Buffer.from(aHex, 'utf8'), Buffer.from(bHex, 'utf8'))
}

function canonicalizeValue(value: unknown): unknown {
  if (value === null || typeof value !== 'object') return value
  if (Array.isArray(value)) return value.map((item) => canonicalizeValue(item))
  const out: Record<string, unknown> = {}
  for (const key of Object.keys(value as Record<string, unknown>).sort()) {
    const v = (value as Record<string, unknown>)[key]
    if (v !== undefined) out[key] = canonicalizeValue(v)
  }
  return out
}

export function canonicalJsonString(value: unknown): string {
  return JSON.stringify(canonicalizeValue(value))
}

function collectAlgorithms(entry: CbomEntry): string[] {
  const seen = new Set<string>()
  for (const raw of entry.algorithms) seen.add(raw)
  if (entry.keyExchange) seen.add(entry.keyExchange)
  if (entry.certificateAlg) seen.add(entry.certificateAlg)
  if (entry.firmwareAlg) seen.add(entry.firmwareAlg)
  return [...seen].sort()
}

/** Evaluates a host CBOM entry against NSA PP-26-4956 & CNSA 2.0 allowlists + TLSv1.3 floor. */
export function evaluateCbomEntry(entry: CbomEntry): CbomEvaluation {
  const host = entry.host.trim()
  if (!host) throw new Error('CBOM entry host must be non-empty')
  const algorithms = collectAlgorithms(entry)
  const canonicalEntry = canonicalJsonString({
    host,
    tlsVersion: entry.tlsVersion,
    algorithms,
  })
  const contentAddress = toUuid(canonicalEntry)

  const cnsa2: string[] = []
  const transitional: string[] = []
  const prohibited: string[] = []
  const unknown: string[] = []
  const violations: string[] = []

  if (entry.tlsVersion !== 'TLSv1.3') {
    if (PROHIBITED_SET.has(entry.tlsVersion)) prohibited.push(entry.tlsVersion)
    violations.push(`prohibited TLS version: ${entry.tlsVersion || 'missing'}`)
  }

  for (const alg of algorithms) {
    if (CNSA2_SET.has(alg)) {
      cnsa2.push(alg)
    } else if (TRANSITIONAL_SET.has(alg)) {
      transitional.push(alg)
    } else if (PROHIBITED_SET.has(alg)) {
      prohibited.push(alg)
      violations.push(`prohibited algorithm: ${alg}`)
    } else {
      unknown.push(alg)
      violations.push(`unapproved algorithm outside CNSA 2.0: ${alg}`)
    }
  }

  const compliant = violations.length === 0 && transitional.length === 0
  const cnsa1TransitionalOnly = violations.length === 0 && transitional.length > 0

  return {
    host,
    tlsVersion: entry.tlsVersion,
    algorithms,
    compliant,
    cnsa1TransitionalOnly,
    cnsa2,
    transitional,
    prohibited,
    unknown,
    violations,
    contentAddress,
  }
}

/** Deterministic SHA-384 shard partition across the fleet covering every entry once. */
export function shardCbomFleet(entries: readonly CbomEntry[], shardCount: number): CbomEntry[][] {
  if (!Number.isInteger(shardCount) || shardCount < 1) {
    throw new Error(`shardCount must be an integer >= 1 (got ${shardCount})`)
  }
  const shards: CbomEntry[][] = Array.from({ length: shardCount }, () => [])
  for (const entry of entries) {
    const digest = sha384Raw(asBytes(entry.host.trim()))
    const bucket = digest.readUInt32BE(0) % shardCount
    shards[bucket]!.push(entry)
  }
  return shards
}

// ── RFC 6962 §2.1 Domain-Separated SHA-384 Merkle Tree (0x00 Leaf / 0x01 Interior) ─────────────────────────

const LEAF_PREFIX = Uint8Array.of(0x00)
const NODE_PREFIX = Uint8Array.of(0x01)

export function rfc6962LeafHash(leaf: string | Uint8Array): Buffer {
  return sha384Raw(LEAF_PREFIX, asBytes(leaf))
}

export function rfc6962NodeHash(left: Uint8Array, right: Uint8Array): Buffer {
  return sha384Raw(NODE_PREFIX, left, right)
}

function largestPow2LessThan(n: number): number {
  let k = 1
  while ((k << 1) < n) k <<= 1
  return k
}

function buildRfc6962Subtree(leafHashes: readonly Buffer[], start: number, end: number): Rfc6962Node {
  const n = end - start
  if (n === 1) {
    return { hash: leafHashes[start]!, start, end }
  }
  const split = start + largestPow2LessThan(n)
  const left = buildRfc6962Subtree(leafHashes, start, split)
  const right = buildRfc6962Subtree(leafHashes, split, end)
  return {
    hash: rfc6962NodeHash(left.hash, right.hash),
    start,
    end,
    left,
    right,
  }
}

export function buildRfc6962MerkleTree(leaves: readonly (string | Uint8Array)[]): Rfc6962MerkleTree {
  if (leaves.length === 0) {
    return {
      root: sha384Raw(new Uint8Array(0)).toString('hex'),
      leafHashes: [],
      totalLeaves: 0,
      rootNode: null,
    }
  }
  const hashed = leaves.map((leaf) => rfc6962LeafHash(leaf))
  const rootNode = buildRfc6962Subtree(hashed, 0, hashed.length)
  return {
    root: Buffer.from(rootNode.hash).toString('hex'),
    leafHashes: hashed.map((h) => h.toString('hex')),
    totalLeaves: leaves.length,
    rootNode,
  }
}

export function getRfc6962InclusionProof(tree: Rfc6962MerkleTree, leafIndex: number): Rfc6962InclusionProof {
  if (!tree.rootNode || !Number.isInteger(leafIndex) || leafIndex < 0 || leafIndex >= tree.totalLeaves) {
    throw new Error(`RFC 6962 leafIndex ${leafIndex} out of range [0, ${tree.totalLeaves})`)
  }
  const topDownSteps: Rfc6962ProofStep[] = []
  let node: Rfc6962Node = tree.rootNode
  while (node.end - node.start > 1) {
    if (!node.left || !node.right) throw new Error('Malformed RFC 6962 tree node')
    const split = node.left.end
    if (leafIndex < split) {
      topDownSteps.push({ side: 'right', siblingHash: Buffer.from(node.right.hash).toString('hex') })
      node = node.left
    } else {
      topDownSteps.push({ side: 'left', siblingHash: Buffer.from(node.left.hash).toString('hex') })
      node = node.right
    }
  }
  return {
    leafIndex,
    totalLeaves: tree.totalLeaves,
    leafHash: tree.leafHashes[leafIndex]!,
    steps: topDownSteps.reverse(),
  }
}

export function verifyRfc6962InclusionProof(
  leaf: string | Uint8Array,
  proof: Rfc6962InclusionProof,
  expectedRoot: string,
): boolean {
  try {
    if (!Number.isInteger(proof.totalLeaves) || proof.totalLeaves < 1) return false
    if (!Number.isInteger(proof.leafIndex) || proof.leafIndex < 0 || proof.leafIndex >= proof.totalLeaves) {
      return false
    }
    if (!/^[0-9a-f]{96}$/i.test(expectedRoot)) return false

    let acc: Uint8Array = rfc6962LeafHash(leaf)
    if (!constantTimeEqualHex(Buffer.from(acc).toString('hex'), proof.leafHash)) return false

    for (const step of proof.steps) {
      if (!/^[0-9a-f]{96}$/i.test(step.siblingHash)) return false
      const sibling = Buffer.from(step.siblingHash, 'hex')
      acc = step.side === 'right' ? rfc6962NodeHash(acc, sibling) : rfc6962NodeHash(sibling, acc)
    }

    return constantTimeEqualHex(Buffer.from(acc).toString('hex'), expectedRoot)
  } catch {
    return false
  }
}

/** Runs sharded CBOM evaluation with exact-once fleet coverage, content-addressed cache, and RFC 6962 proof tree. */
export function runShardedCbom(
  entries: readonly CbomEntry[],
  shardCount = 3,
  cache?: Map<string, CbomEvaluation>,
): ShardedCbomResult {
  const shards = shardCbomFleet(entries, shardCount)
  const seenHosts = new Set<string>()
  const evaluations: CbomEvaluation[] = []
  let cacheHits = 0
  let recomputed = 0

  for (const shard of shards) {
    for (const entry of shard) {
      const host = entry.host.trim()
      if (!host) throw new Error('CBOM entry host must be non-empty')
      if (seenHosts.has(host)) {
        throw new Error(`Duplicate host across shards: ${host}`)
      }
      seenHosts.add(host)

      const key = toUuid(
        canonicalJsonString({
          host,
          tlsVersion: entry.tlsVersion,
          algorithms: collectAlgorithms(entry),
        }),
      )
      const cached = cache?.get(key)
      if (cached) {
        cacheHits++
        evaluations.push(cached)
      } else {
        const evaluated = evaluateCbomEntry(entry)
        cache?.set(key, evaluated)
        recomputed++
        evaluations.push(evaluated)
      }
    }
  }

  evaluations.sort((a, b) => a.host.localeCompare(b.host))
  const leaves = evaluations.map((ev) => canonicalJsonString(ev))
  const tree = buildRfc6962MerkleTree(leaves)
  const ok = evaluations.every((ev) => ev.compliant)

  return {
    ok,
    shardCount,
    totalHosts: evaluations.length,
    cacheHits,
    recomputed,
    merkleRoot: tree.root,
    leaves,
    evaluations,
    tree,
  }
}

// ── Action 6: Live Weak-Crypto Detection, Legacy Triage Waivers & ML-DSA-87 Dossier ───────────────────────

const WEAK_CIPHER_PATTERN = /(CBC|RC4|3DES|DES-CBC|EXPORT|NULL|ANON|AES-?128|SHA1|_SHA$)/i
const WEAK_KEX_PATTERN = /(RSA|DH-1024|DH-2048|FFDHE2048|secp256k1|P-256|prime256v1)/i

export function detectWeakCryptoEvents(events: readonly EdgeTlsEvent[]): WeakCryptoSummary {
  const findings: WeakCryptoFinding[] = []
  for (const ev of events) {
    const reasons: string[] = []
    if (ev.tlsVersion !== 'TLSv1.3') {
      reasons.push(`non-TLSv1.3 handshake: ${ev.tlsVersion || 'missing'}`)
    }
    if (!ev.cipherSuite || WEAK_CIPHER_PATTERN.test(ev.cipherSuite)) {
      reasons.push(`weak cipher suite: ${ev.cipherSuite || 'missing'}`)
    }
    if (ev.keyExchange && WEAK_KEX_PATTERN.test(ev.keyExchange)) {
      reasons.push(`legacy key exchange: ${ev.keyExchange}`)
    }
    if (reasons.length > 0) {
      findings.push({ host: ev.host, reasons })
    }
  }
  return {
    totalEvents: events.length,
    flaggedCount: findings.length,
    clean: findings.length === 0,
    findings,
  }
}

export type CloudflareSslProtocolBucket = {
  clientSslProtocol: string
  requests: number
}

export type CloudflareZoneTlsReport = {
  zone: string
  totalTlsRequests: number
  tls13Requests: number
  legacyTlsRequests: number
  plaintextRequests: number
  legacyProtocols: Record<string, number>
  clean: boolean
}

export function evaluateCloudflareZoneTls(
  zone: string,
  buckets: readonly CloudflareSslProtocolBucket[],
): CloudflareZoneTlsReport {
  let totalTlsRequests = 0
  let tls13Requests = 0
  let legacyTlsRequests = 0
  let plaintextRequests = 0
  const legacyProtocols: Record<string, number> = {}

  for (const b of buckets) {
    if (!Number.isFinite(b.requests) || b.requests <= 0) continue
    const proto = b.clientSslProtocol.trim()
    if (proto === 'none') {
      plaintextRequests += b.requests
    } else if (proto === 'TLSv1.3') {
      tls13Requests += b.requests
      totalTlsRequests += b.requests
    } else {
      legacyTlsRequests += b.requests
      totalTlsRequests += b.requests
      legacyProtocols[proto] = (legacyProtocols[proto] ?? 0) + b.requests
    }
  }

  return {
    zone,
    totalTlsRequests,
    tls13Requests,
    legacyTlsRequests,
    plaintextRequests,
    legacyProtocols,
    clean: legacyTlsRequests === 0,
  }
}

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/
const LEGACY_PHASEOUT_DEADLINE = '2030-12-31'

export function createLegacyWaiver(input: LegacyWaiverInput): LegacyWaiver {
  const host = input.host.trim()
  const algorithm = input.algorithm.trim()
  const isolationControl = input.isolationControl.trim()
  const owner = input.owner.trim()
  const replacementDeadline = input.replacementDeadline.trim()

  if (!host) throw new Error('LEGACY_WAIVER_INVALID: host required')
  if (!algorithm) throw new Error('LEGACY_WAIVER_INVALID: algorithm required')
  if (!isolationControl) throw new Error('LEGACY_WAIVER_UNISOLATED: isolationControl required')
  if (!owner) throw new Error('LEGACY_WAIVER_INVALID: owner required')
  if (!ISO_DATE_RE.test(replacementDeadline)) {
    throw new Error(`LEGACY_WAIVER_INVALID_DATE: expected YYYY-MM-DD (got ${replacementDeadline})`)
  }
  if (replacementDeadline > LEGACY_PHASEOUT_DEADLINE) {
    throw new Error(
      `LEGACY_WAIVER_DEADLINE_EXCEEDED: ${replacementDeadline} exceeds CNSA 2.0 phase-out ${LEGACY_PHASEOUT_DEADLINE}`,
    )
  }

  const normalized: LegacyWaiverInput = {
    host,
    algorithm,
    isolationControl,
    replacementDeadline,
    owner,
  }
  return {
    ...normalized,
    id: toUuid(canonicalJsonString(normalized)),
    status: 'isolated',
  }
}

export function signCnsa2Dossier(
  privateKey: KeyObject,
  _publicKey: KeyObject,
  input: Cnsa2DossierInput,
): SignedCnsa2Dossier {
  const payload: Cnsa2DossierPayload = {
    schema: 'cnsa2-compliance-dossier:v1',
    generatedAt: input.generatedAt,
    cbomSummary: input.cbomSummary,
    cbomMerkleRoot: input.cbomMerkleRoot,
    weakCryptoSummary: input.weakCryptoSummary,
    waivers: [...input.waivers],
    nvdCveAlerts: [...(input.nvdCveAlerts ?? [])],
  }
  const canonicalJson = canonicalJsonString(payload)
  const canonicalBytes = Buffer.from(canonicalJson, 'utf8')
  const sha384 = sha384Hex(canonicalBytes)
  const signature = cryptoSign(null, canonicalBytes, privateKey)
  return {
    payload,
    canonicalJson,
    sha384,
    algorithm: 'ml-dsa-87',
    signature,
  }
}

export function verifyCnsa2Dossier(
  trustedPublicKey: KeyObject,
  dossier: SignedCnsa2Dossier,
): { valid: boolean; digestMatches: boolean; signatureValid: boolean } {
  try {
    if (dossier.algorithm !== 'ml-dsa-87' || dossier.payload.schema !== 'cnsa2-compliance-dossier:v1') {
      return { valid: false, digestMatches: false, signatureValid: false }
    }
    const recomputedJson = canonicalJsonString(dossier.payload)
    const canonicalMatches = recomputedJson === dossier.canonicalJson
    const recomputedDigest = sha384Hex(recomputedJson)
    const digestMatches = canonicalMatches && constantTimeEqualHex(recomputedDigest, dossier.sha384)
    const signatureValid = cryptoVerify(
      null,
      Buffer.from(recomputedJson, 'utf8'),
      trustedPublicKey,
      dossier.signature,
    )
    return {
      valid: digestMatches && signatureValid,
      digestMatches,
      signatureValid,
    }
  } catch {
    return { valid: false, digestMatches: false, signatureValid: false }
  }
}
