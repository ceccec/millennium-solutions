// NIST SP 800-208 stateful hash-based signatures: LMS (RFC 8554 / RFC 9858 SHA-256/192) and XMSS (RFC 8391),
// strict monotonic OTS index state tracking, and dual address-and-digest firmware artifact tamper verification.
//
// HONEST SCOPE. Pure software implementation backed by Node.js SHA-256 / SHA-384 / SHA-512 — never claiming
// FIPS 140-3 accredited lab validation or hardware HSM key storage. Stateful index monotonicity here guards an
// in-memory signer instance; production firmware roots must persist monotonic indices in non-volatile HSM state.
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto'
import { toUuid } from '../../../0/index.ts'

export const SP800_208_SPEC = {
  lms: {
    LMS_SHA256_M24_H5: {
      lmsType: 0x0000000a,
      lmotsType: 0x00000008,
      m: 24,
      n: 24,
      w: 8,
      h: 5,
      p: 26,
      ls: 0,
      maxSignatures: 32,
      standard: 'NIST SP 800-208 / RFC 9858 (CNSA 2.0 SHA-256/192)',
    },
    LMS_SHA256_M32_H5: {
      lmsType: 0x00000005,
      lmotsType: 0x00000004,
      m: 32,
      n: 32,
      w: 8,
      h: 5,
      p: 34,
      ls: 0,
      maxSignatures: 32,
      standard: 'RFC 8554 / NIST SP 800-208 (SHA-256/256)',
    },
  },
  xmss: {
    XMSS_SHA2_5_256: {
      n: 32,
      w: 16,
      h: 5,
      len1: 64,
      len2: 3,
      len: 67,
      maxSignatures: 32,
      standard: 'RFC 8391 / NIST SP 800-208 (SHA-256, H=5)',
    },
  },
} as const

export type LmsVariant = keyof typeof SP800_208_SPEC.lms
export type XmssVariant = keyof typeof SP800_208_SPEC.xmss

export type LmsPublicKey = {
  scheme: 'lms'
  variant: LmsVariant
  lmsType: number
  lmotsType: number
  I: Uint8Array
  root: Uint8Array
}

export type LmsSignature = {
  scheme: 'lms'
  variant: LmsVariant
  lmsType: number
  lmotsType: number
  q: number
  C: Uint8Array
  otsY: Uint8Array[]
  authPath: Uint8Array[]
}

export type XmssPublicKey = {
  scheme: 'xmss'
  variant: XmssVariant
  pubSeed: Uint8Array
  root: Uint8Array
}

export type XmssSignature = {
  scheme: 'xmss'
  variant: XmssVariant
  idx: number
  r: Uint8Array
  wotsSig: Uint8Array[]
  authPath: Uint8Array[]
}

export type Sp800208PublicKey = LmsPublicKey | XmssPublicKey
export type Sp800208Signature = LmsSignature | XmssSignature

export interface Sp800208Signer<
  TPublic extends Sp800208PublicKey = Sp800208PublicKey,
  TSig extends Sp800208Signature = Sp800208Signature,
> {
  readonly scheme: TPublic['scheme']
  readonly publicKey: TPublic
  readonly remaining: () => number
  readonly nextIndex: () => number
  sign: (message: string | Uint8Array, explicitIndex?: number, nonce?: Uint8Array) => TSig
}

export type SealedFirmwareArtifact = {
  artifactName: string
  address: string
  sha384: string
  sha512: string
  manifest: string
  publicKey: Sp800208PublicKey
  signature: Sp800208Signature
}

export type ArtifactTamperStatus = 'authentic' | 'modified' | 'forged'

export type ArtifactTamperResult = {
  status: ArtifactTamperStatus
  addressMatches: boolean
  sha384Matches: boolean
  sha512Matches: boolean
  signatureValid: boolean
}

const D_PBLC = 0x8080
const D_MESG = 0x8181
const D_LEAF = 0x8282
const D_INTR = 0x8383

