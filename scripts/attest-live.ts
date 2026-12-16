// ATTEST-LIVE — live external trust & TLS 1.3 verification via QPU MCP attest (CT STH, ACME v2, NIST Beacon 2.0, NVD ML-KEM CVEs, TLS 1.3).
import tls from 'node:tls'
import {
  runShardedCbom,
  type CbomEntry,
  type CbomEvaluation,
} from '../src/iso/iec-18033-cryptography/pqc/index.ts'

const MCP_URL = 'https://qpu.uuidna.com/api/mcp'
const TLS_HOSTS = ['qpu.uuidna.com', 'qpu.psg.bg']

const requireOk = (cond: unknown, msg: string): void => {
  if (!cond) throw new Error(msg)
}

let seq = 0
async function callMcp(name: string, args: unknown) {
  const res = await fetch(MCP_URL, {
    method: 'POST',
    signal: AbortSignal.timeout(30_000),
    headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream' },
    body: JSON.stringify({ jsonrpc: '2.0', id: ++seq, method: 'tools/call', params: { name, arguments: args } }),
  })
  requireOk(res.ok, `QPU ${name}: HTTP ${res.status}`)
  const raw = await res.text()
  const line = res.headers.get('content-type')?.includes('text/event-stream')
    ? raw.split('\n').filter((l) => l.startsWith('data:')).pop()?.slice(5) ?? ''
    : raw
  const msg = JSON.parse(line) as { error?: { message?: string }; result?: { content?: { type: string; text?: string }[]; structuredContent?: Record<string, unknown> } }
  requireOk(!msg.error, `QPU ${name}: ${msg.error?.message ?? 'rpc error'}`)
  const txt = msg.result?.content?.find((c) => c.type === 'text')?.text
  return (msg.result?.structuredContent ?? JSON.parse(txt ?? '{}')) as Record<string, unknown>
}

function readTls13Cert(host: string): Promise<{ notBefore: string; notAfter: string; issuer: string; protocol: string | null }> {
  return new Promise((resolve, reject) => {
    const socket = tls.connect({ host, port: 443, servername: host, minVersion: 'TLSv1.3', maxVersion: 'TLSv1.3' }, () => {
      try {
        const cert = socket.getPeerCertificate()
        const protocol = socket.getProtocol()
        requireOk(Boolean(cert && cert.valid_from && cert.valid_to), `${host}: missing peer certificate`)
        const issuer = [cert.issuer?.O, cert.issuer?.CN].filter(Boolean).join(' ')
        resolve({
          notBefore: new Date(cert.valid_from).toISOString(),
          notAfter: new Date(cert.valid_to).toISOString(),
          issuer,
          protocol,
        })
      } catch (err) {
        reject(err)
      } finally {
        socket.end()
      }
    })
    socket.setTimeout(15_000, () => socket.destroy(new Error(`${host}: TLS 1.3 probe timeout`)))
    socket.on('error', reject)
  })
}

function verifyTls12Refused(host: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const socket = tls.connect({ host, port: 443, servername: host, minVersion: 'TLSv1.2', maxVersion: 'TLSv1.2' }, () => {
      const proto = socket.getProtocol()
      socket.destroy()
      reject(new Error(`${host}: accepted TLS 1.2 (${proto ?? 'unknown'})`))
    })
    socket.setTimeout(15_000, () => socket.destroy(new Error(`${host}: TLS 1.2 refusal probe timeout`)))
    socket.on('error', (err) => resolve((err as NodeJS.ErrnoException).code ?? err.message))
  })
}

async function fetchJson(label: string, url: string) {
  let lastErr: unknown
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(60_000), headers: { accept: 'application/json' } })
      return { status: res.status, json: await res.json() as Record<string, unknown> }
    } catch (err) {
      lastErr = err
    }
  }
  throw new Error(`${label} (${url}): ${String(lastErr)}`)
}

const [beaconRes, ctRes, acmeRes, nvdRes] = await Promise.all([
  fetchJson('nist-beacon', 'https://beacon.nist.gov/beacon/2.0/pulse/last'),
  fetchJson('ct-sth', 'https://ct.googleapis.com/logs/us1/argon2026h2/ct/v1/get-sth'),
  fetchJson('acme-directory', 'https://acme-v02.api.letsencrypt.org/directory'),
  fetchJson('nvd-cves', 'https://services.nvd.nist.gov/rest/json/cves/2.0?keywordSearch=ML-KEM&resultsPerPage=5'),
])

for (const [label, r] of [['nist-beacon', beaconRes], ['ct-sth', ctRes], ['acme-directory', acmeRes], ['nvd-cves', nvdRes]] as const) {
  requireOk(r.status === 200, `${label}: expected HTTP 200, got ${r.status}`)
}

const beaconPulse = beaconRes.json.pulse as Record<string, unknown>
const compactBeacon = {
  pulse: {
    uri: beaconPulse.uri,
    version: beaconPulse.version,
    cipherSuite: beaconPulse.cipherSuite,
    period: beaconPulse.period,
    chainIndex: beaconPulse.chainIndex,
    pulseIndex: beaconPulse.pulseIndex,
    timeStamp: beaconPulse.timeStamp,
    precommitmentValue: beaconPulse.precommitmentValue,
    outputValue: beaconPulse.outputValue,
    listValues: Array.isArray(beaconPulse.listValues) ? beaconPulse.listValues.slice(0, 1) : [],
  },
}

