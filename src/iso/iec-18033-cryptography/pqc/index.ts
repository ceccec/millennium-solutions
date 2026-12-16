// PQC — NIST FIPS 203 (ML-KEM), FIPS 204 (ML-DSA), FIPS 205 (SLH-DSA), NIST SP 800-208 (stateful LMS/XMSS),
// hybrid ML-KEM+HKDF-SHA512+AES-256-GCM AEAD, hybrid Ed25519+ML-DSA-65/87 container signing (default ML-DSA-87
// per CNSA 2.0), FIPS 180-4 SHA-384/SHA-512, and 512-bit post-quantum addressing.
//
// HONEST SCOPE. ML-KEM / ML-DSA / SLH-DSA are backed by Node.js / OpenSSL 3.5+ native implementations, while
// SP 800-208 LMS/XMSS verification is pure Node SHA-256 software — never hand-rolled lattice arithmetic, never
// claiming FIPS 140-3 accredited lab or hardware HSM validation. Verified on every run by scripts/crypto-kat.ts.
import {
  createCipheriv,
  createDecipheriv,
  createHash,
  decapsulate,
  encapsulate,
  generateKeyPairSync,
  hkdfSync,
  randomBytes,
  sign as cryptoSign,
  verify as cryptoVerify,
  type KeyObject,
} from 'node:crypto'
import { toUuid } from '../../../0/index.ts'
import { decode, uuidBytes } from '../container/program.ts'
import { hex as toHex, sha512 } from '../hash/sha512.ts'
import { publicKey as edPublicKey, sign as edSign, verify as edVerify } from '../sign/ed25519.ts'

export const PQC_SPEC = {
  kem: {
    'ml-kem-512': { category: 1, publicKeyBytes: 800, ciphertextBytes: 768, sharedKeyBytes: 32, standard: 'FIPS 203 / ISO 18033-2 Amd 2' },
    'ml-kem-768': { category: 3, publicKeyBytes: 1184, ciphertextBytes: 1088, sharedKeyBytes: 32, standard: 'FIPS 203 / ISO 18033-2 Amd 2' },
    'ml-kem-1024': { category: 5, publicKeyBytes: 1568, ciphertextBytes: 1568, sharedKeyBytes: 32, standard: 'FIPS 203 / ISO 18033-2 Amd 2' },
  },
  dsa: {
    'ml-dsa-44': { category: 2, publicKeyBytes: 1312, signatureBytes: 2420, standard: 'FIPS 204' },
    'ml-dsa-65': { category: 3, publicKeyBytes: 1952, signatureBytes: 3309, standard: 'FIPS 204' },
    'ml-dsa-87': { category: 5, publicKeyBytes: 2592, signatureBytes: 4627, standard: 'FIPS 204' },
  },
  slhDsa: {
    'slh-dsa-sha2-128s': { category: 1, publicKeyBytes: 32, signatureBytes: 7856, standard: 'FIPS 205' },
    'slh-dsa-sha2-192s': { category: 3, publicKeyBytes: 48, signatureBytes: 16224, standard: 'FIPS 205' },
    'slh-dsa-sha2-256s': { category: 5, publicKeyBytes: 64, signatureBytes: 29792, standard: 'FIPS 205' },
  },
} as const

export type MlKemVariant = keyof typeof PQC_SPEC.kem
export type MlDsaVariant = keyof typeof PQC_SPEC.dsa
export type SlhDsaVariant = keyof typeof PQC_SPEC.slhDsa

export const CNSA2_PROFILE = {
  kem: 'ml-kem-1024',
  dsa: 'ml-dsa-87',
  slhDsa: 'slh-dsa-sha2-256s',
  firmwareSigning: ['LMS_SHA256_M24_H5', 'XMSS_SHA2_5_256'],
  hashes: ['sha-384', 'sha-512'],
  symmetric: 'aes-256-gcm',
  tlsMinVersion: 'TLSv1.3',
} as const