function asBytes(input: string | Uint8Array): Uint8Array {
  return typeof input === 'string' ? Buffer.from(input, 'utf8') : Uint8Array.from(input)
}

function u8(val: number): Uint8Array {
  return Uint8Array.of(val & 0xff)
}

function u16be(val: number): Uint8Array {
  return Uint8Array.of((val >>> 8) & 0xff, val & 0xff)
}

function u32be(val: number): Uint8Array {
  return Uint8Array.of((val >>> 24) & 0xff, (val >>> 16) & 0xff, (val >>> 8) & 0xff, val & 0xff)
}

function sha256Trunc(parts: readonly Uint8Array[], outLen: number): Uint8Array {
  const h = createHash('sha256')
  for (const p of parts) h.update(p)
  const full = h.digest()
  return outLen === full.length ? Uint8Array.from(full) : Uint8Array.from(full.subarray(0, outLen))
}

function constantTimeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false
  return timingSafeEqual(a, b)
}

function concatBytes(parts: readonly Uint8Array[]): Uint8Array {
  const total = parts.reduce((acc, p) => acc + p.length, 0)
  const out = new Uint8Array(total)
  let off = 0
  for (const p of parts) {
    out.set(p, off)
    off += p.length
  }
  return out
}

// ── LMS / LM-OTS (RFC 8554 & NIST SP 800-208 SHA-256/192) ─────────────────────────────────────────────────

function lmsChecksumCoeffs(Q: Uint8Array, p: number, ls: number): Uint8Array {
  let sum = 0
  for (let i = 0; i < Q.length; i++) sum += 255 - Q[i]!
  const shifted = (sum << ls) & 0xffff
  const out = new Uint8Array(p)
  out.set(Q, 0)
  out[Q.length] = (shifted >>> 8) & 0xff
  out[Q.length + 1] = shifted & 0xff
  return out
}

function lmsOtsPrivateElement(
  I: Uint8Array,
  q: number,
  i: number,
  seed: Uint8Array,
  n: number,
): Uint8Array {
  return sha256Trunc([I, u32be(q), u16be(i), u8(0xff), seed], n)
}

function lmsOtsChainStep(
  I: Uint8Array,
  q: number,
  i: number,
  startStep: number,
  endStep: number,
  init: Uint8Array,
  n: number,
): Uint8Array {
  let tmp: Uint8Array = Uint8Array.from(init)
  const qBytes = u32be(q)
  const iBytes = u16be(i)
  for (let j = startStep; j < endStep; j++) {
    tmp = sha256Trunc([I, qBytes, iBytes, u8(j), tmp], n)
  }
  return tmp
}

