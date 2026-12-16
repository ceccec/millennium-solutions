// Action 4 — JWK kty: "AKP" (Algorithm Key Pair) export/import, key rotation, revocation, and public JWKS
// management for FIPS 204 ML-DSA and FIPS 203 ML-KEM keys without exposing private key material.
//
// HONEST SCOPE. Pure Node.js/OpenSSL JWK serialization, rotation certificate signing/verification, and
// in-memory immutable key-ring state transitions — not a network KMS, HSM, or OCSP/CRL responder.
import {
  createPrivateKey,
  createPublicKey,
  sign as cryptoSign,
  verify as cryptoVerify,
  type KeyObject,
  type webcrypto,
} from 'node:crypto'
import { toUuid } from '../../../0/index.ts'

export type AkpAlg = 'ML-DSA-44' | 'ML-DSA-65' | 'ML-DSA-87' | 'ML-KEM-512' | 'ML-KEM-768' | 'ML-KEM-1024'

export type AkpPublicJwk = {
  kty: 'AKP'
  alg: AkpAlg
  pub: string
  kid: string
  use: 'sig' | 'enc'
}

export type AkpPrivateJwk = AkpPublicJwk & {
  priv: string
}

export type AkpKeyStatus = 'active' | 'retired' | 'revoked'

export type AkpRotationCertificate = {
  oldKid: string
  newKid: string
  alg: AkpAlg
  rotatedAt: string
  signature: string
}

export type AkpKeyRecord = {
  jwk: AkpPublicJwk
  status: AkpKeyStatus
  createdAt: string
  rotatedAt?: string
  revokedAt?: string
  revocationReason?: string
  supersededBy?: string
  rotationCertificate?: AkpRotationCertificate
}

export type AkpKeyRing = {
  activeKid: string | null
  keys: Record<string, AkpKeyRecord>
}

const VALID_AKP_ALGS = new Set<string>([
  'ML-DSA-44',
  'ML-DSA-65',
  'ML-DSA-87',
  'ML-KEM-512',
  'ML-KEM-768',
  'ML-KEM-1024',
])

const assertAkpAlg = (alg: unknown): AkpAlg => {
  if (typeof alg !== 'string' || !VALID_AKP_ALGS.has(alg)) {
    throw new Error(`AKP_UNSUPPORTED_ALG: ${String(alg)}`)
  }
  return alg as AkpAlg
}

const akpUseForAlg = (alg: AkpAlg): 'sig' | 'enc' => (alg.startsWith('ML-KEM') ? 'enc' : 'sig')

const akpKidFor = (alg: AkpAlg, pub: string, override?: string): string => {
  if (override !== undefined) {
    const trimmed = override.trim()
    if (!trimmed) throw new Error('AKP_INVALID_KID: empty kid override')
    return trimmed
  }
  return toUuid(`akp:${alg}:${pub}`)
}

const rotationMessage = (oldKid: string, newKid: string, rotatedAt: string): Buffer =>
  Buffer.from(`akp-rotate:v1:${oldKid}->${newKid}:${rotatedAt}`, 'utf8')

export function exportAkpPublicJwk(publicKey: KeyObject, opts?: { kid?: string }): AkpPublicJwk {
  const raw = publicKey.export({ format: 'jwk' }) as Record<string, unknown>
  if (raw.kty !== 'AKP' || typeof raw.pub !== 'string' || !raw.pub) {
    throw new Error(`AKP_INVALID_KEY: expected kty="AKP" with pub string, got kty=${String(raw.kty)}`)
  }
  const alg = assertAkpAlg(raw.alg)
  const pub = raw.pub
  return {
    kty: 'AKP',
    alg,
    pub,
    kid: akpKidFor(alg, pub, opts?.kid),
    use: akpUseForAlg(alg),
  }
}

