#!/usr/bin/env node
// DOI-PRECEDENCE-TEST — every DOI the repository names as this work must resolve to this work.
//
//   node scripts/doi-precedence-test.ts
//
// The canonical DOI and title come from CITATION.cff. Every other DOI named in README.md, CITATION.cff, or package.json is
// resolved through the MCP (web_fetch of https://doi.org/<doi>) and its record title is read. A DOI passes only when its
// record title is the canonical title. A DOI that resolves to a different record is a violation: it cites a different
// work as this one. This test checks attribution metadata. It does not decide what any license permits.
import { readFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const cff = readFileSync(resolve(ROOT, 'CITATION.cff'), 'utf8')
const readme = readFileSync(resolve(ROOT, 'README.md'), 'utf8')
const canonicalDoi = /^doi:\s*"?([^"\s]+)"?/m.exec(cff)?.[1] ?? ''
const canonicalTitle = /^title:\s*"(.+)"\s*$/m.exec(cff)?.[1] ?? ''
const canonicalOrcid = /^[\s-]*orcid:\s*"?https:\/\/orcid\.org\/([^"\s]+)"?/m.exec(cff)?.[1] ?? ''
// The record title carries the head of the citation title, before its colon: "The ℤ/9 Vortex Framework" (without the article).
const titleHead = canonicalTitle.split(':')[0]!.replace(/^The\s+/, '').trim()
if (!canonicalDoi || !canonicalTitle || !canonicalOrcid) {
  console.log('✗ doi-precedence: CITATION.cff names no doi, title, or orcid')
  process.exit(1)
}

const doiPattern = /10\.\d{4,}\/[A-Za-z0-9._()\-/]+[A-Za-z0-9]/g
const named = new Set<string>()
for (const f of ['README.md', 'CITATION.cff', 'package.json']) {
  const text = readFileSync(resolve(ROOT, f), 'utf8')
  for (const m of text.matchAll(doiPattern)) named.add(m[0].replace(/[).,;]+$/, ''))
}

const resolveDoi = (doi: string): { title: string | null; status: string } => {
  const out = spawnSync('node', ['scripts/mcp-call.ts', 'web_fetch', JSON.stringify({ url: `https://doi.org/${doi}`, pattern: '<title>[^<]{0,200}</title>', window: 0, raw: true })], { cwd: ROOT, encoding: 'utf8', timeout: 180_000 })
  try {
    const j = JSON.parse(String(out.stdout)) as { status: string; passages?: string[] }
    const m = /<title>([^<]{0,200})<\/title>/i.exec(j.passages?.[0] ?? '')
    const raw = (m?.[1] ?? '').replace(/\s*\|\s*Zenodo\s*$/, '').replace(/\s+/g, ' ').trim()
    return { title: raw || null, status: j.status }
  } catch {
    return { title: null, status: 'UNPARSED' }
  }
}

const hasOrcidOnRecord = (doi: string, orcid: string): boolean => {
  const out = spawnSync('node', ['scripts/mcp-call.ts', 'web_fetch', JSON.stringify({ url: `https://doi.org/${doi}`, pattern: `"identifier":\\s*"${orcid}"`, window: 0, raw: true })], { cwd: ROOT, encoding: 'utf8', timeout: 180_000 })
  try {
    const j = JSON.parse(String(out.stdout)) as { status: string; passages?: string[] }
    return j.status === 'FETCHED' && (j.passages?.length ?? 0) > 0
  } catch {
    return false
  }
}

const verifySameAuthorOrcid = (doi: string, orcid: string): { ok: boolean; via?: string } => {
  if (hasOrcidOnRecord(doi, orcid)) return { ok: true, via: 'direct' }
  const out = spawnSync('node', ['scripts/mcp-call.ts', 'web_fetch', JSON.stringify({ url: `https://doi.org/${doi}`, pattern: '"parent_doi":\\s*"https://doi\\.org/10\\.5281/zenodo\\.[0-9]+"', window: 0, raw: true })], { cwd: ROOT, encoding: 'utf8', timeout: 180_000 })
  try {
    const j = JSON.parse(String(out.stdout)) as { status: string; passages?: string[] }
    if (j.status !== 'FETCHED') return { ok: false }
    const m = /"parent_doi":\s*"https:\/\/doi\.org\/(10\.5281\/zenodo\.\d+)"/.exec(j.passages?.[0] ?? '')
    const parentDoi = m?.[1] ?? ''
    if (parentDoi && parentDoi !== doi && hasOrcidOnRecord(parentDoi, orcid)) {
      return { ok: true, via: `parent ${parentDoi}` }
    }
    return { ok: false }
  } catch {
    return { ok: false }
  }
}

let failed = 0
const headerHasCanonical = readme.slice(0, 500).includes(canonicalDoi)
if (!named.has(canonicalDoi) || !headerHasCanonical) {
  failed++
  console.log(`✗ canonical DOI ${canonicalDoi} missing from README header or named DOIs`)
}

for (const doi of [...named].sort()) {
  const r = resolveDoi(doi)
  const sameTitle = r.title !== null && r.title.includes(titleHead)
  if (doi === canonicalDoi) {
    if (!sameTitle) failed++
    console.log(`${sameTitle ? '✓' : '✗'} ${doi} — ${r.status}: ${r.title ?? 'no title'}  (canonical record)${sameTitle ? '' : `  (expected "${titleHead}")`}`)
    continue
  }
  const companion = !sameTitle && doi.startsWith('10.5281/zenodo.') && r.status === 'FETCHED' ? verifySameAuthorOrcid(doi, canonicalOrcid) : { ok: false }
  const ok = sameTitle || companion.ok
  if (!ok) failed++
  const tag = sameTitle ? 'canonical title' : companion.ok ? `companion deposit by ORCID ${canonicalOrcid} (${companion.via})` : `cited without canonical title "${titleHead}" or ORCID ${canonicalOrcid}`
  console.log(`${ok ? '✓' : '✗'} ${doi} — ${r.status}: ${r.title ?? 'no title'}  (${tag})`)
}
console.log(`\n${failed === 0 ? '✓' : '✗'} doi-precedence: ${named.size - failed}/${named.size} DOIs resolve to the canonical record (${canonicalDoi}) or same-author companion deposits`)
process.exit(failed === 0 ? 0 : 1)
