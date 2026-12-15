// THEOREM-ONLY QPU PRODUCT CATALOG — projects products solely from live Lean 4 theorems and
// live ledger receipts. Zero manually set pass/verified booleans: every variant's `verified` flag
// is computed from live unrevoked ledger receipts and Lean kernel tactics.
import { createHash } from 'node:crypto'
import { toUuid } from '../0/index.ts'
import { leanTheorems, leanPathOf, live, domainOf, type Entry, type LeanTheorem } from '../api/index.ts'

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

type ModuleSpec = {
  slug: string
  title: string
  standard: string
  tool: string
  file: string
}

const CATALOG_MODULES: readonly ModuleSpec[] = [
  {
    slug: 'clay-windows',
    title: 'Clay Millennium Finite Windows & Separation Witnesses',
    standard: 'ISO 9001',
    tool: 'answer',
    file: 'index.lean',
  },
  {
    slug: 'answer-gate',
    title: 'Certificate Gate Epistemic Rules',
    standard: 'ISO 9001',
    tool: 'answer_gate',
    file: 'answer_gate.lean',
  },
  {
    slug: 'pqc-fips-203-204-205',
    title: 'NIST FIPS 203 / 204 / 205 Post-Quantum Cryptography & Grover Floor',
    standard: 'ISO/IEC 18033 / FIPS 203-205',
    tool: 'crypto_kat',
    file: 'asymmetric.lean',
  },
  {
    slug: 'rfc9562-hexbit-route',
    title: 'RFC 9562 122-Bit Payload & Cuboctahedron Routing Laws',
    standard: 'ISO/IEC 9834-8 / RFC 9562',
    tool: 'qpu_register_gate',
    file: 'hexbit_route.lean',
  },
  {
    slug: 'quantum-uuid-cluster',
    title: '124-Qubit Linear Cluster Stabilizer Laws',
    standard: 'ISO/IEC 4879',
    tool: 'quantum_uuid_cluster',
    file: 'quantum_uuid_cluster.lean',
  },
  {
    slug: 'pauli-paths',
    title: 'Clifford+T Pauli-Path Propagation Over Z[omega]',
    standard: 'ISO/IEC 4879',
    tool: 'pauli_paths',
    file: 'pauli_paths.lean',
  },
] as const

const LICENSE = 'CC-BY-NC-ND-4.0'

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

const findLiveEntry = (entries: readonly Entry[], theoremName: string): Entry | undefined =>
  entries.find((e) => e.revoked !== true && e.key.endsWith('_' + theoremName))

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

/** Build the theorem-only QPU product catalog from live Lean 4 theorems and live ledger receipts. */
export function buildTheoremCatalog(): Catalog {
  const thms = leanTheorems()
  const entries = live()
  const products: CatalogProduct[] = CATALOG_MODULES.map((spec) => {
    const modulePath = leanPathOf(spec.file)
    const moduleTheorems = thms.filter((t) => t.file === spec.file)
    const variants = moduleTheorems.map((t) => variantFromTheorem(t, findLiveEntry(entries, t.name)))
    const leadTheorem = moduleTheorems[0]?.name ?? ''
    const sha256 = createHash('sha256').update(canonical(variants)).digest('hex')
    return {
      title: spec.title,
      slug: spec.slug,
      standard: spec.standard,
      tool: spec.tool,
      lean: { module: modulePath, theorem: leadTheorem },
      variants,
      address: toUuid(`catalog-product:${spec.slug}:${modulePath}:${sha256}`),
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
