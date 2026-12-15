#!/usr/bin/env node
// PAGES — the README and the homepage, from one generator, ordered by the sequence.
//
// There were two generators before: scripts/readme.ts for the repo file, and a hand-written index.md for the
// site. Two sources for the same claims is how they drift, so this replaces both. Every claim is written once
// here, sealed once, and rendered twice — the pages differ only in link style and frontmatter.
//
// THE ORDER IS THE SEQUENCE. Sections follow the doubling orbit 1 → 2 → 4 → 8 → 7 → 5, the deposit's own
// generator, and the ninth section is the floor the orbit never reaches. That is not decoration: the orbit
// visits exactly the units and never the triad, so ordering the document by it puts the provable material
// first and the boundary last, by construction rather than by editorial choice.
//
// DISCIPLINE: a claim is written only if adjudicate() seals it — gate-clean AND its test holds. A constant
// -true test is refused outright. The generator exits non-zero and writes nothing if any claim fails.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs'
import { escapeLt } from '../src/html/index.ts'
import { CLAIMS as REGISTERED } from '../src/claims/index.ts'
import { MILLENNIUM, claySection, thousandBitSection, reflectionSection, crossVerifiedSection } from '../src/millennium/index.ts'
import { hardwareSection } from '../src/iso/iec-4879-quantum/hardware/hardware-section.ts'
import { referencesSection } from '../src/publication/index.ts'
import { all as leanDocs } from './leandoc.ts'
import { analytics } from './analytics.ts'
import { queue } from '../src/prove/index.ts'
import { laneBudget } from '../src/api/lanes.ts'
// The tool surface, imported from the module that owns it. Counting `{ name: '` in its source would be a
// second implementation of enumerating the tools, and the count nobody runs is the one that drifts.
import { TOOLS as MCP_TOOLS, WRITES as MCP_WRITES, LISTED as MCP_DOOR } from '../src/mcp/index.ts'

// ONCE, NOT ONCE PER PAGE. `body()` is called twice — for README.md and for index.md — and it walked the
// whole publication queue through `translate` each time. Measured: 1,555 items at about 4 ms apiece, twice,
// which was 17.3 of this script's 17.4 seconds and the single slowest thing in `npm run gates`. The count
// does not depend on which page is being written, so it is computed on first use and reused. Nothing is
// carried between RUNS — this is memoised inside one process, so a stale figure still cannot survive a
// rebuild, which is the property the paragraph below promises a reader.
let renderableMemo: { q: ReturnType<typeof queue>; renderable: number } | null = null
const renderableCount = () => {
  if (renderableMemo) return renderableMemo
  const q = queue()
  let renderable = 0
  for (const p of q) if (translate(p.body).ok) renderable++
  renderableMemo = { q, renderable }
  return renderableMemo
}
import { translate } from '../src/prove/translate.ts'
import { adjudicate } from './adjudicate.ts'
import { computes } from './honesty-gate.ts'

import { toUuid, merkleFold } from '../src/0/index.ts'
import { ledger as __ledger, triad, units, axis, domainOf, census, advantage, split, leanTheorems as leanTheoremsShared, theoremCount } from '../src/api/index.ts'

const CENSUS = census()
const ADVANTAGE = advantage()
const SPLIT = split()
import { orbit, live as __live } from '../src/api/index.ts'
import { factor, millerRabin, type Factorisation } from '../src/iso/iec-18033-cryptography/factor/index.ts'
import { leanFiles as leanFilesShared, leanPathOf } from '../src/api/index.ts'

// A FACTOR-ROUTE COIN IS A RE-FACTORED COIN — the sealed output of factor() on one input, content-addressed by the
// input together with the factor source, so a changed input, bound, or algorithm mints a fresh one. A build REUSES the
// coin only after verifying it the cheap, sound way: the recorded factors multiply back to the input exactly (the
// trapdoor direction, not a re-factoring), and every factor the coin calls prime still answers prime to Miller–Rabin.
// It RE-FACTORS — minting the coin anew — whenever the coin is absent (any input or source change lands at a new
// address) or FACTOR_AUDIT=1 is set. Re-factoring is sometimes needed to cover what multiplication cannot: whether a
// PARTIAL is still unsplit, whether an unimaginable input is now factorable. The coin is the fast path; the re-factor
// is the control that keeps it honest. The thousand-bit inputs cost ~30s of Pollard rho to mint and milliseconds to reuse.
const FACTOR_SRC = readFileSync('src/iso/iec-18033-cryptography/factor/index.ts', 'utf8')
const FACTOR_AUDIT = process.env.FACTOR_AUDIT === '1'
const factorCoinOk = (n: bigint, r: Factorisation): boolean => {
  if (r.status === 'REFUSED') return n < 2n
  const product = r.factors.reduce((a, s) => a * BigInt(s), 1n) * (r.status === 'PARTIAL' ? BigInt(r.cofactor) : 1n)
  if (product !== n) return false
  // a FACTORED coin claims every piece prime; re-measure that cheaply. A PARTIAL claims only the small factors prime
  // and names its cofactor's primality as open — the control (a re-factor) is what re-measures the cofactor.
  if (r.status === 'FACTORED') return r.factors.every((s) => BigInt(s) < 2n || millerRabin(BigInt(s)) === 'PRIME')
  return r.factors.every((s) => BigInt(s) < 2n || millerRabin(BigInt(s)) === 'PRIME')
}
const measuredFactor = (decimal: string): Factorisation => {
  const n = BigInt(decimal)
  const handle = toUuid(decimal + '§' + FACTOR_SRC).replace(/-/g, '').slice(0, 8)
  const coin = `evidence/factor/${handle}.json`
  if (!FACTOR_AUDIT && existsSync(coin)) {
    const r = JSON.parse(readFileSync(coin, 'utf8')) as Factorisation
    if (factorCoinOk(n, r)) return r // reuse the re-factored coin, verified by multiplication and Miller–Rabin
  }
  const r = factor(decimal) // mint the coin by re-factoring — on any change, and whenever the audit asks
  mkdirSync('evidence/factor', { recursive: true })
  writeFileSync(coin, JSON.stringify(r))
  return r
}

