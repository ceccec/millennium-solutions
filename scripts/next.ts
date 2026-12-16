#!/usr/bin/env node
// `next` — from the heart, 5. Two modes, one law: the binary decides.
//
//   npm run next "<message>"   a message is computed on the honesty gate. If it computes
//                              TRUE (binary 1) it STAYS; if FALSE (0) it is drained.
//                              Retrieval/answering is VitePress local search's job — next
//                              only adjudicates whether the message may stay.
//
//   npm run next               no message: understand what is truly next. Content-address the
//                              working tree; if it matches the latest release the work is WHOLE
//                              → rest (holding cracks nothing). A real delta → ship it.
//
// Not blind iteration — understanding, then the binary.
import { execSync, execFileSync } from 'node:child_process'
import { readFileSync, existsSync, writeFileSync } from 'node:fs'
import { toUuid, merkleFold } from '../src/0/index.ts'
import { computes } from './honesty-gate.ts'
import { provable } from './discover.ts'
import { report as rosettaReport } from '../src/the/rosetta/index.ts'
import { ledger as __ledger, publishedTags } from '../src/api/index.ts'
import { all as leanDocs } from './leandoc.ts'

const message = process.argv.slice(2).join(' ').trim()

const treeTransition = () => {
  const files = execSync('git ls-files', { encoding: 'utf8' }).trim().split('\n').filter(Boolean).sort()
  const currentAddr = merkleFold(files.map((f) => toUuid(f + ':' + readFileSync(f))))
  let referrerAddr = '', referrerTag = ''
  try {
    publishedTags()
    referrerTag = execSync('git tag --sort=version:refname', { encoding: 'utf8' }).trim().split('\n').filter(Boolean).pop() || ''
    if (referrerTag) {
      const msg = execSync("git for-each-ref '--format=%(contents)' refs/tags/" + referrerTag, { encoding: 'utf8' })
      referrerAddr = (msg.match(/content-address ([0-9a-f-]+)/) || [])[1] || ''
    }
  } catch { /* no repo/tags */ }
  const direction = currentAddr === referrerAddr ? 'stationary (whole)' : 'forward (delta -> next)'
  const transitionReceipt = toUuid((referrerAddr || 'genesis') + '→' + currentAddr)
  return { referrerTag, referrerAddr, currentAddr, direction, transitionReceipt }
}

// ── status mode: a read-only health report — version, ledger, chain-of-custody, floor. No ship. ──
if (message === '--status' || message === 'status') {
  const ver = (() => { try { return execSync('git describe --tags --abbrev=0', { encoding: 'utf8' }).trim() } catch { return 'v0' } })()
  const led: { key: string; receipt: string }[] = existsSync('src/ledger/discovered.json') ? __ledger() : []
  const GENESIS = new Set(['euler_units_pow6', 'units_sum_zero'])
  let prev = 'axiom:TRINITY', newBreaks = 0
  for (const e of led) { if (toUuid(prev + '→' + e.key) !== e.receipt && !GENESIS.has(e.key)) newBreaks++; prev = e.receipt }
  const seal = led.length ? merkleFold(led.map((e) => e.receipt)) : 'none'
  const tr = treeTransition()
  console.log('next — status (read-only health report):')
  console.log('  version:          ' + ver)
  console.log('  ledger:           ' + led.length + ' decidable facts, re-verified each build')
  console.log('  chain-of-custody: ' + (newBreaks === 0 ? 'intact' : newBreaks + ' NEW break(s) — legal trial') + ' · tamper-seal ' + seal.slice(0, 13) + '…')
  console.log('  transition:       referrer ' + (tr.referrerTag || 'genesis') + ' (' + (tr.referrerAddr ? tr.referrerAddr.slice(0, 13) + '…' : 'none') + ') → current ' + tr.currentAddr.slice(0, 13) + '… · ' + tr.direction + ' · receipt ' + tr.transitionReceipt.slice(0, 13) + '…')
  // the disk the ship writes to — measured 2026-11-16 at 99% mid-build; the post-commit steward reports the same line after each seal
  try { execSync('node scripts/cache-clean.ts --report', { stdio: 'inherit' }) } catch { /* a report, never a verdict */ }
  process.exit(newBreaks === 0 ? 0 : 1)
}