const rawVulns = Array.isArray(nvdRes.json.vulnerabilities) ? nvdRes.json.vulnerabilities as { cve?: Record<string, unknown> }[] : []
const compactNvd = {
  resultsPerPage: nvdRes.json.resultsPerPage,
  startIndex: nvdRes.json.startIndex,
  totalResults: nvdRes.json.totalResults,
  format: nvdRes.json.format,
  version: nvdRes.json.version,
  timestamp: nvdRes.json.timestamp,
  vulnerabilities: rawVulns.map((v) => ({
    cve: {
      id: v.cve?.id,
      published: v.cve?.published,
      lastModified: v.cve?.lastModified,
      metrics: v.cve?.metrics,
    },
  })),
}

const certResults = await Promise.all(TLS_HOSTS.map(async (host) => ({
  host,
  cert: await readTls13Cert(host),
  tls12Refusal: await verifyTls12Refused(host),
})))

const answers = [
  { id: 'nist-beacon', status: 200, text: JSON.stringify(compactBeacon) },
  { id: 'ct-sth', status: 200, text: JSON.stringify(ctRes.json) },
  { id: 'acme-directory', status: 200, text: JSON.stringify(acmeRes.json) },
  { id: 'nvd-cves', status: 200, text: JSON.stringify(compactNvd) },
  ...certResults.map((c) => ({
    id: `tls:${c.host}`,
    status: 200,
    text: JSON.stringify({ notBefore: c.cert.notBefore, notAfter: c.cert.notAfter, issuer: c.cert.issuer }),
  })),
]

const out = await callMcp('attest', { op: 'read', now: Date.now(), answers }) as {
  sources: Record<string, { status: string }>
  passed: number
  checked: number
  violations: unknown[]
  says: string
}

requireOk(out.violations.length === 0, `attest violations: ${JSON.stringify(out.violations)}`)
requireOk(out.passed >= 27, `expected passed >= 27, got ${out.passed}`)
for (const key of ['nist-beacon', 'ct-sth', 'acme-directory', 'nvd-cves', 'tls-live']) {
  requireOk(out.sources[key]?.status === 'read', `attest source ${key} status=${out.sources[key]?.status}`)
}

const mlKem = await callMcp('seal', { kem: 'ML-KEM-1024' }) as { agrees?: boolean; algorithm?: string; sizes?: Record<string, number> }
requireOk(mlKem.agrees === true && mlKem.algorithm === 'ML-KEM-1024', `seal ML-KEM-1024 failed: ${JSON.stringify({ agrees: mlKem.agrees, algorithm: mlKem.algorithm })}`)

const xWing = await callMcp('seal', { kem: 'X-Wing' }) as { agrees?: boolean; algorithm?: string; sizes?: Record<string, number> }
requireOk(xWing.agrees === true && xWing.algorithm === 'X-Wing', `seal X-Wing failed: ${JSON.stringify({ agrees: xWing.agrees, algorithm: xWing.algorithm })}`)

const obs = await callMcp('apis', { observe: true }) as { phase?: string; endpoint?: string }
requireOk(obs.phase === 'observe' && obs.endpoint === 'https://api.cloudflare.com/client/v4/graphql', `apis observe failed: ${JSON.stringify({ phase: obs.phase, endpoint: obs.endpoint })}`)

const liveCbomEntries: CbomEntry[] = certResults.map((c) => ({
  host: c.host,
  tlsVersion: c.cert.protocol ?? 'unknown',
  algorithms: ['ML-KEM-1024', 'ML-DSA-87', 'AES-256-GCM', 'SHA-384'],
}))
const cbomCache = new Map<string, CbomEvaluation>()
const cbom1 = runShardedCbom(liveCbomEntries, 2, cbomCache)
const cbom2 = runShardedCbom(liveCbomEntries, 2, cbomCache)
requireOk(
  cbom1.ok && cbom1.totalHosts === TLS_HOSTS.length && cbom1.recomputed === TLS_HOSTS.length && cbom1.cacheHits === 0,
  `sharded CBOM pass1 failed: ${JSON.stringify({ ok: cbom1.ok, recomputed: cbom1.recomputed, cacheHits: cbom1.cacheHits })}`,
)
requireOk(
  cbom2.ok && cbom2.recomputed === 0 && cbom2.cacheHits === TLS_HOSTS.length && cbom2.merkleRoot === cbom1.merkleRoot,
  `sharded CBOM pass2 cache miss: ${JSON.stringify({ ok: cbom2.ok, recomputed: cbom2.recomputed, cacheHits: cbom2.cacheHits })}`,
)

const cveIds = compactNvd.vulnerabilities.map((v) => String(v.cve.id)).join(', ')
console.log(`✓ attest-live: ${out.passed}/${out.checked} checks passed (0 violations) — ${out.says}`)
console.log(`  · nist-beacon pulse #${String(beaconPulse.pulseIndex)} · ct-sth tree_size=${String(ctRes.json.tree_size)} · acme=200`)
console.log(`  · nvd-cves (${String(nvdRes.json.totalResults)} total): ${cveIds}`)
console.log(`  · edge PQC KEM: ${mlKem.algorithm} agrees=${mlKem.agrees} (pk=${mlKem.sizes?.publicKey}B) · ${xWing.algorithm} agrees=${xWing.agrees} (pk=${xWing.sizes?.publicKey}B)`)
console.log(`  · zone analytics observe query: phase=${obs.phase} endpoint=${obs.endpoint}`)
console.log(`  · sharded CBOM live cache: pass1 recomputed=${cbom1.recomputed} cacheHits=${cbom1.cacheHits} · pass2 recomputed=${cbom2.recomputed} cacheHits=${cbom2.cacheHits} (root=${cbom2.merkleRoot.slice(0, 16)}…)`)
for (const c of certResults) {
  console.log(`  · ${c.host}: ${c.cert.protocol} ${c.cert.notBefore}..${c.cert.notAfter} (${c.cert.issuer}) · TLS 1.2 refused (${c.tls12Refusal})`)
}
