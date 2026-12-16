/** ── WHAT COUNTS AS AN UNCONTROLLED GATE — ONE DERIVATION, TWO READERS ─────────────────────────────────────
 *
 *  scripts/leads.ts and scripts/control-probe.ts both need the list of scripts that REFUSE and have never
 *  been shown to fail. They derived it separately and disagreed: the census counted meta-scripts and network
 *  scripts the probe excluded, so it reported 23 where the honest figure is smaller, and the two numbers
 *  drifted apart the moment either was edited.
 *
 *  Two derivations of one fact is the same defect as a hand-kept copy of a generated table — which this
 *  repository caught itself doing with priorart.lean in the same session. One function, both readers. */
import { readFileSync, existsSync } from 'node:fs'

/** Scripts that RUN other scripts. Probing them probes their children and says nothing about themselves. */
// `release` joins META: it TAGS. A control harness that mutates a file and runs it would either hit the
// dirty-tree refusal — firing for the wrong reason, which is the 1-in-39 mistake gates-fire warns about —
// or, worse, succeed and cut a tag. Its own preconditions (sealed, octave-exact, carried) were exercised
// by hand with a planted ledger row and it refused, naming the remainder.
// leads-closed RUNS leads.ts and refuses on its summary; push-when-green runs the push gate and then pushes — both
// are chains over other scripts, and the second is the outward act itself. Neither is a gate to control by mutation.
// `reconcile` joins META: it RUNS the ~20 ledger-derived generators (settled, pages, paper, …), so probing it
// probes its children. Its --check refuses on a stale COMMITTED tree, and a control that mutates a working-tree
// file would make that file dirty — which --check deliberately ignores, because an in-progress edit is not a
// stale commit — so the mutation would fire for the wrong reason or not at all, the 1-in-39 mistake again. Its
// subject is the committed tree; it is exercised by committing a stale file (the catch-test), not by mutation.
export const META = new Set(['all', 'ci-local', 'gates-fire', 'precommit', 'control-probe', 'leads', 'wire', 'metrics', 'release', 'leads-closed', 'push-when-green', 'reconcile', 'gate-fold'])
/** Scripts whose subject is a remote nobody here may perturb. */
// `release-live` joins NETWORK: its refusal is ABSENT, a fact about npm's registry and Zenodo's, and no
// mutation of any file in this tree can produce it. It is exercised by ARGUMENT instead —
// `node scripts/release-live.ts v0.0.0` asks about a version never published, answers ABSENT, exits 1.
// `ci-watch` joins NETWORK: it reads GitHub's verdict on a commit through `gh run list`, and its refusal is a
// run that CONCLUDED IN FAILURE on their server — no mutation of this tree can produce it, and before a push
// there is nothing to read at all.
export const NETWORK = new Set(['online-verify-e2e-test', 'pre-commit-court', 'connector-job', 'novelty', 'qpu-crosscheck', 'qpu-register-gate', 'clay-online', 'links-check', 'cern', 'cern-oai', 'doi-resolve', 'zenodo-mint', 'zenodo-verify', 'bench-hex', 'bench-hexbit', 'release-live', 'readers', 'entangle-oeis', 'api-discover', 'published', 'ci-watch', 'web-fetch', 'web-search', 'clay-conditions-test', 'suite-run', 'answer', 'answer-doi-test', 'api-adapters', 'apis-guru', 'attest-live'])

/** Every script package.json can reach. */
export const reachableScripts = (): Set<string> => {
  const pkg = JSON.parse(readFileSync('package.json', 'utf8')).scripts as Record<string, string>
  const out = new Set<string>()
  for (const v of Object.values(pkg)) for (const m of String(v).matchAll(/scripts\/([a-z0-9-]+)\.ts/g)) out.add(m[1])
  return out
}

/** The gates gates-fire already controls — BY THE SCRIPT EACH CONTROL RUNS, not by the label it is filed
 *  under. Reading only the labels made this narrower than its subject: `notice` got two controls, filed as
 *  `notice-reads-the-whole-table` and `notice-refuses-an-overclaim` because they catch opposite failures,
 *  and leads.ts went on reporting notice as never shown to fail. A label is a name a human chose; `cmd` is
 *  what actually runs. Both are read, so a control whose label IS the script name still resolves. */
