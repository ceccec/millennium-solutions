// THE REUSABLE API — one place that knows how to read this deposit.
//
// Thirty-two scripts loaded src/ledger/discovered.json themselves and nine parsed Lean theorem names with
// their own regex. That is not a style problem: every one of those copies is a place where the deposit can
// start disagreeing with itself, and this session found several that had. forensics counted key families by
// splitting key TEXT and reported 377 development leads that did not exist; seal-lean matched whole keys and
// called 25 living theorems orphans; verify read a foreign ledger and reported every entry unproven. Each was
// a private answer to a question this module now answers once.
//
// Nothing here decides anything. It reads artefacts and returns them typed — the ledger, the Lean sources,
// and the relation between a sealed key and the theorem on disk that carries it. Judgement stays in the gates
// that own it.
import { readFileSync, readdirSync, existsSync, statSync, writeFileSync, mkdirSync } from 'node:fs'
import { execSync } from 'node:child_process'
import { createHash } from 'node:crypto'

export const LEDGER_PATH = 'src/ledger/discovered.json'
// Oleans and the verification cache are build artefacts, not sources — they live in a gitignored build dir
// OUTSIDE src/, so dissolving the old src/proof source folder leaves nothing behind. Imports resolve by
// module name from the flat oleans here (LEAN_PATH), so the layout of the .lean sources is free to change.
export const OLEAN_DIR = '.lean-build'

/** THE RECORD HAS FOUR STATES, NOT TWO. `revoked` was carrying two different meanings: a claim that stopped
 *  holding, and a claim that was withdrawn for want of a proof and has since been given one. Reporting the
 *  second as merely withdrawn understates the record — 113 entries whose statement the kernel now checks were
 *  being counted with the 1778 that nobody proved.
 *
 *  Nothing is un-revoked. The original entry's own evidence is still a TypeScript test, and rewriting its
 *  status would erase the fact that it did not hold on what it had. What changes is that the record can now
 *  say both things at once: withdrawn on its own evidence, and STANDING through the theorem that carries it.
 *
 *    standing    — live, kernel-checked, nothing withdrawn
 *    carried     — withdrawn on its own evidence, and its statement is proved by a live theorem
 *    withdrawn   — withdrawn, and nothing proves it
 *    (revoked)   — the raw flag, kept because the chain and every receipt were written against it
 */
export type Status = 'standing' | 'carried' | 'withdrawn'

export interface Entry {
  key: string
  name: string
  receipt: string
  revoked?: boolean
  reason?: string
  supersededBy?: string
  portable?: boolean
  statement?: string
}

/** The whole record, in order. Append-only: withdrawn entries are present and marked, never removed.
 *
 *  CACHED ON THE FILE'S IDENTITY, because it was read 4252 times in a single `pages.ts` run. Every helper
 *  below defaults its parameter to `ledger()`, so `live()`, `liveKeys()`, `byKey()` and `statusOf()` each
 *  re-read and re-parsed the whole 2418-entry file when called without one — and called inside a loop, that
 *  is megabytes of JSON parsed thousands of times. A CPU profile put 7.1s of pages.ts's 16s in this function
 *  and 7.5s in readFileSync beneath it; the site build is 80% of a deploy and this was 45% of its pre-build.
 *
 *  The key is mtime+size, NOT a plain memo. seal-lean.ts and carry.ts WRITE this file and then read it back,
 *  and a cache that ignored that would serve them the record as it was before their own append — which in an
 *  append-only ledger is the one stale read that could cause real damage. A statSync per call is the price,
 *  and it is a rounding error against a parse. */
let _lcache: { key: string; rows: Entry[] } | null = null
export const ledger = (): Entry[] => {
  if (!existsSync(LEDGER_PATH)) return []
  const st = statSync(LEDGER_PATH)
  const key = `${st.mtimeMs}:${st.size}`
  if (_lcache && _lcache.key === key) return _lcache.rows
  const rows = JSON.parse(readFileSync(LEDGER_PATH, 'utf8')) as Entry[]
  _lcache = { key, rows }
  return rows
}

/** The entries that STAND. Everything that judges what the deposit currently claims wants this one. */
export const live = (l: Entry[] = ledger()): Entry[] => l.filter((e) => !e.revoked)

/** Withdrawn but kept — still receipted, still in the chain, no longer claimed. */
export const withdrawn = (l: Entry[] = ledger()): Entry[] => l.filter((e) => e.revoked === true)

/** Withdrawn AND since re-established by a Lean theorem, which the record links rather than un-revoking. */
export const superseded = (l: Entry[] = ledger()): Entry[] => l.filter((e) => e.supersededBy)

export const liveKeys = (l: Entry[] = ledger()): Set<string> => new Set(live(l).map((e) => e.key))
export const byKey = (l: Entry[] = ledger()): Map<string, Entry> => new Map(l.map((e) => [e.key, e]))

/** The octave reading — the deposit counts in eights. A target the theorems earn, never a quota. */
export const octave = (l: Entry[] = ledger()) => ({
  total: l.length, octaves: Math.floor(l.length / 8), remainder: l.length % 8, exact: l.length % 8 === 0,
})

export interface LeanTheorem { name: string; file: string; tactic: string; statement: string; namespace: string }

/** Every .lean under src/proof, walked RECURSIVELY, as a map from basename → path relative to src/proof. The
 *  deposit identifies a proof file by BASENAME everywhere — t.file, the ledger key's namespace, the theorem
 *  pages — so grouping files into src/proof/<domain>/ subdirs keeps that identity: this is the one place that
 *  knows a basename can sit in a subdir, and every consumer still sees 'qpu.lean'. A basename is unique tree-wide. */
/** subdirectories that are NOT sealed proofs and stay outside the enumeration: fixtures/ holds controls like
 *  axiom-control.lean (deliberately unsealed), and node_modules/ is never ours. */
const LEAN_IGNORE_DIRS = new Set(['fixtures', 'node_modules'])
/** The root the walk descends to find every .lean. Each domain keeps its own proofs beside the thing they
 *  prove — src/iso/iec-18033-cryptography/*.lean and src/iso/iec-4879-quantum/*.lean with their .ts families, the rest grouped by the ISO
 *  standard they formalise under src/iso/<standard>/ — so there is no "proof" catch-all folder. The identity
 *  is still the BASENAME (t.file, the ledger key's namespace), so a file is found wherever it lives. */
