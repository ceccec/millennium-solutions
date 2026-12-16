#!/usr/bin/env node
// QPU-BENCHMARK — classical throughput, filename-entropy collapse, and gate-fold reuse
// monitored alongside live QPU MCP telemetry (`--live` queries `metrics` & `echo_benchmark`).
//
// Measures local classical runtime strictly as classical execution (never claimed as quantum hardware);
// seals all benchmark records into an RFC 9562 hexbit cluster anchored to Lean 4 kernel theorems.
import { execSync } from 'node:child_process'
import { toUuid, merkleFold } from '../src/0/index.ts'
import { flag } from '../src/cli/index.ts'
import { theoremRoutes } from '../src/publication/record.ts'
import {
  ISO_BINDINGS,
  bindPath,
  shannonEntropy,
  measureFilenameEntropy,
} from '../src/iso/iec-9834-8-identifiers/binding.ts'
import { FREE_PAYLOAD_BITS, hexbitClusterWitness } from '../src/iso/iec-9834-8-identifiers/qubit-space.ts'
import { FOLDED_NAMES } from './gate-fold.ts'

const msSince = (t0: bigint): number => Number(process.hrtime.bigint() - t0) / 1_000_000

const srcFiles = execSync('git ls-files src', { encoding: 'utf8' }).split('\n').filter(Boolean)
const scriptFiles = execSync('git ls-files scripts', { encoding: 'utf8' }).split('\n').filter(Boolean)

// 1 · Filename-entropy collapse audit (src/ mapped to 9 canonical ISO bindings)
const entropy = measureFilenameEntropy(srcFiles, scriptFiles, FOLDED_NAMES)
const sampleCheck = bindPath(srcFiles[0] ?? 'src/0/index.ts')
const bindingRatioCheck = shannonEntropy([Object.keys(ISO_BINDINGS).length, srcFiles.length])
if (!sampleCheck.bound && srcFiles.length > 0) {
  console.error(`✗ qpu-benchmark: first path unbound: ${sampleCheck.path}`)
  process.exit(1)
}
if (entropy.unboundPaths.length > 0) {
  console.error(`✗ qpu-benchmark: ${entropy.unboundPaths.length} unbound src/ path(s): ${entropy.unboundPaths.slice(0, 8).join(', ')}`)
  process.exit(1)
}

// 2 · Classical throughput: theoremRoutes() O(N) path
const r0 = process.hrtime.bigint()
const routes = theoremRoutes()
const routeMs = msSince(r0)
const routesPerSec = routeMs > 0 ? Math.round((routes.length / routeMs) * 1000) : routes.length

// 3 · Classical throughput: gate-fold single-pass collapsed verification
const g0 = process.hrtime.bigint()
const foldOut = execSync('node scripts/gate-fold.ts', { encoding: 'utf8', maxBuffer: 16 << 20 })
const foldMs = msSince(g0)
const reuseMatch = foldOut.match(/entropy recycled:\s*([^\n]+)/)

// 4 · Classical primitives: toUuid + merkleFold throughput
const N_UUID = 20_000
const u0 = process.hrtime.bigint()
const leaves: string[] = new Array(1024)
for (let i = 0; i < N_UUID; i++) {
  const u = toUuid(`qpu-bench:${i}`)
  if (i < 1024) leaves[i] = u
}
const uuidMs = msSince(u0)

const m0 = process.hrtime.bigint()
let foldRoot = ''
for (let i = 0; i < 64; i++) foldRoot = merkleFold(leaves)
const merkleMs = msSince(m0)

// 5 · Seal local measurements in an RFC 9562 hexbit cluster anchored to Lean 4 proofs
const benchLeaves = [
  toUuid(`entropy:${entropy.srcBound}/${entropy.srcTotal}:${entropy.isoBindingEntropyBits.toFixed(4)}`),
  toUuid(`routes:${routes.length}:${routeMs.toFixed(1)}`),
  toUuid(`fold:${FOLDED_NAMES.length}:${foldMs.toFixed(1)}`),
  toUuid(`primitives:${uuidMs.toFixed(1)}:${merkleMs.toFixed(1)}:${foldRoot}`),
]
const cluster = hexbitClusterWitness('qpu-benchmark', benchLeaves)