/** FIPS 180-4 SHA-384 (48 bytes / 384 bits — 192-bit Grover preimage, 128-bit BHT collision floor). */
export function sha384(input: string | Uint8Array): Buffer {
  return createHash('sha384').update(input).digest()
}

export function sha384Hex(input: string | Uint8Array): string {
  return sha384(input).toString('hex')
}

export type MlKemEnvelope = {
  kemCiphertext: Buffer
  iv: Buffer
  ciphertext: Buffer
  authTag: Buffer
  kdf: 'hkdf-sha512'
  cipher: 'aes-256-gcm'
}

export type HybridSignedContainer = {
  uuid: string
  sha512Digest: Uint8Array
  edPublicKey: number[]
  edSignature: number[]
  mlDsaPublicKey: KeyObject
  mlDsaSignature: Buffer
}

const AEAD_INFO = Buffer.from('millennium:pqc-aead:v1')

export function generateMlKemKeyPair(variant: MlKemVariant = 'ml-kem-1024'): { variant: MlKemVariant; publicKey: KeyObject; privateKey: KeyObject } {
  const kp = generateKeyPairSync(variant)
  return { variant, publicKey: kp.publicKey, privateKey: kp.privateKey }
}

export function mlKemEncapsulate(publicKey: KeyObject): { ciphertext: Buffer; sharedKey: Buffer } {
  return encapsulate(publicKey)
}

export function mlKemDecapsulate(privateKey: KeyObject, ciphertext: Uint8Array): Buffer {
  return decapsulate(privateKey, ciphertext)
}

/** Post-quantum authenticated encryption: FIPS 203 ML-KEM + HKDF-SHA512 + AES-256-GCM. */
export function mlKemSeal(publicKey: KeyObject, plaintext: Uint8Array, aad: Uint8Array = Buffer.alloc(0)): MlKemEnvelope {
  const { ciphertext: kemCiphertext, sharedKey } = mlKemEncapsulate(publicKey)
  const iv = randomBytes(12)
  const key = Buffer.from(hkdfSync('sha512', sharedKey, iv, AEAD_INFO, 32))
  const cipher = createCipheriv('aes-256-gcm', key, iv)
  if (aad.length > 0) cipher.setAAD(aad)
  const ciphertext = Buffer.concat([cipher.update(plaintext), cipher.final()])
  const authTag = cipher.getAuthTag()
  return { kemCiphertext, iv, ciphertext, authTag, kdf: 'hkdf-sha512', cipher: 'aes-256-gcm' }
}

/** Open and authenticate an ML-KEM + AES-256-GCM envelope. Throws on any tamper or wrong key. */
export function mlKemOpen(privateKey: KeyObject, envelope: MlKemEnvelope, aad: Uint8Array = Buffer.alloc(0)): Buffer {
  const sharedKey = mlKemDecapsulate(privateKey, envelope.kemCiphertext)
  const key = Buffer.from(hkdfSync('sha512', sharedKey, envelope.iv, AEAD_INFO, 32))
  const decipher = createDecipheriv('aes-256-gcm', key, envelope.iv)
  decipher.setAuthTag(envelope.authTag)
  if (aad.length > 0) decipher.setAAD(aad)
  return Buffer.concat([decipher.update(envelope.ciphertext), decipher.final()])
}

export function generateMlDsaKeyPair(variant: MlDsaVariant = 'ml-dsa-87'): { variant: MlDsaVariant; publicKey: KeyObject; privateKey: KeyObject } {
  const kp = generateKeyPairSync(variant)
  return { variant, publicKey: kp.publicKey, privateKey: kp.privateKey }
}

export function mlDsaSign(privateKey: KeyObject, message: Uint8Array): Buffer {
  return cryptoSign(null, message, privateKey)
}

export function mlDsaVerify(publicKey: KeyObject, message: Uint8Array, signature: Uint8Array): boolean {
  try {
    return cryptoVerify(null, message, publicKey, signature)
  } catch {
    return false
  }
}

