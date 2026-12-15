#!/usr/bin/env node
// GATE-PARALLEL — run the hook's checks in parallel streams, fail fast, and run the slow court only after they pass.
//
//   node scripts/gate-parallel.ts --commit     the checks the pre-commit hook runs
//   node scripts/gate-parallel.ts --push       the checks the pre-push hook runs
//
// Phase 1 runs its checks at the same time. The first check to fail stops the others at once, and the run exits 1
// with that check's last lines, so a broken tree is reported in seconds rather than after the slowest check.
// Phase 2 (the court, which asks a remote server) runs only when phase 1 passed. Every stream's output is prefixed
// with its name, so interleaved output stays readable.
//
// EACH GREEN STEP IS SEALED UNDER WHAT IT CHECKED, AND THE SAME CONTENT IS NOT CHECKED TWICE. The key is the content
// address of the inputs: the mode, the git tree the checks read (the staged tree for a commit, HEAD's tree for a push),
// the tag list (generators read the released versions from tags), whether the clone is shallow (reconcile reads history),
// the node version, and the step's own name and command. A key is computed only when the working directory IS that tree —
// nothing unstaged, nothing untracked — so every file the checks open is covered by it. A step is sealed the moment it
// passes, in .git/gate-cache/, never committed; a red or stopped step is never sealed and runs again next time. This is
// the per-step rule of the qpu `repository {steps}` door (theorem textbook_hook_steps_monotone): reuse a step whose key
// matches a green record, run every step whose last record is not green. So one red step among twelve re-runs one step,
// not twelve. A step that reads another step's output (`needs`) runs with it: metrics reads the site deploy-e2e builds,
// and that build is an ignored folder the key does not cover. GATE_CACHE=0 ignores the seals and runs everything.
// Measured on 2026-12-05: three commit attempts of one tree each re-ran the full ~40-minute chain.
import { spawn, execFileSync, type ChildProcess } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { toUuid } from '../src/0/index.ts'
import { hexbitClusterWitness } from '../src/iso/iec-9834-8-identifiers/qubit-space.ts'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const git = (...args: string[]): string => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8' }).trim()

