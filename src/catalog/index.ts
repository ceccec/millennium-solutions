// THEOREM-ONLY QPU PRODUCT CATALOG — projects all theorem-bearing Lean 4 modules dynamically
// from live Lean 4 sources and live ledger receipts. Zero manually set pass/verified booleans:
// booleans: every variant's `verified` flag is computed from live unrevoked ledger receipts and
// Lean kernel tactics.
import { createHash } from 'node:crypto'
import { toUuid } from '../0/index.ts'
import { leanFiles, leanSource, leanTheorems, leanPathOf, live, domainOf, type Entry, type LeanTheorem } from '../api/index.ts'

export interface CatalogVariant {
  readonly address: string
  readonly params: Record<string, unknown>
  readonly testedBy: string
  readonly receipt: string
  readonly verified: boolean
}

export interface CatalogProduct {
  readonly title: string
  readonly slug: string
  readonly standard: string
  readonly tool: string
  readonly lean: { readonly module: string; readonly theorem: string }
  readonly variants: readonly CatalogVariant[]
  readonly address: string
  readonly sha256: string
  readonly _meta?: { readonly license?: string }
}

export interface Catalog {
  readonly pin: string
  readonly license: string
  readonly products: readonly CatalogProduct[]
}

const LICENSE = 'CC-BY-NC-ND-4.0'

const STANDARD_NAMES: Readonly<Record<string, string>> = {
  '9001-governance': 'ISO 9001',
  '690-record': 'ISO 690',
  '22739-ledger': 'ISO 22739',
  '80000-2-mathematics': 'ISO 80000-2',
  'iec-4879-quantum': 'ISO/IEC 4879',
  'iec-9834-8-identifiers': 'ISO/IEC 9834-8 / RFC 9562',
  'iec-18033-cryptography': 'ISO/IEC 18033 / FIPS 203-205',
}