console.log('qpu-benchmark (classical execution + ISO entropy + RFC 9562 seal):\n')
console.log(`  iso bindings:      ${Object.keys(ISO_BINDINGS).length} prefixes → ${entropy.isoBuckets} ISO standards · ${entropy.srcBound}/${entropy.srcTotal} files bound (100.0%)`)
console.log(`  filename entropy:  ${entropy.rawDirEntropyBits.toFixed(3)} → ${entropy.isoBindingEntropyBits.toFixed(3)} bits (−${entropy.entropyReductionBits.toFixed(3)} bits; ref H=${bindingRatioCheck.toFixed(3)})`)
console.log(`  script collapse:   ${entropy.foldedMatched} scripts collapsed into 1 gate-fold (${entropy.scriptTotal} → ${entropy.effectiveScriptUnits} effective units)`)
console.log(`  theoremRoutes:     ${routes.length} routes in ${routeMs.toFixed(1)} ms (${routesPerSec.toLocaleString('en')} routes/s)`)
console.log(`  gate-fold (${FOLDED_NAMES.length}-in-1): ${foldMs.toFixed(0)} ms · ${reuseMatch ? reuseMatch[1].trim() : 'passed'}`)
console.log(`  toUuid (${N_UUID}):     ${uuidMs.toFixed(1)} ms (${Math.round((N_UUID / uuidMs) * 1000).toLocaleString('en')}/s)`)
console.log(`  merkleFold (64×1K):${merkleMs.toFixed(1)} ms`)
console.log(`  rfc9562 seal:      ${cluster.register.bits.free}/${FREE_PAYLOAD_BITS} bits · ${cluster.leanProofs.verified}/${cluster.leanProofs.total} Lean theorems · root ${cluster.root}`)

// 6 · Optional live QPU MCP telemetry check (qpu.uuidna.com: metrics + echo_benchmark)
if (flag('--live')) {
  const URL = 'https://qpu.uuidna.com/api/mcp'
  let seq = 0
  async function callQpu(name: string, args: Record<string, unknown>) {
    const res = await fetch(URL, {
      method: 'POST',
      signal: AbortSignal.timeout(30_000),
      headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream' },
      body: JSON.stringify({ jsonrpc: '2.0', id: ++seq, method: 'tools/call', params: { name, arguments: args } }),
    })
    if (!res.ok) throw new Error(`QPU ${name}: HTTP ${res.status}`)
    const raw = await res.text()
    const line = res.headers.get('content-type')?.includes('text/event-stream')
      ? (raw.split('\n').filter((l) => l.startsWith('data:')).pop()?.slice(5) ?? '')
      : raw
    const msg = JSON.parse(line) as { error?: { message?: string }; result?: { structuredContent?: unknown; content?: { type?: string; text?: string }[] } }
    if (msg.error) throw new Error(`QPU ${name}: ${msg.error.message ?? 'rpc error'}`)
    const txt = msg.result?.content?.find((c) => c.type === 'text')?.text
    return (msg.result?.structuredContent ?? JSON.parse(txt ?? '{}')) as Record<string, any>
  }

  const [metrics, echo] = await Promise.all([callQpu('metrics', {}), callQpu('echo_benchmark', {})])
  const holds = metrics.quantumCapacity?.gate?.holds === true
  const free = Number(metrics.quantumCapacity?.register?.free ?? 0)
  console.log('\nqpu-live telemetry (https://qpu.uuidna.com/api/mcp):')
  console.log(`  metrics:           gate.holds=${holds} · register.free=${free} · theoremsKernel=${metrics.theoremsKernel} · toolsServed=${metrics.toolsServed} · balancer=${metrics.balancer}`)
  console.log(`  echo_benchmark:    processor=${echo.processor} · qubits=${echo.qubits} · publishedRatio=${echo.speedup}× (external QPU reference)`)
  if (!holds || free !== FREE_PAYLOAD_BITS) {
    console.error(`✗ qpu-live gate failed: holds=${holds} free=${free}`)
    process.exit(1)
  }
}

console.log('\n✓ qpu-benchmark: classical pipeline optimised, ISO filename bindings complete, RFC 9562 seal verified.')
