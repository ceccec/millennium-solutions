#!/usr/bin/env node
// ALL — every gate at once, partitioned across CPU cores, content-cached, and sealed by RFC 9562 Merkle fold + Lean 4 receipts.
//
// The gates are independent: each reads the tree and reports, none writes what another reads.
// Top-level npm scripts that run a plain `node <script>` command are invoked directly without an intermediate
// `npm` subshell, and green step verdicts are cached under the current git tree/worktree content digest in
// `.git/all-cache/` (bypass with `GATE_CACHE=0`).
import { execFileSync, spawn } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { availableParallelism } from 'node:os'
import { join } from 'node:path'
import { toUuid } from '../src/0/index.ts'
import { FREE_PAYLOAD_BITS, hexbitClusterWitness, shardByQpu } from '../src/iso/iec-9834-8-identifiers/qubit-space.ts'
import { FOLDED_NAMES } from './gate-fold.ts'

const GATES = [
  'lean', 'contradictions', 'latex-gate', 'prior-art', 'verify', 'trial-all',
  'gates', 'quantum-field', 'zenodo', 'axiom-index', 'lean-claims', 'claims', 'docs-gate', 'priorart-check', 'apply', 'ci-drift', 'carry', 'unique',
]

type Task = { name: string; cmd: string; args: string[]; uuid: string }
type Result = { name: string; ok: boolean; cached?: boolean; ms: number; tail: string; uuid: string }

const pkg = JSON.parse(readFileSync('package.json', 'utf8')) as { scripts: Record<string, string> }
const gateParts = String(pkg.scripts.gates ?? '').split('&&').map((s) => s.trim()).filter(Boolean)
const foldedSet = new Set<string>(FOLDED_NAMES)