export const LEAN_ROOTS = ['src']
const walkLeanPaths = (): Map<string, string> => {
  const out = new Map<string, string>()
  const walk = (dir: string): void => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const p = `${dir}/${e.name}`
      if (e.isDirectory()) { if (!LEAN_IGNORE_DIRS.has(e.name)) walk(p) }
      else if (e.name.endsWith('.lean')) {
        const had = out.get(e.name)
        if (had) throw new Error(`two proof files share the basename ${e.name}: ${had} and ${p}`)
        out.set(e.name, p)   // the file's FULL repository-relative path
      }
    }
  }
  for (const r of LEAN_ROOTS) if (existsSync(r)) walk(r)
  return out
}
// BAKED WITH THE CORPUS, on the same measured ground as leanStamp below: nothing reads the corpus after writing
// it in one process. This walked src/ on EVERY call, and leanStamp alone calls leanPathOf once per file — 129
// walks to compute one stamp; readdirSync was 4.2 s of pages.ts's 12.8 s (cpu profile, 2026-11-16). A basename
// the baked map does not hold gets ONE fresh walk before the src/<file> fallback, so a file written after the
// bake is still found and a lookup is never slower than before; invalidateLeanCorpus() drops it with the rest.
let bakedPaths: Map<string, string> | null = null
const leanPathMap = (): Map<string, string> => bakedPaths ??= walkLeanPaths()
/** the repository-relative path of a proof file, by basename — src/iso/iec-18033-cryptography/roots.lean, src/iso/iec-4879-quantum/qpu.lean, src/iso/80000-2-mathematics/z9.lean */
export const leanPathOf = (file: string): string => {
  const hit = leanPathMap().get(file)
  if (hit) return hit
  bakedPaths = walkLeanPaths()
  return bakedPaths.get(file) ?? `src/${file}`
}
export const leanFiles = (): string[] => [...leanPathMap().keys()].sort()

/** ── A GENERATED LEAN FILE IS EXACTLY WHAT ITS GENERATOR WRITES, OR IT IS DRIFT ──────────────────────────
 *  One check for coils.ts, group.ts and bridge.ts, which carried it three times (and two of them not at all
 *  until 2026-10-03: they printed a report without --emit and exited 0). Without `emit` the committed file is
 *  compared to `text` byte for byte — a count is the flattering number, the bytes are what the kernel reads —
 *  and a difference refuses, NAMING the file and its first differing line. With `emit` the file is written
 *  and, when `kernel` is set, put to the kernel at once, refusing on any error line. */
export const generatedLean = (file: string, text: string, o: { emit: boolean; kernel?: boolean; label: string; summary?: string }): void => {
  const p = leanPathOf(file)
  if (!o.emit) {
    const onDisk = existsSync(p) ? readFileSync(p, 'utf8') : ''
    if (onDisk === text) { console.log(`\n✓ ${o.label}: ${o.summary ? o.summary + ' · ' : ''}${p} is exactly what this script generates`); return }
    console.log(`\n✗ ${o.label}: ${p} drifts from what scripts/${o.label}.ts generates — run \`node scripts/${o.label}.ts --emit\``)
    if (!onDisk) console.log('    the file is missing entirely')
    else {
      const a = onDisk.split('\n'), b = text.split('\n')
      const i = a.findIndex((l, k) => l !== b[k])
      console.log(`    first difference at line ${(i < 0 ? Math.min(a.length, b.length) : i) + 1}:\n      on disk:    ${a[i] ?? '(end of file)'}\n      generated:  ${b[i] ?? '(end of file)'}\n    ${a.length} line(s) on disk, ${b.length} generated`)
    }
    process.exit(1)
  }
  const unchanged = existsSync(p) && readFileSync(p, 'utf8') === text
  if (!unchanged) writeFileSync(p, text)
  if (!o.kernel) { console.log(`\n✓ ${o.label}: ${o.summary ? o.summary + ' ' : ''}written to ${p} — run npm run lean to put it to the kernel`); return }
  const cachePath = `${OLEAN_DIR}/.lean-cache.json`
  if (unchanged && existsSync(cachePath)) {
    try {
      const lc = JSON.parse(readFileSync(cachePath, 'utf8')) as Record<string, { hash: string; format: number; ok: boolean }>
      const hit = lc[file]
      const h = createHash('sha256').update(text).digest('hex')
      if (hit && hit.format === 3 && hit.ok && hit.hash === h) {
        console.log(`\n✓ ${o.label}: ${o.summary ?? p} — unchanged, kernel verdict cached`)
        return
      }
    } catch { /* corrupt cache falls through to lean */ }
  }
  console.log(`\nwrote ${p} — putting it to the kernel:`)
  let out = ''
  mkdirSync(OLEAN_DIR, { recursive: true })
  try { out = String(execSync(`LEAN_PATH=${OLEAN_DIR} lean ${leanPathOf(file)}`, { encoding: 'utf8', stdio: 'pipe' })) }
  catch (e) { out = String((e as { stdout?: string }).stdout ?? '') + String((e as { stderr?: string }).stderr ?? '') }
  const errors = out.split('\n').filter((l) => /error:/.test(l))
  if (errors.length) { console.log('  ✗ refused:\n' + errors.slice(0, 8).map((l) => '    ' + l).join('\n')); process.exit(1) }
  console.log(`  ✓ the kernel accepted ${o.summary ?? 'it'}`)
}

/** Files written by scripts/imagine.ts — the enumerated family, whose pages are computed from their keys
 *  rather than pre-rendered. Read from the corpus, never listed, so it cannot drift from what the generator
 *  actually writes. */
export const isEnumeratedFile = (file: string): boolean => /^imagined(_\d+)?\.lean$/.test(file)

/** The theorem names in those files. Three separate places had grown their own copy of this walk — the page
 *  builder, the page gate and the formula feed — which is three chances for the published surface, the gate
 *  that checks it and the feed that advertises it to disagree about which keys exist. One owner. */