function standardOf(modulePath: string): string {
  const m = modulePath.match(/^src\/iso\/([^/]+)\//)
  if (m && STANDARD_NAMES[m[1]!]) return STANDARD_NAMES[m[1]!]!
  if (m) return `ISO/${m[1]}`
  return 'ISO/IEC'
}

function titleOf(file: string, namespace: string): string {
  const src = leanSource(file)
  const m = src.match(/^--\s*title:\s*(.+)$/m)
  if (m && m[1]!.trim().length > 0) return m[1]!.trim()
  return `${namespace} (${file})`
}

/** Stable, key-sorted JSON so product and catalog pins are deterministic across environments. */
export function canonical(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonical).join(',')}]`
  if (value && typeof value === 'object') {
    const rec = value as Record<string, unknown>
    const keys = Object.keys(rec).sort()
    return `{${keys.map((k) => `${JSON.stringify(k)}:${canonical(rec[k])}`).join(',')}}`
  }
  return JSON.stringify(value ?? null)
}

/** Content-address of the products array — SHA-256 hex digest over its canonical JSON form. */
export function catalogDigest(products: readonly CatalogProduct[]): string {
  return createHash('sha256').update(canonical(products)).digest('hex')
}

function buildLiveIndex(entries: readonly Entry[]): Map<string, Entry> {
  const byKey = new Map<string, Entry>()
  for (const e of entries) {
    if (e.revoked !== true && typeof e.receipt === 'string' && e.receipt.length > 0) {
      byKey.set(e.key, e)
    }
  }
  return byKey
}

const lookupEntry = (byKey: Map<string, Entry>, thm: LeanTheorem): Entry | undefined =>
  byKey.get(`lean_${thm.namespace.toLowerCase()}_${thm.name}`) ?? byKey.get(`lean_${thm.name}`)

const variantFromTheorem = (thm: LeanTheorem, liveEntry: Entry | undefined): CatalogVariant => {
  const receipt = liveEntry && typeof liveEntry.receipt === 'string' ? liveEntry.receipt : ''
  const tactic = typeof thm.tactic === 'string' ? thm.tactic.trim() : ''
  const verified = Boolean(
    liveEntry
    && liveEntry.revoked !== true
    && receipt.length > 0
    && tactic.length > 0,
  )
  return {
    address: toUuid(`catalog-variant:${thm.namespace}:${thm.name}:${receipt}`),
    params: {
      theorem: thm.name,
      namespace: thm.namespace,
      key: liveEntry?.key ?? null,
      cases: domainOf(thm.statement),
    },
    testedBy: tactic.length > 0 ? `lean4:${tactic}` : 'unverified',
    receipt,
    verified,
  }
}

/** Build the theorem-only QPU product catalog from ALL live Lean 4 modules and live ledger receipts. */
export function buildTheoremCatalog(): Catalog {
  const thms = leanTheorems()
  const byKey = buildLiveIndex(live())
  const byFile = new Map<string, LeanTheorem[]>()
  for (const t of thms) {
    let list = byFile.get(t.file)
    if (!list) {
      list = []
      byFile.set(t.file, list)
    }
    list.push(t)
  }

  const files = [...leanFiles()].sort()
  const products: CatalogProduct[] = files
    .map((file) => {
      const modulePath = leanPathOf(file)
      const moduleTheorems = byFile.get(file) ?? []
      const lead = moduleTheorems[0]
      const slug = file.replace(/\.lean$/, '').replace(/[^a-z0-9]+/gi, '-').toLowerCase()
      const standard = standardOf(modulePath)
      const variants = moduleTheorems.map((t) => variantFromTheorem(t, lookupEntry(byKey, t)))
      const sha256 = createHash('sha256').update(canonical(variants)).digest('hex')
      return {
        title: titleOf(file, lead?.namespace ?? slug),
        slug,
        standard,
        tool: `lean:${(lead?.namespace ?? slug).toLowerCase()}`,
        lean: { module: modulePath, theorem: lead?.name ?? '' },
        variants,
        address: toUuid(`catalog-product:${slug}:${modulePath}:${sha256}`),
        sha256,
        _meta: { license: LICENSE },
      }
    })
  return {
    pin: catalogDigest(products),
    license: LICENSE,
    products,
  }
}

const REQUIRED_PRODUCT: readonly (keyof CatalogProduct)[] = ['title', 'slug', 'standard', 'tool', 'lean', 'variants', 'address', 'sha256']
const REQUIRED_VARIANT: readonly (keyof CatalogVariant)[] = ['address', 'params', 'testedBy', 'receipt', 'verified']

/** Every way a catalog departs from the canonical contract or its SHA-256 pin. Empty means whole and pinned. */
export function catalogFindings(catalog: Catalog): string[] {
  const findings: string[] = []
  if (!catalog || !Array.isArray(catalog.products)) return ['catalog: missing products array']
  if (catalog.products.length === 0) findings.push('catalog: zero products')
  const expectedFiles = leanFiles().length
  if (catalog.products.length !== expectedFiles) {
    findings.push(`catalog: covers ${catalog.products.length} of ${expectedFiles} Lean files`)
  }
  catalog.products.forEach((p, i) => {
    for (const k of REQUIRED_PRODUCT) {
      if (p[k] === undefined || p[k] === null || p[k] === '') findings.push(`product ${i} (${p.slug ?? '?'}): missing ${String(k)}`)
    }
    if (!p.lean || !p.lean.module || !p.lean.theorem) findings.push(`product ${i} (${p.slug}): lean must name both module and theorem`)
    if (Array.isArray(p.variants)) {
      if (p.variants.length === 0) findings.push(`product ${i} (${p.slug}): zero variants`)
      p.variants.forEach((v, j) => {
        for (const k of REQUIRED_VARIANT) {
          if (v[k] === undefined || v[k] === null) findings.push(`product ${i} (${p.slug}) variant ${j}: missing ${String(k)}`)
        }
        if (typeof v.verified !== 'boolean') findings.push(`product ${i} (${p.slug}) variant ${j}: verified is not a boolean`)
      })
    }
  })
  const digest = catalogDigest(catalog.products)
  if (catalog.pin !== digest) findings.push(`catalog: pin ${catalog.pin} does not match content digest ${digest}`)
  return findings
}