export function createLmsSigner(
  variant: LmsVariant = 'LMS_SHA256_M24_H5',
  opts?: { seed?: Uint8Array; I?: Uint8Array },
): Sp800208Signer<LmsPublicKey, LmsSignature> {
  const spec = SP800_208_SPEC.lms[variant]
  const seed = opts?.seed ? Uint8Array.from(opts.seed) : Uint8Array.from(randomBytes(32))
  const I = opts?.I ? Uint8Array.from(opts.I) : Uint8Array.from(randomBytes(16))
  if (I.length !== 16) {
    throw new Error(`LMS tree identifier I must be 16 bytes (got ${I.length})`)
  }

  const leafCount = spec.maxSignatures
  const treeNodes: Uint8Array[] = new Array(2 * leafCount)
  const dLeaf = u16be(D_LEAF)
  const dIntr = u16be(D_INTR)
  const dPblc = u16be(D_PBLC)

  for (let q = 0; q < leafCount; q++) {
    const pubElements: Uint8Array[] = new Array(spec.p)
    for (let i = 0; i < spec.p; i++) {
      const x = lmsOtsPrivateElement(I, q, i, seed, spec.n)
      pubElements[i] = lmsOtsChainStep(I, q, i, 0, 255, x, spec.n)
    }
    const K = sha256Trunc([I, u32be(q), dPblc, ...pubElements], spec.n)
    const leafNode = leafCount + q
    treeNodes[leafNode] = sha256Trunc([I, u32be(leafNode), dLeaf, K], spec.m)
  }

  for (let r = leafCount - 1; r >= 1; r--) {
    treeNodes[r] = sha256Trunc([I, u32be(r), dIntr, treeNodes[2 * r]!, treeNodes[2 * r + 1]!], spec.m)
  }

  const publicKey: LmsPublicKey = {
    scheme: 'lms',
    variant,
    lmsType: spec.lmsType,
    lmotsType: spec.lmotsType,
    I,
    root: treeNodes[1]!,
  }

  let cursor = 0
  const spent = new Set<number>()

  return {
    scheme: 'lms',
    publicKey,
    remaining: () => leafCount - cursor,
    nextIndex: () => cursor,
    sign(message, explicitIndex, nonce) {
      if (cursor >= leafCount) {
        throw new Error(`SP800_208_STATE_EXHAUSTED: all ${leafCount} ${variant} leaves consumed`)
      }
      const q = explicitIndex === undefined ? cursor : explicitIndex
      if (!Number.isInteger(q) || q < 0 || q >= leafCount) {
        throw new Error(`SP800_208_STATE_EXHAUSTED: leaf index ${q} outside [0, ${leafCount})`)
      }
      if (q < cursor || spent.has(q)) {
        throw new Error(`SP800_208_STATE_REUSE: leaf index ${q} already spent (cursor=${cursor})`)
      }
      // Advance monotonic state BEFORE emitting one-time signature material.
      cursor = q + 1
      spent.add(q)

      const C = nonce ? Uint8Array.from(nonce) : Uint8Array.from(randomBytes(spec.n))
      if (C.length !== spec.n) {
        throw new Error(`LMS nonce C must be ${spec.n} bytes (got ${C.length})`)
      }
      const msgBytes = asBytes(message)
      const Q = sha256Trunc([I, u32be(q), u16be(D_MESG), C, msgBytes], spec.n)
      const V = lmsChecksumCoeffs(Q, spec.p, spec.ls)
      const otsY: Uint8Array[] = new Array(spec.p)
      for (let i = 0; i < spec.p; i++) {
        const x = lmsOtsPrivateElement(I, q, i, seed, spec.n)
        otsY[i] = lmsOtsChainStep(I, q, i, 0, V[i]!, x, spec.n)
      }

      const authPath: Uint8Array[] = []
      let node = leafCount + q
      for (let level = 0; level < spec.h; level++) {
        authPath.push(treeNodes[node ^ 1]!)
        node >>= 1
      }

      return {
        scheme: 'lms',
        variant,
        lmsType: spec.lmsType,
        lmotsType: spec.lmotsType,
        q,
        C,
        otsY,
        authPath,
      }
    },
  }
}

