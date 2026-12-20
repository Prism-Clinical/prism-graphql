# AV-A0 — Capability inventory and architectural boundaries

Read [EXECUTE.md](../EXECUTE.md) first. It is part of this prompt.

- **Slice:** AV-A0
- **Kind:** discovery
- **Requires:** AV-PLAN
- **External gates:** none
- **Decisions gating this slice:** none
- **Decisions settled here:** none
- **Cases owned:** AVC-P01

## Objective

Establish the verified factual baseline the rest of the workstream builds on. Re-verify every planning-time claim in [SPEC.md § 1](../SPEC.md#1-current-state-planning-time-discovery-av-a0-re-verifies) and extend it into a complete inventory. This is discovery only. It decides nothing.

## Prerequisites

`AV-PLAN` accepted (recorded in `reviews/AV-PLAN.md`) and this row `ready` in the tracker.

## Required reading

- [SPEC.md](../SPEC.md), [DEPENDENCIES.md](../DEPENDENCIES.md), [DECISIONS.md](../DECISIONS.md)
- `libs/pathway-language/README.md` (capability matrix and known limitations), `src/index.ts`, `src/compile/{compile,types}.ts`, `src/execute/`, `src/identity.ts`, `src/need.ts`, `src/recommendation.ts`, `src/assessment*.ts`, `src/try/try-ppl.ts`, `try/README.md`
- `docs/superpowers/specs/2026-09-28-pathway-language-rfc.md` (§ on canonical source), `docs/superpowers/specs/2026-09-30-pathway-language-stage-a-spec.md` (§§ 2.3, 10.4 and the U01 authoring-surface rows), `docs/superpowers/specs/2026-10-01-pathway-language-level-3-story-spec.md` (U01.1.a/b)
- `docs/superpowers/records/pathway-language/first-program-implementation-contract.md` (§§ 5, 7, 9: P1–P8), `evidence-query-to-predicate-contract.md`, `need-identity-proposal.md`
- `provider-assessment-loop/` README, SPEC, TRACKER, artifacts R1, R7, R9 and C3 (read only)
- `programs/README.md`, `conformance/explicit-assertion-v0/README.md`
- `.github/workflows/ppl-ci.yml`
- Composition, by pinned ref only: the files listed in [DEPENDENCIES.md § Composition references](../DEPENDENCIES.md#composition-references-commit-pinned-not-on-this-branch)
- Admin UI at `prism-admin-dashboard` `origin/master`: `src/app/`, `src/app/pathways/actions.ts`, `src/components/editor/JsonEditor.tsx`, `next.config.ts`, `package.json`
- `apps/pathway-service/schema.graphql`, `apps/pathway-service/src/index.ts`, `gateway/index.js`, `docs/AUTHORIZATION_DEBT.md`

## Authorized inputs

The repository at the claim base; `origin/feat/ppl-composition-workstream` through `git show`/`git log` only; `prism-admin-dashboard` read-only.

## Authorized outputs

`artifacts/AV-A0.md`, optional supporting files under `artifacts/AV-A0/`, this slice's tracker row and history line. Nothing else.

## Exclusions

No grammar, syntax proposal, code, test, fixture or CI change. No change to any accepted artifact. No decision approval. Do not run anything that writes inside another worktree. Do not resolve discrepancies; list them.

## Applicable decisions

OD-1…OD-10 (context only). D-AV-01 and D-AV-04 are *proposed*: report facts that bear on them, without deciding.

## Required work

Produce these inventory sections, each row with path:line evidence and a label from SPEC (§ intro):

1. **Representations.** Public program representation (JSON source fields and declaration kinds); internal compiled representation (`CompiledProgram`/`CompiledPackage`); authenticity mechanism; absence of any textual syntax.
2. **Compiler input boundary.** `compile`/`compilePreview` signatures; what makes a program well-formed; every diagnostic code with a source line where it is raised; the location format.
3. **Semantics and evaluator entry points.** Every exported function in `src/index.ts`, grouped by stage, with input and output types; which take raw records; outcome and cause enumerations; Recommendation dispositions and reasons; Need results; assessment flow.
4. **Authoring and diagnostic limitations.** Holes (positions, types), context-reference limits, unsupported constructs, lack of spans, JSON Patch-based examples.
5. **Program and fixture inventory.** Every `*.ppl.json` (path, package ID, holes yes/no, compiles normal/preview, which runner/test uses it); conformance fixture counts; program examples; which have expected outcomes and in what format.
6. **Testing capabilities.** `try:ppl` modes and exit codes; test-only runners; what is compared today; the absence of an author expectation format.
7. **UI and integration boundaries.** Admin UI routes, backend calls, the editor and upload components, authentication state; pathway-service schema surface; gateway limits and introspection; whether any service imports the library.
8. **Production migration boundary.** What runs live (pm2 processes per `CLAUDE.md`) and how it relates to PPL (it does not use it). State plainly that this workstream does not touch it.
9. **Accepted decisions and upstream contracts** that constrain native syntax: RFC canonical-source statement; Stage A § 2.3 holes; P1–P8; R1 Recommendation decisions; R7/R8 episode scope; identity scheme exclusions.
10. **Composition status** at the current Composition head (re-read; record the SHA): K1a, K1b.1–K1b.8, K1c states. Update [DEPENDENCIES.md](../DEPENDENCIES.md) only by proposing changes in the artifact; the reviewer updates the register.
11. **Known gaps and open architectural questions**, each assigned to the AV slice that owns it.
12. **Baseline verification.** Run the package suite and record the counts.

Build a SPEC § 1 cross-check table: one row per fact, with status `confirmed`, `differs` (with evidence) or `not found`.

## Expected behavior

A reviewer can answer from the artifact alone, with evidence: what an author writes today; what the compiler accepts; where diagnostics point; which outcomes exist; what the runner can and cannot do; where a testing page could attach; and what is gated on Composition.

## Positive controls

Spot-reproduce three facts with commands shown in the artifact: (a) `experimentalCompile` on `programs/schematic-demo-finding.ppl.json` succeeds; (b) normal compilation of `programs/gerd-progressive-dysphagia.ppl.json` fails with three `UNRESOLVED_AUTHORING_HOLE`; (c) `npm run try:ppl` on one scenario in `libs/pathway-language/try/scenarios/` exits 0.

## Negative controls

Show (a) `try:ppl` rejects a scenario containing `clock` (exit 2); (b) a program with an `any` expression in a program position is rejected, with its diagnostic code and pointer recorded.

## Fault injection

Not applicable: discovery slice. The controls above stand in for it.

## Regression

`npm ci --prefix libs/pathway-language && npm test --prefix libs/pathway-language`, plus `python3 docs/superpowers/records/pathway-language/programs/check.py` and `python3 docs/superpowers/records/pathway-language/conformance/explicit-assertion-v0/validate.py`. Record counts. No files may change.

## Acceptance cases

AVC-P01.

## Verification

```bash
python3 docs/superpowers/records/pathway-language/authoring-validation/check-pack.py
git diff --name-only <base> HEAD   # only artifacts/AV-A0*, TRACKER.md
git diff --check
```

## Required evidence

The inventory sections, cross-check table, control outputs, regression counts, the Composition SHA read, and Node/npm/Python versions.

## Stop conditions

Stop and report (not `awaiting-decision`) if the regression suite fails at the base. Stop with `awaiting-decision` if a fact contradicts an owner direction item (for example, an accepted contract that forbids a textual syntax).

## Handoff

Commit `docs: AV-A0 capability inventory` with the outcome report in the description. Set the row to `in-review` and stop. Next: independent review of AV-A0 under REVIEW.md.
