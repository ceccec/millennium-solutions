// CANONICAL ISO FILENAME BINDINGS — collapse non-uniform directory/filename entropy under src/
// into the nine ISO classification standards already established under src/iso/.
//
// Each non-iso prefix (0..9, the/, api/, mcp/, publication/, ...) is bound deterministically to its
// canonical ISO standard and content-addressed UUID without mutating load-bearing import paths or
// append-only ledger keys. Pure TypeScript over static mappings; zero I/O or external dependencies.
import { toUuid } from '../../0/index.ts'

export type IsoBindingSpec = {
  readonly standard: string
  readonly binding: string
  readonly domain: string
  readonly uuid: string
}

const RAW_BINDINGS: Record<string, { standard: string; binding: string; domain: string }> = {
  'iso/22739-ledger': { standard: 'ISO 22739', binding: 'iso/22739-ledger', domain: 'ledger' },
  'iso/690-record': { standard: 'ISO 690', binding: 'iso/690-record', domain: 'record' },
  'iso/80000-2-mathematics': { standard: 'ISO 80000-2', binding: 'iso/80000-2-mathematics', domain: 'mathematics' },
  'iso/80000-physics': { standard: 'ISO 80000', binding: 'iso/80000-physics', domain: 'physics' },
  'iso/9001-governance': { standard: 'ISO 9001', binding: 'iso/9001-governance', domain: 'governance' },
  'iso/iec-18033-cryptography': { standard: 'ISO/IEC 18033', binding: 'iso/iec-18033-cryptography', domain: 'cryptography' },
  'iso/iec-2382-computing': { standard: 'ISO/IEC 2382', binding: 'iso/iec-2382-computing', domain: 'computing' },
  'iso/iec-4879-quantum': { standard: 'ISO/IEC 4879', binding: 'iso/iec-4879-quantum', domain: 'quantum' },
  'iso/iec-9834-8-identifiers': { standard: 'ISO/IEC 9834-8', binding: 'iso/iec-9834-8-identifiers', domain: 'identifiers' },
  'iso/README.md': { standard: 'ISO 690', binding: 'iso/690-record', domain: 'documentation' },

  '0': { standard: 'ISO/IEC 9834-8', binding: 'iso/iec-9834-8-identifiers', domain: 'content-address' },
  'handle': { standard: 'ISO/IEC 9834-8', binding: 'iso/iec-9834-8-identifiers', domain: 'handles' },
  'face': { standard: 'ISO/IEC 9834-8', binding: 'iso/iec-9834-8-identifiers', domain: 'faces' },
  'route': { standard: 'ISO/IEC 9834-8', binding: 'iso/iec-9834-8-identifiers', domain: 'routing' },
  'receipts': { standard: 'ISO/IEC 9834-8', binding: 'iso/iec-9834-8-identifiers', domain: 'receipts' },

  '1': { standard: 'ISO 80000-2', binding: 'iso/80000-2-mathematics', domain: 'unity' },
  '2': { standard: 'ISO 80000-2', binding: 'iso/80000-2-mathematics', domain: 'scales' },
  '3': { standard: 'ISO 80000-2', binding: 'iso/80000-2-mathematics', domain: 'triad' },
  '5': { standard: 'ISO 80000-2', binding: 'iso/80000-2-mathematics', domain: 'reflection' },
  '6': { standard: 'ISO 80000-2', binding: 'iso/80000-2-mathematics', domain: 'orbit' },
  '8': { standard: 'ISO 80000-2', binding: 'iso/80000-2-mathematics', domain: 'octaves' },
  'mirror': { standard: 'ISO 80000-2', binding: 'iso/80000-2-mathematics', domain: 'involution' },
  'entangle': { standard: 'ISO 80000-2', binding: 'iso/80000-2-mathematics', domain: 'entanglement' },
  'latex': { standard: 'ISO 80000-2', binding: 'iso/80000-2-mathematics', domain: 'notation' },
  'the': { standard: 'ISO 80000-2', binding: 'iso/80000-2-mathematics', domain: 'structures' },
  'proofs.lisp': { standard: 'ISO 80000-2', binding: 'iso/80000-2-mathematics', domain: 'formal-sexpr' },

  '4': { standard: 'ISO 690', binding: 'iso/690-record', domain: 'commit-record' },
  '7': { standard: 'ISO 690', binding: 'iso/690-record', domain: 'locales-and-attribution' },
  'publication': { standard: 'ISO 690', binding: 'iso/690-record', domain: 'publication' },
  'readers': { standard: 'ISO 690', binding: 'iso/690-record', domain: 'citations-readers' },
  'novelty': { standard: 'ISO 690', binding: 'iso/690-record', domain: 'prior-art' },
  'catalog': { standard: 'ISO 690', binding: 'iso/690-record', domain: 'catalog' },
  'curriculum': { standard: 'ISO 690', binding: 'iso/690-record', domain: 'curriculum' },
  'from': { standard: 'ISO 690', binding: 'iso/690-record', domain: 'narrative-wave' },
  'play': { standard: 'ISO 690', binding: 'iso/690-record', domain: 'game-record' },

  '9': { standard: 'ISO 22739', binding: 'iso/22739-ledger', domain: 'token-floor' },
  'ledger': { standard: 'ISO 22739', binding: 'iso/22739-ledger', domain: 'discovered-ledger' },
  'demand': { standard: 'ISO 22739', binding: 'iso/22739-ledger', domain: 'demand-queries' },
  'claims': { standard: 'ISO 22739', binding: 'iso/22739-ledger', domain: 'claims-registry' },
  'ci-only.ts': { standard: 'ISO 22739', binding: 'iso/22739-ledger', domain: 'ci-gate-registry' },

  'api': { standard: 'ISO/IEC 2382', binding: 'iso/iec-2382-computing', domain: 'api' },
  'answer': { standard: 'ISO/IEC 2382', binding: 'iso/iec-2382-computing', domain: 'decision-router' },
  'cli': { standard: 'ISO/IEC 2382', binding: 'iso/iec-2382-computing', domain: 'cli-flags' },
  'html': { standard: 'ISO/IEC 2382', binding: 'iso/iec-2382-computing', domain: 'html-sanitization' },
  'mcp': { standard: 'ISO/IEC 2382', binding: 'iso/iec-2382-computing', domain: 'mcp-protocol' },
  'policy': { standard: 'ISO/IEC 2382', binding: 'iso/iec-2382-computing', domain: 'policy-decider' },
  'prove': { standard: 'ISO/IEC 2382', binding: 'iso/iec-2382-computing', domain: 'proof-translation' },
  'source': { standard: 'ISO/IEC 2382', binding: 'iso/iec-2382-computing', domain: 'source-parser' },
  'understand': { standard: 'ISO/IEC 2382', binding: 'iso/iec-2382-computing', domain: 'intent-parser' },

  'honesty': { standard: 'ISO 9001', binding: 'iso/9001-governance', domain: 'honesty-boundaries' },
  'millennium': { standard: 'ISO 9001', binding: 'iso/9001-governance', domain: 'millennium-floor' },
}