const resolveScriptCommand = (name: string): { cmd: string; args: string[] } => {
  const raw = String(pkg.scripts[name] ?? '').trim()
  if (raw && !/[&|;<>()$`"'\n]/.test(raw)) {
    const parts = raw.split(/\s+/)
    if (parts[0] === 'node' && parts.length > 1) return { cmd: parts[0]!, args: parts.slice(1) }
  }
  return { cmd: 'npm', args: ['run', '-s', name] }
}

const expandTasks = (): Task[] => {
  const tasks: Task[] = []
  const seen = new Set<string>()
  const add = (name: string, cmd: string, args: string[]) => {
    if (seen.has(name)) return
    seen.add(name)
    tasks.push({ name, cmd, args, uuid: toUuid(`${name}:${cmd} ${args.join(' ')}`) })
  }

  for (const g of GATES) {
    if (g !== 'gates') {
      if (foldedSet.has(g) && seen.has('gate-fold')) continue
      const r = resolveScriptCommand(g)
      add(g, r.cmd, r.args)
      continue
    }
    for (let i = 0; i < gateParts.length; i++) {
      const part = gateParts[i]!
      if (part === 'node scripts/trial-all.ts') continue
      const next = gateParts[i + 1]
      if (part === 'node scripts/supersede.ts' && next === 'node scripts/covered-gate.ts') {
        add('supersede+covered', 'sh', ['-c', `${part} && ${next}`])
        i++
        continue
      }
      if (part.startsWith('node ')) {
        const parts = part.split(/\s+/)
        const scriptName = parts[1]!.replace(/^scripts\//, '').replace(/\.ts$/, '')
        add(scriptName, parts[0]!, parts.slice(1))
        continue
      }
      if (part.startsWith('npm run ')) {
        const parts = part.split(/\s+/)
        const scriptName = parts[parts.length - 1]!
        const r = resolveScriptCommand(scriptName)
        add(scriptName, r.cmd, r.args)
        continue
      }
      add(`gate-${i}`, 'sh', ['-c', part])
    }
  }
  return tasks
}

const USE_CACHE = process.env.GATE_CACHE !== '0'
const computeTreeDigest = (): string | null => {
  if (!USE_CACHE) return null
  try {
    const head = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim()
    const status = execFileSync('git', ['status', '--porcelain', '--untracked-files=normal'], { encoding: 'utf8' })
    const diff = execFileSync('git', ['diff', '--no-ext-diff', '--binary'], { maxBuffer: 64 * 1024 * 1024 })
    const cachedDiff = execFileSync('git', ['diff', '--cached', '--no-ext-diff', '--binary'], { maxBuffer: 64 * 1024 * 1024 })
    const hasher = createHash('sha256').update(head).update('\0').update(status).update('\0').update(diff).update('\0').update(cachedDiff).update('\0').update(process.version)
    for (const line of status.split('\n')) {
      if (!line.startsWith('?? ')) continue
      const rel = line.slice(3).trim()
      if (!rel || rel.endsWith('/')) continue
      try { hasher.update('\0').update(rel).update('\0').update(readFileSync(rel)) } catch { /* ignore */ }
    }
    return hasher.digest('hex').slice(0, 16)
  } catch {
    return null
  }
}

const TREE_DIGEST = computeTreeDigest()
const CACHE_DIR = TREE_DIGEST
  ? join(execFileSync('git', ['rev-parse', '--absolute-git-dir'], { encoding: 'utf8' }).trim(), 'all-cache')
  : ''

const cachePathOf = (task: Task): string =>
  join(CACHE_DIR, `${TREE_DIGEST}-${task.name.replace(/[^A-Za-z0-9_-]/g, '_')}-${task.uuid.slice(0, 8)}.json`)

const runTask = (task: Task): Promise<Result> => {
  if (TREE_DIGEST && existsSync(cachePathOf(task))) {
    try {
      const hit = JSON.parse(readFileSync(cachePathOf(task), 'utf8')) as { tree?: string; uuid?: string; ok?: boolean }
      if (hit.tree === TREE_DIGEST && hit.uuid === task.uuid && hit.ok === true) {
        return Promise.resolve({ name: task.name, ok: true, cached: true, ms: 0, tail: '', uuid: task.uuid })
      }
    } catch { /* re-run on corrupt cache entry */ }
  }
  return new Promise((res) => {
    const t0 = process.hrtime.bigint()
    const p = spawn(task.cmd, task.args, { stdio: ['ignore', 'pipe', 'pipe'] })
    let out = ''
    p.stdout.on('data', (d) => { out += d })
    p.stderr.on('data', (d) => { out += d })
    p.on('close', (code) => {
      const ok = code === 0
      const ms = Number((process.hrtime.bigint() - t0) / 1_000_000n)
      if (ok && TREE_DIGEST) {
        mkdirSync(CACHE_DIR, { recursive: true })
        writeFileSync(cachePathOf(task), JSON.stringify({ tree: TREE_DIGEST, name: task.name, uuid: task.uuid, ok: true, ms, at: new Date().toISOString() }) + '\n')
      }
      res({
        name: task.name,
        ok,
        cached: false,
        ms,
        tail: (out.trim().split('\n').filter((l) => l.trim()).pop() ?? '').slice(0, 150),
        uuid: task.uuid,
      })
    })
  })
}

const tasks = expandTasks()
const shardCount = Math.max(1, Math.min(availableParallelism(), tasks.length))
const plan = shardByQpu(tasks, shardCount)

const t0 = Date.now()
const shardResults = await Promise.all(
  plan.shards.map(async (shard) => {
    const out: Result[] = []
    for (const task of shard.items) out.push(await runTask(task))
    return out
  }),
)
const results = shardResults.flat()
const wall = Math.max(1, Date.now() - t0)
const serial = results.reduce((n, r) => n + r.ms, 0)
const cachedCount = results.filter((r) => r.cached).length

for (const r of results.sort((a, b) => b.ms - a.ms))
  console.log(`  ${r.ok ? '✓' : '✗'} ${r.name.padEnd(22)} ${String(r.ms).padStart(6)}ms${r.cached ? ' (cached)' : ''}  ${r.ok ? '' : r.tail}`)

const cluster = hexbitClusterWitness('all', results.map((r) => toUuid(`${r.name}:${r.ok ? 'ok' : 'bad'}`)))
const root = cluster.root
const reg = cluster.register

const failed = results.filter((r) => !r.ok)
const slowest = Math.max(0, ...results.map((r) => r.ms))
console.log(`\n  worker shards:    ${plan.count} (covered ${plan.covered} · disjoint ${plan.disjoint} · ${tasks.length} tasks covering ${tasks.length - 1 + FOLDED_NAMES.length} checks via ${FOLDED_NAMES.length}-in-1 gate-fold · ${cachedCount} cached)`)
console.log(`  rfc9562 register: ${reg.bits.free}/${FREE_PAYLOAD_BITS} classical payload bits (v${reg.version} · handle ${reg.bits.handle} + program ${reg.bits.program} + tail ${reg.bits.tail}) · gaps ${cluster.gaps} · root ${root}`)
console.log(`  lean proofs:      ${cluster.leanProofs.verified}/${cluster.leanProofs.total} sealed kernel theorems (hexbit_route + quantum_uuid_cluster + pauli_paths)`)
console.log(`  wall ${wall}ms · summed ${serial}ms · ratio ${(serial / wall).toFixed(2)}×`
  + ` · floor ${slowest}ms (the slowest single task, which no amount of parallelism goes below)`)
const ok = !failed.length && cluster.ok && cluster.gaps === 0
console.log(!ok
  ? `\n✗ all: ${failed.length} of ${tasks.length} task(s) fail (gaps ${cluster.gaps}) — ${failed.map((r) => r.name).join(' ')}`
  : `\n✓ all: ${tasks.length} tasks across ${plan.count} worker shards pass · scheduling advantage, measured on this run;`
    + ` no hardware claim, and unrelated to the verification advantage proved in speed.lean`)
process.exit(ok ? 0 : 1)