type Check = { name: string; cmd: string[]; needs?: string[] }
const COMMIT_PHASE1: Check[] = [
  { name: 'anti-fake', cmd: ['node', 'scripts/anti-fake.ts', '--staged'] },
  { name: 'constants', cmd: ['node', 'scripts/constants-gate.ts'] },
  { name: 'mcp-gate', cmd: ['node', 'scripts/mcp-gate.ts'] },
  { name: 'gate-fold', cmd: ['node', 'scripts/gate-fold.ts'] },
  { name: 'theorem-only', cmd: ['node', 'scripts/theorem-only-check.ts', ROOT] },
  // The checks the deploy runs, in the commit as well: a violation found only at deploy is a violation the hooks missed.
  { name: 'contradictions', cmd: ['node', 'scripts/contradictions.ts'] },
  { name: 'orphan', cmd: ['node', 'scripts/orphan-gate.ts'] },
  // DEPLOY E2E — cannot ship without the deploy path green. Build + e2e + deploy gates; no publish.
  { name: 'deploy-e2e', cmd: ['node', 'scripts/deploy-path.ts'] },
]
// PUSH runs everything the deploy runs (CD): the site build chain, which holds the prior-art gate, the pages, and the
// generated prose; then the metrics face, enforced into a scratch folder so the push never rewrites a committed file.
const PUSH_PHASE1: Check[] = [
  { name: 'anti-fake', cmd: ['node', 'scripts/anti-fake.ts', '--all'] },
  { name: 'mcp-gate', cmd: ['node', 'scripts/mcp-gate.ts'] },
  { name: 'gate-fold', cmd: ['node', 'scripts/gate-fold.ts'] },
  { name: 'theorem-only', cmd: ['node', 'scripts/theorem-only-check.ts', ROOT] },
  { name: 'contradictions', cmd: ['node', 'scripts/contradictions.ts'] },
  { name: 'orphan', cmd: ['node', 'scripts/orphan-gate.ts'] },
  // The development standard: no push while any lead is open; an environmental restriction is not an exception.
  { name: 'leads-closed', cmd: ['npm', 'run', '--silent', 'gate:leads'] },
  // The thousand-bit test, in its CONTROL mode — the one `npm run gates` runs: 91 must factor, 2^1000−1 must not. The
  // main mode is red by its own text ("a green result here would need factors this tree has not computed"), and a
  // pre-push gate that is red until someone factors an unknown 1,000-bit integer holds every push behind an act
  // nobody can perform — it held the pushes of 2026-11-02 after leads-closed had been corrected for the same shape.
  // What the captain ordered verified with each push is the DECODING of a thousand-bit integer the unit mints with
  // its witness, and that runs after the push: scripts/thousand-bit-gate.ts --decode, the last step of cycle:ship.
  { name: 'thousand-bit', cmd: ['npm', 'run', '--silent', 'gate:thousand:control'] },
  // Every API and every lockfile package is a gate: both run offline, so a push checks them too.
  { name: 'api-gates', cmd: ['npm', 'run', '--silent', 'gate:api'] },
  { name: 'package-gates', cmd: ['npm', 'run', '--silent', 'gate:packages'] },
  // ONE CHECK, IN ORDER: the site chain rebuilds the generated prose, and only then is it compared with the committed text.
  // Two parallel streams would compare before the rebuild finished, so the order lives inside one command.
  { name: 'site-chain', cmd: ['sh', '-c', 'npm run --silent predocs:build && { git diff --quiet -- README.md index.md ACCOUNTING.md paper.md paper.tex PRIOR-ART.md CHALLENGES.md solutions.md speedup.md || { echo "generated prose differs from the committed text: commit the regenerated files"; git --no-pager diff --stat -- README.md index.md ACCOUNTING.md paper.md paper.tex PRIOR-ART.md CHALLENGES.md solutions.md speedup.md; git --no-pager diff -U0 -- README.md index.md ACCOUNTING.md paper.md paper.tex PRIOR-ART.md CHALLENGES.md solutions.md speedup.md | grep -E "^[-+][^-+]" | head -12; exit 1; }; }'] },
  // DEPLOY E2E — cannot push a tag/commit whose deploy path is red. Same script as pre-commit; fatal.
  { name: 'deploy-e2e', cmd: ['node', 'scripts/deploy-path.ts'] },
]
const COURT: Check = { name: 'court', cmd: ['node', 'scripts/pre-commit-court.ts'] }
// METRICS RUNS AFTER THE SITE IS BUILT, NOT BESIDE THE BUILD. It runs `npm run gates`, whose import-gate scans
// .vitepress/dist — the directory deploy-e2e's `docs:build` deletes and rewrites. Side by side, the scan met a folder the
// build had just removed and died with ENOENT (scandir '.vitepress/dist/bg/paper'), so the push was refused for a race,
// not a red gate: four pushes on 2026-12-05, each passing when nothing rebuilt the site underneath it. Phase 2 starts
// only when every phase-1 stream (deploy-e2e among them) has finished, so the build is complete when it is read.
const METRICS: Check = { name: 'metrics-enforce', needs: ['deploy-e2e'], cmd: ['sh', '-c', 'mkdir -p "${TMPDIR:-/tmp}/metrics-face" && METRICS_OUT="${TMPDIR:-/tmp}/metrics-face/" node scripts/metrics.ts --enforce'] }

const mode = process.argv.includes('--push') ? 'push' : process.argv.includes('--commit') ? 'commit' : ''
if (!mode) {
  console.log('usage: gate-parallel.ts --commit | --push')
  process.exit(2)
}
const phase1 = mode === 'push' ? PUSH_PHASE1 : COMMIT_PHASE1
const phase2: Check[] = mode === 'commit' ? [COURT] : [METRICS]
// THE PUSH CHECKS A COMMITTED PAGE. Every generator that names "the release before this commit" (src/api releasedBefore)
// must read it for the page committed at HEAD — whose parent is HEAD^ — and not for a page about to be committed, or a
// release commit regenerated at push time names the tag it is minting and refuses its own push. The pre-commit checks
// keep the default: at commit time the page is for the commit being made, whose parent is HEAD. Inherited by every spawn.
if (mode === 'push') process.env.PAGE_COMMIT = 'HEAD'

// The inputs every step shares, or null when the working directory is not exactly the tree being checked.
const baseKey = (): { inputs: string; tree: string } | null => {
  if (process.env.GATE_CACHE === '0') return null
  try {
    const status = git('status', '--porcelain', '--untracked-files=normal')
    // commit: staged changes only (index column set, worktree column clean, nothing untracked); push: fully clean.
    const exact = mode === 'push'
      ? status === ''
      : status.split('\n').filter(Boolean).every((l) => l[0] !== '?' && l[1] === ' ')
    if (!exact) return null
    const tree = mode === 'push' ? git('rev-parse', 'HEAD^{tree}') : git('write-tree')
    const tags = createHash('sha256').update(git('tag', '-l')).digest('hex')
    return { tree, inputs: [mode, tree, tags, git('rev-parse', '--is-shallow-repository'), process.version].join('\n') }
  } catch { return null }
}
const BASE = baseKey()
const CACHE = BASE ? join(git('rev-parse', '--absolute-git-dir'), 'gate-cache') : ''
const stepKey = (c: Check) => createHash('sha256').update(`${BASE!.inputs}\n${c.name}\n${c.cmd.join('\0')}`).digest('hex')
const sealOf = (c: Check) => join(CACHE, `${mode}-${c.name}-${stepKey(c)}.json`)
const sealed = (c: Check): { at: string } | null => {
  if (!BASE || !existsSync(sealOf(c))) return null
  try { return JSON.parse(readFileSync(sealOf(c), 'utf8')) as { at: string } } catch { return null }
}
const seal = (c: Check) => {
  if (!BASE) return
  mkdirSync(CACHE, { recursive: true })
  writeFileSync(sealOf(c), JSON.stringify({ mode, step: c.name, tree: BASE.tree, at: new Date().toISOString() }) + '\n')
}