export function exportAkpPrivateJwk(privateKey: KeyObject, opts?: { kid?: string }): AkpPrivateJwk {
  const raw = privateKey.export({ format: 'jwk' }) as Record<string, unknown>
  if (raw.kty !== 'AKP' || typeof raw.pub !== 'string' || !raw.pub || typeof raw.priv !== 'string' || !raw.priv) {
    throw new Error(`AKP_INVALID_PRIVATE_KEY: expected kty="AKP" with pub and priv strings, got kty=${String(raw.kty)}`)
  }
  const alg = assertAkpAlg(raw.alg)
  const pub = raw.pub
  return {
    kty: 'AKP',
    alg,
    pub,
    priv: raw.priv,
    kid: akpKidFor(alg, pub, opts?.kid),
    use: akpUseForAlg(alg),
  }
}

export function importAkpPublicKey(jwk: AkpPublicJwk): KeyObject {
  if (!jwk || jwk.kty !== 'AKP' || typeof jwk.pub !== 'string' || !jwk.pub) {
    throw new Error('AKP_INVALID_JWK: expected kty="AKP" public JWK')
  }
  const alg = assertAkpAlg(jwk.alg)
  return createPublicKey({
    key: { kty: 'AKP', alg, pub: jwk.pub } as webcrypto.JsonWebKey,
    format: 'jwk',
  })
}

export function importAkpPrivateKey(jwk: AkpPrivateJwk): KeyObject {
  if (!jwk || jwk.kty !== 'AKP' || typeof jwk.pub !== 'string' || !jwk.pub || typeof jwk.priv !== 'string' || !jwk.priv) {
    throw new Error('AKP_INVALID_PRIVATE_JWK: expected kty="AKP" private JWK')
  }
  const alg = assertAkpAlg(jwk.alg)
  return createPrivateKey({
    key: { kty: 'AKP', alg, pub: jwk.pub, priv: jwk.priv } as webcrypto.JsonWebKey,
    format: 'jwk',
  })
}

export function createAkpKeyRing(initialPublicKey: KeyObject, createdAt: string, opts?: { kid?: string }): AkpKeyRing {
  if (!createdAt.trim()) throw new Error('AKP_TIMESTAMP_REQUIRED: createdAt is required')
  const jwk = exportAkpPublicJwk(initialPublicKey, opts)
  return {
    activeKid: jwk.kid,
    keys: {
      [jwk.kid]: {
        jwk,
        status: 'active',
        createdAt,
      },
    },
  }
}

export function verifyAkpRotationCertificate(
  oldJwk: AkpPublicJwk,
  newJwk: AkpPublicJwk,
  cert: AkpRotationCertificate,
): boolean {
  try {
    if (cert.oldKid !== oldJwk.kid || cert.newKid !== newJwk.kid || cert.alg !== oldJwk.alg) return false
    if (!oldJwk.alg.startsWith('ML-DSA')) return false
    const oldPubKey = importAkpPublicKey(oldJwk)
    return cryptoVerify(null, rotationMessage(cert.oldKid, cert.newKid, cert.rotatedAt), oldPubKey, Buffer.from(cert.signature, 'base64url'))
  } catch {
    return false
  }
}

