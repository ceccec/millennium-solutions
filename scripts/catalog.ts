#!/usr/bin/env node
// CATALOG — verify the theorem-only QPU product catalog from live Lean 4 theorems and live ledger receipts.
import { buildTheoremCatalog, catalogFindings } from '../src/catalog/index.ts'

const catalog = buildTheoremCatalog()
const findings = catalogFindings(catalog)
const unverified: string[] = []
let totalVariants = 0

for (const product of catalog.products) {
  for (const variant of product.variants) {
    totalVariants++
    if (!variant.verified) {
      unverified.push(`${product.slug}:${String(variant.params.theorem ?? variant.address)}`)
    }
  }
}

if (process.argv.includes('--json')) {
  console.log(JSON.stringify(catalog, null, 2))
} else {
  console.log(`catalog: ${catalog.products.length} products (${totalVariants} theorem variants) · pin ${catalog.pin.slice(0, 12)}…`)
  for (const product of catalog.products) {
    const okCount = product.variants.filter((v) => v.verified).length
    console.log(`  ✓ ${product.slug.padEnd(24)} ${okCount}/${product.variants.length} Lean-sealed (${product.lean.module})`)
  }
}

if (findings.length > 0 || unverified.length > 0) {
  for (const f of findings) console.error(`  ✗ finding (src/catalog/index.ts): ${f}`)
  for (const u of unverified) console.error(`  ✗ unverified variant (src/catalog/index.ts): ${u}`)
  process.exit(1)
}
