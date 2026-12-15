# Deploy — push and mint the DOI

## 1. Push (your GitHub account)
```bash
git remote add origin https://github.com/ceccec/millennium-solutions.git
git push -u origin main --tags
```

## 2. Zenodo (your account)
- Zenodo → **Settings → GitHub** → toggle **on** `millennium-solutions`.
- Publish a GitHub **Release** from tag `v1.0.0` (or re-push the tag).
- Zenodo archives it, reads `.zenodo.json` / `CITATION.cff`, and mints the DOI —
  carrying the honest abstract, your ORCID, CC BY-NC-ND 4.0, and the funding.

## 3. Verify the formal layer
The formal layer is `src/iso/**/*.lean` and needs no Mathlib and no `lake`:
```bash
node scripts/lean.ts          # compiles every file, reports axioms and any sorry
node scripts/seal-lean.ts     # checks each one against its ledger entry
```
The `lake` + Mathlib instructions that stood here built `Vortex.lean` and the per-digit
`src/<d>/vortex.lean` files. Those were removed on 2026-09-20 — no gate compiled them, Mathlib was never
fetched, and what they held is decided under `src/iso/` instead. See [Proofs](/proofs).

## Reproduce everything
```bash
npm ci && npm run docs:build     # build the whole site (fused modules render)
node scripts/seal.ts            # review every abstract (must all seal)
node scripts/release.ts         # content-addressed release + signed v1.0.0 tag
node scripts/forensics.ts       # re-verify the chain: tamper-evident ledger seal
```

## 4. npm (your account) — publishing is fused to the seal gate
```bash
npm login                 # your npm account (org: ceccec)
npm run release           # build + seal + content-addressed signed v1.0.0 tag
npm publish               # prepublishOnly re-runs scripts/seal.ts; publish ABORTS unless every abstract seals
```
Package: `@ceccec/millennium-solutions` (scoped, `publishConfig.access = public`).
The `prepublishOnly` hook is the honesty gate — you cannot publish a deposit with an unsealed abstract.