export const enumeratedNames = (): Set<string> => {
  const out = new Set<string>()
  for (const t of leanTheorems()) if (isEnumeratedFile(t.file)) out.add(t.name)
  return out
}

/** True when a ledger key names a theorem of the enumerated family, and so has no pre-rendered page. */
export const isComputedKey = (key: string, names: Set<string> = enumeratedNames()): boolean =>
  key.startsWith('lean_imagined_') && names.has(key.replace('lean_imagined_', ''))

// READ ONCE PER VERSION OF THE FILE. The theorem-record builder read the same proof files once per theorem —
// creditedIn, closureOf and definitionsFor each call this — and readFileSync was 57 s of its 104 s (cpu
// profile, 2026-11-16). Keyed on mtime+size like ledger(), not baked: generators here write a .lean file and
// read it back in one process, and a stat per call is what keeps that read fresh.
const sourceCache = new Map<string, { key: string; src: string }>()
export const leanSource = (file: string): string => {
  const p = leanPathOf(file)
  const st = statSync(p)
  const key = `${st.mtimeMs}:${st.size}`
  const hit = sourceCache.get(p)
  if (hit && hit.key === key) return hit.src
  const src = readFileSync(p, 'utf8')
  sourceCache.set(p, { key, src })
  return src
}

/** Every theorem on disk, with the file that carries it and the tactic that closed it. ONE parse of the
 *  `theorem` syntax, so a change to how proofs are written is a change in one place. */
/** A theorem's statement text, with comments removed and whitespace flattened.
 *
 *  A TRAILING COMMENT IS NOT PART OF THE FORMULA. Stripping only whole-line comments (`^\s*--`) left a
 *  comment that trailed a CONTINUED line embedded in the statement, and the page then printed
 *  `... == d) -- σ ∘ σ = id everywhere — the shared involution ∧ ((List.range 10)...` — English spliced
 *  between two conjuncts, published as mathematics. A comment runs to end of line wherever it starts. */
export const normalizeStatement = (raw: string): string =>
  raw.split('\n').map((l) => l.replace(/(^|\s)--.*$/, '')).join(' ').replace(/\s+/g, ' ').trim()

// MEMOISED, BECAUSE CALLERS TREAT THIS AS A LOOKUP AND IT IS A FULL PARSE OF THE CORPUS.
// `fileOfKey(key)` defaults its second argument to `leanTheorems()`, so a caller looping over the ledger
// re-read and re-scanned every .lean file once per entry. That was invisible while both numbers were small;
// at 28352 entries against 73 files it turned one gate into a twenty-five-minute step, and nothing reported
// a problem — it simply got slower, which is the failure mode that never raises an error.
//
// The cache is keyed on what the files ARE, not on time or on a run having happened: each file's size and
// mtime. Generators here WRITE .lean and then read theorems back in the same process, and a cache that
// ignored that would hand them the corpus as it stood before they wrote it — stale, plausible, and silent.
// Stat-ing the files costs one syscall each and is what makes the cache safe rather than merely fast.
let leanCache: { stamp: string; out: LeanTheorem[] } | null = null
// BAKED ONCE PER PROCESS, WHICH IS THE WHOLE POINT OF A ROOT. The first version re-stat'ed all 75 files on
// every call so the cache could never be stale — and a CPU profile of the slowest step in the chain put 180
// of its 211 seconds inside statSync and readdirSync. The parse it replaced was gone; a syscall storm had
// taken its place, and the step got slower the more the corpus grew, exactly like the defect it fixed.
//
// qpu.uuidna.com refuses a request for every row and answers from a BAKED ROOT or from the one piece a key
// sits in. A root that is re-derived per call is not a root. This one is computed on first use and kept.
//
// THAT IS ONLY SAFE BECAUSE NOTHING HERE READS THE CORPUS AFTER WRITING TO IT, and that was measured rather
// than assumed: of every script that writes a .lean file, none calls leanTheorems, leanFiles, theoremOfKey or
// fileOfKey afterwards in the same process — supersede.ts reads the corpus before it writes retained.lean,
// and clusters.ts writes JSON, not Lean. Generators write and then hand the file to a SEPARATE lean process.
// A future writer that needs a fresh read calls invalidateLeanCorpus(); the alternative is paying for a stat
// of the whole directory on every lookup, forever, against a case that does not exist.
let bakedStamp: string | null = null
const leanStamp = (): string => bakedStamp ??=
  leanFiles().map((f) => { const st = statSync(leanPathOf(f)); return `${f}:${st.size}:${st.mtimeMs}` }).join('|')

/** Drop the baked corpus root. For a process that writes a .lean file and then reads theorems back — none
 *  does today — call this between the write and the read, or the read answers from before the write. */
export const invalidateLeanCorpus = (): void => { bakedStamp = null; leanCache = null; nameCache = null; bakedPaths = null }

export const leanTheorems = (): LeanTheorem[] => {
  const stamp = leanStamp()
  if (leanCache && leanCache.stamp === stamp) return leanCache.out
  const out: LeanTheorem[] = []
  for (const file of leanFiles()) {
    const src = leanSource(file)
    const ns = src.match(/^namespace\s+([A-Za-z_0-9.]+)/m)?.[1] ?? file.replace('.lean', '')
    // Binders may come before the statement's colon: `theorem name (r : R) (h : P) : Q := by …` is a theorem, and the
    // verifier counts it. The statement is the text after the first colon that is outside every binder bracket, so a
    // colon inside a binder is never taken for the statement's colon, and a binder-free theorem reads exactly as before.
    for (const h of src.matchAll(/^theorem\s+([A-Za-z_0-9]+)/gm)) {
      const name = h[1]
      let depth = 0, colon = -1
      for (let i = (h.index ?? 0) + h[0].length; i < src.length; i++) {
        const c = src[i]
        if (c === '(' || c === '[' || c === '{') depth++
        else if (c === ')' || c === ']' || c === '}') depth--
        else if (c === ':' && depth === 0 && src[i + 1] !== '=') { colon = i; break }
      }
      if (colon < 0) continue
      const tail = src.slice(colon + 1).match(/^([\s\S]*?):=\s*(by decide|rfl|by\s+\w+)/)
      if (!tail) continue
      out.push({ name, file, namespace: ns, tactic: tail[2], statement: normalizeStatement(tail[1]) })
    }
  }
  leanCache = { stamp, out }
  return out
}

