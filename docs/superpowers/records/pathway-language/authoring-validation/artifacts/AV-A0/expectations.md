# AV-A0 control expectations (committed before execution)

Committed under EXECUTE.md § 4.3 before any of the controls below are run. Base: `81d816f1cf47e3e882c5ca13e3a6e9ea4886d780` (claim `be1d2c9`). The predictions were made from reading the code at the base, not from running it. They are not edited after execution; any discrepancy is recorded in `artifacts/AV-A0.md`.

All altered inputs are disposable copies in the session scratch directory. No tracked file is modified.

| # | Control | Exact input | Expected observation |
|---|---|---|---|
| PC-a | `experimentalCompile` on the demo program | `docs/superpowers/records/pathway-language/programs/schematic-demo-finding.ppl.json`, via a scratch Node script calling `experimentalCompile` from the built `libs/pathway-language/dist/index.js` | Success: a compiled program; zero diagnostics; script exit 0 |
| PC-b | Normal compilation of GERD | `docs/superpowers/records/pathway-language/programs/gerd-progressive-dysphagia.ppl.json`, `experimentalCompile` (normal, not preview) | Refused, with exactly three diagnostics, all `UNRESOLVED_AUTHORING_HOLE`, each with a `hole` ID and a JSON Pointer location; no other code |
| PC-c | `try:ppl` on an existing scenario | `npm run try:ppl --prefix libs/pathway-language -- --program try/programs/schematic.ppl.json --scenario try/scenarios/established.json` | Process exit 0; output reports an evaluated result (no compiler refusal) |
| NC-a | `try:ppl` rejects `clock` | Scratch copy of `try/scenarios/established.json` with an added top-level `"clock": "2026-01-01T00:00:00Z"`, otherwise identical; same program as PC-c | Process exit 2; stderr names `clock` as an unsupported scenario field (`src/try/try-ppl.ts:84`) |
| NC-b | `any` in a program position is rejected | Scratch copy of `schematic-demo-finding.ppl.json` with `applicability.expr` changed from `{"all": []}` to `{"any": []}`; `experimentalCompile` | Refused; diagnostic code `UNSUPPORTED_CONSTRUCT` at pointer `/applicability/expr` ("expression form 'any' is outside this subset in this position", `src/compile/compile.ts:272`); no evaluation |
| INT | Inputs unchanged | `git status --porcelain` and `git diff --stat` after all controls | No tracked or untracked change outside `artifacts/AV-A0*` and `TRACKER.md`; build output (`dist/`) and `node_modules/` are git-ignored |

Regression expectation (not a prediction of counts): `npm ci`, `npm test`, `programs/check.py` and `conformance/explicit-assertion-v0/validate.py` all exit 0 at the base. If any fails, the slice stops under its stop condition.