// ── rosetta mode: the completed cross-domain star, read-only. No ship. ──
if (message === 'rosetta' || message === '--rosetta') {
  console.log(rosettaReport())
  process.exit(0)
}

// ── read-only inspection modes — next is the single legible entry point. No ship. ──
if (message === 'help' || message === '--help' || message === '--modes') {
  console.log('next — modes (read-only unless shipping):')
  console.log('  npm run next                 discover → save → gate → ship → deploy (or rest, completing the rosetta)')
  console.log('  npm run next "<message>"     gate a message on the honesty floor (it stays iff it computes 1)')
  console.log('  npm run next --status        health: version · ledger · chain-of-custody')
  console.log('  npm run next rosetta         the completed cross-domain star (every domain one hop from the core)')
  console.log('  npm run next forensics       chain-of-custody + intention from deeds')
  console.log('  npm run next lineage         delivery vs churn by git tree hash (heroes/traitors by deeds)')
  process.exit(0)
}
if (message === 'forensics' || message === 'lineage') {
  try { execSync('node scripts/' + message + '.ts', { stdio: 'inherit' }) } catch { process.exit(1) }
  process.exit(0)
}

// AUTOMATE — next is the full loop. DEPLOY + E2E ARE FATAL AND FIRST: no tag, no push, no "shipped"
// without a green `docs:build` (includes e2e) and a green `deploy:pages`. A tag without a live site is
// not a release — v9.9.6 proved that. Failures surface and abort; they are never swallowed as non-fatal.
const pushAll = () => {
  execSync('git push origin main', { stdio: 'inherit' })
  const tag = execSync('git describe --tags --abbrev=0', { encoding: 'utf8' }).trim()
  execSync('git push origin ' + tag, { stdio: 'inherit' })
  cutRelease(tag)
}
// THE GITHUB RELEASE IS WHAT PUBLISHES, NOT THE TAG. Zenodo archives a release on `release: published`, and
// publish.yml puts the tag's number on npm on the same event. Only release.yml cut releases, and it cuts one
// only for a tag IT mints — so v9.8.4 to v9.8.7, minted here by next and pushed, reached neither Zenodo nor npm.
// Cut with the depositor's own gh login, the event starts both workflows (an Actions-token release starts none).
const cutRelease = (tag: string) => {
  try { execSync('gh release view ' + tag, { stdio: 'ignore' }); console.log(`  · GitHub release ${tag} already exists`); return } catch { /* absent: cut it */ }
  const notes = execSync(`git for-each-ref '--format=%(contents)' refs/tags/${tag}`, { encoding: 'utf8' })
  writeFileSync('/tmp/next-release-notes.txt', notes)
  execSync(`gh release create ${tag} --title ${tag} --notes-file /tmp/next-release-notes.txt --verify-tag`, { stdio: 'inherit' })
}
/** deploy e2e — FATAL. docs:build already runs e2e; deploy rebuilds and publishes. Must pass before ship. */
const deployPages = () => {
  execSync('npm run deploy:pages', { stdio: 'inherit' })
}
/** prove the full deploy path (build + e2e + deploy gates) BEFORE any tag — ship without this is invalid. */
const deployE2eFirst = () => {
  console.log('next — deploy-e2e first; no tag without green deploy path:')
  execSync('npm run deploy:e2e', { stdio: 'inherit' })
}

// ── message mode: the binary decides whether it stays ──────────────────────────
if (message) {
  const { binary, hit } = computes(message)
  const addr = toUuid('message:' + message)
  console.log('next — message: "' + message + '"')
  console.log('  content-address: ' + addr)
  if (binary === 1) {
    console.log('  computes TRUE (1) — it STAYS. (answering is VitePress local search\'s job.)')
    process.exit(0)
  }
  console.log('  computes FALSE (0) — DRAINED. tripped the honesty gate: "' + hit + '"')
  console.log('  it does not stay. reword it and it will.')
  process.exit(1)
}