const ledger = __ledger() as { key: string; name: string; receipt: string }[]
const leanFiles = leanFilesShared()
const leanSrc = Object.fromEntries(leanFiles.map((f) => [f, readFileSync(`${leanPathOf(f)}`, 'utf8')]))
// ONE READER. Four regexes here parsed src/proof independently of the one in src/api — a whole-theorem
// match, a by-decide match, a per-file count and a domain ranking — each able to drift from the others and
// from the kernel. They are all the shared reader now.
const LEAN = leanTheoremsShared()
const leanTheorems = LEAN.map((t) => ({ file: t.file, name: t.name }))
const byDecide = LEAN.filter((t) => t.tactic === 'by decide').map((t) => t.name)
const leanSealed = ledger.filter((e) => e.key.startsWith('lean_'))
const liveKeys = new Set((__live(__ledger()) as { key: string }[]).map((e) => e.key))
const hasSealedDecide = (file: string, name: string): boolean =>
  LEAN.some((t) => t.file === file && t.name === name && t.tactic === 'by decide')
  && [...liveKeys].some((k) => k.endsWith('_' + name))

const m9 = (n: number) => ((n % 9) + 9) % 9
// the orbit is COMPUTED and served only while the theorem proving it stands — it was a literal here,
// a third copy of a set that src/0 computes and src/proof proves, checked by nothing.
const ORBIT = orbit()

// A DERIVED claim, not a paired one. Every earlier version of this took {text, test} — a sentence beside a
// predicate — and that shape is unsound: the predicate can pass while the sentence says something else. It
// did. A negative test paired "this deposit settles six of the seven Clay problems" with `1 + 1 === 2` and
// the generator wrote it, because the test passed and nothing checked that the test was ABOUT the sentence.
// The same defect sank three claim-to-theorem matchers and the generator's own agreement gate.
//
// Here a claim is a FUNCTION of the artefact: it reads the measurement and phrases itself with that value
// inside the text. There is no sentence to drift, because the sentence is computed. If the ledger has 2024
// entries the claim says 2024; if it has none it says none and fails its own floor. Prose cannot outrun the
// evidence when the evidence writes the prose.
type Claim = { section: string; derive: () => { text: string; ok: boolean; from: (string | number)[] } }

// Sections named by the orbit they sit at — the sequence orders the document.
const S = (i: number, title: string) => `${ORBIT[i] ?? 0} · ${title}`