export const ISO_BINDINGS: Readonly<Record<string, IsoBindingSpec>> = Object.freeze(
  Object.fromEntries(
    Object.entries(RAW_BINDINGS).map(([prefix, spec]) => [
      prefix,
      Object.freeze({
        ...spec,
        uuid: toUuid(`iso-binding:${prefix}:${spec.standard}:${spec.binding}`),
      }),
    ]),
  ),
)

function srcBucketKey(relPath: string): string {
  const norm = relPath.replace(/\\/g, '/').replace(/^\.\//, '')
  const parts = norm.split('/')
  if (parts[0] !== 'src' || parts.length < 2) return parts[0] ?? 'unknown'
  if (parts[1] === 'iso') return parts.length >= 3 ? `iso/${parts[2]}` : 'iso'
  return parts[1]!
}

export function bindPath(relPath: string) {
  const key = srcBucketKey(relPath)
  const spec = ISO_BINDINGS[key]
  if (!spec) {
    return {
      path: relPath,
      prefix: key,
      standard: 'UNBOUND',
      binding: key,
      domain: 'unbound',
      uuid: toUuid(`iso-unbound:${key}`),
      bound: false,
    }
  }
  return {
    path: relPath,
    prefix: key,
    standard: spec.standard,
    binding: spec.binding,
    domain: spec.domain,
    uuid: spec.uuid,
    bound: true,
  }
}

export function shannonEntropy(counts: Iterable<number>): number {
  const vals = [...counts].filter((n) => n > 0)
  const total = vals.reduce((a, b) => a + b, 0)
  if (total === 0) return 0
  let h = 0
  for (const n of vals) {
    const p = n / total
    h -= p * Math.log2(p)
  }
  return h
}

export function measureFilenameEntropy(
  srcFiles: readonly string[],
  scriptFiles: readonly string[],
  foldedGates: readonly string[],
) {
  const rawCounts = new Map<string, number>()
  const isoCounts = new Map<string, number>()
  const unboundPaths: string[] = []
  let srcBound = 0

  for (const f of srcFiles) {
    const b = bindPath(f)
    rawCounts.set(b.prefix, (rawCounts.get(b.prefix) ?? 0) + 1)
    isoCounts.set(b.binding, (isoCounts.get(b.binding) ?? 0) + 1)
    if (b.bound) srcBound++
    else unboundPaths.push(f)
  }

  const rawDirEntropyBits = shannonEntropy(rawCounts.values())
  const isoBindingEntropyBits = shannonEntropy(isoCounts.values())
  const foldedSet = new Set(foldedGates.map((g) => `scripts/${g}.ts`))
  const foldedMatched = scriptFiles.filter((f) => foldedSet.has(f)).length
  const effectiveScriptUnits = scriptFiles.length - foldedMatched + 1

  return {
    srcTotal: srcFiles.length,
    srcBound,
    unboundPaths,
    srcCoverageRatio: srcFiles.length ? srcBound / srcFiles.length : 1,
    rawBuckets: rawCounts.size,
    isoBuckets: isoCounts.size,
    rawDirEntropyBits,
    isoBindingEntropyBits,
    entropyReductionBits: Math.max(0, rawDirEntropyBits - isoBindingEntropyBits),
    scriptTotal: scriptFiles.length,
    foldedGateCount: foldedGates.length,
    foldedMatched,
    effectiveScriptUnits,
  }
}
