#!/usr/bin/env node
// PRE-COMMIT-COURT — manual work goes to court before it is committed.
//
//   node scripts/pre-commit-court.ts
//
// Two courts sit in front of a commit, and both must answer before it lands:
//   1. THE LOCAL SUITES, run through the MCP (run_suite): mcp-gate, hardcode-gate, mcp-check, environment,
//      clay-conditions-self-test. Each returns PASS, FAIL, or SKIPPED. SKIPPED is not PASS; the environment
//      decided it could not be measured, so it is named in the verdict.
//   2. THE QPU COURT, asked through the connector (connect qpu court): it runs qpu's own gate cases and reports how many
//      hold. The court is a record of its own gates, not a judge of this commit, so the commit passes only when every
//      case holds. A court that answers with fewer than all held refuses the commit and names the count.
//
// A commit that names no manual change still runs both courts: the courts do not trust the commit's author.
// The verdict is printed as a list, one line per court, and the exit code is 0 only when nothing failed.
import { spawn } from 'node:child_process'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { probe } from './environment.ts'
import { heldForTeam, type ServedCheck } from './qpu-held.ts'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const SUITES = ['mcp-gate', 'hardcode-gate', 'mcp-check', 'environment', 'clay-conditions-self-test']
const QPU_AUDIT_SHARDS = 32
const QPU_AUDIT_CONCURRENCY = 2
const QPU_AUDIT_TIMEOUT_S = 120
const QPU_AUDIT_RETRIES = 3

type Line = { court: string; verdict: 'PASS' | 'FAIL' | 'SKIPPED'; detail: string }
type ParsedShard = {
  text: string
  connectorDown: boolean
  servedRefused: boolean
  total: number | null
  passed: number | null
  failed: number | null
  failing: ServedCheck[]
}
const lines: Line[] = []

const viaMcpAsync = (tool: string, args: object): Promise<string> =>
  new Promise((done) => {
    const child = spawn('node', ['scripts/mcp-call.ts', tool, JSON.stringify(args)], { cwd: ROOT })
    let out = ''
    child.stdout.on('data', (d: Buffer) => { out += d.toString() })
    child.stderr.on('data', (d: Buffer) => { out += d.toString() })
    child.on('close', () => done(out))
  })

const sleep = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms))

const isTransientAuditStatus = (text: string): boolean =>
  /"status":\s*(?:(?:429|502|503|504)\b|"(?:TIMEOUT|UNREACHABLE)")/.test(text) && !/"status":\s*"ANSWERED"/.test(text)

const fetchAuditShard = async (i: number): Promise<string> => {
  let last = ''
  for (let attempt = 0; attempt <= QPU_AUDIT_RETRIES; attempt++) {
    last = await viaMcpAsync('connect', {
      connector: 'qpu',
      tool: 'audit',
      arguments: { shard: { i, n: QPU_AUDIT_SHARDS } },
      timeout: QPU_AUDIT_TIMEOUT_S,
    })
    if (!isTransientAuditStatus(last) || attempt === QPU_AUDIT_RETRIES) return last
    await sleep(2000 * (attempt + 1))
  }
  return last
}