export function generateSlhDsaKeyPair(variant: SlhDsaVariant = 'slh-dsa-sha2-256s'): { variant: SlhDsaVariant; publicKey: KeyObject; privateKey: KeyObject } {
  const kp = generateKeyPairSync(variant)
  return { variant, publicKey: kp.publicKey, privateKey: kp.privateKey }
}

export function slhDsaSign(privateKey: KeyObject, message: Uint8Array): Buffer {
  return cryptoSign(null, message, privateKey)
}

export function slhDsaVerify(publicKey: KeyObject, message: Uint8Array, signature: Uint8Array): boolean {
  try {
    return cryptoVerify(null, message, publicKey, signature)
  } catch {
    return false
  }
}

/** Pair the 128-bit content address with a 512-bit FIPS 180-4 SHA-512 digest clearing the 128-bit PQC floor. */
export function pqcAddress(input: string | Uint8Array): {
  uuid: string
  sha512: string
  bits: 512
  preimageGroverBits: 256
  collisionBhtBits: 170
  clearsIso128Floor: true
} {
  const bytes = typeof input === 'string' ? [...Buffer.from(input, 'utf8')] : [...input]
  const digest = sha512(bytes)
  const uuidSeed = typeof input === 'string' ? input : toHex([...input])
  return {
    uuid: toUuid(uuidSeed),
    sha512: toHex(digest),
    bits: 512,
    preimageGroverBits: 256,
    collisionBhtBits: 170,
    clearsIso128Floor: true,
  }
}

/** Hybrid container signature: binds classical Ed25519 (RFC 8032) AND post-quantum ML-DSA-65/87 (FIPS 204; default ML-DSA-87 per CNSA 2.0). */
export function signContainerHybrid(
  edSeed: readonly number[],
  mlDsaPrivateKey: KeyObject,
  mlDsaPublicKey: KeyObject,
  uuid: string,
): HybridSignedContainer {
  const raw = uuidBytes(uuid)
  const sha512Digest = Uint8Array.from(sha512(raw))
  const canonical = new Uint8Array(raw.length + sha512Digest.length)
  canonical.set(raw, 0)
  canonical.set(sha512Digest, raw.length)
  return {
    uuid,
    sha512Digest,
    edPublicKey: edPublicKey(edSeed),
    edSignature: edSign(edSeed, [...canonical]),
    mlDsaPublicKey,
    mlDsaSignature: mlDsaSign(mlDsaPrivateKey, canonical),
  }
}

/** Independent verification of container checksum, SHA-512 digest, Ed25519 signature, and ML-DSA-65/87 signature. */
export function verifyContainerHybrid(s: HybridSignedContainer): {
  intact: boolean
  digestMatches: boolean
  classicalSigned: boolean
  pqcSigned: boolean
  hybridValid: boolean
} {
  let raw: number[]
  let intact = false
  try {
    intact = decode(s.uuid).intact
    raw = uuidBytes(s.uuid)
  } catch {
    return { intact: false, digestMatches: false, classicalSigned: false, pqcSigned: false, hybridValid: false }
  }
  const expectedDigest = sha512(raw)
  const digestMatches = s.sha512Digest.length === expectedDigest.length && expectedDigest.every((b, i) => b === s.sha512Digest[i])
  const canonical = new Uint8Array(raw.length + expectedDigest.length)
  canonical.set(raw, 0)
  canonical.set(expectedDigest, raw.length)
  const classicalSigned = edVerify(s.edPublicKey, [...canonical], s.edSignature)
  const pqcSigned = mlDsaVerify(s.mlDsaPublicKey, canonical, s.mlDsaSignature)
  return {
    intact,
    digestMatches,
    classicalSigned,
    pqcSigned,
    hybridValid: intact && digestMatches && classicalSigned && pqcSigned,
  }
}

export * from './sp800_208.ts'
export * from './cbom.ts'
export * from './akp.ts'