const runAll = (checks: Check[]): Promise<{ ok: boolean; failed?: string }> =>
  new Promise((done) => {
    const children: ChildProcess[] = []
    let remaining = checks.length
    let settled = false
    const finish = (r: { ok: boolean; failed?: string }) => {
      if (settled) return
      settled = true
      for (const c of children) if (c.exitCode === null) c.kill('SIGTERM')
      done(r)
    }
    if (checks.length === 0) return done({ ok: true })
    for (const check of checks) {
      const child = spawn(check.cmd[0]!, check.cmd.slice(1), { cwd: ROOT })
      children.push(child)
      const keep = (chunk: Buffer) => {
        for (const line of chunk.toString().split('\n').filter(Boolean)) console.log(`[${check.name}] ${line}`)
      }
      child.stdout.on('data', keep)
      child.stderr.on('data', keep)
      child.on('close', (code) => {
        if (settled) return
        if (code !== 0) {
          console.log(`✗ ${check.name} failed (exit ${code}): stopping the other streams`)
          finish({ ok: false, failed: check.name })
          return
        }
        seal(check)
        console.log(`✓ ${check.name} passed${BASE ? ' — sealed' : ''}`)
        remaining -= 1
        if (remaining === 0) finish({ ok: true })
      })
    }
  })

// Which steps of a phase run: those without a green seal, plus every step a running later step `needs`.
const plan = (checks: Check[], forced: Set<string>): { run: Check[]; reused: string[] } => {
  const run: Check[] = []
  const reused: string[] = []
  for (const c of checks) {
    const s = sealed(c)
    if (s && !forced.has(c.name)) reused.push(`✓ ${c.name} reused — green on tree ${BASE!.tree.slice(0, 12)} (sealed ${s.at})`)
    else run.push(c)
  }
  return { run, reused }
}

const main = async () => {
  if (!BASE) console.log(`gate-parallel ${mode}: the working directory is not exactly the checked tree (or GATE_CACHE=0) — every step runs, none is sealed`)
  const p2 = plan(phase2, new Set())
  const p1 = plan(phase1, new Set(p2.run.flatMap((c) => c.needs ?? [])))
  for (const line of [...p1.reused, ...p2.reused]) console.log(line)
  const toRun1 = p1.run
  const toRun2 = p2.run
  const names = (cs: Check[]) => cs.map((c) => c.name).join(', ') || 'none'
  console.log(`gate-parallel ${mode}: ${toRun1.length} of ${phase1.length} phase-1 step(s) to run (${names(toRun1)}), then ${toRun2.length} of ${phase2.length} (${names(toRun2)})`)
  const first = await runAll(toRun1)
  if (!first.ok) {
    console.log(`\n✗ gate-parallel: refused by ${first.failed}. ${names(toRun2)} did not run. Steps that passed stay sealed; only the rest run next time.`)
    process.exit(1)
  }
  const second = await runAll(toRun2)
  if (!second.ok) {
    console.log(`\n✗ gate-parallel: refused by ${second.failed}. The steps that passed stay sealed; ${second.failed} and the steps it needs run next time.`)
    process.exit(1)
  }
  const cluster = hexbitClusterWitness(
    `gate-parallel:${mode}`,
    [...phase1, ...phase2].map((c) => toUuid(`gate-parallel:${mode}:${c.name}:${BASE?.tree ?? 'worktree'}:pass`)),
  )
  console.log(`\n✓ gate-parallel: every step green (${toRun1.length + toRun2.length} run, ${phase1.length + phase2.length - toRun1.length - toRun2.length} reused)`)
  const reg = cluster.register
  console.log(`  rfc9562 register: ${reg.bits.free}/122 classical payload bits (v${reg.version}) · ${cluster.leanProofs.verified}/${cluster.leanProofs.total} sealed Lean theorems · gaps ${cluster.gaps} · root ${cluster.root}`)
  process.exit(0)
}

main()