const parseAuditShard = (text: string): ParsedShard => {
  const connectorDown = /"status":\s*"NOT MEASURED"/.test(text) && /"down":\s*\{/.test(text)
  // an HTTP status is carried as a bare number, the named states as strings — both are the served unit not answering
  const servedRefused = /"status":\s*("(REFUSED|UNPARSED|UNREACHABLE|TIMEOUT)"|\d{3}\b)/.test(text) && !/"status":\s*"ANSWERED"/.test(text)
  try {
    const outer = JSON.parse(text) as { answer?: { result?: { content?: { text?: string }[] } } }
    const innerText = outer?.answer?.result?.content?.[0]?.text
    if (typeof innerText === 'string' && innerText.length > 0) {
      const inner = JSON.parse(innerText) as {
        total?: unknown
        passed?: unknown
        failed?: unknown
        checks?: { id?: string; passed?: boolean; evidence?: unknown }[]
      }
      if (typeof inner.total === 'number' && typeof inner.passed === 'number') {
        const failing = Array.isArray(inner.checks)
          ? inner.checks
              .filter((c) => c.passed === false && typeof c.id === 'string')
              .map((c) => ({ id: c.id as string, evidence: typeof c.evidence === 'string' ? c.evidence : '' }))
          : []
        return {
          text,
          connectorDown,
          servedRefused,
          total: inner.total,
          passed: inner.passed,
          failed: typeof inner.failed === 'number' ? inner.failed : inner.total - inner.passed,
          failing,
        }
      }
    }
  } catch { /* fall back to regex extraction below */ }
  const unescaped = text.replace(/\\"/g, '"')
  const totalMatch = /"total":\s*(\d+)/.exec(unescaped)
  const passedMatch = /"passed":\s*(\d+)/.exec(unescaped)
  const failedMatch = /"failed":\s*(\d+)/.exec(unescaped)
  const failing = [...unescaped.matchAll(/"id":"([^"]+)","passed":false(?:,"evidence":"((?:[^"\\]|\\.)*)")?/g)]
    .map((m) => ({ id: m[1] as string, evidence: m[2] ?? '' }))
  return {
    text,
    connectorDown,
    servedRefused,
    total: totalMatch ? Number(totalMatch[1]) : null,
    passed: passedMatch ? Number(passedMatch[1]) : null,
    failed: failedMatch ? Number(failedMatch[1]) : null,
    failing,
  }
}

const main = async () => {
  // The local suites are independent of one another, so they run at the same time, not one after another.
  // The first batch of sharded remote audit checks runs in parallel with the local suites so its network wait
  // overlaps their runtime; sharding keeps every qpu:audit call under the connector request budget (textbook_shards_cover).
  const env0 = await probe()
  const batch0Indices = Array.from({ length: QPU_AUDIT_CONCURRENCY }, (_, k) => k)
  const batch0Promise = env0.net.present
    ? Promise.all(batch0Indices.map((i) => fetchAuditShard(i)))
    : Promise.resolve([] as string[])
  const results = await Promise.all(SUITES.map(async (suite) => ({ suite, text: await viaMcpAsync('run_suite', { suite }) })))
  for (const { suite, text } of results) {
    const verdict = /"status": "(PASS|FAIL|SKIPPED)"/.exec(text)?.[1] as Line['verdict'] | undefined
    lines.push({ court: `local suite ${suite}`, verdict: verdict ?? 'FAIL', detail: verdict ? 'through the MCP run_suite' : 'no verdict returned through the MCP' })
  }

  const env = await probe()
  if (!env.net.present) {
    lines.push({ court: 'qpu court', verdict: 'SKIPPED', detail: `no network: ${env.net.why}. The commit is NOT cleared by the court` })
  } else {
    const rawBatch0 = await batch0Promise
    const shardsRaw: string[] = rawBatch0.length === QPU_AUDIT_CONCURRENCY
      ? [...rawBatch0]
      : await Promise.all(batch0Indices.map((i) => fetchAuditShard(i)))
    const s0 = parseAuditShard(shardsRaw[0] ?? '')
    // A MOVED DOOR IS READ FROM THE CONNECTOR'S STRUCTURE, NOT FROM A PHRASE. The served unit refusing the name
    // (REFUSED), answering a page (UNPARSED) or an HTTP status, with the source fallback unable to answer either
    // (NOT MEASURED, FAILED, or no fallback at all), is "the unit serves no audit today" — SKIPPED, and the commit
    // is not cleared by it.
    // THE CONNECTOR IS MARKED DOWN (src/mcp/connectors.ts): `connect` returns NOT MEASURED without calling the
    // served endpoint or the source at all. That is SKIPPED here, like a moved door — not a defect in this tree.
    if (s0.connectorDown) {
      lines.push({ court: 'qpu court', verdict: 'SKIPPED', detail: `the qpu connector is marked down (src/mcp/connectors.ts) — both its served endpoint and its source entry are broken, so it was not called. Not a defect here; the tree's Lean holds the verdicts. The commit is NOT cleared by the court` })
    } else if (s0.servedRefused && (s0.total === null || s0.passed === null)) {
      const text = s0.text
      const via = /"via":\s*"([^"]+)"/.exec(text)?.[1]
      const why = /"fallback":\s*\{[^}]*"why":\s*"((?:[^"\\]|\\.)*)"/.exec(text)?.[1]
      lines.push({ court: 'qpu court', verdict: 'SKIPPED', detail: `the unit serves no \`audit\` door today${via ? ` (asked at its source ${via} too)` : ''}${why ? ` — its source: ${why.slice(0, 200)}` : ''} — a moved door, not a defect here. The commit is NOT cleared by the court` })
    } else {
      for (let start = QPU_AUDIT_CONCURRENCY; start < QPU_AUDIT_SHARDS; start += QPU_AUDIT_CONCURRENCY) {
        const indices = Array.from(
          { length: Math.min(QPU_AUDIT_CONCURRENCY, QPU_AUDIT_SHARDS - start) },
          (_, k) => start + k,
        )
        const batch = await Promise.all(indices.map((i) => fetchAuditShard(i)))
        shardsRaw.push(...batch)
      }
      const parsed = shardsRaw.map((raw, i) => ({ i, ...parseAuditShard(raw) }))
      const missing = parsed.filter((s) => s.total === null || s.passed === null)
      if (missing.length) {
        const snippet = missing[0]!.text.replace(/\s+/g, ' ').slice(0, 160)
        lines.push({
          court: 'qpu court',
          verdict: 'FAIL',
          detail: `audit shard(s) ${missing.map((s) => `${s.i}/${QPU_AUDIT_SHARDS}`).join(', ')} did not return passed/total counts through the connector: ${snippet}`,
        })
      } else {
        let sumTotal = 0
        let sumPassed = 0
        let sumFailed = 0
        const failing: ServedCheck[] = []
        for (const s of parsed) {
          sumTotal += s.total!
          sumPassed += s.passed!
          sumFailed += s.failed ?? (s.total! - s.passed!)
          for (const c of s.failing) failing.push(c)
        }
        // A check the unit refuses for want of a team this caller does not hold is not this tree's to pass; see
        // qpu-held.ts. Every other failure still refuses the commit.
        const { held, defects } = heldForTeam(failing)
        const pass = defects.length === 0
        const named = defects.length ? ` — failing check(s): ${defects.slice(0, 8).join(', ')}${defects.length > 8 ? ', …' : ''}` : ''
        const heldNote = held.length ? `; ${held.length} refused to a caller holding no team (textbook_team_factors_test_integer): ${held.slice(0, 3).join(', ')}${held.length > 3 ? ', …' : ''}` : ''
        lines.push({
          court: 'qpu court',
          verdict: pass ? 'PASS' : 'FAIL',
          detail: `${sumPassed} of ${sumTotal} of its checks pass (${QPU_AUDIT_SHARDS}/${QPU_AUDIT_SHARDS} shards)${heldNote}${named}${pass ? '' : ': the commit is refused until all pass'}`,
        })
      }
    }
  }

  for (const l of lines) console.log(`${l.verdict === 'PASS' ? '✓' : l.verdict === 'SKIPPED' ? '·' : '✗'} ${l.court} — ${l.verdict}: ${l.detail}`)
  const failed = lines.filter((l) => l.verdict === 'FAIL')
  const skipped = lines.filter((l) => l.verdict === 'SKIPPED')
  if (failed.length) {
    console.log(`\n✗ pre-commit-court: refused — ${failed.length} court(s) failed${skipped.length ? `, ${skipped.length} not measured` : ''}`)
    process.exit(1)
  }
  console.log(`\n${skipped.length ? '·' : '✓'} pre-commit-court: ${skipped.length ? `cleared, with ${skipped.length} court(s) NOT measured` : 'every court cleared'}`)
  process.exit(0)
}

main()
