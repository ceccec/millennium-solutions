#!/usr/bin/env node
// GATE-FOLD — 17 independent read-only gates collapsed into one entropy-recycling pass anchored to Lean 4 seals.
//
// Each standalone gate previously spawned Node and re-walked/re-read the same repository trees
// (.vitepress/dist, .md prose, src/, scripts/, package.json, and .lean sources). This engine pools
// directory walks and UTF-8 file reads across all 17 checks in one process, seals each verdict as an
// RFC 9562 UUID leaf, folds them into a Merkle root, verifies the sealed Lean 4 kernel receipts for
// RFC 9562 / cuboctahedron / cluster geometry, and reports the recycled entropy.
import { execSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync, realpathSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { toUuid, merkleFold } from '../src/0/index.ts'
import { leanFiles, leanPathOf, units, triad, orbit, tetA, tetB, axis, ledger as __ledger, enumeratedNames, isComputedKey } from '../src/api/index.ts'
import { staleTail } from '../src/api/gates.ts'
import { neighbours, laneBudget, reclaimableMB } from '../src/api/lanes.ts'
import { arg } from '../src/cli/index.ts'
import { DESC_CAP } from '../src/7/serp.ts'
import { FREE_PAYLOAD_BITS, hexbitClusterWitness } from '../src/iso/iec-9834-8-identifiers/qubit-space.ts'
import { stripComments } from '../src/source/index.ts'
import { addressed, root as claimsRoot, CLAIMS } from '../src/claims/index.ts'
import { coins } from '../src/9/funding.ts'
import { buildTheoremCatalog, catalogFindings } from '../src/catalog/index.ts'
import { audit, citations, LIVE } from './audit.ts'
import { computes } from './honesty-gate.ts'

export const FOLDED_NAMES = [
  'import-gate',
  'security-gate',
  'attribution-gate',
  'cite-audit',
  'seo-source',
  'docs-gate',
  'citations-gate',
  'gaps',
  'hardcode-gate',
  'qpu-gate',
  'lean-paths-gate',
  'lanes-check',
  'canon-gate',
  'seal',
  'claims-gate',
  'theorem-pages-gate',
  'catalog',
] as const

type GateName = (typeof FOLDED_NAMES)[number]
type GateOutcome = { ok: boolean; exitCode?: number; lines: string[]; summary: string }

class EntropyPool {
  private text = new Map<string, string>()
  private walkCache = new Map<string, string[]>()
  private existsCache = new Map<string, boolean>()
  private pkgCache: { scripts?: Record<string, string>; license?: string } | null = null
  private distCache: string[] | null = null
  private leanList: string[] | null = null
  diskReads = 0
  recycledHits = 0
  bytesRecycled = 0

  exists(p: string): boolean {
    const k = p.replace(/^\.\//, '')
    const hit = this.existsCache.get(k)
    if (hit !== undefined) { this.recycledHits++; return hit }
    const v = existsSync(k)
    this.existsCache.set(k, v)
    return v
  }

  readText(p: string): string {
    const k = p.replace(/^\.\//, '')
    const cached = this.text.get(k)
    if (cached !== undefined) {
      this.recycledHits++
      this.bytesRecycled += Buffer.byteLength(cached, 'utf8')
      return cached
    }
    const v = readFileSync(k, 'utf8')
    this.diskReads++
    this.text.set(k, v)
    return v
  }

  tryReadText(p: string): string | null {
    try { return this.readText(p) } catch { return null }
  }

  walk(root: string, skip: Set<string>, skipDot = false): string[] {
    const key = `${root}|${[...skip].sort().join(',')}|${skipDot ? 1 : 0}`
    const hit = this.walkCache.get(key)
    if (hit) { this.recycledHits++; return hit }
    const out: string[] = []
    const go = (dir: string) => {
      if (!this.exists(dir)) return
      for (const e of readdirSync(dir, { withFileTypes: true })) {
        if (skipDot && e.name.startsWith('.')) continue
        if (skip.has(e.name)) continue
        const p = (dir === '.' ? e.name : `${dir}/${e.name}`).replace(/\\/g, '/')
        if (e.isDirectory()) go(p)
        else out.push(p)
      }
    }
    go(root)
    out.sort()
    this.walkCache.set(key, out)
    return out
  }

  distHtml(): string[] {
    if (this.distCache) { this.recycledHits++; return this.distCache }
    const out = this.exists('.vitepress/dist')
      ? this.walk('.vitepress/dist', new Set()).filter((p) => p.endsWith('.html'))
      : []
    this.distCache = out
    return out
  }

  pkgJson(): { scripts?: Record<string, string>; license?: string } {
    if (this.pkgCache) { this.recycledHits++; return this.pkgCache }
    this.pkgCache = JSON.parse(this.readText('package.json')) as { scripts?: Record<string, string>; license?: string }
    return this.pkgCache
  }

  leanFilesCached(): string[] {
    if (this.leanList) { this.recycledHits++; return this.leanList }
    this.leanList = leanFiles()
    return this.leanList
  }

  leanText(f: string): string {
    return this.readText(leanPathOf(f))
  }

  stats() {
    const total = this.diskReads + this.recycledHits
    return {
      diskReads: this.diskReads,
      recycledHits: this.recycledHits,
      bytesRecycled: this.bytesRecycled,
      reuseRatio: total ? this.recycledHits / total : 0,
    }
  }
}

const GATES: Record<GateName, (pool: EntropyPool) => GateOutcome> = {
  'import-gate'(pool) {
    const DIST = '.vitepress/dist'
    if (!pool.exists(DIST)) {
      return { ok: false, lines: ['import-gate: no dist/ — run `npm run docs:build` first.'], summary: 'no dist/' }
    }
    const SELF = /^https?:\/\/(ceccec\.psg\.bg|ceccec\.github\.io|localhost(:\d+)?)(\/|$)/i
    const isExternal = (url: string) => /^https?:\/\//i.test(url) && !SELF.test(url)
    const RESOURCE_REL = /stylesheet|preload|prefetch|modulepreload|(^|\s)icon|apple-touch-icon|manifest/
    const scan = (html: string): string[] => {
      if (!/https?:\/\//i.test(html)) return []
      const hits: string[] = []
      if (/\bsrc="https?:\/\//i.test(html)) {
        for (const m of html.matchAll(/<(script|img|source|video|audio|track|embed|iframe)\b[^>]*\bsrc="([^"]+)"/gi))
          if (isExternal(m[2]!)) hits.push(m[1] + ' src=' + m[2])
      }
      if (/<link\b[^>]*href="https?:\/\//i.test(html)) {
        for (const m of html.matchAll(/<link\b[^>]*>/gi)) {
          const tag = m[0]
          const rel = (tag.match(/\brel="([^"]+)"/i)?.[1] || '').toLowerCase()
          const href = tag.match(/\bhref="([^"]+)"/i)?.[1] || ''
          if (RESOURCE_REL.test(rel) && isExternal(href)) hits.push('link rel=' + rel + ' href=' + href)
        }
      }
      if (/(?:@import\s+|url\()[^)]*https?:\/\//i.test(html)) {
        for (const m of html.matchAll(/(?:@import\s+|url\(\s*)["']?([^"')\s]+)/gi))
          if (isExternal(m[1]!)) hits.push('css-import ' + m[1])
      }
      return [...new Set(hits)]
    }
    const pages = pool.distHtml()
    const lines: string[] = []
    let total = 0
    for (const p of pages) {
      const hits = scan(pool.readText(p))
      if (hits.length) {
        lines.push(`  ✗ ${p.replace(/^\.vitepress\/dist\//, '')}  EXTERNAL: ${hits.join(' · ')}`)
        total += hits.length
      }
    }
    lines.push(`\nimport-gate: ${pages.length} pages scanned · ${total} external resource-import(s)`)
    lines.push(total === 0
      ? '✓ no external imports — pages load only self-origin resources (links out are allowed).'
      : '✗ external imports present — inline or self-host them, or the gate blocks the build.')
    return { ok: total === 0, lines, summary: `${pages.length} pages · ${total} external` }
  },

  'security-gate'(pool) {
    const DIST = '.vitepress/dist'
    const lines: string[] = []
    let fail = 0
    if (pool.exists(DIST)) {
      const pages = pool.distHtml()
      const missing: string[] = []
      const METAIGNORED = ['frame-ancestors', 'sandbox', 'report-uri']
      const inert: string[] = []
      for (let i = 0; i < pages.length; i++) {
        const p = pages[i]!
        const html = pool.readText(p)
        if (!/Content-Security-Policy/.test(html)) missing.push(p.replace(/^\.vitepress\/dist\//, ''))
        if (i < 200) {
          const meta = /http-equiv="Content-Security-Policy"[^>]*content="([^"]*)"/i.exec(html)?.[1] ?? ''
          for (const d of METAIGNORED) if (new RegExp('(^|;)\\s*' + d + '\\b').test(meta)) inert.push(`${p}: ${d}`)
        }
      }
      if (inert.length) {
        lines.push(`  ✗ ${inert.length} page(s) carry a CSP directive a <meta> tag cannot deliver — ${inert[0]}`)
        lines.push('      Keep it for a host that can send headers (src/0/csp.ts exports CSP_FULL) and take it out of the meta.')
        fail++
      }
      lines.push(`CSP coverage: ${pages.length - missing.length}/${pages.length} pages`)
      if (missing.length) {
        lines.push('  ✗ missing CSP: ' + missing.slice(0, 8).join(', ') + (missing.length > 8 ? ' …' : ''))
        fail += missing.length
      }
    } else {
      lines.push('CSP coverage: (no dist/ — run docs:build first to check)')
    }
    const SECRET = /-----BEGIN [A-Z ]*PRIVATE KEY-----|\b(ghp|gho|ghs|ghr)_[A-Za-z0-9]{20,}\b|\bAKIA[0-9A-Z]{16}\b|\bxox[baprs]-[A-Za-z0-9-]{10,}\b|\bsk-[A-Za-z0-9]{20,}\b/
    const EXCLUDE = /\.vitepress[/\\](dist|cache)|scripts[/\\](security-gate|gate-fold)\.ts$/
    const srcFiles = pool.walk('.', new Set(['node_modules', '.git']))
      .filter((f) => /\.(ts|js|md|json|cff|tex|yml|yaml|sh|env)$/.test(f) && !EXCLUDE.test(f))
    let leaks = 0
    for (const f of srcFiles) {
      const txt = pool.tryReadText(f)
      if (txt !== null && SECRET.test(txt)) { lines.push('  ✗ possible secret in ' + f); leaks++ }
    }
    lines.push(`secrets scan: ${srcFiles.length} files · ${leaks} high-confidence leak(s)`)
    fail += leaks
    lines.push(fail === 0
      ? '\n✓ security gate — every page has CSP · no committed secrets.'
      : `\n✗ security gate FAILED — ${fail} issue(s); fix before shipping.`)
    return { ok: fail === 0, lines, summary: `${srcFiles.length} files · ${leaks} leaks · fail ${fail}` }
  },

  'attribution-gate'(pool) {
    const ORCID = '0009-0000-7312-9778'
    const NAME_FORMS = [
      /Tsvetan\s+Rouschev/,
      /Rouschev,\s*Tsvetan/,
      /family-names:\s*Rouschev[\s\S]*given-names:\s*Tsvetan/,
    ]
    const namesAuthor = (src: string) => NAME_FORMS.some((re) => re.test(src))
    const SURFACES = ['package.json', 'CITATION.cff', '.zenodo.json', 'paper.tex', '.vitepress/config.ts', 'public/llms.txt']
    const lines = ['attribution — every surface that names the author must also identify them:']
    let bad = 0, checked = 0
    for (const f of SURFACES) {
      if (!pool.exists(f)) { lines.push(`  ? ${f.padEnd(34)} absent`); continue }
      const src = pool.readText(f)
      const names = namesAuthor(src)
      const identifies = src.includes(ORCID)
      if (!names && !identifies) { lines.push(`  · ${f.padEnd(34)} does not name the author`); continue }
      checked++
      if (names && identifies) lines.push(`  ✓ ${f.padEnd(34)} names and identifies`)
      else if (names) { bad++; lines.push(`  ✗ ${f.padEnd(34)} NAMES the author with no ORCID — a citation from here resolves to nobody`) }
      else { bad++; lines.push(`  ✗ ${f.padEnd(34)} carries the ORCID but not the name`) }
    }
    const LICENCE = String(pool.pkgJson().license ?? '')
    const CC = /\b(?:cc[\s-]*)?by(?:[\s-]+(?:nc|nd|sa))+[\s/-]*4\.0/gi
    const ccKey = (m: string) => m.toLowerCase().replace(/^cc/, '').replace(/4\.0$/, '').replace(/[^a-z]/g, '')
    let licenceBad = 0
    for (const f of SURFACES) {
      if (!pool.exists(f)) continue
      const off = [...new Set([...pool.readText(f).matchAll(CC)].map((m) => m[0]).filter((m) => ccKey(m) !== ccKey(LICENCE)))]
      if (off.length) { licenceBad++; lines.push(`  ✗ ${f.padEnd(34)} names ${off.join(', ')} — package.json says ${LICENCE}`) }
    }
    if (!licenceBad) lines.push(`  ✓ every Creative Commons licence named on the citable surfaces is package.json's: ${LICENCE}`)
    let distOk = true
    if (!pool.exists('.vitepress/dist')) {
      lines.push('  ○ site not built — the rendered pages were NOT checked for attribution; run `npm run docs:build` first')
    } else {
      const MUST: [string, string][] = [
        ['Rouschev', "the author's name"],
        ['orcid.org/0009-0000-7312-9778', 'the ORCID that identifies the author'],
        ['10.5281/zenodo', 'a Zenodo DOI to cite'],
        ['creativecommons.org/licenses', 'the licence the work is offered under'],
      ]
      const pages = pool.distHtml().filter((p) => /^\.vitepress\/dist\/(?:[^/]+\.html|theorem\/[^/]+\.html)$/.test(p))
      const short: Record<string, number> = {}
      for (const f of pages) {
        const html = pool.readText(f)
        for (const [needle, what] of MUST) if (!html.includes(needle)) short[what] = (short[what] ?? 0) + 1
      }
      for (const [what, count] of Object.entries(short)) {
        lines.push(`  ✗ ${count} of ${pages.length} rendered page(s) are missing ${what} — a page a reader lands on must say who made it and how to cite it`)
        distOk = false
      }
      if (distOk) lines.push(`  ✓ all ${pages.length} rendered pages carry the name, the ORCID, a citable DOI and the licence`)
    }
    lines.push(bad
      ? `\n✗ attribution: ${bad} of ${checked} citable surface(s) name the author without identifying them`
      : `\n✓ attribution: all ${checked} citable surfaces carry both the name and ORCID ${ORCID}`)
    if (licenceBad) lines.push(`✗ attribution: ${licenceBad} citable surface(s) name a licence other than package.json's ${LICENCE}`)
    return { ok: bad === 0 && licenceBad === 0 && distOk, lines, summary: `${checked} surfaces · dist ${distOk ? 'ok' : 'bad'}` }
  },

  'cite-audit'(pool) {
    const EXCLUDE = /(^|[/\\])(node_modules|\.git|\.claude|evidence)([/\\]|$)|\.vitepress[/\\](dist|cache)[/\\]|[/\\](en|bg|de|es|fr|ru|zh)[/\\]/
    const files = pool.walk('.', new Set(['node_modules', '.git', '.claude', 'evidence']))
      .filter((f) => f.endsWith('.md') && !EXCLUDE.test(f))
    let cited = 0
    const bad: { f: string; hit: string; why: string }[] = []
    for (const f of files) {
      const txt = pool.tryReadText(f)
      if (txt === null) continue
      cited += citations(txt).length
      const { binary, hit, why } = audit(txt)
      if (!binary && hit) bad.push({ f, hit, why })
    }
    if (bad.length) {
      const lines = [`✗ cite-audit: ${bad.length} prose file(s) cite a key the ledger does not stand behind:`]
      for (const b of bad) lines.push(`    ${b.f} — ${b.hit}  (${b.why})`)
      return { ok: false, lines, summary: `${bad.length} dead citation(s)` }
    }
    return {
      ok: true,
      lines: [
        `✓ cite-audit: ${cited} citation(s) across ${files.length} prose file(s), every one of them live in the ledger`,
        `  ${LIVE.size} keys stand.`,
      ],
      summary: `${cited} citations / ${files.length} files`,
    }
  },

  'seo-source'(pool) {
    const mds = pool.walk('.', new Set(['node_modules', '.vitepress', 'dist', '.git', 'evidence']), true).filter((p) => p.endsWith('.md'))
    const over: { file: string; len: number; desc: string }[] = []
    let checked = 0
    for (const f of mds) {
      const fm = pool.readText(f).match(/^---\n([\s\S]*?)\n---/)
      if (!fm) continue
      const m = fm[1]!.match(/^description:\s*(.*)$/m)
      if (!m) continue
      checked++
      const desc = m[1]!.replace(/^["']|["']$/g, '')
      if (desc.length > DESC_CAP) over.push({ file: f, len: desc.length, desc })
    }
    if (over.length) {
      const lines = [`✗ seo-source: ${over.length} page description(s) over ${DESC_CAP} chars — a search result truncates them, and scripts/seo.ts refuses the ship on it. Shorten the frontmatter \`description:\`:`]
      for (const o of over) lines.push(`    · ${o.file} — ${o.len} > ${DESC_CAP}: ${o.desc.slice(0, 80)}…`)
      return { ok: false, lines, summary: `${over.length} over ${DESC_CAP}` }
    }
    return { ok: true, lines: [`✓ seo-source: ${checked} page description(s), all within ${DESC_CAP} — no page will trip the SEO gate on description length`], summary: `${checked} descriptions <= ${DESC_CAP}` }
  },

  'docs-gate'(pool) {
    const scripts = Object.keys(pool.pkgJson().scripts ?? {})
    const mds = pool.walk('.', new Set(['node_modules', '.git', '.vitepress', 'dist', '.lake', 'packages'])).filter((p) => p.endsWith('.md'))
    const DENIED = /\b(no such|does not exist|never existed|not a script|is not in the tree|which does not|nonexistent)\b/i
    const lines: string[] = []
    const exempt: string[] = []
    let bad = 0, cmds = 0, paths = 0
    const nearby = (src: string, i: number) => src.slice(Math.max(0, i - 160), i + 160)
    const lineNo = (src: string, i: number) => src.slice(0, i).split('\n').length
    for (const f of mds) {
      const src = pool.readText(f)
      for (const m of src.matchAll(/npm run (?:-s )?([a-z0-9:_-]+)/g)) {
        cmds++
        if (scripts.includes(m[1]!)) continue
        if (DENIED.test(nearby(src, m.index!))) { exempt.push(`${f}:${lineNo(src, m.index!)} npm run ${m[1]}`); continue }
        lines.push(`  ✗ ${f}:${lineNo(src, m.index!)} tells a reader to run \`npm run ${m[1]}\`, which is not a script in package.json`)
        bad++
      }
      for (const m of src.matchAll(/node (scripts\/[A-Za-z0-9._/-]+\.ts)/g)) {
        paths++
        if (pool.exists(m[1]!)) continue
        if (DENIED.test(nearby(src, m.index!))) { exempt.push(`${f}:${lineNo(src, m.index!)} node ${m[1]}`); continue }
        lines.push(`  ✗ ${f}:${lineNo(src, m.index!)} tells a reader to run \`node ${m[1]}\`, which is not in the tree`)
        bad++
      }
    }
    if (exempt.length) lines.push(`  ○ ${exempt.length} command(s) quoted as examples of broken commands, exempted and named: ${exempt.join(' · ')}`)
    const README = pool.readText('README.md')
    for (const must of ['all', 'lean', 'axiom-index']) {
      if (scripts.includes(must) && !README.includes(`npm run ${must}`) && !README.includes(`scripts/${must}`)) {
        lines.push(`  ✗ README.md never names \`npm run ${must}\` — a reader cannot find it, so the capability is unreachable from the front door`)
        bad++
      }
    }
    lines.push(bad
      ? `\n✗ docs-gate: ${bad} instruction(s) point at something that does not exist`
      : `\n✓ docs-gate: ${cmds} documented commands and ${paths} script paths across ${mds.length} markdown files all resolve; the README names the entry points a reader needs`)
    return { ok: bad === 0, lines, summary: `${cmds} cmds · ${paths} paths / ${mds.length} files` }
  },

  'citations-gate'(pool) {
    const DECLARED = new Set([
      'Berne Convention Art. 5(2)', 'Berne Art. 5(2)', 'Berne Art. 6bis',
      'Paris Art. 6', 'Paris Art. 6bis',
      'Directive 96/9/EC Art. 7', 'Directive 96/9/EC',
      'EPC Art. 52(2)(a)', 'Elements IX.36',
      'RFC 9562', 'RFC 4231', 'RFC 8439', 'RFC-4122', 'RFC 7914', 'RFC 2104',
      'RFC 8018', 'RFC 6234', 'RFC 6070', 'RFC 4287', 'RFC-3339', 'RFC 8032',
      'RFC 4122', 'RFC 6962', 'RFC-9562', 'RFC 7232', 'RFC 8554', 'RFC 9858', 'RFC 8391',
    ])
    const CITE = new RegExp([
      String.raw`Berne(?: Convention)?\s+Art\.\s*\d+[a-z]*(?:\(\d+\))?`,
      String.raw`Paris\s+Art\.\s*\d+[a-z]*(?:\(\d+\))?`,
      String.raw`EPC\s+Art\.\s*\d+[a-z]*(?:\(\d+\))?(?:\([a-z]\))?`,
      String.raw`Directive\s+\d+/\d+/[A-Z]+(?:\s+Art\.\s*\d+)?`,
      String.raw`Madrid\s+Protocol`,
      String.raw`RFC[-\s]?\d{3,5}`,
      String.raw`Elements\s+[IVX]+\.\d+`,
    ].join('|'), 'g')
    const skip = new Set(['node_modules', '.git', '.vitepress', 'dist', 'en', 'bg', 'de', 'es', 'fr', 'ru', 'zh'])
    const files = pool.walk('.', skip).filter((f) => /\.(lean|md|ts)$/.test(f))
    const seen = new Map<string, string[]>()
    for (const f of files) {
      if (/scripts\/(?:citations-gate|gates-fire|gate-fold)\.ts$/.test(f)) continue
      for (const m of pool.readText(f).matchAll(CITE)) {
        const c = m[0].replace(/\s+/g, ' ').trim().replace(/[,;:]$/, '')
        if (!/\d/.test(c)) continue
        seen.set(c, [...(seen.get(c) ?? []), f])
      }
    }
    const undeclared = [...seen].filter(([c]) => !DECLARED.has(c))
    if (undeclared.length) {
      const lines = [`✗ citations-gate: ${undeclared.length} legal or standards citation(s) appear in the record and are not declared in scripts/citations-gate.ts:`]
      for (const [c, where] of undeclared) lines.push(`    "${c}"  in ${[...new Set(where)].slice(0, 3).join(', ')}`)
      return { ok: false, lines, summary: `${undeclared.length} undeclared citation(s)` }
    }
    const unused = [...DECLARED].filter((d) => !seen.has(d))
    const lines = [`✓ citations-gate: ${seen.size} citation(s) in the record, every one of them declared.`]
    if (unused.length) lines.push(`  ${unused.length} declared and not currently cited: ${unused.join(', ')}`)
    lines.push('  This decides that the record cites the instruments somebody declared and cites them the same way everywhere.')
    return { ok: true, lines, summary: `${seen.size} citations declared` }
  },

  gaps(pool) {
    let gaps = 0
    const lines: string[] = []
    const compute = pool.readText('compute.md')
    const mods = pool.walk('src', new Set(['node_modules', '.git', 'dist', 'cache']))
      .filter((f) => f.endsWith('.ts') && /export function report/.test(pool.readText(f)))
    const om = mods.filter((m) => !compute.includes(m.replace(/\.ts$/, '')))
    lines.push(`report() modules: ${mods.length} ${om.length ? '— GAP: ' + om.join(', ') : '✓ all fused'}`)
    gaps += om.length
    const cfg = pool.readText('.vitepress/config.ts')
    const excl = new Set([...(cfg.match(/srcExclude:\s*\[([^\]]*)\]/)?.[1] ?? '').matchAll(/'([^'/]+\.md)'/g)].map((m) => m[1]!))
    const rootMd = readdirSync('.').filter((f) => f.endsWith('.md') && !excl.has(f))
    const op = rootMd.filter((f) => {
      const s = '/' + f.replace(/\.md$/, '')
      const a = f === 'index.md' ? '/' : s
      return !cfg.includes("'" + s + "'") && !cfg.includes("'" + a + "'")
    })
    lines.push(`site pages: ${rootMd.length} ${op.length ? '— GAP (unlinked): ' + op.join(', ') : '✓ all navigable'}`)
    gaps += op.length
    const covered = new Set(mods.map((m) => (m.match(/^src\/(\d)\//) || [])[1]).filter(Boolean))
    const digits = Array.from({ length: 10 }, (_, i) => String(i))
    const missingDigits = digits.filter((d) => !covered.has(d))
    lines.push(`digit coverage: ${digits.length - missingDigits.length}/10 ${missingDigits.length ? '— GAP: digit(s) ' + missingDigits.join(',') + ' empty' : '✓ all digits developed'}`)
    gaps += missingDigits.length
    const sidebarBlock = (cfg.split(/\bsidebar\s*:/)[1] || '').split(/\bfooter\s*:/)[0] ?? ''
    const notInSidebar = rootMd.filter((f) => {
      const s = '/' + f.replace(/\.md$/, '')
      const a = f === 'index.md' ? '/' : s
      return !sidebarBlock.includes("'" + s + "'") && !sidebarBlock.includes("'" + a + "'")
    })
    lines.push(`sidebar coverage: ${rootMd.length - notInSidebar.length}/${rootMd.length} ${notInSidebar.length ? '— GAP (not in sidebar): ' + notInSidebar.join(', ') : '✓ every reference linked in the sidebar'}`)
    gaps += notInSidebar.length
    lines.push(gaps === 0 ? '\n✓ no gaps — harmony holds' : `\n✗ ${gaps} gap(s)`)
    return { ok: gaps === 0, lines, summary: `${mods.length} modules · ${rootMd.length} pages · ${gaps} gaps` }
  },

  'hardcode-gate'(pool) {
    const KNOWN: [string, number[]][] = [
      ['the units', units()], ['the triad', triad()], ['the doubling orbit', orbit()],
      ['the first tetrahedron', tetA()], ['the second tetrahedron', tetB()], ['the axis', axis()],
    ]
    const seq = (xs: number[]) => xs.map((x) => ((x % 9) + 9) % 9).join(',')
    const norm = (xs: number[]) => [...xs].map((x) => ((x % 9) + 9) % 9).sort((a, b) => a - b).join(',')
    const nameFor = (xs: number[]): string | null => {
      const exact = KNOWN.filter(([, v]) => seq(v) === seq(xs)).map(([n]) => n)
      if (exact.length) return exact.join(' or ')
      const same = KNOWN.filter(([, v]) => norm(v) === norm(xs)).map(([n]) => n)
      if (!same.length) return null
      return same.length === 1 ? same[0]! : same.join(' or ') + ' (same set, different order — check which you meant)'
    }
    const skipScripts = new Set(['hardcode-gate.ts', 'gates-fire.ts', 'translate-gate.ts', 'discover.ts', 'gate-fold.ts'])
    const files = [
      ...readdirSync('scripts').filter((f) => f.endsWith('.ts') && !skipScripts.has(f)).map((f) => 'scripts/' + f),
      ...(pool.exists('src/prove') ? readdirSync('src/prove').filter((f) => f.endsWith('.ts')).map((f) => 'src/prove/' + f) : []),
      ...(pool.exists('.vitepress/theme') ? readdirSync('.vitepress/theme').filter((f) => f.endsWith('.vue')).map((f) => '.vitepress/theme/' + f) : []),
      ...(pool.exists('.vitepress/theme/components') ? readdirSync('.vitepress/theme/components').filter((f) => f.endsWith('.vue')).map((f) => '.vitepress/theme/components/' + f) : []),
    ]
    let found = 0
    const lines: string[] = []
    for (const f of files) {
      pool.readText(f).split('\n').forEach((line, i) => {
        if (/^\s*(\/\/|\*)/.test(line)) return
        for (const m of line.matchAll(/\[\s*(\d(?:\s*,\s*\d){2,8})\s*\]/g)) {
          const xs = m[1]!.split(',').map((x) => Number(x.trim()))
          const hit = nameFor(xs)
          if (!hit || new Set(xs).size !== xs.length) continue
          found++
          lines.push(`  ✗ ${f}:${i + 1} — [${xs.join(',')}] is ${hit}, which the API computes and a theorem proves`)
          lines.push(`      ${line.trim().slice(0, 96)}`)
        }
      })
    }
    lines.push(found
      ? `\n✗ hardcode-gate: ${found} literal(s) restate a set the deposit already derives — import it instead`
      : `\n✓ hardcode-gate: no tooling literal restates a computed set (${KNOWN.length} checked across ${files.length} files)`)
    return { ok: found === 0, lines, summary: `${KNOWN.length} sets / ${files.length} files · ${found} violations` }
  },

  'qpu-gate'(pool) {
    const BANNED_OF = /\bqpu[A-Za-z0-9]*Of\b/g
    const files = [
      ...pool.walk('scripts', new Set(['node_modules', '.git']), true),
      ...pool.walk('src', new Set(['node_modules', '.git']), true),
    ].filter((f) => /\.(ts|js|mjs|lean|md|vue)$/.test(f))
    const hits: string[] = []
    for (const p of files) {
      const text = pool.readText(p)
      if (p === 'scripts/qpu-gate.ts' || p === 'scripts/gate-fold.ts') {
        if (/(?:import\s*\{[^}]*\bqpu[A-Za-z0-9]*Of\b|\bqpu[A-Za-z0-9]*Of\s*\()/.test(text)) hits.push(p)
        continue
      }
      BANNED_OF.lastIndex = 0
      if (BANNED_OF.test(text)) hits.push(p)
    }
    const lines: string[] = []
    if (hits.length) {
      lines.push(`✗ qpu-gate: qpu…Of constructors are removed from this tree — found in ${hits.length} file(s):`)
      for (const h of hits) lines.push(`    ${h}`)
      return { ok: false, lines, summary: `${hits.length} qpu*Of hit(s)` }
    }
    const declared = new Map<string, number>()
    for (const m of pool.leanText('qpu.lean').matchAll(/^def\s+([a-z]+)\s*:\s*Nat\s*:=\s*(\d+)/gm)) declared.set(m[1]!, Number(m[2]))
    const need = ['coins', 'rays', 'faces', 'vertices', 'hexbit', 'bits', 'qubits', 'levels'] as const
    const missing = need.filter((k) => !declared.has(k))
    if (missing.length) {
      return { ok: false, lines: [`✗ qpu-gate: qpu.lean missing def(s): ${missing.join(', ')}`], summary: `missing ${missing.join(',')}` }
    }
    const n = Object.fromEntries(declared) as Record<(typeof need)[number], number>
    lines.push(`qpu-gate: qpu.lean declares ${declared.size} constant(s) — ${[...declared].map(([k, v]) => `${k} ${v}`).join(' · ')}`)
    const relationFails: string[] = []
    if (n.faces !== n.coins * n.rays) relationFails.push(`faces = coins × rays → ${n.faces} ≠ ${n.coins}×${n.rays}`)
    if (n.bits !== n.vertices * n.hexbit) relationFails.push(`bits = vertices × hexbit → ${n.bits} ≠ ${n.vertices}×${n.hexbit}`)
    if (n.vertices !== n.levels ** n.qubits) relationFails.push(`vertices = levels ^ qubits → ${n.vertices} ≠ ${n.levels}^${n.qubits}`)
    if (relationFails.length) {
      lines.push(`✗ qpu-gate: ${relationFails.length} sealed relation(s) broken in qpu.lean:`)
      for (const f of relationFails) lines.push(`    ${f}`)
      return { ok: false, lines, summary: `${relationFails.length} broken relations` }
    }
    for (const [k, v] of declared) lines.push(`  ✓ ${k}: lean ${v} · theorem relations hold`)
    const qpuPkgText = pool.tryReadText('node_modules/@uuidna/qpu/package.json')
    if (qpuPkgText === null) {
      lines.push('○ NOT MEASURED — @uuidna/qpu package.json unreadable')
      return { ok: false, exitCode: 2, lines, summary: 'NOT MEASURED' }
    }
    const installed = JSON.parse(qpuPkgText) as { version: string }
    const lock = JSON.parse(pool.readText('package-lock.json')) as { packages: Record<string, { version: string }> }
    const drift = ['@uuidna/qpu', '@uuidna/uuidna'].flatMap((u) => {
      const locked = lock.packages[`node_modules/${u}`]?.version
      const tree = (JSON.parse(pool.readText(`node_modules/${u}/package.json`)) as { version: string }).version
      return locked === tree ? [] : [`${u}: lock resolves ${locked ?? 'nothing'}, the tree runs ${tree}`]
    })
    if (drift.length) {
      lines.push(`✗ qpu-gate: ${drift.length} unit(s) installed outside the lock — ${drift.join(' · ')}`)
      return { ok: false, lines, summary: `${drift.length} lock drift` }
    }
    lines.push(`✓ qpu-gate: ${declared.size} constant(s) satisfy qpu.lean theorem relations · installed @uuidna/qpu ${installed.version} · lock agrees`)
    return { ok: true, lines, summary: `${declared.size} constants · @uuidna/qpu ${installed.version}` }
  },

  'lean-paths-gate'(pool) {
    const PATH_RE = /(?<![\w/~.])(src\/[A-Za-z0-9_./-]+\.(?:ts|lean|vue|mjs))/g
    const EXTERNAL = /^src\/quantum\/(uuid|processing|net|os|generators|apps)\/|\/Qpu\//
    const HISTORICAL = new Set(['src/5/vortex.lean', 'src/8/nucleus/proton-mass.lean', 'src/proof/claimed.lean'])
    const files = pool.leanFilesCached()
    const dangling: { file: string; path: string; hint: string }[] = []
    for (const f of files) {
      for (const m of pool.leanText(f).matchAll(PATH_RE)) {
        const p = m[1]!
        if (pool.exists(p) || EXTERNAL.test(p) || HISTORICAL.has(p)) continue
        const resolved = leanPathOf(p.slice(p.lastIndexOf('/') + 1))
        const hint = resolved !== p && pool.exists(resolved) ? ` → now ${resolved}` : ''
        dangling.push({ file: f, path: p, hint })
      }
    }
    if (dangling.length) {
      const lines = [`\n✗ lean-paths: ${dangling.length} path(s) a .lean names do not resolve on disk:`]
      for (const d of dangling) lines.push(`    ${d.file}: ${d.path}${d.hint}`)
      return { ok: false, lines, summary: `${dangling.length} dangling paths` }
    }
    return { ok: true, lines: [`\n✓ lean-paths: every src/… path named in a .lean file resolves on disk — ${files.length} files read, no dangling citation`], summary: `${files.length} files clean` }
  },

  'lanes-check'() {
    const fail = (m: string): GateOutcome => ({ ok: false, lines: [`✗ lanes-check: ${m}`], summary: m })
    const unknown = neighbours('--not-a-flag-pgrep-takes')
    if (unknown !== null) return fail(`an unmeasurable neighbour count came back as ${unknown}, not null`)
    const none = neighbours('a-process-that-is-not-running-anywhere')
    if (none !== 0) return fail(`a measurable absence came back as ${none}, not 0`)
    const b = laneBudget({ perJobMB: 2900, procName: 'lean' })
    if (b.running === null && !/could NOT be measured/.test(b.why)) return fail('the budget hid an unmeasurable neighbour count')
    if (b.running !== null && /could NOT be measured/.test(b.why)) return fail('the budget reported a measured count as unmeasurable')
    if (b.lanes < 1) return fail(`the budget produced ${b.lanes} lanes`)
    const mb = reclaimableMB()
    if (!(mb > 0)) return fail('reclaimable memory came back as zero or less')
    return {
      ok: true,
      lines: [
        `✓ lanes-check: the neighbour probe keeps its three answers — a count, a measured zero, and null for could-not-tell — ${b.lanes} lane(s), ${b.why}.`,
        `  ${Math.round(mb)} MB reclaimable at ~${b.perJobMB} MB per job.`,
      ],
      summary: `${b.lanes} lanes · ${Math.round(mb)} MB`,
    }
  },

  'canon-gate'(pool) {
    // Built dynamically so gate-fold.ts does not trigger its own source checks via stripComments.
    const CANON: { job: string; owner: string; pattern: RegExp; use: string }[] = [
      { job: 'HTML escaping', owner: 'src/html/index.ts', use: 'escapeHtml from src/html',
        pattern: new RegExp('\\.re' + 'place\\(/[<>&]/g,\\s*\'&(?:lt|gt|amp);\'\\)') },
      { job: 'stripping HTML tags', owner: 'src/html/index.ts', use: 'stripTags (or TAG, mid-chain) from src/html',
        pattern: new RegExp('\\.re' + 'place\\(/<\\[\\^>\\]\\+>/g,') },
      { job: 'reading an argv flag value', owner: 'src/cli/index.ts', use: 'arg/num/flag from src/cli',
        pattern: new RegExp('pro' + 'cess\\.argv\\.in' + 'dexOf\\(') },
      { job: 'enumerating the Lean sources', owner: 'src/api/index.ts', use: 'leanFiles() from src/api',
        pattern: new RegExp('readd' + 'irSync\\((?:\'|")src/proof') },
      { job: 'the workflow node setup', owner: '.github/actions/node/action.yml', use: './.github/actions/node',
        pattern: new RegExp('actions/setup-' + 'node@') },
      { job: 'reading source as code', owner: 'src/source/index.ts', use: 'stripComments from src/source',
        pattern: new RegExp('fil' + 'ter\\(\\(l\\) => !/\\^\\\\s\\*\\(\\\\/\\\\/') },
    ]
    const files = execSync('git ls-files "*.ts" "*.vue" ".github/**/*.yml"', { encoding: 'utf8' })
      .split('\n').filter(Boolean).filter((f) => !f.startsWith('packages/'))
    const lines: string[] = []
    let bad = 0
    for (const c of CANON) {
      const copies = files.filter((f) => {
        if (f === c.owner) return false
        const txt = pool.tryReadText(f)
        return txt !== null && c.pattern.test(stripComments(txt))
      })
      if (copies.length) {
        bad += copies.length
        lines.push(`  ✗ ${copies.length} file(s) carry their own ${c.job} instead of using ${c.use}:`)
        for (const f of copies) lines.push(`      ${f}`)
      } else {
        lines.push(`  ✓ ${c.job.padEnd(22)} one implementation, in ${c.owner}`)
      }
    }
    if (bad) {
      lines.push(`\n✗ canon: ${bad} second implementation(s) of a job this tree derives once — fold them into the owner`)
      return { ok: false, lines, summary: `${bad} duplicate(s)` }
    }
    lines.push(`\n✓ canon: ${CANON.length} job(s) checked over ${files.length} files — each has exactly one implementation, in the module that owns it`)
    return { ok: true, lines, summary: `${CANON.length} jobs · ${files.length} files` }
  },

  'seal'(pool) {
    const EXCLUDE = /(^|[/\\])(node_modules|\.git|\.claude|evidence)([/\\]|$)|\.vitepress[/\\](dist|cache)[/\\]|[/\\](en|bg|de|es|fr|ru|zh)[/\\]/
    const FILES = [
      ...pool.walk('.', new Set(['node_modules', '.git', '.claude', 'evidence']))
        .filter((f) => f.endsWith('.md') && !EXCLUDE.test(f)),
      '.zenodo.json', 'CITATION.cff', 'paper.tex',
    ].filter((f, i, a) => a.indexOf(f) === i).sort()
    const leaves: string[] = []
    const flagged: { f: string; hit?: string; why?: string }[] = []
    const lines: string[] = []
    for (const f of FILES) {
      const txt = pool.tryReadText(f)
      if (txt === null) continue
      const { binary, hit, why } = audit(txt)
      const seal = toUuid(f + ':' + txt)
      if (!binary) flagged.push({ f, hit, why })
      leaves.push(seal)
      lines.push((binary ? ' seal ' : ' FLAG ') + f.padEnd(22) + seal.slice(0, 13) + (binary ? '' : '   ← ' + hit + '  (' + why + ')'))
    }
    const root = merkleFold(leaves)
    lines.push(`\ndeposit merkle root: ${root}`)
    lines.push(flagged.length === 0
      ? '\n✓ ALL SEALED — every citation live in the ledger.'
      : '\n✗ ' + flagged.length + ' file(s) FLAGGED — reconcile before sealing:\n  ' + flagged.map((x) => x.f).join(', '))
    return { ok: flagged.length === 0, lines, summary: `${leaves.length} files · ${flagged.length} flagged` }
  },

  'claims-gate'(pool) {
    const ledger: { key: string }[] = __ledger()
    const ledgerKeys = new Set(ledger.map((e) => e.key))
    let bad = 0
    const rows = addressed()
    const lines: string[] = ['claims — recompute · gate · theorem-backing:']
    for (const r of rows) {
      const gate = computes(r.text).binary
      const missing = r.theorems.filter((k) => !ledgerKeys.has(k))
      const ok = r.ok && gate === 1 && missing.length === 0
      if (!ok) bad++
      const notes: string[] = []
      if (!r.ok) notes.push('MISMATCH got "' + r.got + '" ≠ expect "' + r.expect + '"')
      if (gate === 0) notes.push('TEXT DRAINS the honesty gate')
      if (missing.length) notes.push('missing theorem(s): ' + missing.join(', '))
      lines.push('  ' + (ok ? '✓' : '✗') + ' ' + r.id.padEnd(8) + (r.ok ? r.got.padEnd(16) : '') + (r.theorems.length ? '⊢ ' + r.theorems.length + ' theorem(s)' : '') + (notes.length ? '  — ' + notes.join('; ') : ''))
    }
    lines.push('\ncounts harmonise:')
    const N = rows.length
    const check = (label: string, got: unknown, want: unknown) => {
      const ok = String(got) === String(want)
      if (!ok) bad++
      lines.push('  ' + (ok ? '✓' : '✗') + ' ' + label.padEnd(34) + got + (ok ? ' = ' : ' ≠ ') + want)
    }
    const val = (id: string) => rows.find((r) => r.id === id)?.got
    check('the two coins (110 − 108)', val('coins'), 2)
    check('|units of Z/9| = |S3|', val('unitn'), 6)
    check('content-addressed boundaries', val('bounds'), (CLAIMS.find((c) => c.id === 'bounds')?.text.match(/\d+/) ?? [])[0])
    for (const f of ['README.md', 'index.md']) {
      const md = pool.tryReadText(f)
      if (md === null) { lines.push('  ✗ ' + f + ': not found'); bad++; continue }
      const m = md.match(/(\d+)\s+registered claims?/i)
      if (!m) { lines.push('  ✗ ' + f.padEnd(34).slice(0, 34) + 'no "<N> registered claims" line'); bad++ }
      else check(f + ' prose count', Number(m[1]), N)
    }
    lines.push('\nthe coins accounted (each receipt costs 2 coins, or the math does not continue):')
    const fare = coins()
    const receipts = pool.walk('src/receipts', new Set()).filter((f) => f.endsWith('.json')).length
    const priceOk = fare === 2
    if (!priceOk) bad++
    lines.push('  ' + (priceOk ? '✓' : '✗') + ' price per receipt = coins() = ' + fare + (priceOk ? ' = 2 (the fare holds)' : ' ≠ 2 — the math does not continue'))
    lines.push('  · receipts on file: ' + receipts + '  → cost = ' + receipts + ' × ' + fare + ' = ' + receipts * fare + ' coins, accounted into development')
    lines.push(bad
      ? '\n✗ claims-gate: ' + bad + ' finding(s) — a registered claim does not recompute, drains, lacks its theorem, a count is off, or the fare broke'
      : '\n✓ claims-gate: all ' + N + ' registered claims recompute from src/ · counts harmonise · theorems backed · registry root ' + claimsRoot().slice(0, 13) + '… — "every claim recomputes" is TRUE over the registry (bounded, gated, accounted), not a slogan')
    return { ok: bad === 0, lines, summary: `${N} claims · ${receipts} receipts` }
  },

  'theorem-pages-gate'(pool) {
    const DIST = '.vitepress/dist/theorem'
    const names = enumeratedNames()
    const all: { key: string }[] = __ledger()
    const ledger = all.filter((e) => !isComputedKey(e.key, names))
    const lines: string[] = [`  · ${all.length - ledger.length} key(s) are computed from their name and are not pre-rendered — not holes`]
    const present = ledger.map((e) => pool.exists(DIST + '/' + e.key + '.html'))
    const { built, holes: holeAt, tail: tailAt } = staleTail(present)
    const holes = holeAt.map((i) => ledger[i]!)
    const tail = tailAt.map((i) => ledger[i]!)
    let bad = 0
    for (const e of holes) { lines.push('  ✗ no page: ' + e.key); bad++ }
    for (const [i, e] of ledger.entries()) {
      if (!present[i]) continue
      const html = pool.readText(DIST + '/' + e.key + '.html')
      if (!html.includes('itemprop="identifier"')) { lines.push('  ✗ no microdata: ' + e.key); bad++ }
      if (!html.includes('animateTransform')) { lines.push('  ✗ no 7D animation: ' + e.key); bad++ }
    }
    if (tail.length) {
      lines.push(built < 0
        ? '\n✗ theorem-pages: nothing is built — ' + DIST + ' holds no page for any of the ' + ledger.length + ' ledger entries.'
        : '\n✗ theorem-pages: the build is ' + tail.length + ' entr' + (tail.length === 1 ? 'y' : 'ies') + ' behind the ledger — pages stop at '
          + ledger[built]!.key + ' and the ' + tail.length + ' sealed after it have none.')
      lines.push('  This is the state of the BUILD, not a defect in those theorems: run `npm run docs:build`')
      lines.push('  and run this again. ' + (bad ? bad + ' finding(s) above are about pages that ARE built.' : 'Nothing is wrong with any page that is built.'))
      return { ok: false, lines, summary: `${tail.length} behind dist · ${bad} defect(s)` }
    }
    lines.push(bad
      ? '\n✗ theorem-pages: ' + bad + ' finding(s) — a theorem lacks its referrer-able page, microdata, or 7D animation'
      : '\n✓ theorem-pages: all ' + ledger.length + ' theorems have a referrer-able page with microdata + 7D animation')
    return { ok: bad === 0, lines, summary: `${ledger.length} built · ${bad} defect(s)` }
  },

  'catalog'() {
    const catalog = buildTheoremCatalog()
    const findings = catalogFindings(catalog)
    const unverified: string[] = []
    let totalVariants = 0
    let verifiedVariants = 0
    const byStandard = new Map<string, { products: number; variants: number; verified: number }>()
    for (const product of catalog.products) {
      let okCount = 0
      for (const variant of product.variants) {
        totalVariants++
        if (variant.verified) { verifiedVariants++; okCount++ }
        else unverified.push(`${product.slug}:${String(variant.params.theorem ?? variant.address)}`)
      }
      const agg = byStandard.get(product.standard) ?? { products: 0, variants: 0, verified: 0 }
      agg.products++
      agg.variants += product.variants.length
      agg.verified += okCount
      byStandard.set(product.standard, agg)
    }
    const lines = [`catalog: ${catalog.products.length} products (${totalVariants} theorem variants · ${verifiedVariants}/${totalVariants} Lean-sealed) · pin ${catalog.pin.slice(0, 12)}…`]
    for (const [std, agg] of [...byStandard.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
      lines.push(`  ✓ ${std.padEnd(30)} ${String(agg.products).padStart(3)} module(s) · ${agg.verified}/${agg.variants} Lean-sealed`)
    }
    if (findings.length > 0 || unverified.length > 0) {
      for (const f of findings) lines.push(`  ✗ finding (src/catalog/index.ts): ${f}`)
      for (const u of unverified) lines.push(`  ✗ unverified variant (src/catalog/index.ts): ${u}`)
      return { ok: false, lines, summary: `${findings.length + unverified.length} finding(s)` }
    }
    return { ok: true, lines, summary: `${catalog.products.length} products · ${verifiedVariants} sealed` }
  },
}

export function runGate(name: GateName): never {
  const pool = new EntropyPool()
  const out = GATES[name](pool)
  for (const l of out.lines) console.log(l)
  process.exit(out.exitCode ?? (out.ok ? 0 : 1))
}

function runFold() {
  const t0 = process.hrtime.bigint()
  const pool = new EntropyPool()
  const results = FOLDED_NAMES.map((name) => {
    const g0 = process.hrtime.bigint()
    const out = GATES[name](pool)
    const ms = Number((process.hrtime.bigint() - g0) / 1_000_000n)
    const uuid = toUuid(`gate:${name}:${out.ok ? 1 : 0}:${out.summary}`)
    return { name, ...out, ms, uuid, handle: uuid.slice(0, 8) }
  })
  const totalMs = Number((process.hrtime.bigint() - t0) / 1_000_000n)
  const cluster = hexbitClusterWitness('gate-fold', results.map((r) => r.uuid))
  const root = cluster.root
  const reg = cluster.register
  const ent = pool.stats()

  for (const r of results) {
    console.log(`  ${r.ok ? '✓' : '✗'} ${r.name.padEnd(20)} ${String(r.ms).padStart(5)}ms  ${r.handle}  ${r.summary}`)
    if (!r.ok) for (const l of r.lines) console.log('     ' + l)
  }
  const kbRecycled = (ent.bytesRecycled / 1024).toFixed(0)
  console.log(`\n  entropy recycled: ${ent.diskReads} disk reads · ${ent.recycledHits} recycled cache hits (${(ent.reuseRatio * 100).toFixed(1)}% reuse · ${kbRecycled} KiB reused)`)
  console.log(`  rfc9562 register: ${reg.bits.free}/${FREE_PAYLOAD_BITS} classical payload bits (v${reg.version} · handle ${reg.bits.handle} + program ${reg.bits.program} + tail ${reg.bits.tail})`)
  console.log(`  lean proofs:      ${cluster.leanProofs.verified}/${cluster.leanProofs.total} sealed kernel theorems (hexbit_route + quantum_uuid_cluster + pauli_paths)`)
  console.log(`  merkle fold root: ${root}`)

  const failed = results.filter((r) => !r.ok)
  if (failed.length || !cluster.ok || cluster.gaps !== 0) {
    console.log(`\n✗ gate-fold: ${failed.length} of ${results.length} folded gate(s) failed (${totalMs}ms)`)
    const exitCode = failed.find((r) => r.exitCode !== undefined)?.exitCode ?? 1
    process.exit(exitCode)
  }
  console.log(`\n✓ gate-fold: ${results.length} gates collapsed & passed in ${totalMs}ms`)
}

const isMain = (() => {
  try {
    return Boolean(process.argv[1]) && realpathSync(fileURLToPath(import.meta.url)) === realpathSync(resolve(process.argv[1]!))
  } catch { return false }
})()
if (isMain) {
  const g = arg('--gate')
  if (g) {
    if (!(FOLDED_NAMES as readonly string[]).includes(g)) {
      console.log(`✗ gate-fold: unknown gate "${g}" — known: ${FOLDED_NAMES.join(', ')}`)
      process.exit(1)
    }
    runGate(g as GateName)
  }
  runFold()
}