/** Which file carries the theorem a sealed key was minted from.
 *
 *  Keys carry their naming HISTORY: older entries are `lean_<theorem>` and current ones are
 *  `lean_<namespace>_<theorem>`. Comparing whole keys called 25 living theorems orphans, and splitting key
 *  text invented a family per theorem. Matching on the theorem IDENTIFIER is what survives both conventions,
 *  and it is the only comparison any caller should be making. */
/** The domain `by decide` actually walked — the count of cases the kernel exhausted, read off the
 *  statement. One definition: scripts/leandoc.ts and scripts/pages.ts each had their own copy of this,
 *  byte-identical, so the number a theorem page prints and the number the front pages rank by could
 *  drift apart on the next edit to either. */
const splitTopConjuncts = (s: string): string[] => {
  const parts: string[] = []
  let depth = 0, start = 0
  for (let i = 0; i < s.length; i++) {
    const c = s[i]
    if (c === '(' || c === '[' || c === '{') depth++
    else if (c === ')' || c === ']' || c === '}') depth--
    else if (depth === 0) {
      if (c === '∧') { parts.push(s.slice(start, i)); start = i + 1 }
      else if (c === '&' && s[i + 1] === '&') { parts.push(s.slice(start, i)); start = i + 2; i++ }
    }
  }
  parts.push(s.slice(start))
  return parts.map((p) => p.trim()).filter(Boolean)
}
const iteratedCount = (clause: string): number => {
  let n = 1, found = false
  for (const m of clause.matchAll(/List\.range'\s+\d+\s+(\d+)/g)) { n *= Number(m[1]); found = true }
  for (const m of clause.matchAll(/List\.range\s+(\d+)/g)) { n *= Number(m[1]); found = true }
  for (const m of clause.matchAll(/\[([0-9,\s]+)\](?=(?:\s|\))*\.(?:all|any|filter|map|foldl|foldr)\b)/g)) {
    n *= Math.max(1, m[1].split(',').filter((x) => x.trim()).length)
    found = true
  }
  return found ? n : 1
}
export const domainOf = (statement: string): number => {
  const parts = splitTopConjuncts(statement)
  return parts.reduce((sum, p) => sum + iteratedCount(p), 0)
}

/** How many theorems there are, and how many ledger keys name them — which are NOT the same number.
 *
 *  The deposit published its live-key count as though it were a count of theorems. It is not: src/proof holds
 *  the theorems; the ledger once held more live keys than that, because 24 carried two — one minted
 *  before keys had a namespace (`lean_units_are_six`) and one after (`lean_z9_units_are_six`). Both were live
 *  and both are legitimate history, but counting a key as a theorem overstates the deposit. Those 24 second
 *  addresses were retired in favour of their namespaced form, so no theorem now carries two. The 8 `rfl`
 *  DECLARATIONS have no key at all, because seal-lean.ts seals exhaustions (`by decide`) and proofs, never rfl — and they are declarations,
 *  never theorems, by the definition this file states.
 *
 *  Lean decides what a theorem is. Every count of theorems is taken from src/proof; a count of keys is
 *  called a count of keys. */
export interface Census {
  theorems: number; byDecide: number; proved: number; rfl: number
  liveKeys: number; sealedTheorems: number; surplusKeys: number; unresolvableKeys: number; unsealed: number
}

// THE CLAY FLOOR IS REMOVED (2026-09-14). clayFloor() joined the statements of index.lean into one string, checked
// it against 18 listed words, and fed "0 of 7" to the README, the paper, CHALLENGES and the gates. A word search
// proves nothing about a conjecture. The author: "this code proves nothing … remove the hacked code misleading the
// public". The author's claim is stated in his name on the front page.

/** THE VERIFICATION ADVANTAGE, read off src/iso/80000-2-mathematics/speed.lean rather than retyped.
 *
 *  The deposit proves this and does not say it where anyone reads: measured over the front pages, four of
 *  eight proved properties were stated, and the four missing ones were the whole advantage. A boundary that
 *  is stated loudly while the result is left in a source file is not modesty, it is a page that misinforms
 *  in the other direction.
 *
 *  Everything here comes from the `def`s the theorems in that file decide over, so the page and the kernel
 *  cannot disagree, and none of it is a number typed into prose. */
export interface Advantage {
  recomputeUs: number; verifyUs: number; nsPerVerify: number; leaves: number; rounds: number; ratio: number
}

export const advantage = (): Advantage => {
  const src = leanSource('speed.lean')
  const num = (name: string): number => {
    const m = src.match(new RegExp('def\\s+' + name + '\\s*:\\s*Nat\\s*:=\\s*(\\d+)'))
    if (!m) throw new Error('speed.lean no longer defines ' + name + ' — the advantage cannot be reported without it')
    return Number(m[1])
  }
  const recomputeUs = num('recomputeUs'), verifyUs = num('verifyUs'), nsPerVerify = num('nsPerVerify')
  const leaves = 2 ** 20
  return { recomputeUs, verifyUs, nsPerVerify, leaves, rounds: 20, ratio: Math.floor(recomputeUs / verifyUs) }
}

/** WHAT A THEOREM OF THIS DEPOSIT IS — one definition, because the word was carrying four.
 *
 *  Asked for the exact definition, the deposit could produce four different numbers, and all four were in
 *  use in its own pages:
 *
 *    a `theorem` declaration the kernel accepts   — sorry-free, axiom-free, in src/proof
 *    of those, closed by EXHAUSTION (`by decide`) — the kernel evaluated the proposition at every point
 *    a live key in the ledger                     — an ADDRESS; 0 theorems carry two, one resolves to none
 *    an entry in the append-only ledger           — a RECEIPT, and most of them are withdrawn
 *
 *  The repo's own rule already chose, in seal-lean.ts: "`by decide` is algebra — the kernel evaluates the
 *  proposition over its whole finite domain and the result is a computation, not a convention. `rfl` on a
 *  declared constant proves the declaration and nothing else — it is not evidence." That is why seal-lean
 *  seals `by decide` and refuses `rfl`, and it is the line taken here.
 *
 *  A THEOREM OF THIS DEPOSIT is a declaration in src/proof that the Lean kernel accepts, free of `sorry`,
 *  and closed EITHER by exhaustion over a stated finite domain with no axiom at all, OR by a proof for every
 *  value resting only on the standard axioms propext and Quot.sound (lean.ts refuses anything else). The
 *  second kind was added 2026-09-14 — the user: "Go", on making real kernel proofs sealable — and seal-lean
 *  seals both, each marked as what it is. A declaration closed by `rfl` is a definitional unfolding and is
 *  counted separately, never as a theorem. A key is an address and an entry is a receipt; neither is a
 *  theorem, and scripts/contradictions.ts fails the build when either count is printed next to the word.
 *  (The first deploy after the proofs landed failed on exactly this: PRIOR-ART.md counted 629 sealed
 *  theorems while this count still read 625 exhaustions.) */
export const THEOREM_DEFINITION =
  'a declaration in the deposit\'s Lean sources that the Lean kernel accepts — sorry-free — and closes either by exhaustion over a stated finite domain with no axiom, or by a proof for every value on the standard axioms propext and Quot.sound'

/** The count that definition yields. Everything reporting "theorems" should read this. */
export const theoremCount = (): number => { const c = census(); return c.byDecide + c.proved }

/** THE DIGIT SPLIT, read off src/iso/80000-2-mathematics/split.lean rather than retyped.
 *
 *  Measured after the theorems were written: not one of them reached the front pages. They were in the
 *  collected paper — a hundred pages — and on their own theorem pages, and a reader of the homepage saw
 *  none of it, including the answer to what paying the two coins buys. Proved and unsaid is the underclaim
 *  this deposit had no guard against until the inverse ratchet.
 *
 *  Every value comes from the `def`s the kernel decides over in that file, so the page cannot drift from
 *  the theorems and nothing here is a number typed into prose. */
export interface Split {
  tokens: number[]; singles: number[]; coins: number; coinStep: number; sealBits: number
  exhaustible: number[]; halting: number[]; payments: number; orbitPeriod: number
}

export const split = (): Split => {
  const src = leanSource('split.lean')
  const list = (name: string): number[] => {
    const m = src.match(new RegExp('def\\s+' + name + '\\s*:\\s*List Nat\\s*:=\\s*\\[([^\\]]*)\\]'))
    if (!m) throw new Error('split.lean no longer defines ' + name)
    return m[1].split(',').map((x) => Number(x.trim()))
  }
  const num = (name: string): number => {
    // A plain numeral only. `eval` on a source file is how a build starts executing whatever the file
    // happens to contain, and reading a constant does not need it.
    const m = src.match(new RegExp('def\\s+' + name + '\\s*:\\s*Nat\\s*:=\\s*(\\d+)'))
    if (!m) throw new Error('split.lean no longer defines ' + name + ' as a plain numeral')
    return Number(m[1])
  }
  const tokens = list('tokens'), singles = list('singles')
  const coins = num('coins'), coinStep = 3 * coins, sealBits = num('sealBits')
  return {
    tokens, singles, coins, coinStep, sealBits,
    exhaustible: tokens.filter((t) => t % coinStep === 0),
    halting: tokens.filter((t) => t % coinStep !== 0),
    payments: sealBits / coins,
    orbitPeriod: 6,
  }
}

export const census = (): Census => {
  const T = leanTheorems()
  const keys = (live() as { key: string }[]).filter((e) => e.key.startsWith('lean_')).map((e) => e.key)
  const named = new Set<string>()
  let matched = 0
  for (const k of keys) {
    const t = theoremOfKey(k, T)
    if (t) { named.add(t.file + '::' + t.name); matched++ }
  }
  // The arithmetic closes exactly, and is asserted in scripts/contradictions.ts:
  //   liveKeys = sealedTheorems + surplusKeys + unresolvableKeys
  // The unresolvable one is `lean_add_group`, whose name is declared in two files and whose key predates
  // namespaces, so no single theorem can be said to be the one it was minted from.
  return {
    theorems: T.length,
    byDecide: T.filter((t) => t.tactic === 'by decide').length,
    proved: T.filter((t) => t.tactic !== 'by decide' && t.tactic !== 'rfl').length,
    rfl: T.filter((t) => t.tactic === 'rfl').length,
    liveKeys: keys.length,
    sealedTheorems: named.size,
    surplusKeys: matched - named.size,
    unresolvableKeys: keys.length - matched,
    unsealed: T.length - named.size,
  }
}

// The name index behind theoremOfKey's lookup, rebuilt whenever the corpus itself changes.
let nameCache: { stamp: string; by: Map<string, { t: LeanTheorem; i: number }[]> } | null = null
const nameIndex = (thms: LeanTheorem[]): Map<string, { t: LeanTheorem; i: number }[]> => {
  const stamp = leanStamp()
  if (nameCache && nameCache.stamp === stamp) return nameCache.by
  const by = new Map<string, { t: LeanTheorem; i: number }[]>()
  thms.forEach((t, i) => { const a = by.get(t.name); if (a) a.push({ t, i }); else by.set(t.name, [{ t, i }]) })
  nameCache = { stamp, by }
  return by
}

/** THE OTHER DIRECTION, INDEXED THE SAME WAY: name → the first key ending in `_<name>`, for every name at once.
 *  The scripts asked it one name at a time — `[...keys].find((k) => k.endsWith('_' + name))` — which copies and
 *  scans the whole key set per name: measured 2026-11-16 over 26357 names it was ~700M comparisons, and formulas.ts
 *  spent ~56 s of the ship's gate path on it (chain-timer). The answer is identical: a key ends with `_name`
 *  exactly when `name` is the text after one of its underscores, and the first key in iteration order is kept,
 *  as `find` keeps it. Build it once per key set; look up with `.get(name)`. */
export const keyBySuffix = (keys: Iterable<string>): Map<string, string> => {
  const by = new Map<string, string>()
  for (const k of keys) {
    for (let i = k.indexOf('_'); i !== -1; i = k.indexOf('_', i + 1)) {
      const s = k.slice(i + 1)
      if (!by.has(s)) by.set(s, k)
    }
  }
  return by
}
const namedIn = (rest: string, thms: LeanTheorem[]): LeanTheorem[] => {
  const by = nameIndex(thms)
  const hits: { t: LeanTheorem; i: number }[] = []
  for (let i = 0; i < rest.length; i++) {
    if (i && rest[i - 1] !== '_' && rest[i - 1] !== '.') continue
    for (const h of by.get(rest.slice(i)) ?? []) hits.push(h)
  }
  return hits.sort((a, b) => a.i - b.i).map((h) => h.t)
}

export const theoremOfKey = (key: string, thms: LeanTheorem[] = leanTheorems()): LeanTheorem | null => {
  const rest = key.replace(/^lean_/, '')
  const flat = (x: string) => x.toLowerCase().replace(/[^a-z0-9]/g, '')

  // A NAME IS NOT AN IDENTIFIER WHEN IT IS NOT UNIQUE. `add_group` is declared in both mechanical.lean and
  // z9.lean with DIFFERENT statements, so matching on the trailing name alone sent lean_z9_add_group to
  // mechanical.lean — the page then printed a formula that was not the one its key was minted from. The
  // namespace the key carries is what separates them, so it is tried first, exactly.
  // INDEXED BY NAME, because this is called once per ledger entry and was scanning every theorem each time —
  // 28352 × 26132 string comparisons for what is a lookup. The match is unchanged: a theorem qualifies when
  // its name IS the key's remainder, or is a suffix of it starting right after a `_` or a `.`. Those are the
  // only candidates, and there are at most as many as the key has separators, so they are looked up instead
  // of everything being tested. The index is built only for the shared default corpus; a caller passing its
  // own list gets the original scan, since caching someone else's array on a global would be a stale answer
  // waiting to happen.
  const named = thms === leanTheorems() ? namedIn(rest, thms) : thms.filter((t) => rest === t.name || rest.endsWith('_' + t.name) || rest.endsWith('.' + t.name))
  if (named.length <= 1) return named[0] ?? null
  for (const t of named) {
    const prefix = rest.slice(0, rest.length - t.name.length).replace(/[_.]$/, '')
    if (prefix && (flat(prefix) === flat(t.namespace) || flat(prefix) === flat(t.file.replace('.lean', '')))) return t
  }
  // Ambiguous: the name is shared and the key does not say which. Returning one at random is how the wrong
  // statement got onto a page, so this returns nothing and the caller shows nothing.
  return null
}

/** The file alone, for callers that only need to know where a key was minted from. Delegates to
 *  theoremOfKey so the two-convention matching above is written once and cannot drift between them. */
export const fileOfKey = (key: string, thms: LeanTheorem[] = leanTheorems()): string | null =>
  theoremOfKey(key, thms)?.file ?? null

/** Frontmatter written as `-- key: value` at the head of a Lean file, before its prose. */
/** ONE DEFINITION OF A FIELD LINE AND OF ITS CONTINUATION, shared with scripts/leandoc.ts — which used to
 *  drop as many header LINES as this reader found KEYS, so every multi-line field leaked its tail into the
 *  file's summary and README.md described capacity.lean as "4122, 2005), which fixes 4 bits of version…".
 *  Fifty files continue a field on an indented `--   ` line; three state a key on several lines. Both are
 *  one value here, and both are frontmatter there. */
const FM_FIELD = /^\s*--\s*([a-z][a-z0-9_]*):\s*(.+?)\s*$/
const FM_CONT = /^\s*--\s{2,}(\S.*?)\s*$/
/** The header of a .lean file — every comment line before the first declaration — split ONCE into its fields
 *  and its prose. A key stated on several lines, or continued on an indented one, is one value (three files
 *  state prior_art_note on three lines; fifty continue a field — this kept the last line of a repeated key,
 *  and PRIOR-ART.md credited group.lean with half a sentence). The prose is every header line that is neither,
 *  which is what a summary is; scripts/leandoc.ts and scripts/priorart-gen.ts both read this and parse nothing. */
export const header = (file: string): { fields: Record<string, string>; prose: string[] } => {
  const fields: Record<string, string> = {}
  const prose: string[] = []
  let open: string | null = null
  for (const line of leanSource(file).split('\n')) {
    const m = line.match(FM_FIELD)
    if (m) { fields[m[1]] = fields[m[1]] ? fields[m[1]] + ' ' + m[2] : m[2]; open = m[1]; continue }
    const c = open ? line.match(FM_CONT) : null
    if (c) { fields[open!] += ' ' + c[1]; continue }
    open = null
    if (/^\s*--/.test(line)) { prose.push(line); continue }
    if (line.trim() === '' || /^(import|set_option)/.test(line)) continue
    break
  }
  return { fields, prose }
}
export const frontmatter = (file: string): Record<string, string> => header(file).fields

/** THE TWO QUESTIONS, ASKED ONE WAY. Eight scripts spelled "does this entry stand" as their own inline
 *  predicate — `!e.revoked` here, `filter((e) => e.revoked)` there, `e.revoked === true` elsewhere. The
 *  predicates happened to agree, but agreement by coincidence is what a shared definition removes: a
 *  withdrawn entry that later grows a third state (superseded is already one) would need finding in eight
 *  places, and this session has twice watched a private copy answer differently from its siblings. */
export const isLive = (e: Entry): boolean => !e.revoked

/** The state of one entry, as the record can actually justify it.
 *
 *  THE SUCCESSOR MUST ITSELF STAND. The first version of this read `e.supersededBy ? 'carried' : 'withdrawn'`
 *  — the mere PRESENCE of a forwarding key was taken as proof that the statement survives. Twenty-five entries
 *  forward to a key that is itself withdrawn, and every one of them was being reported as carried: the record
 *  claimed a live proof at the far end of a link that leads nowhere. CHALLENGES.md published those links, and
 *  the seal gate caught a page citing a withdrawn theorem, which is how this was found rather than shipped.
 *  A carry is a claim about where the proof is now, so it is only a carry when there is a proof there.
 *
 *  AND THE LINK CAN BE MORE THAN ONE HOP. That fix stopped at the first heir, and three claims were reading
 *  as withdrawn while their proof was two links away: `add_group` forwards to `lean_add_group`, which was
 *  itself retired when the file-prefixed address format arrived and forwards to `lean_z9_add_group`, which
 *  is live and decides exactly the claim. The record said where the proof went, twice, and the reader
 *  stopped after the first sentence. Walking the chain does NOT weaken the check above — a chain ending at
 *  a revoked entry with nowhere further to go is still withdrawn, which is the whole content of "the
 *  successor must itself stand". A cycle or an implausibly long chain is withdrawn too: the record has
 *  stopped making sense at that point, and reporting a carry on it would be trusting a loop. */
export const CARRY_HOPS = 16

/** The key that actually holds the proof for a carried entry — the LIVE end of the forwarding chain, not
 *  the first link. CHALLENGES.md published the first link and the seal gate refused the page: `euler_units_pow6`
 *  forwards to `lean_euler_units_pow_six`, which is retired and forwards on to `lean_z9_euler_units_pow_six`.
 *  Citing the middle of a chain sends a reader to a page that says the theorem moved. One walk, used by both
 *  `statusOf` and every surface that prints where the proof went, so the status and the citation cannot
 *  disagree about which key that is. */
export const carrierOf = (e: Entry, l: Entry[] = ledger()): string | null => {
  if (!e.revoked) return null
  const seen = new Set<string>([e.key])
  let cur = e
  for (let hop = 0; hop < CARRY_HOPS; hop++) {
    if (!cur.supersededBy || seen.has(cur.supersededBy)) return null
    seen.add(cur.supersededBy)
    const heir = l.find((x) => x.key === cur.supersededBy)
    if (!heir) return null
    if (!heir.revoked) return heir.key
    cur = heir
  }
  return null
}

export const statusOf = (e: Entry, l: Entry[] = ledger()): Status => {
  if (!e.revoked) return 'standing'
  return carrierOf(e, l) ? 'carried' : 'withdrawn'
}

/** Entries whose statement stands, whether by their own seal or through the theorem that carries it. This is
 *  the honest answer to "how much of this deposit is proved" — it is NOT the same as `live`, which counts
 *  only the entries that carry their own proof, and both numbers are worth reporting separately. */
export const carried = (l: Entry[] = ledger()): Entry[] => l.filter((e) => statusOf(e, l) === 'carried')
export const proved = (l: Entry[] = ledger()): Entry[] => l.filter((e) => statusOf(e, l) !== 'withdrawn')
export const isWithdrawn = (e: Entry): boolean => e.revoked === true

// ── THE ℤ/9 SETS, COMPUTED AND CHECKED AGAINST THE THEOREM THAT PROVES THEM ────────────────────────────────
//
// The tooling had these written out as literals — `[1,2,4,5,7,8]` for the units, `[3,6,0]` for the triad,
// `[1,2,4,8,7,5]` for the orbit — in imagine.ts, fold.ts and pages.ts. Every one of them is COMPUTED in
// src/0 and PROVED in src/proof, so the literal was a third copy that no gate was checking: change the
// modulus and the runtime and the kernel would both follow while the tooling silently kept describing ℤ/9.
//
// These compute the set and then refuse to return it unless the sealed theorem that proves it is live in the
// ledger. That is the whole point — not that the numbers are right today, but that the tooling cannot go on
// using them after the proof behind them stops standing.
import { units as runtimeUnits, triad as runtimeTriad, vortexOrbit as runtimeOrbit } from '../0/index.ts'

/** Is a live key addressing this THEOREM, whatever key it is filed under?
 *
 *  The check used to require one exact key string, and retiring 24 duplicate addresses broke it instantly:
 *  `lean_units_are_six` was withdrawn in favour of `lean_z9_units_are_six`, the theorem never stopped being
 *  proved, and the API refused to serve the units. The guarantee is meant to be "a live theorem proves
 *  this", and a key is an ADDRESS — the same distinction that put 330 dead URLs in the deposition records
 *  this morning, here in the one place that decides whether the tooling may use a value at all.
 *
 *  Resolving through theoremOfKey means the guarantee survives a rename or a re-address and still fails
 *  when the proof itself goes — which is what it was for. */
// MEMOISED, because the first version was O(live keys × theorems) PER CALL and units() is called from
// everywhere: it resolved every live key against every kernel-accepted declaration on each invocation
// and took `npm run ci:local` past ten minutes. The set of names reachable from a live key is built once,
// on the same mtime+size key the ledger cache uses, so a script that writes the ledger and reads it back
// still sees its own append.
let _provenCache: { key: string; names: Set<string> } | null = null
const ledgerFileKey = (): string => {
  const st = existsSync(LEDGER_PATH) ? statSync(LEDGER_PATH) : null
  return st ? `${st.mtimeMs}:${st.size}` : 'none'
}
const provenNames = (): Set<string> => {
  const ck = ledgerFileKey()
  if (_provenCache && _provenCache.key === ck) return _provenCache.names
  const thms = leanTheorems()
  const names = new Set<string>()
  for (const k of liveKeys()) { const t = theoremOfKey(k, thms); if (t) names.add(t.name) }
  _provenCache = { key: ck, names }
  return names
}

// THE LIVE-KEY SET, ON provenNames' FILE KEY. provenLive asked `liveKeys().has(key)` once per key, and liveKeys()
// builds a set of every live key on each call — 2.2 s of pages.ts's 12.8 s (cpu profile, 2026-11-16). Keyed on the
// ledger file's mtime+size like provenNames, so a script that appends and reads back sees its own append, and the
// two halves of provenLive now always read the same ledger.
let _liveSetCache: { key: string; set: Set<string> } | null = null
const liveKeySet = (): Set<string> => {
  const ck = ledgerFileKey()
  if (_liveSetCache && _liveSetCache.key === ck) return _liveSetCache.set
  _liveSetCache = { key: ck, set: liveKeys() }
  return _liveSetCache.set
}

const provenLive = (key: string): boolean => {
  if (liveKeySet().has(key)) return true
  const want = theoremOfKey(key, leanTheorems())
  return want ? provenNames().has(want.name) : false
}

const backedBy = (key: string, value: number[], what: string): number[] => {
  if (!provenLive(key)) {
    throw new Error(
      `api: refusing to serve ${what} — the theorem that proves it (${key}) is not live in the ledger. ` +
      `The value would still compute; what is missing is the reason to trust it. Prove it, or stop using it.`)
  }
  return value
}

/** The six units of ℤ/9 — computed, and served only while lean_units_are_six stands. */
export const units = (): number[] => backedBy('lean_units_are_six', runtimeUnits(), 'the units')

/** The triad {3,6,9} — the non-units, the merkaba's axis. */
export const triad = (): number[] => backedBy('lean_units_are_six', runtimeTriad(), 'the triad')

/** The doubling orbit 1,2,4,8,7,5 — six turns before it returns to where it began.
 *  THE BACKING USED TO BE THE REFLECTION THEOREM. This served the ORBIT on the authority of a theorem about
 *  r(d) = 10 − d, which decides nothing about doubling; it was reachable only because that theorem's name
 *  carried the word `riemann` and the orbit felt like it belonged to the same family. The renaming of the
 *  seven exposed it — the old key stopped resolving and the value stopped being servable. The backing is now
 *  the theorem that decides exactly this sentence: the orbit closes at six and its six points are distinct. */
export const orbit = (): number[] =>
  backedBy('lean_windows_the_orbit_is_one_closed_loop_of_six_distinct_points', runtimeOrbit(), 'the doubling orbit')

/** THE MOD-3 CLASSES — the merkaba's axis and its two tetrahedra, computed from the partition rather than
 *  typed. These were the literals I missed when I claimed the tooling held no hardcoded ℤ/9 sets: the claim
 *  was scoped to the three patterns I had grepped for, which is how a check confirms what it was told to look
 *  for and nothing else. Backed by the theorem that proves the classes partition the ring 3+3+3. */
export const tetA = (): number[] =>
  backedBy('lean_merkaba_the_three_classes_partition_z9',
    Array.from({ length: 9 }, (_, d) => d).filter((d) => d % 3 === 1), 'the first tetrahedron')

export const tetB = (): number[] =>
  backedBy('lean_merkaba_the_three_classes_partition_z9',
    Array.from({ length: 9 }, (_, d) => d).filter((d) => d % 3 === 2), 'the second tetrahedron')

/** The axis {3,6,0} — the same partition's third class, and the triad by another name. */
export const axis = (): number[] =>
  backedBy('lean_merkaba_the_three_classes_partition_z9',
    Array.from({ length: 9 }, (_, d) => d).filter((d) => d % 3 === 0), 'the axis')

/** THE RELEASE BEFORE THIS COMMIT — the tag a committed page may name. release.ts mints the next tag on the runner and
 *  pushes it with the hooks on; the hook regenerates the pages, and a page that embeds "the latest tag" then reads the
 *  tag being minted while the committed text names the one before — so the tag push refuses itself (ACCOUNTING.md,
 *  2026-11-03, and the dirty-tree release before it). A tag pointing at HEAD is the release of THIS commit, not a release
 *  this commit can describe; the newest tag not at HEAD is the same string on the author's machine and on the runner.
 *
 *  WHICH COMMIT IS "THIS COMMIT" DEPENDS ON WHO IS ASKING (measured 2026-11-08, the second release in a row). A page
 *  being GENERATED goes into the next commit, whose parent is HEAD — so a tag at HEAD is a release before it and must be
 *  named. A committed page being CHECKED at push time sits in HEAD itself, whose parent is HEAD^ — so a tag at HEAD is
 *  its own release and must not be. "The newest tag not at HEAD" answered both questions with one rule and was wrong for
 *  the first whenever HEAD was itself a release commit: the page generated at v9.8.4's commit named v9.8.3, the push
 *  check at v9.8.5's commit regenerated v9.8.4, and the push refused itself. No function of HEAD alone satisfies both
 *  readings, so the reader says which page it holds: PAGE_COMMIT=HEAD means "the page committed at HEAD" (the push
 *  gate sets it), anything else means "the page for the commit about to be made". Both read the tags MERGED into the
 *  page's parent, newest by version, so an unrelated tag on another branch is never named. */
/** THE PUBLISHED LINE, AND THE DRAFTS ABOVE IT DELETED. Only a tag on origin is published provenance; a local tag past
 *  the last one there was minted here and never pushed. It was counted as history twice on 2026-11-09: release.ts
 *  derived v9.8.8 from a refused v9.8.7 (burning a number nobody saw), and next read an unpushed v9.8.8 as "the tree
 *  is released" and pushed nothing. Deleting a draft frees its number for the run about to mint it again. Returns the
 *  version tags on origin, oldest first — empty offline, when nothing is deleted and the caller falls back to the
 *  local tags, the old behaviour and the old risk. */
export const semverOf = (t: string): number[] | undefined => t.match(/^v(\d+)\.(\d+)\.(\d+)$/)?.slice(1).map(Number)
export const byVersion = (a: string, b: string): number => { const x = semverOf(a)!, y = semverOf(b)!; return x[0] - y[0] || x[1] - y[1] || x[2] - y[2] }
export const publishedTags = (): string[] => {
  let published: string[] = []
  try {
    published = execSync('git ls-remote --tags --refs origin', { encoding: 'utf8', timeout: 20_000, stdio: ['ignore', 'pipe', 'ignore'] })
      .split('\n').map((l) => l.split('refs/tags/')[1] ?? '').filter((t) => semverOf(t)).sort(byVersion)
  } catch { return [] }
  const top = published.at(-1)
  if (!top) return published
  for (const t of execSync('git tag', { encoding: 'utf8' }).trim().split('\n').filter((x) => semverOf(x) && byVersion(x, top) > 0)) {
    execSync(`git tag -d ${t}`, { stdio: 'ignore' })
    console.log(`  · deleted unpublished tag ${t} — never on origin, so its number is reused`)
  }
  return published
}

export const releasedBefore = (fallback = 'v0'): string => {
  try {
    const parent = process.env.PAGE_COMMIT === 'HEAD' ? 'HEAD^' : 'HEAD'
    const tags = execSync(`git tag --merged ${parent} --sort=-version:refname`, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim().split('\n').filter(Boolean)
    return tags.find((t) => /^v\d+\.\d+\.\d+$/.test(t)) ?? fallback
  } catch { return fallback }
}