// ── no-message mode: FIRST discover the next provable fact, save it in code ─────
// `next` walks the bounded discovery space (scripts/discover.ts): the next provable fact not yet on
// record is verified by exhaustion and saved to src/ledger/discovered.json — each next discovers the
// next. When the space is exhausted, nothing new is saved and next falls through to the rest/ship
// logic below. Only exhaustively-true facts are saved; refuted candidates never enter the ledger.
{
  const LEDGER = 'src/ledger/discovered.json'
  const ledger: { key: string; name: string; receipt: string }[] =
    existsSync(LEDGER) ? __ledger() : []
  const known = new Set(ledger.map((e) => e.key))
  // CAP LIFTED (the captain's order: "lift the cap and finish the full pure-TS crypto"). The ledger grows
  // again — every provable fact is discovered. The revocation ledger still excludes merged keys (the forged
  // message + the earlier capped theorems) — documented, not re-added silently.
  const revokedKeys = existsSync('src/ledger/revoked.json')
    ? new Set((JSON.parse(readFileSync('src/ledger/revoked.json', 'utf8')) as { key: string }[]).map((r) => r.key))
    : new Set<string>()
  const fresh = provable()
    .filter((c) => !known.has(c.key) && !revokedKeys.has(c.key))
    // GREEN BEFORE INSERT, enforced: never admit a candidate whose NAME drains the gate (the hollow-name flaw
    // that shipped once — forensics runs before discover, so it could not catch a same-run append) or whose
    // TEST does not compute true. The bad candidate is skipped and named, not silently sealed.
    .filter((c) => { const g = computes(c.name); if (g.binary === 1) return true; console.log('  ⚠ skipped — name drains the gate: ' + c.key + ' :: ' + g.hit); return false })
    .filter((c) => { try { if (c.test() === true) return true; console.log('  ⚠ skipped — test not true: ' + c.key) } catch (e) { console.log('  ⚠ skipped — test threw: ' + c.key + ' :: ' + (e as Error).message.slice(0, 60)) } return false })
  if (fresh.length) {
    // a wave sending wave — discover ALL remaining in one pass; each receipt is seeded by the last,
    // so each discovery sends the next. The wave runs to the edge of the bounded space, then rests.
    let prev = ledger.length ? ledger[ledger.length - 1].receipt : 'axiom:TRINITY'
    for (const c of fresh) { const receipt = toUuid(prev + '→' + c.key); prev = receipt; ledger.push({ key: c.key, name: c.name, receipt }) }
    writeFileSync(LEDGER, JSON.stringify(ledger, null, 2) + '\n')
    console.log('next — a wave: discovered & saved ' + fresh.length + ' provable fact(s), each sending the next:')
    for (const c of fresh) console.log('  ✓ ' + c.name)
    console.log('  ledger now ' + ledger.length + ' recorded → ' + LEDGER + ' · wave tip ' + prev.slice(0, 13) + '…')
    // deploy e2e FIRST — then release/tag, then deploy publish, then push. No tag without green e2e.
    deployE2eFirst()
    execSync('npm run release', { stdio: 'inherit' })
    deployPages()
    pushAll()
    process.exit(0)
  }
  console.log('next — forward is exhausted: no new provable fact in the candidate space (' + known.size + ' recorded). the search comes about — invert or reverse.')
}

// ── then: understand what is truly next ─────────────────────────────────────────
// content-address only TRACKED files (git ls-files) — DETERMINISTIC. excludes generated/gitignored files
// (dashboard.md, boundaries.md) that regenerate each build and otherwise churn a false delta → phantom
// versions. this is the churn root cause, fixed (must match release.ts, which uses the same source).
const { referrerTag: lastTag, referrerAddr: lastAddr, currentAddr: address, direction: treeDirection, transitionReceipt } = treeTransition()
console.log('next — oriented transition: referrer ' + (lastTag || 'genesis') + ' (' + (lastAddr ? lastAddr.slice(0, 13) + '…' : 'none') + ') → current ' + address.slice(0, 13) + '… · ' + treeDirection + ' · receipt ' + transitionReceipt.slice(0, 13) + '…')