export function rotateAkpKey(
  ring: AkpKeyRing,
  oldPrivateKey: KeyObject,
  newPublicKey: KeyObject,
  rotatedAt: string,
  opts?: { kid?: string },
): AkpKeyRing {
  if (!rotatedAt.trim()) throw new Error('AKP_TIMESTAMP_REQUIRED: rotatedAt is required')
  if (!ring.activeKid) throw new Error('AKP_ROTATION_INVALID_STATE: no active key in ring')
  const oldRecord = ring.keys[ring.activeKid]
  if (!oldRecord || oldRecord.status !== 'active') {
    throw new Error(`AKP_ROTATION_INVALID_STATE: key ${ring.activeKid} is not active (${oldRecord?.status ?? 'missing'})`)
  }
  const exportedPriv = exportAkpPrivateJwk(oldPrivateKey, { kid: oldRecord.jwk.kid })
  if (exportedPriv.alg !== oldRecord.jwk.alg || exportedPriv.pub !== oldRecord.jwk.pub) {
    throw new Error(`AKP_ROTATION_KEY_MISMATCH: provided private key does not match active key ${oldRecord.jwk.kid}`)
  }
  if (!exportedPriv.alg.startsWith('ML-DSA')) {
    throw new Error(`AKP_ROTATION_UNSUPPORTED_SIGNER: ${exportedPriv.alg} cannot sign rotation certificate`)
  }
  const newJwk = exportAkpPublicJwk(newPublicKey, opts)
  if (newJwk.kid in ring.keys) {
    throw new Error(`AKP_ROTATION_DUPLICATE_KID: ${newJwk.kid} already exists in key ring`)
  }
  const msg = rotationMessage(oldRecord.jwk.kid, newJwk.kid, rotatedAt)
  const signature = cryptoSign(null, msg, oldPrivateKey).toString('base64url')
  const rotationCertificate: AkpRotationCertificate = {
    oldKid: oldRecord.jwk.kid,
    newKid: newJwk.kid,
    alg: oldRecord.jwk.alg,
    rotatedAt,
    signature,
  }
  return {
    activeKid: newJwk.kid,
    keys: {
      ...ring.keys,
      [oldRecord.jwk.kid]: {
        ...oldRecord,
        status: 'retired',
        rotatedAt,
        supersededBy: newJwk.kid,
      },
      [newJwk.kid]: {
        jwk: newJwk,
        status: 'active',
        createdAt: rotatedAt,
        rotationCertificate,
      },
    },
  }
}

export function revokeAkpKey(ring: AkpKeyRing, kid: string, reason: string, revokedAt: string): AkpKeyRing {
  if (!reason.trim()) throw new Error('AKP_REVOCATION_REASON_REQUIRED: reason must be non-empty')
  if (!revokedAt.trim()) throw new Error('AKP_TIMESTAMP_REQUIRED: revokedAt is required')
  const existing = ring.keys[kid]
  if (!existing) throw new Error(`AKP_KEY_NOT_FOUND: ${kid}`)
  return {
    activeKid: ring.activeKid === kid ? null : ring.activeKid,
    keys: {
      ...ring.keys,
      [kid]: {
        ...existing,
        status: 'revoked',
        revokedAt,
        revocationReason: reason.trim(),
      },
    },
  }
}

export function verifyWithAkpKeyRing(
  ring: AkpKeyRing,
  kid: string,
  message: Uint8Array,
  signature: Uint8Array,
): { valid: boolean; status: AkpKeyStatus | 'unknown'; reason?: string } {
  const rec = ring.keys[kid]
  if (!rec) return { valid: false, status: 'unknown', reason: 'AKP_KEY_NOT_FOUND' }
  if (rec.status === 'revoked') return { valid: false, status: 'revoked', reason: 'AKP_KEY_REVOKED' }
  try {
    const pubKey = importAkpPublicKey(rec.jwk)
    const valid = cryptoVerify(null, message, pubKey, signature)
    return valid ? { valid: true, status: rec.status } : { valid: false, status: rec.status, reason: 'AKP_SIGNATURE_INVALID' }
  } catch {
    return { valid: false, status: rec.status, reason: 'AKP_SIGNATURE_INVALID' }
  }
}

export function exportAkpJwks(ring: AkpKeyRing): { keys: AkpPublicJwk[] } {
  const keys = Object.keys(ring.keys)
    .sort()
    .map((kid) => ring.keys[kid]!)
    .filter((rec) => rec.status !== 'revoked')
    .map((rec) => ({
      kty: rec.jwk.kty,
      alg: rec.jwk.alg,
      pub: rec.jwk.pub,
      kid: rec.jwk.kid,
      use: rec.jwk.use,
    }))
  return { keys }
}
