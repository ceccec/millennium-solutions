# AI Agent — millennium-solutions

## Cross-repo rules (author, every repo)

These hold in every repo, this one included. Stated as prose here; the theorem-backed / gated form lives in each repo's own enforcement.

- **One licence, stated the same way everywhere it is stated:** CC BY-NC-ND 4.0 plus a commercial licence for partners. Third-party licences are kept as their maintainers set them; `verify:licence` gates it where that gate exists.
- **No attribution trailers:** commits carry no `Co-Authored-By` line; pull requests carry no generated-by line.
- **Never push by hand or with `--no-verify`:** push is the step the repo's sanctioned deploy/land chain runs after a green build.
- **Every repo is served by the Payload SDK (Next.js)**, bindings or not; old concepts are refactored toward it — the author's cross-repo aim even where the stack differs today.