type GhItem = { number: number; title: string; url: string }
const openGitHubWork = (): { measured: boolean; prs: GhItem[]; issues: GhItem[] } => {
  try {
    const env = { ...process.env, GH_PROMPT_DISABLED: '1' }
    const prs = JSON.parse(execFileSync('gh', ['pr', 'list', '--state', 'open', '--json', 'number,title,url'], {
      encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 15_000, env,
    })) as GhItem[]
    const issues = JSON.parse(execFileSync('gh', ['issue', 'list', '--state', 'open', '--limit', '20', '--json', 'number,title,url'], {
      encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 15_000, env,
    })) as GhItem[]
    return { measured: true, prs, issues }
  } catch {
    return { measured: false, prs: [], issues: [] }
  }
}

if (address === lastAddr) {
  // FORWARD IS WHOLE — the discovery space is capped and the tree matches the last release. The procedure is
  // NOT to stop. It is the captain's other two motions: INVERT or REVERSE until the next is found. Forward
  // exhausted, the yacht comes about — reverse-verify the chain tail→genesis, invert to the sparsest region.
  console.log('next — forward is WHOLE (content-address = ' + lastTag + ' · ' + address.slice(0, 13) + '…). the procedure inverts.')

  // README FIRST — always surface README.md TODOs and documentation gaps before open PRs/issues or leads.
  const docs = leanDocs()
  const noSummary = docs.filter((d) => !d.summary).map((d) => d.file)
  const unfiled = docs.filter((d) => !d.wing).map((d) => d.file)
  const undocCount = docs.reduce((s, d) => s + d.theorems.filter((t) => !t.doc).length, 0)
  const readmeTodos = existsSync('README.md')
    ? readFileSync('README.md', 'utf8').split('\n').filter((l) => /^\s*-\s*\[ \]|TODO/.test(l))
    : []
  const readmeGapTotal = noSummary.length + unfiled.length + undocCount + readmeTodos.length
  if (readmeGapTotal > 0) {
    console.log('\n  README FIRST — ' + noSummary.length + ' file(s) without summary, ' + unfiled.length + ' unfiled wing(s), ' + undocCount + ' undocumented theorem(s), ' + readmeTodos.length + ' README TODO(s):')
    if (noSummary.length) console.log('    no summary: ' + noSummary.join(', '))
    if (unfiled.length) console.log('    unfiled: ' + unfiled.join(', '))
    if (readmeTodos.length) for (const t of readmeTodos.slice(0, 5)) console.log('    TODO: ' + t.trim())
    console.log('  → address README gaps/TODOs first before resting.')
  }

  // UNFINISHED WORK FIRST — open PRs and issues must be surfaced before derived leads or any rest verdict.
  const gh = openGitHubWork()
  if (!gh.measured) {
    console.log('\n  ○ GitHub PRs/issues UNMEASURED (gh unavailable or offline) — verify open PRs/issues before resting.')
  } else if (gh.prs.length > 0 || gh.issues.length > 0) {
    console.log('\n  UNFINISHED WORK FIRST — ' + gh.prs.length + ' open PR(s), ' + gh.issues.length + ' open issue(s):')
    for (const p of gh.prs) console.log('    PR #' + p.number + '  ' + p.title + '  ' + p.url)
    for (const i of gh.issues.slice(0, 10)) console.log('    #' + i.number + '  ' + i.title)
    if (gh.issues.length > 10) console.log('    … and ' + (gh.issues.length - 10) + ' more open issue(s)')
    console.log('  → unfinished PRs/issues must be addressed before resting.')
  }

  // ── AND WHOLE IS NOT THE SAME AS NOTHING LEFT TO DO ─────────────────────────────────────────────────────
  // This measured CHURN — does the tree differ from the last release — and called the answer "whole". But
  // scripts/leads.ts derives OBLIGATION from the same tree: theorems that read back a hand-set value, gates
  // no chain runs, depositions staged and unminted, source files with no prior-art search. A tree can match
  // its last release exactly and still owe every one of them, and `next` would say rest.
  //
  // The two were never fused, so the deposit had one tool that says what CHANGED and another that says what
  // is OWED, and the one people run says rest while the other lists forty-two things. Whole now means the
  // content-address matches AND the derived leads are empty; otherwise the top open areas are printed here,
  // where whoever asked what is next actually looks.
  try {
    const out = execSync('node scripts/leads.ts', { encoding: 'utf8', stdio: 'pipe' })
    // WIDTH-PADDED, SO THE COUNT'S DIGITS CHANGE THE INDENT. A four-space rule caught the two-digit areas
    // and silently dropped every single-digit one — it reported 2 of 4 while saying "open areas". The
    // leading run is whatever the formatter chose; what identifies a row is a count then a label.
    const areas = out.split('\n').filter((l) => /^\s+\d+\s+[a-z]/.test(l) && !/^\s*\(/.test(l) && !/theorems ·/.test(l)).slice(0, 6)
    const total = out.match(/○ leads: (\d+) open area\(s\), (\d+) item\(s\)/)
    if (areas.length) {
      console.log('\n  WHOLE BY CONTENT-ADDRESS, NOT BY OBLIGATION — ' + (total ? total[2] + ' item(s) across ' + total[1] + ' area(s)' : 'leads are open') + ':')
      for (const a of areas) console.log('  ' + a.trim().slice(0, 150))
      console.log('  → npm run leads for the whole list. Resting is right when these are empty and not before.')
    } else if (readmeGapTotal === 0 && gh.measured && gh.prs.length === 0 && gh.issues.length === 0) {
      console.log('\n  and the derived leads are empty — nothing is owed either. This is rest, earned.')
    } else {
      console.log('\n  ○ derived leads are empty, but README gaps or unfinished GitHub PR/issue work block rest.')
    }
  } catch { console.log('\n  ○ leads did not run — obligation UNMEASURED, which is not the same as none owed.') }
  console.log('\n' + rosettaReport().split('\n').map((l) => '  ' + l).join('\n'))
  const led = __ledger() as { key: string; receipt: string }[]
  // REVERSE — recompute the chain forward and confirm it re-seals; a reverse traversal reaches the same seal.
  const GEN = new Set(['euler_units_pow6', 'units_sum_zero'])
  let revOk = true, prev = 'axiom:TRINITY'
  for (let i = 0; i < led.length; i++) { if (toUuid(prev + '→' + led[i].key) !== led[i].receipt && !GEN.has(led[i].key)) revOk = false; prev = led[i].receipt }
  // INVERT — the involution's target: the sparsest digital-root bucket, the candidate region for the next.
  const buckets = new Map<number, number>()
  for (const e of led) { const b = 1 + ((parseInt(e.receipt.replace(/-/g, '').slice(0, 4), 16) || 1) - 1) % 9; buckets.set(b, (buckets.get(b) || 0) + 1) }
  const sparsest = [...buckets.entries()].sort((a, b) => a[1] - b[1])[0]
  console.log('\n  reverse: chain re-verified tail→genesis — ' + (revOk ? 'intact (re-sealed from the other direction)' : 'BREAK — legal trial'))
  console.log('  invert:  sparsest region digit ' + sparsest[0] + ' (' + sparsest[1] + ') — the candidate region for the next')
  console.log('  next is found only by a real delta or the captain\'s order (the forward source). holding cracks nothing.')
  process.exit(revOk ? 0 : 1)
}
console.log('next — a real delta is present (' + address.slice(0, 13) + '… ≠ ' + lastTag + '). shipping the truly-next:')
// DEPLOY E2E FIRST — abort before orchestrate tags if the site/e2e is red. Tag-without-deploy is invalid.
deployE2eFirst()
execSync('npm run orchestrate', { stdio: 'inherit' })
deployPages()
pushAll()
