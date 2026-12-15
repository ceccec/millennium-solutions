/** ── GENERATED PROSE MUST AGREE WITH ITS GENERATOR ─────────────────────────────────────────────────────────
 *
 *  README.md, index.md and paper.md carry 37 of the 39 full UUIDs in this repository's prose — trial roots,
 *  content-addresses, receipt tips. README.md and index.md are computed by scripts/pages.ts; paper.md by
 *  scripts/paper.ts. They are stored nowhere else, so there is no artefact to check them against. What CAN be
 *  checked is that the committed text is what its generator produces: run it, and require nothing to move.
 *  paper.md was listed here from the start but only pages.ts was ever run, so it was never actually checked
 *  and drifted; the generator of every file in the list now runs.
 *
 *  WHAT THIS GATE DOES NOT DO, stated because the first version of it pretended otherwise. I sent three
 *  fabricated constants to peer repositories today — a SHA-256 label over FNV-1a code, a pinned test vector
 *  whose halves did not correspond, and a UUID typed into the very message announcing the rule against typing
 *  UUIDs. NONE of those would be caught here. They were not in the repository at all; they were in prose sent
 *  to other people, which no gate in this tree can reach.
 *
 *  The first version of this gate DID claim to reach it, by requiring every UUID in prose to appear in a
 *  stored artefact. Measured: 38 of 39 "failures", 37 of them generated values that are correct and simply
 *  not stored anywhere. A gate whose true-positive rate is 1 in 39 does not protect a surface, it retrains
 *  the reader to skip it. The honest scope is this one, and the peer-message surface stays a discipline
 *  rather than a check: send the PATH and the FIELD, never the value. */
import { execSync, spawn } from 'node:child_process'
import { readFileSync, mkdirSync } from 'node:fs'
import { toUuid } from '../src/0/index.ts'

const GENERATED = ['README.md', 'index.md', 'paper.md']
// CAPTURE BEFORE REGENERATING. The first version ran pages.ts and then asked git what had changed — but
// pages.ts REPAIRS a hand-edited constant, so by the time git was consulted the tree was clean again and the
// gate passed. gates-fire caught it in one run: "ACCEPTS a hand-written constant — this gate is not
// protecting anything". A gate that fixes the defect before looking for it reports green, for the same
// reason an empty extractor does.
const before = new Map(GENERATED.map((f) => [f, readFileSync(f, 'utf8')]))
// `node`, NOT `npx tsx` — every other invocation in this repository runs a script with plain node, and one
// spelling for one thing is the rule this tree keeps. MEASURED, because the first version of this comment
// claimed the npx spawn was why the gate took 17.3 seconds and that was wrong: it is 17.4 with node, and
// `pages.ts` alone is 17.3. The cost is the page build, not the runtime that starts it.
// The generation goes to a directory of its own. The committed files are read once, above, and never rewritten here, so
// no other process can see this gate's output in place of the committed text, and the gate cannot change them as a side effect.
// THE OUTPUT FOLDER IS A HEXBIT FOLDER UNDER evidence/, WHICH GIT TRACKS (never an ignored cache): its name is the first eight hex digits of the content address of the inputs
// (the generator and the committed text). Same inputs, same folder, so a run can be reproduced and the folder is its own receipt.
// README.md and index.md come from pages.ts; paper.md comes from paper.ts. Both are run into a directory of
// this gate's own (PAGES_OUT / PAPER_OUT) so the committed files are never rewritten here. paper.md was in the
// list above but NOTHING regenerated it — only pages.ts ran, and paper.md is not a pages.ts output — so it
// drifted unseen (its Millennium section kept an old wording after src/millennium changed). The generator of
// every checked file now runs.
const inputs = readFileSync('scripts/pages.ts', 'utf8') + readFileSync('scripts/paper.ts', 'utf8')
  + GENERATED.map((f) => before.get(f)).join('')
const handle = toUuid(inputs).replace(/-/g, '').slice(0, 8)
const gen = `evidence/constants/${handle}`
mkdirSync(gen, { recursive: true })
const runNode = (script: string, extraEnv: Record<string, string>): Promise<void> => new Promise((res, rej) => {
  const p = spawn('node', [script], { stdio: 'ignore', env: { ...process.env, ...extraEnv } })
  p.on('error', rej)
  p.on('close', (code) => (code === 0 ? res() : rej(new Error(`${script} exited ${code}`))))
})
await Promise.all([
  runNode('scripts/pages.ts', { PAGES_OUT: gen }),
  runNode('scripts/paper.ts', { PAPER_OUT: gen }),
])
const generated = new Map(GENERATED.map((f) => [f, readFileSync(`${gen}/${f}`, 'utf8')]))
const unexpected = GENERATED.filter((f) => generated.get(f) !== before.get(f))

if (unexpected.length) {
  console.log(`  ✗ ${unexpected.join(', ')} disagree(s) with their generator (README.md/index.md ← pages.ts, paper.md ← paper.ts)`)
  console.log(`      The committed text is not what the generator produces. Either a value was edited by hand`)
  console.log(`      — every constant in these files is computed, so a hand-written one is fabricated — or the`)
  // THE REMEDIATION NAMED A SCRIPT THAT DOES NOT EXIST. There is no `pages` entry in package.json — the
  // generator runs inside `predocs:build` — so following this gate's own advice printed an npm error and
  // left the operator no better off. Worse, the advice was unnecessary: this gate has ALREADY run
  // scripts/pages.ts a few lines above, so the files on disk are the regenerated ones by the time it speaks.
  // What is left to do is read the diff and commit it, and that is what it now says.
  console.log(`      This gate has already re-run both generators into ${gen}/ — copy the regenerated file over`)
  console.log(`      the committed one and commit it, or find the hand-edited value in the diff.`)
  process.exit(1)
}
const n = Number(execSync(`grep -oE '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}' ${GENERATED.join(' ')} | wc -l`).toString().trim())
console.log(`✓ constants-gate: ${n} generated constant(s) across ${GENERATED.length} files reproduce from their generators (pages.ts, paper.ts)`)
