#!/usr/bin/env node
// CATALOG — verify the theorem-only QPU product catalog from all live Lean 4 modules and live ledger receipts.
import { buildTheoremCatalog, catalogFindings } from '../src/catalog/index.ts'
import { flag } from '../src/cli/index.ts'
import { runGate } from './gate-fold.ts'

if (!flag('--json') && !flag('--verbose')) runGate('catalog')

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
    if (variant.verified) {
      verifiedVariants++
      okCount++
    } else {
      unverified.push(`${product.slug}:${String(variant.params.theorem ?? variant.address)}`)
    }
  }
  const agg = byStandard.get(product.standard) ?? { products: 0, variants: 0, verified: 0 }
  agg.products++
  agg.variants += product.variants.length
  agg.verified += okCount
  byStandard.set(product.standard, agg)
}

if (process.argv.includes('--json')) {
  console.log(JSON.stringify(catalog, null, 2))
} else {
  console.log(`catalog: ${catalog.products.length} products (${totalVariants} theorem variants · ${verifiedVariants}/${totalVariants} Lean-sealed) · pin ${catalog.pin.slice(0, 12)}…`)
  if (process.argv.includes('--verbose')) {
    for (const product of catalog.products) {
      const okCount = product.variants.filter((v) => v.verified).length
      console.log(`  ✓ ${product.slug.padEnd(28)} ${okCount}/${product.variants.length} (${product.lean.module})`)
    }
  } else {
    for (const [std, agg] of [...byStandard.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
      console.log(`  ✓ ${std.padEnd(30)} ${String(agg.products).padStart(3)} module(s) · ${agg.verified}/${agg.variants} Lean-sealed`)
    }
  }
}

if (findings.length > 0 || unverified.length > 0) {
  for (const f of findings) console.error(`  ✗ finding (src/catalog/index.ts): ${f}`)
  for (const u of unverified) console.error(`  ✗ unverified variant (src/catalog/index.ts): ${u}`)
  process.exit(1)
}