export const controlledGates = (): Set<string> => {
  const src = readFileSync('scripts/gates-fire.ts', 'utf8')
  const out = new Set([...src.matchAll(/gate: '([^' ]+)/g)].map((m) => m[1]))
  for (const m of src.matchAll(/cmd: '[^']*scripts\/([a-z0-9-]+)\.ts/g)) out.add(m[1])
  return out
}

/** Scripts that refuse — they print a finding and exit non-zero — and have no negative control.
 *  A CLI tool is excluded: `receipt` exits 1 with a usage line when called with no arguments, which
 *  refuses the CALLER, not the tree, and read as a permanently-red gate in both readers. */
export const uncontrolledRefusers = (opts: { includeMeta?: boolean; includeNetwork?: boolean } = {}): string[] => {
  const controlled = controlledGates()
  const out: string[] = []
  for (const g of reachableScripts()) {
    if (controlled.has(g)) continue
    if (!opts.includeMeta && META.has(g)) continue
    if (!opts.includeNetwork && NETWORK.has(g)) continue
    const p = `scripts/${g}.ts`
    if (!existsSync(p)) continue
    const src = readFileSync(p, 'utf8')
    if (/\busage:/.test(src)) continue
    if (/process\.exit\(\s*(1|bad|drift|Number\(|.*\?\s*1)/.test(src) && /✗/.test(src)) out.push(g)
  }
  return out.sort()
}

/** Scripts a ROUTINE CHAIN invokes — ci:local, gates, precommit, all, release. Chains name their steps two
 *  ways: as a path (`scripts/x.ts`) and as a bare npm-script string (all.ts lists 'lean', 'contradictions').
 *  A path-only extractor reported 42 scripts as unrun including `contradictions`, which ci:local runs on
 *  every commit — the third extractor in one session that was narrower than the thing it read. */
export const runByChain = (): Set<string> => {
  const pkg = JSON.parse(readFileSync('package.json', 'utf8')).scripts as Record<string, string>
  // AND THE CHAIN IS EXPANDED THROUGH npm, NOT READ AS FOUR STRINGS. `release` contains `npm run docs:build`
  // and npm runs `predocs:build` around it implicitly — twenty-one generators live in that hook, including
  // pages, dashboard, priorart, accounting and solutions. Reading only the four top-level bodies never saw
  // any of them, so `solutions.ts` reported as a script no chain runs while every release runs it twice.
  // This file's own comment above already names the shape — "the third extractor in one session that was
  // narrower than the thing it read" — and this was a fourth instance of it, inside the correction.
  const seen = new Set<string>()
  const bodies: string[] = []
  const expand = (name: string): void => {
    if (seen.has(name)) return
    seen.add(name)
    for (const n of [`pre${name}`, name, `post${name}`]) {
      const body = pkg[n]
      if (!body) continue
      bodies.push(body)
      for (const m of body.matchAll(/npm run ([a-zA-Z0-9:._-]+)/g)) expand(m[1])
    }
  }
  for (const root of ['release', 'gates', 'all', 'ci:local']) expand(root)
  // scripts/gate-parallel.ts runs the pre-commit and pre-push checks BY NPM NAME (`npm run --silent gate:thousand`,
  // `gate:leads`), not by path, so its npm names are expanded as well. Reading only its paths left the thousand-bit
  // gate and the leads gate outside every chain, and both were reported as unrun while the push refused on them.
  let files = ''
  for (const c of ['scripts/ci-local.ts', 'scripts/gate.ts', 'scripts/precommit.ts', 'scripts/all.ts', 'scripts/gate-parallel.ts', 'scripts/gate-fold.ts']) {
    try { files += readFileSync(c, 'utf8') + ' ' } catch { /* absent chains are not chains */ }
  }
  for (const m of files.matchAll(/npm run (?:--silent )?([a-zA-Z0-9:._-]+)/g)) expand(m[1])
  // ...and in argv form: ['npm', 'run', '--silent', 'gate:thousand'] (gate-parallel's own list).
  for (const m of files.matchAll(/'npm',\s*'run',\s*(?:'--silent',\s*)?'([a-zA-Z0-9:._-]+)'/g)) expand(m[1])
  let text = bodies.join(' ') + ' ' + files
  const reach = reachableScripts()
  const out = new Set<string>()
  for (const m of text.matchAll(/scripts\/([a-z0-9-]+)\.ts/g)) out.add(m[1])
  for (const m of text.matchAll(/'([a-z][a-z0-9:-]*)'/g)) {
    if (reach.has(m[1])) out.add(m[1])
    const dashed = m[1].replace(/:/g, '-')
    if (reach.has(dashed)) out.add(dashed)
  }
  return out
}

/** WHY a refusing gate is deliberately absent from every routine chain. A reason recorded here is a
 *  decision someone took; a gate missing from both the chains AND this map is a decision nobody has taken,
 *  which is the only kind the census should keep asking about. Same discipline as naming an uncontrolled
 *  gate in gates-fire rather than giving it a control that lies.
 *
 *  This is a list, and this repository does not keep lists — with one exception, which is exactly this one:
 *  a JUDGEMENT cannot be derived from the tree. What CAN be derived is whether a judgement was recorded, and
 *  that is what the census checks. */
// TWO ENTRIES WERE REMOVED BECAUSE THEIR REASONS WERE FALSE, and the reasons were checkable prose.
//   seo      said "belongs to release" — and release did not run it. A reason that names a placement
//            which does not exist is not a decision, it is a description of one nobody made.
//   lean-gen said "a generator, run when the sources change" — run by nothing, and it had rotted into
//            emitting Lean the kernel refuses. The exemption permitted exactly the failure that occurred.
// Both are in `npm run release` now. The other reasons here were tested the same way and hold: gates-fire
// and forensics do run in release and ci:local, priorart-gen does run in ci:local.
//
// THREE MORE WERE REMOVED, AND THEY WERE NEVER DECISIONS AT ALL — they were this extractor's blind spot
// written down as policy. `runByChain` read four top-level script bodies and did not expand `npm run`, so it
// never saw `predocs:build`, the hook where twenty-one generators live. paper, priorart and e2e all run
// there, on every release, and each had an entry here explaining why no chain runs them.
//   e2e's own text gives it away: "It runs inside npm run docs:build, which release.yml runs before any
//   tag." The entry asserted the gate is unrun and its reason asserted the opposite, and both sat here
//   agreeing with each other, because nothing compared either to the chain.
// An exemption that exists to explain an instrument's gap is the most durable kind of wrong: it makes the
// gap look like a decision, so nobody looks again. The expansion is fixed above and the three are gone.
export const UNRUN_BY_DESIGN: Record<string, string> = {
  'bench-hex': 'a benchmark: its output is a measurement, not a verdict, and timings vary by machine',
  'bench-hexbit': 'the same — and its result is sealed in speed.lean, which every chain does check',
  'qpu-benchmark': 'a benchmark: measures classical throughput, ISO entropy and optional live QPU telemetry; timings vary by machine',
  cern: 'reaches opendata.cern.ch; ~15 minutes of network, and the portal is not ours to poll on each commit',
  'doi-resolve': 'resolves external DOIs; a registry outage would fail a build about this tree',
  'zenodo-verify': 'reaches Zenodo; same reason',
  xrepo: 'reads peer manifests OUTSIDE this repository — it cannot run where they do not exist, which is any clone but this machine',
  'stale-figures': 'REPORTS by design — a 75% false-positive rate is not something to gate a build on',
  'verify-theorems': 'covered by gates-fire, and its subject is re-verified by forensics on every commit',
  uses: 'discovery, not a gate: it reaches GDELT, Hacker News, Zenodo, OpenAlex, npm and GitHub, and what it finds is someone else\'s use of the work — whether it cites and pays — not a defect in this tree. It runs weekly in .github/workflows/uses.yml and reports in the run summary; it refuses only when no source measured anything',
  'uses-mail': 'delivery, not a gate: it mails each lead uses.ts found to legal@psg.bg as an evidence dossier, from rights@uuidna.com through mail.psg.bg by authenticated SMTP — network and the author\'s credentials, so no build chain can run it. It runs weekly after uses.ts in .github/workflows/uses.yml, says NOT CONFIGURED when the SMTP secrets are unset, and refuses only when a send fails',
  novelty: 'discovery, not a gate: it reaches the OEIS, zbMATH Open, OpenAlex, Crossref and arXiv to search the literature for each theorem, and records what was searched and what came back in src/ledger/novelty.json — network a build about this tree must not depend on',
  clusters: 'a generator, not a gate: it prepares one publication draft per proven cluster in .zenodo/clusters/ and reaches no network; it refuses only when a joint address fails to bind every receipt, which forensics and the seal already check on every run',
  // ── MINE, DECIDED RATHER THAN LEFT SILENT ───────────────────────────────────────────────────────────────
  // leads.ts named these the moment they existed: scripts that REFUSE, that no chain ran, and that nothing
  // had shown could fail. That is the exact defect scripts/runnable-gate.ts was written to catch in other
  // people's scripts, committed three waves before these were added. `formulas` and `coils` are wired into
  // `npm run gates` and controlled in gates-fire. `discoveries` is not, and here is why.
  'release-live': 'reaches the npm registry and Zenodo to ask whether a tag actually landed — network, and about somebody else\'s server, so no build chain can run it. It is the check to run AFTER publish.yml: a green workflow says a job exited zero, not that the registry has the version. It refuses only on ABSENT, never on NOT MEASURED',
  provenance: 'reaches zenodo.org to recompute the priority record from the registry that issued the DOIs — network, and about a third party\'s server. A build chain that ran it would fail on a Zenodo outage, about this tree, which is the false negative this deposit refuses. It is the check to run BEFORE a deposition, and its drift refusal is the one that caught the ORCID discovery flipping the lead from +3 days to −27',
  sources: 'proves fifteen live readers against answers known in advance, over the network, before any investigation result is believed — the instrument check that must precede provenance. Same reason it cannot sit in a chain: a reader that does not answer is an outage, not a finding, and a build about this tree must not turn red for one',
  published: 'asks the REGISTRIES what this deposit has actually shipped — npm for the package version, and the live site for the ledger it serves — against what the tree holds. Network, and about somebody else\'s server, so no build chain can run it: an npm outage must not decide whether a local build is allowed. It is the check to run AFTER a release, and it reports rather than gates. Its distinction is the one that has been wrong for three releases: a green publish workflow says npm was CALLED, not that the version on the registry is the one here. It was in neither this set nor UNRUN_BY_DESIGN until an MCP tool wrapping it made the omission visible',
  'api-discover': 'asks several live services for the SAME entity and finds which values two of them return — discovering the join rather than being told which field joins. Network, and about a dozen third parties\' servers, so no build chain can run it. Its negative results are the interesting ones: GBIF and Wikidata share no joinable value for a plant, which is the naming problem Kew\'s MPNS exists to solve and which this deposit already records as credential-gated. A join is not a truth — two services can agree and both be wrong, which is how a broken filter in this tree passed once',
  'entangle-oeis': 'asks the OEIS whether each cross-domain identity src/iso/80000-2-mathematics/coils.lean decides is a sequence somebody already catalogued, and whether the catalogue\'s OWN entry reaches more than one field. Network, and about a third party\'s server. It corroborates and can never establish: the kernel decides the identities and they would hold if every catalogue vanished. A non-match adds nothing either way, because the OEIS is a catalogue and not the set of all true sequences',
  readers: 'asks 22 live scientific and medical APIs — Europe PMC, PubMed, PubChem, ChEMBL, UniProt, Ensembl, KEGG, Reactome, GBIF, RxNorm, openFDA, MeSH, ClinicalTrials.gov and the rest — whether each still answers with a fact known BEFORE it was asked. Network, and about a dozen third parties\' servers: a chain that ran it would turn an outage at EMBL-EBI or NCBI into a failed build about THIS tree, which is the false negative this deposit refuses everywhere. It is the check to run BEFORE believing any investigation that used one of them, the same standing as `sources`. Its WRONG verdict accuses the deposit first: a reader that answers without the known fact is either broken or was given an expectation I recalled wrongly, and the second is the likelier',
  citations: 'asks DataCite and OpenAlex what cites this deposit — network, and about two third parties\' servers. A chain that ran it would turn an outage at either into a failed build about THIS tree, which is the false negative this deposit refuses; and it must work offline on a fresh clone. The cost is stated rather than hidden: src/ledger/citations.json holds whatever it last held, so a reception figure quoted from it is as of its last manual `npm run citations` and not as of today. zenodo-sync.ts refuses outright when the file is ABSENT rather than reporting zero, which is the distinction that matters — unstated reception is not no reception',
  'ci-watch': 'reads the verdict GitHub Actions gave on a commit through `gh run list` — network, about somebody else\'s server, and about a run that only exists AFTER the push, so no pre-push chain can run it: there is nothing to read yet. `npm run cycle:ship` runs it with --wait after its own push, and it refuses only on a run that concluded in failure — never on one still queued, and never when `gh` does not answer, which it reports as NOT MEASURED',
  // 'qpu-gate' LEFT THIS MAP on 2026-11-02: @uuidna/qpu 1.0.1 imports, the gate reads PROVEN on the constants it
  // computes, and it runs in `npm run gates` now — the dated condition its entry named was met, so the entry went.
  'online-verify-e2e-test': 'a network check of the online verifiers through the MCP client. It runs in .github/workflows/net-tests.yml, where the network is required, and is listed in src/ci-only.ts by decision',
  'run-suite-security-test': 'an MCP-client check that every unlisted run_suite name is refused. It runs in .github/workflows/net-tests.yml, and is listed in src/ci-only.ts by decision',
  'attest-live': 'reaches live external attestation APIs (NIST Randomness Beacon, CT log, ACME, NVD, Cloudflare edge PQC & GraphQL) and runs in .github/workflows/net-tests.yml on push and daily schedule; a remote outage must not fail an offline local build',
  textbooks: 'decodes qpu\'s Qpu/Textbook.lean from its checkout OUTSIDE this repository (QPU_DIR, default ~/github/uuidna/qpu) — the reason xrepo stands here: on any clone without that sibling it answers NOT MEASURED, and a chain that ran it would turn an absent neighbour into a failed build about this tree. Its receipt, evidence/textbooks/latest.json, names the qpu commit it read, so the /textbooks page is dated by its subject; gates-fire holds its control, and the MCP suite `textbooks` runs it on demand',
  probe: 'the control harness, not a gate: it takes a file, a theorem and a mutation as arguments, so no chain can run it bare; gates-fire holds its control — a mutation that never reaches the theorem must be refused',
  // ── MINE (2026-11-10), decided the day leads.ts named them ──────────────────────────────────────────────────
  // qpu-register-gate is in NETWORK, not here: it IS run by `npm run gates`, and its refusal reaches the qpu
  // connector — a network check, excluded from the uncontrolled census the same way qpu-crosscheck is.
}

/** Gates that REFUSE and that no routine chain runs. `seo` sat here with a real defect — paper.html
 *  carrying zero <h1> — until a probe happened to run it. A gate nobody runs protects nothing, which is a
 *  different failure from a gate nobody has controlled, and the involution of it. */
export const refusersNoChainRuns = (): string[] => {
  const run = runByChain()
  return uncontrolledRefusers({ includeMeta: false, includeNetwork: true })
    .concat([...controlledGates()].filter((g) => existsSync(`scripts/${g}.ts`)))
    .filter((g, i, a) => a.indexOf(g) === i && !run.has(g) && !META.has(g))
    .sort()
}

/** Of those, the ones nobody has decided about. */
export const unrunUndecided = (): string[] => refusersNoChainRuns().filter((g) => !UNRUN_BY_DESIGN[g])

/** ── A BOUNDARY IN TIME ADMITS EXACTLY WHAT PRECEDES IT ───────────────────────────────────────────────────
 *  A rule made on a date cannot be broken by something written before that date, and a gate that says
 *  otherwise is a red light nobody can turn off. receipt-audit needs this for the 29 receipts written five
 *  weeks before the 2×7 rule existed. The whole of it: both instants must be KNOWN, and the earlier one
 *  must be strictly earlier. An unknown date is never excused — the lenient side takes no case it cannot
 *  prove, because that is the side a new unsigned receipt would quietly slip into. */
export const precedes = (at: number | null, boundary: number | null): boolean =>
  at !== null && boundary !== null && at < boundary

/** ── A STALE BUILD IS A TAIL; A REAL DEFECT IS A HOLE ─────────────────────────────────────────────────────
 *  Given, in ledger order, whether each entry has its built artefact, the two causes of "missing" are told
 *  apart with no flag to set, because the ledger is APPEND-ONLY: a build that has not been run since the
 *  ledger grew has artefacts for a PREFIX and none after, while a genuine defect leaves a HOLE — an entry
 *  with nothing built that has a LATER entry that does. `built` is the last index that has one, -1 when
 *  nothing is built at all. theorem-pages-gate printed one line per missing key and read as hundreds of
 *  broken theorems when the only thing wrong was an unrun build. */
export const staleTail = (present: readonly boolean[]): { built: number; holes: number[]; tail: number[] } => {
  const built = present.lastIndexOf(true)
  const holes: number[] = [], tail: number[] = []
  present.forEach((p, i) => { if (!p) (i < built ? holes : tail).push(i) })
  return { built, holes, tail }
}