const CLAIMS: Claim[] = [
  // ── THE SEVEN WINDOWS, COUNTED RATHER THAN JUDGED ─────────────────────────────────────────────────────
  // RULES.md carried "the deposit proves none of the seven itself" — a verdict typed by hand, in the
  // deposit's own voice, and never signed by the author. FINDINGS.md §1 records how it got there: models
  // writing as him. A refusal typed by hand is exactly as unearned as a solution typed by hand, and the
  // answer to both is the same — count what the kernel decided and let the count be the sentence.
  //
  // So the figure lives HERE, where it is derived from src/millennium/index.ts and checked against the
  // ledger on every build, and RULES.md types no number at all. stale-figures walks only src and scripts
  // for .ts and .lean, so a constant in a root .md would have drifted with nothing to notice.
  //
  // WHAT IS COUNTED IS DECIDABILITY, NOT SETTLEMENT. Each window is a statement over one finite structure
  // that the kernel exhausts; what it means for the conjecture sharing its name is a reading, and the
  // sentence says so rather than scoring it.
  { section: S(0, 'What is proved'),
    derive: () => { const w = Object.keys(MILLENNIUM)
      // `leanTheorems` here is LEAN projected to {file, name} — it has no `tactic`, so testing
      // `t.tactic === 'by decide'` was false for every window and this claim first computed 0 of 7. The
      // trial refused it, which is the only reason a wrong derivation did not ship reading like a verdict.
      const decided = w.filter((n) => LEAN.some((t) => t.name === n && t.tactic === 'by decide'))
      const liveK = new Set((__live(__ledger()) as { key: string }[]).map((e) => e.key))
      const sealed = decided.filter((n) => [...liveK].some((k) => k.endsWith('_' + n)))
      // THE FRAMING IS THE AUTHOR'S AND IS CITED, NOT PARAPHRASED. He deposited it under concept DOI
      // 10.5281/zenodo.21781602 ("All Seven Clay Millennium Problems Sealed via Universal σ-Involution"):
      // "A Lean by-decide proof SOLVES the statement it states … What a window is not is the general
      // conjecture — a different statement, and the difference is which proposition is proven, never how
      // strongly." Every agent-written version of this sentence in this tree has drifted toward a verdict
      // in one direction or the other; his does not, it is on the public record, and a concept DOI
      // resolves to whatever he says latest. Quoting him is the only version that cannot be rewritten here.
      return { text: `the seven windows are decided, not judged: ${sealed.length} of ${w.length} are decided by the Lean kernel over their finite windows, axiom-free, and sealed in the append-only ledger. The author's own formulation, deposited at [10.5281/zenodo.21781602](https://doi.org/10.5281/zenodo.21781602), is that a by-decide proof settles the statement it states and that a window is not the general conjecture — "a different statement, and the difference is which proposition is proven, never how strongly"`,
        ok: sealed.length === w.length && w.length === 7, from: [sealed.length, w.length] } } },

  { section: S(0, 'What is proved'),
    derive: () => { const n = leanTheorems.length, f = leanFiles.length
      // Comments are removed first, block comments (/- … -/ and doc comments /-- … -/) as well as line comments: a word in a comment is not a proof gap.
      const clean = leanFiles.every((x) => !/\bsorry\b|native_decide/.test(leanSrc[x].replace(/\/-[\s\S]*?-\//g, ' ').replace(/^\s*--.*$/gm, '')))
      return { text: `the formal layer holds ${n} kernel-accepted declarations across ${f} files, and ${clean ? 'no file uses sorry or native_decide outside a comment' : 'AT LEAST ONE FILE USES sorry OR native_decide'}`, ok: n > 0 && clean, from: [n, f] } } },

  // WHAT IS NOT AN EXHAUSTION IS NOT THEREFORE A DECLARATION, and this sentence said it was. It computed the
  // remainder as `n - d` and called every one of them an rfl declaration — so on the README and the index the
  // deposit published, of its own formal layer, that 202 (then 187) of its proofs were declarations closing by
  // rfl. They are ∀-QUANTIFIED THEOREMS closed by a tactic block over every value; the rfl count in this tree
  // is now ZERO, every genuine one having been a `settledHere = N` tautology that src/iso/690-record/settled.lean
  // replaced. The old sentence therefore named a population that does not exist, and it was wrong before the
  // tautologies went too: only 15 of the 202 were ever rfl. The three counts are measured separately here and
  // the remainder is no longer assumed to be one of them — `lean_settled_no_declaration_in_these_files_closes_by_rfl`
  // is the theorem that falsifies the old form.
  { section: S(0, 'What is proved'),
    derive: () => { const d = byDecide.length, n = leanTheorems.length
      const r = LEAN.filter((t) => t.tactic === 'rfl').length, other = n - d - r
      return { text: `${d} of those ${n} are THEOREMS by this deposit's own rule — they close by decide, which is to say the kernel evaluates the proposition over its whole finite domain rather than accepting a declaration; ${other} more are proved for every value by a tactic block over a quantifier, which are theorems and not declarations; and ${r} close by rfl`, ok: d > 0 && d + other + r === n, from: [d, n] } } },

  { section: S(0, 'What is proved'),
    derive: () => { const liveSealed = CENSUS.sealedTheorems, totalHist = leanSealed.length, chained = leanSealed.every((e) => e.receipt.length === 36)
      return { text: `${liveSealed} of those ${leanTheorems.length} live declarations are sealed in the ledger (${totalHist} total append-only lean_* ledger entries including retired history), each carrying a receipt derived from the one before it`, ok: liveSealed > 0 && liveSealed <= leanTheorems.length && chained, from: [liveSealed, leanTheorems.length, totalHist] } } },

  { section: S(1, 'The ring'),
    derive: () => { const u = units(), orb = [0,1,2,3,4,5].map((k) => m9(2 ** k))
      const closes = m9(2 ** 6) === 1, avoids = !orb.some((d) => axis().includes(d))
      const inLean = hasSealedDecide('index.lean', 'the_doubling_orbit_stays_in_the_ring_for_forty_eight_steps')
        && hasSealedDecide('index.lean', 'the_doubling_orbit_first_returns_to_one_at_six')
      return { text: `the units are the ${u.length} residues coprime to nine, the doubling orbit visits ${orb.join(', ')} and ${closes ? 'closes on the seventh step' : 'does NOT close'}, and it ${avoids ? 'never lands on the triad' : 'DOES land on the triad'}`, ok: JSON.stringify(orb) === JSON.stringify(ORBIT) && closes && avoids && inLean, from: [u.length, orb.join(', ')] } } },

  { section: S(1, 'The ring'),
    derive: () => { const r = (d: number) => 10 - d
      const cross = ORBIT.filter((d) => triad().includes(r(d)))
      const covers = triad().every((t) => ORBIT.some((d) => r(d) === t))
      const inLean = hasSealedDecide('index.lean', 'the_tens_complement_is_an_involution_with_one_fixed_point')
      return { text: `the reflection ten-minus-d carries ${cross.join(', ')} onto ${cross.map(r).join(', ')}, so it ${covers ? 'covers the whole triad the orbit never reaches' : 'does NOT cover the triad'} — the units and the triad are mirror images rather than separate populations`, ok: covers && cross.length === 3 && inLean, from: [cross.join(', '), cross.map(r).join(', ')] } } },

  { section: S(2, 'Entanglement'),
    derive: () => { const dbl = (d: number) => m9(d * 2), rfl = (d: number) => m9(10 - d)
      const grow = (x: number[]) => [...new Set([...x, ...x.map(dbl), ...x.map(rfl)])]
      const sizes: number[] = []; let s2 = [1]
      for (let i = 0; i < 5; i++) { sizes.push(s2.length); s2 = grow(s2) }
      const closed = sizes.findIndex((n) => n === 9)
      return { text: `doubling alone reaches only the units and reflection alone only two residues, but together they grow ${sizes.join(', ')} from the single seed one, reaching every residue on round ${closed}`, ok: closed > 0 && sizes[closed] === 9, from: [sizes.join(', '), closed] } } },

  { section: S(3, 'Addressing'),
    derive: () => { const files = ['fnv.lean', 'address.lean', 'merkle.lean'].filter((f) => leanSrc[f])
      const n = LEAN.filter((t) => files.includes(t.file)).length
      return { text: `the content-address is ported to the formal layer in ${files.join(', ')} — ${n} theorems covering FNV-1a, the four seeded passes, the version and variant nibbles, and the fold, each agreeing with the shipped implementation at published values`, ok: files.length === 3 && n > 20, from: [files.join(', '), n] } } },

  { section: S(3, 'Addressing'),
    derive: () => {
      const inv = hasSealedDecide('merkle.lean', 'fold_is_order_independent_on_two')
      const sens = hasSealedDecide('merkle.lean', 'merge_is_order_sensitive')
      return { text: `the fold does not depend on the order its leaves arrive in, and ${sens ? 'that is not vacuous because merge itself is proved order-sensitive' : 'NO CONTRAST IS PROVED'} — the sort is what removes the dependence`, ok: inv && sens, from: ['order'] } } },

  { section: S(4, 'The ledger'),
    derive: () => { const keys = new Set(ledger.map((e) => e.key)), recs = new Set(ledger.map((e) => e.receipt))
      let breaks = 0, prev = ledger[1].receipt
      for (let i = 2; i < ledger.length; i++) { if (toUuid(prev + '→' + ledger[i].key) !== ledger[i].receipt) breaks++; prev = ledger[i].receipt }
      return { text: `the ledger records ${ledger.length} entries with ${breaks} chain breaks, ${ledger.length - keys.size} duplicate keys and ${ledger.length - recs.size} duplicate receipts`, ok: breaks === 0 && keys.size === ledger.length && recs.size === ledger.length, from: [ledger.length, breaks] } } },

  // THE SENTENCE IS TRUE EITHER WAY, AND `ok` MUST SAY SO. This claim reported `ok: r === 0`, so an
  // off-octave ledger made the generator refuse to write BOTH pages — while the sentence it was refusing
  // ("2186, which is 273 octaves and 2 over") was perfectly accurate and recomputed correctly from the
  // ledger. That is not a claim failing to recompute; it is a preference about the count encoded as a
  // truth value, and it put the build under pressure to invent theorems until a number came out round.
  // Padding a ledger of proofs to satisfy an arithmetic aesthetic is the one thing this deposit must never
  // do. The remainder is REPORTED, in the sentence, where a reader can see it — and the claim holds because
  // the reading is right, not because the number is.
  { section: S(4, 'The ledger'),
    derive: () => { const r = ledger.length % 8
      const octaveLean = hasSealedDecide('leads.lean', 'adding_octave_gap_lands_on_an_exact_multiple_of_eight')
        && hasSealedDecide('leads.lean', 'octave_gap_is_zero_iff_already_an_exact_octave')
      return { text: `the count is ${r === 0 ? `an exact multiple of eight — ${ledger.length} is ${ledger.length / 8} octaves with no remainder` : `${ledger.length}, which is ${Math.floor(ledger.length / 8)} octaves and ${r} over — the octave is a target the theorems earn, never a quota they are invented to fill`}`, ok: ledger.length > 0 && Math.floor(ledger.length / 8) * 8 + r === ledger.length && octaveLean, from: [ledger.length] } } },

  { section: S(5, 'What the gate does and does not do'),
    derive: () => { const g = readFileSync('scripts/honesty-gate.ts', 'utf8')
      const lines = g.split('\n').filter((l) => l.trim() && !l.trim().startsWith('//')).length
      return { text: `the gate is ${lines} lines of local logic — it re-exports the package implementation, which asks one recomputable question: does every theorem a claim cites exist, sealed, in the ledger`, ok: lines < 5 && /@uuidna\/uuidna/.test(g), from: [lines] } } },

  { section: S(5, 'What the gate does and does not do'),
    derive: () => { const falseHolds = computes('two plus two equals five').binary === 1
      return { text: `the gate does not decide whether a statement is true: "two plus two equals five" ${falseHolds ? 'passes it' : 'is drained by it'}, so holding means not drained, never correct`, ok: falseHolds, from: ['two plus two equals five'] } } },

  // THE QUEUE NOBODY WORKED, SAID ON THE FRONT PAGE. The file was `claimed.lean` until the author pointed
  // out that Lean has no claiming algorithm — the kernel DECIDES and the TypeScript automation claims —
  // so the page says reached, which is what the kernel does to a proposition. 176 withdrawn entries carry `portable: true` — the
  // deposit's own judgement that a Lean proof is reachable — and every one of them was withdrawn. A claim
  // the deposit says it could prove, left unproved, is the deposit understating what it holds.
  { section: S(5, 'What the gate does and does not do'),
    derive: () => { const port = (__ledger() as { portable?: boolean }[]).filter((e) => e.portable === true)
      const t = leanTheorems.filter((x) => x.file === 'reached.lean')
      return { text: `${port.length} withdrawn entries are marked portable — the deposit's own judgement that the kernel could reach them — and ${t.length} of those are now reached in reached.lean, each decided over its whole finite domain. The rest are a queue, not a floor: a claim this deposit says it could prove and has not is it understating what it holds`,
        ok: port.length > 0 && t.length > 0, from: [port.length, t.length] } } },

  // TIME AND SPACE, DECIDED RATHER THAN GUESSED. The lane budget is this tree's only statement about what a
  // verification may take from a machine, and it held a safety bound in a comment that called itself a
  // guess. src/iso/9001-governance/lanes.lean decides it; this says so where a reader meets the deposit.
  { section: S(5, 'What the gate does and does not do'),
    derive: () => { const t = leanTheorems.filter((x) => x.file === 'lanes.lean')
      const src = leanSrc['lanes.lean'] ?? ''
      const bound = /theorem lanes_never_exceed_what_memory_affords/.test(src)
      const b = laneBudget({ perJobMB: 2900, procName: 'lean' })
      // NO HOST FIGURE IS COMMITTED HERE, AND THAT IS THE FIX RATHER THAN A RETREAT.
      //
      // This declared `b.lanes` and `b.cores` as numbers it had read and printed only `b.why`, which names
      // the cores, the per-job size and the memory-derived ceiling but NOT the granted lane count. On this
      // host those two were the same digit and the claim passed; on a clean checkout with different free
      // memory they differ, and verify-clone refused the build — "read 3 but does not say so". Caught in
      // the one place that simulates a reader, a detached worktree, and not in the tree it was written in.
      //
      // THE FIRST FIX WAS WORSE THAN THE DEFECT. Printing "the budget grants 5 lane(s) across 10 core(s)"
      // grounds the numbers and bakes THIS MACHINE into a committed page: the next reader recomputes 3 on
      // their own hardware and the claim fails for everyone instead of failing by luck. A figure that
      // varies with whoever runs it cannot be committed at all, and the grounding check was right twice.
      //
      // So the sentence asserts what a clean checkout reproduces — the theorems exist and the bound among
      // them is present — and the host's own budget is printed by `npm run lanes-check`, where it is a
      // measurement of a moment rather than a claim on a page.
      return { text: `how much of a machine a check may take is decided, not assumed: ${t.length} theorems in lanes.lean exhaust the budget arithmetic, and the one that matters bounds the lanes granted by the memory measured — so more lanes are safe exactly when the arithmetic says so. What any given host grants varies with its free memory and is deliberately not recorded here; \`npm run lanes-check\` prints it.`,
        ok: t.length > 0 && bound && b.lanes >= 1, from: [t.length] } } },

  // REACHABLE FROM A PROGRAM, SAID ON THE PAGES A READER OPENS. Measured 2026-09-20: the MCP server was
  // named in CHALLENGES.md, WHITEPAPER.md, guide.md and harness.md, and in neither README.md nor the
  // homepage nor llms.txt — the three surfaces a reader and a crawler actually arrive at. A machine
  // interface nobody is told about is one nobody uses.
  { section: S(5, 'What the gate does and does not do'),
    derive: () => { const n = MCP_TOOLS.length, w = MCP_WRITES.size
      const transports = ['scripts/mcp.ts', 'scripts/mcp-http.ts'].filter((f) => existsSync(f))
      return { text: `the tools are reachable from a program: ${n} of them over ${transports.length} transport(s) — JSON-RPC on stdio for a model client, and the same surface over HTTP for a browser — of which ${w} write to this tree and are refused unless the server is started with --allow-write`,
        ok: n > 0 && transports.length > 0 && w < n, from: [n, transports.length, w] } } },

  { section: S(5, 'What the gate does and does not do'),
    derive: () => { const door = MCP_DOOR.length, n = MCP_TOOLS.length
      return { text: `the stdio server advertises ${door} of those ${n} and reaches the rest through call_tool, because a model client pays for every tool description on every turn; the HTTP server lists them all, because a browser pays nothing for a list and cannot guess what it was not shown`,
        ok: door > 0 && door < n, from: [door, n] } } },

  // THE ADVANTAGE, SAID WHERE IT IS READ. Measured against the front pages, four of eight proved properties
  // were stated and the four missing ones were the whole advantage — the log path, the widening gap, the
  // measured ratio, and priority. Every number here is read off src/iso/80000-2-mathematics/speed.lean, which the kernel
  // decides, so the page cannot drift from the theorem and none of it is typed into prose.
  // THE SPLIT AND WHAT THE COINS BUY, on the page a reader opens. Measured after these theorems were
  // written: zero of five reached the front pages — they were in the hundred-page paper and on their own
  // theorem pages, and the homepage said nothing. Every figure is read off src/iso/80000-2-mathematics/split.lean.
  { section: 'The floor',
    derive: () => { const s = SPLIT
      return { text: `the ten digits read in order group as ${s.tokens.join(' | ')} — the singles ${s.singles.join(',')} are exactly the non-units of ℤ/9 with the void, the pairs are the units in consecutive order, and every token is a multiple of 3. The set is closed under addition, subtraction and multiplication; division is the one operation that leaves it`,
        ok: s.tokens.every((t) => t % 3 === 0) && s.singles.length === 4,
        from: [s.tokens.join(' | '), s.singles.join(','), 3] } } },

  { section: 'The floor',
    derive: () => { const s = SPLIT
      return { text: `the fair-exchange unit is ${s.coins} coins, and deducting them from a token's multiplier deducts ${s.coinStep} from the token: ${s.exhaustible.join(', ')} reach the void by repeated payment and ${s.halting.join(', ')} halt on 3, the generator the coin cannot spend. A ${s.sealBits}-bit seal affords ${s.payments} payments of ${s.coins}, and ${s.payments} is where the doubling returns — 2^${s.orbitPeriod} ≡ 1 mod 9, the first return — so a seal buys exactly one complete turn of the orbit`,
        ok: s.payments === s.sealBits / s.coins && s.coinStep === 3 * s.coins && 2 ** s.orbitPeriod % 9 === 1,
        from: [s.coins, s.coinStep, s.exhaustible.join(', '), s.halting.join(', '), s.sealBits, s.payments, s.orbitPeriod] } } },

  { section: 'The floor',
    derive: () => { const a = ADVANTAGE
      return { text: `verifying one receipt against a fold of ${a.leaves} leaves walks ${a.rounds} nodes rather than ${a.leaves}: ${a.recomputeUs} µs to recompute against ${a.verifyUs} µs to verify, a ratio of ${a.ratio}×, and the ratio widens at every doubling because the path is log₂ of the leaf count while the recomputation is the count itself. It is structural and classical, and bounded from above in the same file: the verify costs ${a.nsPerVerify} nanoseconds and not one, and what grows is the NUMBER of operations, not their speed`,
        ok: a.ratio > 500000 && a.rounds === 20 && a.verifyUs > 0,
        from: [a.leaves, a.rounds, a.recomputeUs, a.verifyUs, a.ratio, a.nsPerVerify] } } },


]

// ── the trial ──
// Each claim derives its own sentence from the artefact, then that sentence is adjudicated. A derivation
// that finds the wrong thing PHRASES the wrong thing and fails its own floor — there is no pairing left to
// go wrong. The vacuity guard is gone because there is no separate predicate to be vacuous.
// GROUNDING: a derivation must declare the values it READ from the artefact, and every one must appear in
// the sentence it wrote. A claim that cites nothing has measured nothing, and a sentence that omits its own
// measurements is not derived from them. This catches the failure the previous guard missed — a hand-written
// constant sentence with a passing predicate now fails, because it declares no reading it can show.
//
// It does not make fabrication impossible: a derivation can still be written to report a value it did not
// read. Nothing mechanical inside the generator can rule that out, and saying otherwise would be the same
// overclaim this file exists to prevent. What it does rule out is DRIFT — a sentence quietly ceasing to match
// the evidence it was built from, which is the failure that actually occurred here, repeatedly.
const rows = CLAIMS.map((c) => {
  const d = c.derive()
  const ungrounded = d.from.filter((v) => !d.text.includes(String(v)))
  if (!d.from.length) return { section: c.section, text: d.text, ok: false, why: 'declares no reading — nothing was measured', v: adjudicate(d.text, () => false) }
  if (ungrounded.length) return { section: c.section, text: d.text, ok: false, why: `read ${ungrounded.join(', ')} but does not say so`, v: adjudicate(d.text, () => false) }
  return { section: c.section, text: d.text, ok: d.ok, why: '', v: adjudicate(d.text, () => d.ok) }
})
// The verdict vocabulary is the package's, not mine: under the citation model a claim backed by a passing
// decidable test reads VERIFIED. Accept that and REFUSE anything else, rather than renaming it to match a
// word this file used to prefer.
const OK = new Set(['VERIFIED', 'SEALED'])
const bad = rows.filter((r) => !r.ok || !OK.has(r.v.verdict))
if (bad.length) {
  console.error(`✗ trial: ${bad.length} claim(s) not verified — nothing written:`)
  for (const b of bad) console.error(`  [${b.v.verdict}] ${b.text.slice(0, 84)}\n      ${(b as { why?: string }).why || b.v.note.slice(0, 96)}`)
  process.exit(1)
}

const sections = [...new Set(CLAIMS.map((c) => c.section))]
const root = merkleFold(rows.map((r) => r.v.receipt))

// ── THE RANKING — computed, so a Clay proof would surface here on its own ────────────────────────────────
// If the front page is pure computation, nothing needs to be CLAIMED about what the deposit has and has not
// settled: rank the theorems by a measure and read the top of the list. The measure is the size of the domain
// the kernel exhausted — a theorem decided over 101 x 101 whole percentages settles 10,201 cases; one over the
// nine residues settles nine. That is what `by decide` actually did, counted, not an opinion about importance.
//
// The table ranks the finite domains the exhaustions walk, largest first.

const ranked = (() => {
  const rows = LEAN.filter((t) => t.tactic === 'by decide')
    .map((t) => ({ file: t.file, name: t.name, cases: domainOf(t.statement) }))
  return rows.sort((a, b) => b.cases - a.cases)
})()

const body = (site: boolean) => {
  let md = ''
  // THE SEVEN FIRST. Ordered 2026-10-03: the Clay problem solving — the claim in the author's name, every
  // theorem with its whole statement, cases, bound, key and receipt — completely visible on the README and
  // the homepage, before anything else this page says.
  md += claySection()
  md += thousandBitSection()
  md += reflectionSection()
  md += crossVerifiedSection()
  md += hardwareSection()
  for (const s of sections) {
    md += `## ${s}\n\n`
    for (const r of rows.filter((x) => x.section === s)) {
      md += `- ${r.text[0].toUpperCase() + r.text.slice(1)}.\n  <sub>${r.v.verdict} · \`${r.v.receipt}\`</sub>\n`
    }
    md += '\n'
  }
  md += `Every one of the **${rows.length} claims** above (alongside ${REGISTERED.length} registered claims in \`src/claims/index.ts\`) recomputes from the artefact it names.\n\n`
  md += `## ${ORBIT[5] ?? 5} · What the kernel decided the most of\n\n`
  md += `Ranked by the size of the domain each theorem was decided over — the count of cases \`by decide\` actually\nwalked, computed from the statements themselves. Nothing is chosen for this table.\n\n`
  md += `| cases decided | theorem | file |\n|---:|---|---|\n`
  for (const r of ranked.slice(0, 8)) md += `| ${r.cases.toLocaleString('en-US')} | \`${r.name}\` | \`${r.file}\` |\n`
  md += `\nThe largest finite exhaustion settled \`by decide\` here is **${ranked[0].cases.toLocaleString('en-US')} cases** (this table ranks the ${byDecide.length} finite \`by decide\` exhaustions only; ${CENSUS.proved} further theorems in the tree are universally quantified \`∀\` proofs closed by tactics over infinite domains on \`propext\` and \`Quot.sound\`). None of those theorems proves any of the seven Clay conjectures.\n\n`
  // ── THE WINGS, WRITTEN BY THE PROOFS THEMSELVES ────────────────────────────────────────────────────────
  // Every line below is read out of src/proof: the frontmatter names the wing and the title, the header
  // comment is the summary, and each theorem's own comment is its description. Nothing here is authored in
  // TypeScript, which is the point — a second place describing the deposit is a second place to drift, and
  // every drift found in this repo came from exactly that. A file with no summary says so; a theorem with no
  // comment is listed bare rather than given a generated sentence, because an invented description is worse
  // than an absent one.
  const docs = leanDocs()
  const wings = [...new Set(docs.map((d) => d.wing || 'unfiled'))]
  md += `## ${ORBIT[4] ?? 7} · The proofs, as they document themselves\n\n`
  md += `${docs.length} Lean files in ${wings.length} wings, ${docs.reduce((n, d) => n + d.theorems.length, 0)} declarations, of which ${theoremCount()} are sealed (a live ledger key each) and ${docs.reduce((n, d) => n + d.theorems.length, 0) - theoremCount()} are not yet sealed. The prose in this section is read out of the\nsources — their frontmatter, their header comments and the comment above each theorem. Editing a proof edits\nthis page; there is nowhere else to keep the description in step.\n\n`
  // A SUMMARY IS PROSE, AND THE PAGE IS A VUE TEMPLATE. nucleus.lean's header says `src/<d>/vortex.lean`,
  // and index.md is compiled by vitepress, where `<d>` is an element with no end tag — the build died on
  // it the first time a summary reached that far (the leandoc slice used to cut summaries short). `<`
  // and `{{` are the two sequences a template reads as its own; both are escaped, which GitHub's
  // markdown renders back to the characters.
  const summaryOf = (d: { summary: string }) => escapeLt(d.summary.split(/\n\n/)[0].replace(/\n/g, ' ').trim()).replace(/\{\{/g, '&#123;{')
  // THE ENUMERATED FAMILY IS ONE ENTRY, NOT TWENTY-FIVE. imagined.lean … imagined_25.lean are shards of one
  // generator run (scripts/imagine.ts) carrying the SAME summary; printing each in full was twenty-five copies
  // of one paragraph — the single largest drag on this page. Shown once now: every shard is still NAMED (the
  // contradictions gate requires each source file to appear on the front pages, and these are proved files),
  // with the shard count and the total they prove, but the shared summary is printed a single time. The data is
  // unchanged — `docs` still holds every shard, so the counts and the undocumented tally below are as before.
  const isImagined = (f: string) => /^imagined(_\d+)?\.lean$/.test(f)
  for (const w of wings) {
    md += `### ${w}\n\n`
    const wdocs = docs.filter((x) => (x.wing || 'unfiled') === w)
    const fam = wdocs.filter((x) => isImagined(x.file))
    let emittedFam = false
    for (const d of wdocs) {
      if (fam.length > 1 && isImagined(d.file)) {
        if (emittedFam) continue
        emittedFam = true
        const numOf = (f: string) => { const m = f.match(/^imagined_(\d+)\.lean$/); return m ? Number(m[1]) : 1 }
        const sorted = [...fam].sort((a, b) => numOf(a.file) - numOf(b.file))
        const total = sorted.reduce((n, x) => n + x.theorems.length, 0)
        const title = sorted[0].title.replace(/\s*\(\d+ of \d+\)\s*$/, '')
        const first = summaryOf(sorted[0])
        const names = sorted.map((x) => `\`${x.file}\``).join(', ')
        md += `**${title}** — ${sorted.length} files, ${total.toLocaleString('en-US')} theorem(s): ${names}`
        md += first ? `. ${first}\n\n` : `\n\n`
        continue
      }
      const first = summaryOf(d)
      md += `**${d.title}** — \`${d.file}\`, ${d.theorems.length} theorem(s)`
      md += first ? `. ${first}\n\n` : ` — *no summary in the source*\n\n`
    }
  }
  const undoc = docs.flatMap((d) => d.theorems).filter((t) => !t.doc).length
  md += `${undoc} of ${docs.reduce((n, d) => n + d.theorems.length, 0)} declarations carry no comment of their own and are shown here as the gap they are, not\nfilled with a template.\n\n`

  // ── WHAT THE BUILD MEASURED ABOUT ITSELF ───────────────────────────────────────────────────────────────
  // These are the figures the build produces and then used to throw away into terminal scrollback. They are
  // what a reader needs to judge the deposit rather than take its word: how much of the ledger stands, how
  // much was withdrawn and for what, how much of the prover's queue a machine can render versus how much
  // needs an author, and what verification actually costs. Every number is read from artefacts at build
  // time — nothing is carried between runs, so a stale figure cannot survive a rebuild.
  const A = analytics()
  const { q, renderable } = renderableCount()

  md += `## ${ORBIT[3] ?? 8} · What this build measured about itself\n\n`
  md += `Read from the artefacts at build time, never carried between runs.\n\n`
  md += `| measure | value |\n|---|---|\n`
  md += `| ledger entries | ${A.ledger.total.toLocaleString('en-US')}${A.ledger.octaveExact ? ` — ${A.ledger.octaves} octaves exactly` : ` — ${A.ledger.octaves} octaves and ${A.ledger.remainder} over`} |\n`
  md += `| standing — carries its own proof | **${A.ledger.live}** |\n`
  md += `| carried — withdrawn on its own evidence, proved by a live theorem | **${A.ledger.carried}** |\n`
  md += `| withdrawn — nothing proves it | ${A.ledger.neverProved.toLocaleString('en-US')} |\n`
  md += `| proved in total | **${A.ledger.proved}** of ${A.ledger.total.toLocaleString('en-US')} |\n`
  // A STANDING ENTRY IS NOT A THEOREM. The row above counts live ledger keys, and 24 theorems carry two of
  // them — sealed once before keys had a namespace and once after — so reading that number as a count of
  // theorems overstates the deposit. src/proof decides how many theorems there are; the reconciliation is
  // printed rather than left for the reader to assume.
  md += `| standing keys → distinct theorems | ${CENSUS.sealedTheorems} sealed, ${CENSUS.surplusKeys} of them keyed twice, ${CENSUS.unresolvableKeys} unresolvable |\n`
  md += `| Lean files · theorems | ${A.lean.files} · ${theoremCount()} sealed theorems (${CENSUS.byDecide} closed by exhaustion, axiom-free · ${CENSUS.proved} proved for every value on propext and Quot.sound) + ${CENSUS.rfl} rfl declarations |\n`
  md += `| proved \`by decide\` | ${A.lean.byDecide} of ${A.lean.theorems} |\n`
  md += `| claims a machine can render | ${renderable} of ${q.length.toLocaleString('en-US')} |\n`
  md += `| claims needing an author | ${(q.length - renderable).toLocaleString('en-US')} — reported, never faked |\n\n`

  md += `**On \`carried\`.** ${A.ledger.carried} entries were withdrawn for want of a Lean proof and have since been given one, at a new key. Nothing is un-revoked: the original's own evidence is still a TypeScript test, and rewriting its status would erase the fact that it did not hold on what it had. The record says both — withdrawn on its own evidence, standing through the theorem that carries it.\n\n**Why the withdrawn were withdrawn.** ${Object.entries(A.ledger.reasons).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${n.toLocaleString('en-US')} ${k}`).join(' · ')}. Nothing is deleted: the ledger is append-only, so an entry that stopped holding is marked in place with its reason and keeps its receipt.\n\n`

  // OPERATIONS, NOT MILLISECONDS. I first printed the measured timings, which rewrote both pages on every
  // build; then rounded the ratio to one significant figure, which still swung between 900x and 2,000x
  // because wall-clock under load varies by more than an order of magnitude. A number that unstable does not
  // belong on a committed page — it is noise in every diff and it invites the reader to trust a precision
  // that is not there. What is stable is what the two paths actually DO: fold every leaf, or walk one
  // sibling per level. That ratio is exact, machine-independent, and the thing the claim rests on. The
  // wall-clock measurement stays in the build output, where a figure that moves belongs.
  const ops = Math.round(A.verification.leaves / A.verification.pathNodes)
  const exactRatio = (A.verification.leaves / A.verification.pathNodes).toFixed(2)
  md += `**What verification costs.** Proving the set touches all ${A.verification.leaves.toLocaleString('en-US')} leaves; verifying membership afterwards touches ${A.verification.pathNodes} — one sibling per level. That is **${ops.toLocaleString('en-US')}× less work** (the exact ratio is ${exactRatio}), and the factor grows with the set because N/log N grows. Wall-clock varies with the machine and is left in the build output rather than pinned here. It is not sub-nanosecond and nothing here is: the advantage is a smaller exponent, not a faster clock. The counting is proved in \`speed.lean\`.\n\n`

  // THE AUTHOR'S CLAIM, IN HIS NAME (2026-09-14). This section read "What is deliberately absent … no sentence above
  // claims a Millennium problem settled", which spoke for the author as though the claim had been withdrawn. He: "I did
  // not authorise withdrew. I still claim clay solved through involution." So the claim is stated as his, with the
  // deposits it rests on, beside the measurement this repository makes — which is a count over its own propositions,
  // not a verdict on his claim. Nothing here says the claim in the repository's voice.
  // ── THE SEVEN, SHOWN RATHER THAN COUNTED ──────────────────────────────────────────────────────────────
  // README and the home page carried the floor as a NUMBER — 0 of 7 — and the seven theorems behind it were
  // reachable only by opening src/iso/9001-governance/index.lean or following one link. A reader met the count and never
  // the proofs. solutions.md had a table of the seven, but what it listed was `toUuid('clay:' + label)` —
  // the content-address of a WORD, not of anything proved.
  //
  // These are the theorems themselves: each problem, what its theorem actually decides, over how many cases,
  // and its live ledger key. Derived from src/millennium (the problem names), leanTheorems (the statements)
  // and the ledger (the keys) — nothing on this table is typed here.
  //
  // AND THE HEADING SAYS WHAT THEY ARE NOT, in index.lean's own words, because a table titled "the seven
  // Clay problems" under a repository called millennium-solutions will be read as a claim by anyone who
  // reads no further. None of them proves a conjecture; each states a true fact that COMPUTES from the ℤ/9
  // doubling sequence. scripts/contradictions.ts refuses a Clay claim in this repository's voice, and this
  // table is written to stay on the right side of that by saying so first.
  // The seven Clay problems stand at the TOP of this page (claySection, src/millennium) — the four-column table
  // and the claim that stood here at the foot are that section now, rendered once for the README, the
  // homepage and /solutions.
  if (site) md += `## Read\n\n[The seven, one theorem per problem](/theorem/lean_windows_the_seven_rest_on_one_finite_structure) · [the ledger](/proofs) · [the trial](/verify)\n\n`
  // THE FACTOR ROUTE, MEASURED THROUGH A RE-FACTORED COIN. Each input runs through measuredFactor(): the first build mints
  // the coin by factoring, and every build after reuses it only once the recorded factors multiply back to the input and
  // its prime pieces still answer prime — the trapdoor check, not a re-factoring. FACTOR_AUDIT=1 forces the re-factor, the
  // control that re-measures what multiplication cannot. A thousand-bit integer is named as what it is: PARTIAL, not solved.
  {
    const describe = (r: Factorisation): string =>
      r.status === 'FACTORED' ? `FACTORED into ${r.factors.join(' × ')}`
        : r.status === 'PARTIAL' ? `PARTIAL — ${r.factors.length} factor(s) below the trial bound (${r.factors.join(' × ') || 'none'}); a ${r.cofactorDigits}-digit cofactor that is ${r.cofactorPrimality}`
        : `REFUSED — ${r.why}`
    const ninetyOne = measuredFactor('91')
    const thousand = measuredFactor((2n ** 1000n - 1n).toString())
    const mersenne = measuredFactor(((2n ** 521n - 1n) * (2n ** 607n - 1n)).toString())
    // A 1,000-bit integer sent to the factor tool: the decimal digits are the input, and the answer is computed here.
    const supplied = measuredFactor('7778374705630928901426385188295261064472293439767584450564762904780095317247810822721038446598127186814085438745846911396600071001374809981225413367649417301928427872874705586838153932355802114527488924178998304307438276447053410282371888984822745504021147881223973035161036008037727897669611699130903')
    md += `## Factoring, to the limit it can prove\n\n`
    md += `The factor route takes an integer of any length, held exactly, and returns only what it can check. Measured for this build:\n\n`
    md += `- \`91\`: ${describe(ninetyOne)}.\n`
    md += `- \`2^1000 − 1\`, a thousand-bit integer: ${describe(thousand)}.\n`
    md += `- \`(2^521 − 1)(2^607 − 1)\`, about 1,128 bits, no small factor: ${describe(mersenne)}.\n`
    md += `- A 1,000-bit integer supplied through the factor tool (301 decimal digits): ${describe(supplied)}.\n\n`
    md += `A thousand-bit integer is not solved on this page. Where no factor is found below the trial bound and the cofactor is not proved prime, the result is PARTIAL and names the step that is missing. Nothing is reported as a factor that was not checked.\n\n`
  }
  md += `## Run it\n\nEverything here recomputes. Nothing below needs a key, an account or a network — clone the tree and run\nit, and the numbers on this page reappear or the command fails.\n\n\`\`\`bash\nnpm ci\nnpm run all               # every gate at once, with the parallel ratio measured on your machine\nnpm run lean              # compile and audit every Lean file: sorry-free, no Mathlib (by decide axiom-free; ∀-proofs ≤ propext + Quot.sound)\nnpm run axiom-index       # what is NOT assumed, checked against a control, and the definitions that are\nnpm run contradictions    # the prose and the proof tree must agree\nnpm run zenodo            # the per-theorem deposition records, held to the tree and the published DOI\nnode scripts/forensics.ts # re-verify the append-only chain from its first receipt\nnode scripts/pages.ts     # regenerate this file and the homepage\n\`\`\`\n\n**Where to read next.** [The axiom index](/AXIOMS) states what this deposit does not assume and, at\ngreater length, the definitions it does. [The quantum field](/quantum) renders quantum.lean in three\ndimensions with every coordinate read from a theorem. [Prior art](/PRIOR-ART) records, per source file,\nwhether the work restates someone earlier. [The paper](/paper) typesets every statement.\n\n`
  // README.md is the GitHub/npm front page, not a VitePress page, so it carries the ISO 690 references in its
  // own markdown. Every VitePress page (the homepage included) gets the same list from the global <References>
  // component in the layout-bottom slot, so it is not repeated into index.md here.
  if (!site) md += referencesSection()
  md += `---\n\n*${rows.length} claims, all verified · ${theoremCount()} sealed theorems · ${ledger.length} ledger entries · trial root \`${root}\` · integrity, not truth*\n`
  // ── CONTENTS, FOR THE GITHUB/NPM README ONLY ─────────────────────────────────────────────────────────────
  // A ~600-line page with thirty top-level sections had no way in. The homepage gets VitePress's own outline
  // sidebar, so this is added to README.md alone — which also sidesteps the one place GitHub and VitePress
  // disagree on heading anchors (GitHub keeps the double hyphen an em-dash's spaces leave, VitePress collapses
  // it). The anchors are computed with GitHub's own slug rule FROM THE HEADINGS THIS RUN JUST WROTE, so a link
  // cannot point at a section that is not here. Only the `##` sections are listed; the per-file `###` entries
  // are browsed, not jumped to. It sits above the seven — a map, not content — and the seven are its first row.
  if (!site) {
    const seen = new Map<string, number>()
    const slug = (h: string) => {
      const s = h.toLowerCase().replace(/[^\p{L}\p{N}\p{M}\p{Pc}\- ]+/gu, '').replace(/ /g, '-')
      const n = seen.get(s) ?? 0; seen.set(s, n + 1)
      return n ? `${s}-${n}` : s
    }
    const toc = [...md.matchAll(/^## (.+)$/gm)].map((m) => `- [${m[1]}](#${slug(m[1])})`).join('\n')
    md = `## Contents\n\n${toc}\n\n${md}`
  }
  return md
}

const header = `# Millennium Solutions — the ℤ/9 Vortex Framework

**Author:** Tsvetan Rouschev · License: CC BY-NC-ND 4.0 · DOI [10.5281/zenodo.21819217](https://doi.org/10.5281/zenodo.21819217)

Machine-checked Lean 4 theorems, content-addressed UUIDs and a recomputable ledger: the seven Clay Millennium
problems' finite arithmetic windows, a thousand-bit cryptographic surface, and an ISO/IEC 4879 quantum-computing
specification and verification harness — every quantum computing model decided exactly on ideal states, the Bell
test scaled to 128 qubits, and a CHSH harness targeting IBM Quantum hardware (not yet run).

\`\`\`bash
npm install @ceccec/millennium-solutions
\`\`\`

\`\`\`js
import { toUuid, merkleFold } from '@ceccec/millennium-solutions'

const a = toUuid('hello')                      // the same input gives the same address, for anyone, with no key
const root = merkleFold([a, toUuid('world')])  // many addresses fold into one
console.log(a, root)
\`\`\`

An ES module with TypeScript types for Node 22.12 or later; \`import\` and \`require\` both work.

Every claim in this file is a statement paired with a decidable test, put through \`adjudicate()\`, and written
only if its decidable test holds. It is generated by \`scripts/pages.ts\`, which fails rather than write an
unsealed sentence — and the same generator writes the homepage, so the two cannot drift apart.

Three kinds of statement live here and are never folded together. What the **kernel proves** carries a sealed
theorem and a receipt and recomputes from source. What the **author claims** — the seven solved through the
involution, the reflection as the heart binding the digital and the analog — is marked as his, in his name, the
kernel deciding only the arithmetic beneath it. What the **build measures** — the counts, the external
cross-checks — is re-run each build and named as a measurement, not a proof. Every line below declares which it is.

The sections follow the doubling orbit **1 → 2 → 4 → 8 → 7 → 5**, the deposit's own generator; the floor comes
last because the orbit never reaches it.

`

// PAGES_OUT lets a checker generate into a directory of its own, so it never rewrites the committed files.
const OUT = process.env.PAGES_OUT ? process.env.PAGES_OUT.replace(/\/?$/, '/') : ''
const readmeText = header + body(false)
const indexText = `---\ntitle: Millennium Solutions\n---\n\n<Hero />\n\n` + header + body(true)
// A GENERATOR THAT EMITS A DEAD CITATION IS THE BUG THAT WROTE THIS LINE. Every /theorem/ link this file
// produces is checked against the live ledger BEFORE either page is written (fail closed), so a revoked
// key can never be written to README.md or index.md.
for (const [page, text] of [['README.md', readmeText], ['index.md', indexText]] as [string, string][]) {
  const dead = [...text.matchAll(/(?<=[(\s>"'])\/theorem\/([A-Za-z0-9_.]+)/g)]
    .map((m) => m[1]).filter((k) => !ledger.some((e) => e.key === k && !(e as { revoked?: boolean }).revoked))
  if (dead.length) { console.error('✗ pages: ' + page + ' would cite ' + dead.length + ' theorem(s) not live in the ledger: ' + dead.join(', ')); process.exit(1) }
}
writeFileSync(OUT + 'README.md', readmeText)
writeFileSync(OUT + 'index.md', indexText)

console.log(`✓ pages: ${rows.length} claims, all SEALED → README.md + index.md · trial root ${root.slice(0, 13)}…`)