export function lmsVerify(publicKey: LmsPublicKey, message: string | Uint8Array, signature: LmsSignature): boolean {
  try {
    if (publicKey.scheme !== 'lms' || signature.scheme !== 'lms') return false
    if (publicKey.variant !== signature.variant) return false
    const spec = SP800_208_SPEC.lms[publicKey.variant]
    if (!spec) return false
    if (signature.lmsType !== spec.lmsType || signature.lmotsType !== spec.lmotsType) return false
    if (publicKey.lmsType !== spec.lmsType || publicKey.lmotsType !== spec.lmotsType) return false
    if (publicKey.I.length !== 16 || publicKey.root.length !== spec.m) return false
    if (!Number.isInteger(signature.q) || signature.q < 0 || signature.q >= spec.maxSignatures) return false
    if (signature.C.length !== spec.n || signature.otsY.length !== spec.p || signature.authPath.length !== spec.h) {
      return false
    }

    const msgBytes = asBytes(message)
    const Q = sha256Trunc([publicKey.I, u32be(signature.q), u16be(D_MESG), signature.C, msgBytes], spec.n)
    const V = lmsChecksumCoeffs(Q, spec.p, spec.ls)
    const z: Uint8Array[] = new Array(spec.p)
    for (let i = 0; i < spec.p; i++) {
      const yi = signature.otsY[i]
      if (!yi || yi.length !== spec.n) return false
      z[i] = lmsOtsChainStep(publicKey.I, signature.q, i, V[i]!, 255, yi, spec.n)
    }

    const Kc = sha256Trunc([publicKey.I, u32be(signature.q), u16be(D_PBLC), ...z], spec.n)
    const leafCount = spec.maxSignatures
    let nodeNum = leafCount + signature.q
    let tmp = sha256Trunc([publicKey.I, u32be(nodeNum), u16be(D_LEAF), Kc], spec.m)
    const dIntr = u16be(D_INTR)

    for (let level = 0; level < spec.h; level++) {
      const sibling = signature.authPath[level]
      if (!sibling || sibling.length !== spec.m) return false
      const parent = nodeNum >> 1
      const isRight = (nodeNum & 1) === 1
      tmp = sha256Trunc(
        isRight ? [publicKey.I, u32be(parent), dIntr, sibling, tmp] : [publicKey.I, u32be(parent), dIntr, tmp, sibling],
        spec.m,
      )
      nodeNum = parent
    }

    return constantTimeEqual(tmp, publicKey.root)
  } catch {
    return false
  }
}

// ── XMSS / WOTS+ (RFC 8391 & NIST SP 800-208, SHA-256 H=5) ─────────────────────────────────────────────────

function paddingId(id: number, n = 32): Uint8Array {
  const out = new Uint8Array(n)
  out[n - 1] = id & 0xff
  return out
}

function makeAdrs(): Uint8Array {
  return new Uint8Array(32)
}

function setAdrsWord(adrs: Uint8Array, wordIdx: number, val: number): void {
  const off = wordIdx * 4
  adrs[off] = (val >>> 24) & 0xff
  adrs[off + 1] = (val >>> 16) & 0xff
  adrs[off + 2] = (val >>> 8) & 0xff
  adrs[off + 3] = val & 0xff
}

function cloneAdrs(adrs: Uint8Array): Uint8Array {
  return Uint8Array.from(adrs)
}

function xmssPrf(key: Uint8Array, input: Uint8Array): Uint8Array {
  return sha256Trunc([paddingId(3), key, input], 32)
}

function xmssF(pubSeed: Uint8Array, x: Uint8Array, adrs: Uint8Array): Uint8Array {
  const a0 = cloneAdrs(adrs)
  setAdrsWord(a0, 7, 0)
  const key = xmssPrf(pubSeed, a0)
  const a1 = cloneAdrs(adrs)
  setAdrsWord(a1, 7, 1)
  const bm = xmssPrf(pubSeed, a1)
  const masked = new Uint8Array(32)
  for (let i = 0; i < 32; i++) masked[i] = x[i]! ^ bm[i]!
  return sha256Trunc([paddingId(0), key, masked], 32)
}

function xmssRandHash(pubSeed: Uint8Array, left: Uint8Array, right: Uint8Array, adrs: Uint8Array): Uint8Array {
  const a0 = cloneAdrs(adrs)
  setAdrsWord(a0, 7, 0)
  const key = xmssPrf(pubSeed, a0)
  const a1 = cloneAdrs(adrs)
  setAdrsWord(a1, 7, 1)
  const bm0 = xmssPrf(pubSeed, a1)
  const a2 = cloneAdrs(adrs)
  setAdrsWord(a2, 7, 2)
  const bm1 = xmssPrf(pubSeed, a2)
  const masked = new Uint8Array(64)
  for (let i = 0; i < 32; i++) {
    masked[i] = left[i]! ^ bm0[i]!
    masked[32 + i] = right[i]! ^ bm1[i]!
  }
  return sha256Trunc([paddingId(1), key, masked], 32)
}

function xmssHMsg(r: Uint8Array, root: Uint8Array, idx: number, message: Uint8Array): Uint8Array {
  return sha256Trunc([paddingId(2), r, root, paddingId(idx), message], 32)
}

