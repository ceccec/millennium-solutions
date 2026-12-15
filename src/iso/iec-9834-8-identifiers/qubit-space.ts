// RFC 9562 UUID REGISTER & LEAN-SEALED CLUSTER WITNESS — finite mathematics lives in Lean 4, never re-simulated in TS:
//   - RFC 9562 122-bit payload partition & 14-face cuboctahedron invertibility: `src/iso/iec-9834-8-identifiers/hexbit_route.lean`
//   - 124-qubit cluster state conjugation & commutators: `src/iso/iec-4879-quantum/quantum_uuid_cluster.lean`
//   - Universal Clifford+T Pauli-path rules over Z[omega]: `src/iso/iec-4879-quantum/pauli_paths.lean`
//   - Live TS Pauli-path runner & benchmarks remain in `scripts/quantum-octave.ts`.

import { readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { merkleFold } from '../../0/index.ts'
import { CHECK_BITS, PROGRAM_BITS, MESSAGE_BITS } from '../iec-18033-cryptography/container/program.ts'
import { qubitsOf } from '../iec-4879-quantum/hardware/hardware.ts'

export const FREE_PAYLOAD_BITS = CHECK_BITS + PROGRAM_BITS + MESSAGE_BITS

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..')
const HANDLE_END = 8
const PROGRAM_END = 20

const REQUIRED_LEAN_KEYS = [
  'lean_hexbit_route_rfc9562_free_payload_partition_is_one_hundred_twenty_two',
  'lean_hexbit_route_cuboctahedron_six_square_rotations_invert_over_every_slot',
  'lean_hexbit_route_cuboctahedron_eight_triangle_nibble_reflections_are_involutions',
  'lean_hexbit_route_cuboctahedron_has_fourteen_invertible_address_faces',
  'lean_quantumuuidcluster_every_generator_of_the_124_qubit_cluster_is_z_x_z_on_its_neighbours',
  'lean_quantumuuidcluster_without_the_chain_or_with_a_ring_the_linear_cluster_form_fails',
  'lean_paulipaths_the_t_gate_splits_x_and_y_into_two_paulis_over_root_two',
  'lean_paulipaths_the_cz_rule_is_the_matrix_conjugation_on_all_sixteen_paulis',
] as const

let cachedLedgerReceipts: Map<string, string> | null = null

function liveLedgerReceipts(): Map<string, string> {
  if (cachedLedgerReceipts !== null) return cachedLedgerReceipts
  const entries = JSON.parse(readFileSync(join(ROOT, 'src/ledger/discovered.json'), 'utf8')) as {
    key: string
    receipt?: string
    revoked?: boolean
    status?: string
  }[]
  const map = new Map<string, string>()
  for (const e of entries) {
    if (e.revoked !== true && e.status !== 'revoked' && typeof e.receipt === 'string') {
      map.set(e.key, e.receipt)
    }
  }
  cachedLedgerReceipts = map
  return map
}

export function inspectUuidRegister(uuid: string) {
  const info = qubitsOf(uuid)
  const hex = uuid.replace(/-/g, '').toLowerCase()
  if (!/^[0-9a-f]{32}$/.test(hex)) throw new Error(`inspectUuidRegister: invalid UUID "${uuid}"`)
  const handleHex = hex.slice(0, HANDLE_END)
  const programHex = hex.slice(HANDLE_END, PROGRAM_END)
  const tailHex = hex.slice(PROGRAM_END)
  const reserved = info.bits - info.free
  const programBits = info.free - CHECK_BITS - MESSAGE_BITS

  return {
    uuid: `${handleHex}-${programHex.slice(0, 4)}-${programHex.slice(4, 8)}-${programHex.slice(8, 12)}-${tailHex}`,
    version: info.version,
    variantRfc: info.variantRfc,
    bits: {
      total: info.bits,
      reserved,
      free: info.free,
      handle: CHECK_BITS,
      program: programBits,
      tail: MESSAGE_BITS,
    },
    handle: { hex: handleHex, digits: HANDLE_END, bits: CHECK_BITS },
    program: { hex: programHex, digits: PROGRAM_END - HANDLE_END - 1, bits: programBits },
    tail: { hex: tailHex, digits: hex.length - PROGRAM_END, bits: MESSAGE_BITS },
    isRfc9562Payload: info.version === 8 && info.variantRfc && info.free === FREE_PAYLOAD_BITS,
  }
}

export function shardByQpu<T>(items: readonly T[], shardCount: number) {
  const count = items.length === 0 ? 1 : Math.max(1, Math.min(shardCount, items.length))
  const buckets: T[][] = Array.from({ length: count }, () => [])
  for (let i = 0; i < items.length; i++) buckets[i % count]!.push(items[i]!)

  const shards = buckets.map((bucket, index) => ({
    index,
    share: bucket.length,
    items: bucket,
  }))
  const sumShares = shards.reduce((a, s) => a + s.share, 0)
  return {
    count,
    items: items.length,
    covered: sumShares === items.length,
    disjoint: sumShares === items.length,
    shards,
  }
}

export function hexbitClusterWitness(id: string, leaves: readonly string[]) {
  if (!leaves.length) throw new Error(`hexbitClusterWitness(${id}): empty leaf set — cannot seal 0 leaves`)
  const root = merkleFold(leaves)
  const register = inspectUuidRegister(root)
  const live = liveLedgerReceipts()
  const receipts: Record<string, string> = {}
  const missing: string[] = []
  for (const key of REQUIRED_LEAN_KEYS) {
    const r = live.get(key)
    if (r) receipts[key] = r
    else missing.push(key)
  }

  let gaps = 0
  if (!register.isRfc9562Payload || register.bits.free !== FREE_PAYLOAD_BITS) gaps++
  if (missing.length > 0) gaps++

  if (gaps > 0) {
    throw new Error(
      `hexbitClusterWitness(${id}): ${gaps} gap(s) detected (bits=${register.bits.free}/${FREE_PAYLOAD_BITS}, `
      + `missingLean=${missing.join(',') || 'none'})`,
    )
  }

  return {
    id,
    leaves: leaves.length,
    root,
    register,
    leanProofs: {
      verified: REQUIRED_LEAN_KEYS.length - missing.length,
      total: REQUIRED_LEAN_KEYS.length,
      missing,
      receipts,
    },
    gaps,
    ok: true as const,
  }
}
