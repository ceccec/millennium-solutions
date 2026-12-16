// PHYSICAL QPU HANDOFF CONTRACT — exact boundary routing and Clifford+T synthesis costing beyond BSGS m^2.
// Pure data + deterministic helpers (zero fetch, zero runtime assertions) mirroring src/iso/iec-4879-quantum/shor_handoff.lean.
// Note ISO/IEC 4879:2024 §3.4.8 (quantum processor) vs §3.4.22 (quantum simulator): exceeding babySteps^2 routes to
// AWAITING_PHYSICAL_QPU until a live ACCEPTED_HARDWARE run satisfies CHSH > 2 and verified order output.

import { ACCEPTED_HARDWARE, type AcceptedQuantumComputer } from './hardware.ts'

export const BABY_STEP_LIMIT = 2049
export const BABY_STEP_BOUND_SQ = 4_198_401n
export const SHOR_15_BASE_T_COUNT = 91
export const SHOR_15_IQFT_ROTATIONS = [6, 5, 4, 3, 2, 1] as const

export const rossSelingerRzTCount = (precisionBits: number): number => {
  const bits = Math.max(0, Math.floor(precisionBits))
  return 3 * bits + 10
}

export const shor15TotalTCount = (
  precisionBits = 16,
): {
  baseT: number
  iqftRotations: number
  singleQubitRz: number
  rotationSynthesisT: number
  totalT: number
} => {
  const iqftRotations = SHOR_15_IQFT_ROTATIONS.reduce((sum, n) => sum + n, 0)
  const singleQubitRz = 2 * iqftRotations
  const rotationSynthesisT = singleQubitRz * rossSelingerRzTCount(precisionBits)
  return {
    baseT: SHOR_15_BASE_T_COUNT,
    iqftRotations,
    singleQubitRz,
    rotationSynthesisT,
    totalT: SHOR_15_BASE_T_COUNT + rotationSynthesisT,
  }
}

export type OrderHandoffRoute = 'classical_gcd' | 'classical_bsgs' | 'physical_qpu_handoff'

export type PhysicalQpuHandoffSpec =
  | {
      route: 'classical_gcd'
      bound: 'classical_gcd_factor'
      handoffRequired: false
      modulus: string
      base: string
      factor: string
    }
  | {
      route: 'classical_bsgs'
      bound: 'within_bsgs_bound'
      handoffRequired: false
      modulus: string
      base: string
      babyStepLimit: number
      bsgsBoundSq: string
    }
  | {
      route: 'physical_qpu_handoff'
      bound: 'textbook_rsa_beyond_bound'
      targetReduction: 'textbook_shor_reduction'
      handoffRequired: true
      modulus: string
      base: string
      bitLength: number
      beauregardLogicalQubits: number
      schoolbookToffoliTCount: string
      shor15ReferenceSynthesisT: number
      acceptedBackends: readonly AcceptedQuantumComputer[]
      status: 'AWAITING_PHYSICAL_QPU'
    }

const bigintGcd = (a: bigint, b: bigint): bigint => {
  let x = a < 0n ? -a : a
  let y = b < 0n ? -b : b
  while (y !== 0n) {
    const r = x % y
    x = y
    y = r
  }
  return x
}

const bitLengthOf = (n: bigint): number => (n <= 0n ? 0 : n.toString(2).length)

export const evaluateOrderHandoff = (params: {
  modulus: bigint
  base: bigint
  precisionBits?: number
}): PhysicalQpuHandoffSpec => {
  const { modulus, base, precisionBits = 16 } = params
  const reducedBase = ((base % modulus) + modulus) % modulus
  const g = bigintGcd(reducedBase, modulus)
  if (1n < g && g < modulus) {
    return {
      route: 'classical_gcd',
      bound: 'classical_gcd_factor',
      handoffRequired: false,
      modulus: modulus.toString(),
      base: base.toString(),
      factor: g.toString(),
    }
  }
  if (modulus <= BABY_STEP_BOUND_SQ) {
    return {
      route: 'classical_bsgs',
      bound: 'within_bsgs_bound',
      handoffRequired: false,
      modulus: modulus.toString(),
      base: base.toString(),
      babyStepLimit: BABY_STEP_LIMIT,
      bsgsBoundSq: BABY_STEP_BOUND_SQ.toString(),
    }
  }
  const bitLength = bitLengthOf(modulus)
  return {
    route: 'physical_qpu_handoff',
    bound: 'textbook_rsa_beyond_bound',
    targetReduction: 'textbook_shor_reduction',
    handoffRequired: true,
    modulus: modulus.toString(),
    base: base.toString(),
    bitLength,
    beauregardLogicalQubits: 2 * bitLength + 3,
    schoolbookToffoliTCount: (28n * BigInt(bitLength) ** 3n).toString(),
    shor15ReferenceSynthesisT: shor15TotalTCount(precisionBits).totalT,
    acceptedBackends: ACCEPTED_HARDWARE,
    status: 'AWAITING_PHYSICAL_QPU',
  }
}