function xmssDigestSteps(digest: Uint8Array): number[] {
  const digits: number[] = []
  for (let i = 0; i < digest.length; i++) {
    const b = digest[i]!
    digits.push((b >>> 4) & 0x0f, b & 0x0f)
  }
  let csum = 0
  for (const d of digits) csum += 15 - d
  digits.push((csum >>> 8) & 0x0f, (csum >>> 4) & 0x0f, csum & 0x0f)
  return digits
}

function wotsChain(pubSeed: Uint8Array, init: Uint8Array, start: number, steps: number, adrs: Uint8Array): Uint8Array {
  let tmp: Uint8Array = Uint8Array.from(init)
  const local = cloneAdrs(adrs)
  for (let i = start; i < start + steps; i++) {
    setAdrsWord(local, 6, i)
    tmp = xmssF(pubSeed, tmp, local)
  }
  return tmp
}

function wotsLeafFromPk(pubSeed: Uint8Array, pk: readonly Uint8Array[], otsIdx: number): Uint8Array {
  const nodes: Uint8Array[] = pk.map((el) => Uint8Array.from(el))
  const adrs = makeAdrs()
  setAdrsWord(adrs, 3, 1) // L-tree address
  setAdrsWord(adrs, 4, otsIdx)
  let len = nodes.length
  let height = 0
  while (len > 1) {
    setAdrsWord(adrs, 5, height)
    const pairs = Math.floor(len / 2)
    for (let i = 0; i < pairs; i++) {
      setAdrsWord(adrs, 6, i)
      nodes[i] = xmssRandHash(pubSeed, nodes[2 * i]!, nodes[2 * i + 1]!, adrs)
    }
    if (len % 2 === 1) {
      nodes[pairs] = nodes[len - 1]!
      len = pairs + 1
    } else {
      len = pairs
    }
    height++
  }
  return nodes[0]!
}

function wotsSecretElement(seed: Uint8Array, pubSeed: Uint8Array, otsIdx: number, chainIdx: number): Uint8Array {
  const adrs = makeAdrs()
  setAdrsWord(adrs, 4, otsIdx)
  setAdrsWord(adrs, 5, chainIdx)
  return xmssPrf(seed, concatBytes([pubSeed, adrs]))
}

export function createXmssSigner(opts?: {
  seed?: Uint8Array
  pubSeed?: Uint8Array
}): Sp800208Signer<XmssPublicKey, XmssSignature> {
  const spec = SP800_208_SPEC.xmss.XMSS_SHA2_5_256
  const seed = opts?.seed ? Uint8Array.from(opts.seed) : Uint8Array.from(randomBytes(32))
  const pubSeed = opts?.pubSeed ? Uint8Array.from(opts.pubSeed) : Uint8Array.from(randomBytes(32))
  if (seed.length !== 32 || pubSeed.length !== 32) {
    throw new Error('XMSS seeds must be 32 bytes')
  }

  const leafCount = spec.maxSignatures
  const levels: Uint8Array[][] = [new Array(leafCount)]
  const adrs = makeAdrs()
  setAdrsWord(adrs, 3, 0)

  for (let idx = 0; idx < leafCount; idx++) {
    setAdrsWord(adrs, 4, idx)
    const pk: Uint8Array[] = new Array(spec.len)
    for (let i = 0; i < spec.len; i++) {
      setAdrsWord(adrs, 5, i)
      const sk = wotsSecretElement(seed, pubSeed, idx, i)
      pk[i] = wotsChain(pubSeed, sk, 0, spec.w - 1, adrs)
    }
    levels[0]![idx] = wotsLeafFromPk(pubSeed, pk, idx)
  }

  const hashTreeAdrs = makeAdrs()
  setAdrsWord(hashTreeAdrs, 3, 2)
  for (let h = 0; h < spec.h; h++) {
    setAdrsWord(hashTreeAdrs, 5, h)
    const cur = levels[h]!
    const next: Uint8Array[] = new Array(cur.length / 2)
    for (let k = 0; k < next.length; k++) {
      setAdrsWord(hashTreeAdrs, 6, k)
      next[k] = xmssRandHash(pubSeed, cur[2 * k]!, cur[2 * k + 1]!, hashTreeAdrs)
    }
    levels.push(next)
  }

  const publicKey: XmssPublicKey = {
    scheme: 'xmss',
    variant: 'XMSS_SHA2_5_256',
    pubSeed,
    root: levels[spec.h]![0]!,
  }

  let cursor = 0
  const spent = new Set<number>()

  return {
    scheme: 'xmss',
    publicKey,
    remaining: () => leafCount - cursor,
    nextIndex: () => cursor,
    sign(message, explicitIndex, nonce) {
      if (cursor >= leafCount) {
        throw new Error(`SP800_208_STATE_EXHAUSTED: all ${leafCount} XMSS leaves consumed`)
      }
      const idx = explicitIndex === undefined ? cursor : explicitIndex
      if (!Number.isInteger(idx) || idx < 0 || idx >= leafCount) {
        throw new Error(`SP800_208_STATE_EXHAUSTED: leaf index ${idx} outside [0, ${leafCount})`)
      }
      if (idx < cursor || spent.has(idx)) {
        throw new Error(`SP800_208_STATE_REUSE: leaf index ${idx} already spent (cursor=${cursor})`)
      }
      cursor = idx + 1
      spent.add(idx)

      const r = nonce ? Uint8Array.from(nonce) : Uint8Array.from(randomBytes(32))
      if (r.length !== 32) {
        throw new Error(`XMSS randomization r must be 32 bytes (got ${r.length})`)
      }
      const digest = xmssHMsg(r, publicKey.root, idx, asBytes(message))
      const steps = xmssDigestSteps(digest)

      const otsAdrs = makeAdrs()
      setAdrsWord(otsAdrs, 3, 0)
      setAdrsWord(otsAdrs, 4, idx)
      const wotsSig: Uint8Array[] = new Array(spec.len)
      for (let i = 0; i < spec.len; i++) {
        setAdrsWord(otsAdrs, 5, i)
        const sk = wotsSecretElement(seed, pubSeed, idx, i)
        wotsSig[i] = wotsChain(pubSeed, sk, 0, steps[i]!, otsAdrs)
      }

      const authPath: Uint8Array[] = []
      for (let h = 0; h < spec.h; h++) {
        authPath.push(levels[h]![(idx >>> h) ^ 1]!)
      }

      return {
        scheme: 'xmss',
        variant: 'XMSS_SHA2_5_256',
        idx,
        r,
        wotsSig,
        authPath,
      }
    },
  }
}

export function xmssVerify(publicKey: XmssPublicKey, message: string | Uint8Array, signature: XmssSignature): boolean {
  try {
    if (publicKey.scheme !== 'xmss' || signature.scheme !== 'xmss') return false
    const spec = SP800_208_SPEC.xmss.XMSS_SHA2_5_256
    if (publicKey.variant !== 'XMSS_SHA2_5_256' || signature.variant !== 'XMSS_SHA2_5_256') return false
    if (publicKey.pubSeed.length !== 32 || publicKey.root.length !== 32) return false
    if (!Number.isInteger(signature.idx) || signature.idx < 0 || signature.idx >= spec.maxSignatures) return false
    if (signature.r.length !== 32 || signature.wotsSig.length !== spec.len || signature.authPath.length !== spec.h) {
      return false
    }

    const digest = xmssHMsg(signature.r, publicKey.root, signature.idx, asBytes(message))
    const steps = xmssDigestSteps(digest)
    const otsAdrs = makeAdrs()
    setAdrsWord(otsAdrs, 3, 0)
    setAdrsWord(otsAdrs, 4, signature.idx)

    const pk: Uint8Array[] = new Array(spec.len)
    for (let i = 0; i < spec.len; i++) {
      const s = signature.wotsSig[i]
      if (!s || s.length !== 32) return false
      setAdrsWord(otsAdrs, 5, i)
      const step = steps[i]!
      pk[i] = wotsChain(publicKey.pubSeed, s, step, spec.w - 1 - step, otsAdrs)
    }

    let node = wotsLeafFromPk(publicKey.pubSeed, pk, signature.idx)
    const treeAdrs = makeAdrs()
    setAdrsWord(treeAdrs, 3, 2)
    for (let h = 0; h < spec.h; h++) {
      const sibling = signature.authPath[h]
      if (!sibling || sibling.length !== 32) return false
      setAdrsWord(treeAdrs, 5, h)
      setAdrsWord(treeAdrs, 6, signature.idx >>> (h + 1))
      const isRight = ((signature.idx >>> h) & 1) === 1
      node = isRight
        ? xmssRandHash(publicKey.pubSeed, sibling, node, treeAdrs)
        : xmssRandHash(publicKey.pubSeed, node, sibling, treeAdrs)
    }

    return constantTimeEqual(node, publicKey.root)
  } catch {
    return false
  }
}

export function sp800208Verify(
  publicKey: Sp800208PublicKey,
  message: string | Uint8Array,
  signature: Sp800208Signature,
): boolean {
  if (publicKey.scheme === 'lms' && signature.scheme === 'lms') {
    return lmsVerify(publicKey, message, signature)
  }
  if (publicKey.scheme === 'xmss' && signature.scheme === 'xmss') {
    return xmssVerify(publicKey, message, signature)
  }
  return false
}

// ── Firmware & Software Artifact Sealing + Tamper Classification ─────────────────────────────────────────

function artifactDigests(artifactName: string, payload: string | Uint8Array): {
  address: string
  sha384: string
  sha512: string
} {
  const bytes = asBytes(payload)
  const sha384 = createHash('sha384').update(bytes).digest('hex')
  const sha512 = createHash('sha512').update(bytes).digest('hex')
  const address = toUuid(`${artifactName}:${sha512}`)
  return { address, sha384, sha512 }
}

export function sealFirmwareArtifact<
  TPublic extends Sp800208PublicKey,
  TSig extends Sp800208Signature,
>(
  signer: Sp800208Signer<TPublic, TSig>,
  artifactName: string,
  payload: string | Uint8Array,
  opts?: { explicitIndex?: number; nonce?: Uint8Array },
): SealedFirmwareArtifact {
  const { address, sha384, sha512 } = artifactDigests(artifactName, payload)
  const manifest = `sp800-208:artifact:v1:${artifactName}:${address}:${sha384}:${sha512}`
  const signature = signer.sign(manifest, opts?.explicitIndex, opts?.nonce)
  return {
    artifactName,
    address,
    sha384,
    sha512,
    manifest,
    publicKey: signer.publicKey,
    signature,
  }
}

/** Dual address-and-digest verification distinguishing authentic, modified payload, and forged signature. */
export function verifyArtifactTamper(
  trustedPublicKey: Sp800208PublicKey,
  bundle: SealedFirmwareArtifact,
  candidatePayload: string | Uint8Array,
): ArtifactTamperResult {
  const actual = artifactDigests(bundle.artifactName, candidatePayload)
  const addressMatches = actual.address === bundle.address
  const sha384Matches = actual.sha384 === bundle.sha384
  const sha512Matches = actual.sha512 === bundle.sha512
  const payloadIntact = addressMatches && sha384Matches && sha512Matches
  const expectedManifest = `sp800-208:artifact:v1:${bundle.artifactName}:${actual.address}:${actual.sha384}:${actual.sha512}`
  const signatureValid = sp800208Verify(trustedPublicKey, expectedManifest, bundle.signature)

  if (!payloadIntact) {
    return { status: 'modified', addressMatches, sha384Matches, sha512Matches, signatureValid }
  }
  if (!signatureValid) {
    return { status: 'forged', addressMatches, sha384Matches, sha512Matches, signatureValid }
  }
  return { status: 'authentic', addressMatches, sha384Matches, sha512Matches, signatureValid }
}
