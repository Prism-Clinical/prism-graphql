# AV-A0 supporting file: program inventory

**Revised by Repair 1 (F1), 2026-12-21.**
- **Superseded claims.** The totals line at `0146ae5` said "Distinct package IDs: 11", and its "Used by" column credited the R6 UTI companion to "PAL R6/R9 trial.js".
  - The correct ID count is 9.
  - R9's harness reads only its own R9 copies (`R9/trial.js:51`).
  - The original text stays in git history at `0146ae5`. [AV-A0.md § Repair 1](../AV-A0.md#repair-1) lists every superseded claim.
- **Reproduce.** `node artifacts/AV-A0/repair-1/av-a0-repro.cjs` regenerates every number on this page from `git ls-files '*.ppl.json'` and checks it. It also compares the backticked paths in this file, and the `Distinct package IDs (current)` line below, against Git. If this page and the tracked files disagree, the script exits 1.

Each file was compiled with `experimentalCompile` and `experimentalCompilePreview` from the built `dist/`. The classification labels describe each file and are taken from its `ppl.sourceStatus`. The repository has no AV status taxonomy (synthetic / illustrative / source-grounded / historical) [code].

## Census

Distinct package IDs (current): 9

Totals:
- **Files:** 15 tracked files.
- **Normal compile:** 10 compile with 0 diagnostics. The other 5 are refused with only `UNRESOLVED_AUTHORING_HOLE` diagnostics: 3+5+5+3+1 = 17.
- **Preview compile:** all 15 produce a `PreviewPackage` with `publication: Blocked`.
- **Package IDs:** 9 distinct IDs. Six are shared by a pair of files and three by a single file.

| # | Path | Package ID | Declaration kinds | Holes | Normal compile | Preview compile | Classification (descriptive) |
|---|---|---|---|---|---|---|---|
| 1 | `docs/superpowers/records/pathway-language/programs/gerd-progressive-dysphagia.ppl.json` | `gerd-pregnancy.alarm.progressive-dysphagia` | Predicate, EvidenceQuery, Finding, EvidenceReference | 3 | CompileFailure [UNRESOLVED_AUTHORING_HOLE ×3] | PreviewPackage markers=5 | source-grounded draft (cites corpus lines; holed) |
| 2 | `docs/superpowers/records/pathway-language/programs/schematic-demo-finding.ppl.json` | `schematic.demo-finding` | Predicate, EvidenceQuery, Finding | 0 | Compiled | PreviewPackage markers=0 | nonclinical schematic |
| 3 | `docs/superpowers/records/pathway-language/provider-assessment-loop/artifacts/A1/uti-synthetic.ppl.json` | `trial.uti.synthetic-symptom-absence` | Predicate, EvidenceQuery, Finding | 0 | Compiled | PreviewPackage markers=0 | nonclinical synthetic companion |
| 4 | `docs/superpowers/records/pathway-language/provider-assessment-loop/artifacts/C2/gerd-sources-edit.ppl.json` | `trial.gerd.synthetic-assessment` | Predicate, EvidenceQuery, Finding | 0 | Compiled | PreviewPackage markers=0 | historical edited copy (PAL C2) |
| 5 | `docs/superpowers/records/pathway-language/provider-assessment-loop/artifacts/C2/uti-criteria-swap.ppl.json` | `trial.uti.synthetic-symptom-absence` | Predicate, EvidenceQuery, Finding | 0 | Compiled | PreviewPackage markers=0 | historical edited copy (PAL C2) |
| 6 | `docs/superpowers/records/pathway-language/provider-assessment-loop/artifacts/R1/gerd-education.sketch.ppl.json` | `gerd-pregnancy.education.small-frequent-meals` | Predicate, Recommendation, EvidenceReference | 5 | CompileFailure [UNRESOLVED_AUTHORING_HOLE ×5] | PreviewPackage markers=6 | proposed syntax sketch (PAL R1; holed) |
| 7 | `docs/superpowers/records/pathway-language/provider-assessment-loop/artifacts/R1/uti-education.sketch.ppl.json` | `uti-pregnancy.education.hydration` | Predicate, Recommendation, EvidenceReference | 5 | CompileFailure [UNRESOLVED_AUTHORING_HOLE ×5] | PreviewPackage markers=6 | proposed syntax sketch (PAL R1; holed) |
| 8 | `docs/superpowers/records/pathway-language/provider-assessment-loop/artifacts/R6/gerd-education.companion.ppl.json` | `trial.r6.gerd.education-companion` | Predicate, EvidenceQuery, Recommendation, EvidenceReference | 0 | Compiled | PreviewPackage markers=0 | nonclinical experimental companion (PAL R6) |
| 9 | `docs/superpowers/records/pathway-language/provider-assessment-loop/artifacts/R6/uti-education.companion.ppl.json` | `trial.r6.uti.education-companion` | Predicate, EvidenceQuery, Recommendation, EvidenceReference | 0 | Compiled | PreviewPackage markers=0 | nonclinical experimental companion (PAL R6) |
| 10 | `docs/superpowers/records/pathway-language/provider-assessment-loop/artifacts/R9/gerd-education.episode-only.ppl.json` | `trial.r6.gerd.education-companion` | Predicate, EvidenceQuery, Recommendation, EvidenceReference | 0 | Compiled | PreviewPackage markers=0 | nonclinical experimental variant (PAL R9) |
| 11 | `docs/superpowers/records/pathway-language/provider-assessment-loop/artifacts/R9/uti-education.episode-only.ppl.json` | `trial.r6.uti.education-companion` | Predicate, EvidenceQuery, Recommendation, EvidenceReference | 0 | Compiled | PreviewPackage markers=0 | nonclinical experimental variant (PAL R9) |
| 12 | `libs/pathway-language/try/gerd/source-preview.ppl.json` | `gerd-pregnancy.alarm.progressive-dysphagia` | Predicate, EvidenceQuery, Finding, EvidenceReference | 3 | CompileFailure [UNRESOLVED_AUTHORING_HOLE ×3] | PreviewPackage markers=5 | runner copy of the GERD draft (holed) |
| 13 | `libs/pathway-language/try/gerd/synthetic.ppl.json` | `trial.gerd.synthetic-assessment` | Predicate, EvidenceQuery, Finding | 0 | Compiled | PreviewPackage markers=0 | nonclinical synthetic companion |
| 14 | `libs/pathway-language/try/programs/schematic-preview.ppl.json` | `schematic.demo-finding-preview` | Predicate, EvidenceQuery, Finding | 1 | CompileFailure [UNRESOLVED_AUTHORING_HOLE ×1] | PreviewPackage markers=3 | nonclinical schematic, holed |
| 15 | `libs/pathway-language/try/programs/schematic.ppl.json` | `schematic.demo-finding` | Predicate, EvidenceQuery, Finding | 0 | Compiled | PreviewPackage markers=0 | nonclinical schematic |

## Shared package IDs

| Package ID | Files (rows) | Byte-identical? |
|---|---|---|
| `schematic.demo-finding` | 2, 15 | **yes** (same blob) |
| `gerd-pregnancy.alarm.progressive-dysphagia` | 1, 12 | no |
| `trial.uti.synthetic-symptom-absence` | 3, 5 | no (C2 swaps criteria) |
| `trial.gerd.synthetic-assessment` | 4, 13 | no (C2 drops a source) |
| `trial.r6.gerd.education-companion` | 8, 10 | no (R9 episode-only variant) |
| `trial.r6.uti.education-companion` | 9, 11 | no (R9 episode-only variant) |
| singletons | 6, 7, 14 | — |

A shared `package.id` establishes neither identical content nor program identity. Five of the six pairs differ in content.

The library has no whole-program fingerprint ([AV-A0.md](../AV-A0.md) G04). Need and query identity depend on package namespace, query ID and contract digest, not on file identity. Identity policy for programs is not settled here. It belongs to D-AV-01 / D-AV-03.

## Consumers

**Method.**
- Search: for each program, `git grep -n -E '(^|[^A-Za-z0-9_.-])<basename>'` over every tracked file, excluding the AV pack.
- Categories are assigned by consumer path:

| Category | Consumer | When it runs |
|---|---|---|
| `JEST` | `libs/pathway-language/src/__tests__/**` | Automatically, by `npm test` and CI `ppl-ci.yml:61` |
| `EXAMPLE` | `programs/examples/*.json` | Read by `program-runner.ts` in Jest and by `check.py` |
| `CHECK_PY` | `programs/check.py` | CI `ppl-ci.yml:90` |
| `CI_SCRIPT` | `provider-assessment-loop/artifacts/R1/check.js` | CI `ppl-ci.yml:93` |
| `HARNESS` | Other `.js/.cjs/.sh/.py` under PAL or merge-readiness artifacts | Hand-run historical harnesses, not in CI |
| `CLI_SAMPLE` | Location under `libs/pathway-language/try/` | Documented `try:ppl` inputs |
| `RECORD` | Captured JSON or text output | Not executed |
| `DOC` | Markdown | Not executed |
| `PROGRAM_TEXT` | A mention inside another program's `sourceStatus` | Not executed |

**Indirect consumers** read by hand, because a basename search cannot see them:
- `check.py:160-161` lists every program file in `programs/`;
- `support/program-runner.ts:297-301` loads each example's `program.file`;
- `compile-recommendation.test.ts:207` builds the R1 sketch paths from a template (`artifacts/R1/${name}-education.sketch` plus the program extension).

**Limitations.**
- Paths built at runtime in other ways would not be found.
- The search covers this repository at the inspected commit only. The admin dashboard at `bc6ba48` contains no `.ppl.json` reference (§ 7 grep).
- A `HARNESS` hit means the harness names the file. It does not mean anything runs the harness.

| # | Automated (Jest / CI) | Historical harness (hand-run) | Other |
|---|---|---|---|
| 1 | Jest `gerd-trial.test.ts:24`; via example `PPL-04.json:6` (`program-runner.ts`, also `raw-preview.test.ts:111`, `raw-preview-complete.test.ts:333`); `check.py:160-161` | — | DOC, RECORD (`merge-readiness/artifacts/M1/docs-test-deps.txt:193`) |
| 2 | Jest `s3-assertion-kind.test.ts:152`; via 15 examples `PPL-01…08c.json:6`; `check.py:166` and `:160-161` | — | DOC, RECORD |
| 3 | Jest `assessment-record.test.ts:24`, `assessment-reevaluation.test.ts:30`, `assessment-snapshot.test.ts:24`, `assessment-validate.test.ts:32`, `compile-assessment.test.ts:21`, `compile-recommendation.test.ts:41`, `recommendation-execution.test.ts:46`, `try-assess.test.ts:14` | `C1/verify.js:27`; `C2/predictions.js:8`, `C2/verify.js:28`; `merge-readiness/artifacts/M4/iso.cjs:28`, `M4/loop.sh:6`, `M4-F1/guard-check.py:54,60` | DOC, RECORD (`C2/results.json`) |
| 4 | **none** | `C2/predictions.js:7`, `C2/verify.js:28`; `M4/iso.cjs:27`, `M4/loop.sh:32`, `M4/probe.cjs:69` | DOC, RECORD |
| 5 | **none** | `C2/predictions.js:9`, `C2/verify.js:28`; `M4/iso.cjs:28` | DOC, RECORD |
| 6 | Jest `recommendation-preview.test.ts:302,328,333`; Jest `compile-recommendation.test.ts:207` (template); CI script `R1/check.js:25` | — | DOC, RECORD, PROGRAM_TEXT (R6/R9 `sourceStatus`) |
| 7 | Jest `recommendation-preview.test.ts:303`; Jest `compile-recommendation.test.ts:207` (template); CI script `R1/check.js:25` | — | DOC, RECORD, PROGRAM_TEXT |
| 8 | **Jest `assessment-origin.test.ts:54`, `episode-scope.test.ts:277`** | `R6/trial.js:40`; `R7/baseline.js:35,43`, `R7/repair-checks.js:42,50`; `M4/iso.cjs:32`, `M4/probe.cjs:85` | DOC, RECORD (`R6/results.json`, `R7/*.json`) |
| 9 | **none** | `R6/trial.js:40` | DOC, RECORD (`R6/results.json:643`) |
| 10 | **none** | `R9/trial.js:51` | DOC |
| 11 | **none** | `R9/trial.js:51` | DOC |
| 12 | Jest `assessment-reevaluation.test.ts:238`, `gerd-trial.test.ts:23,34,41`, `try-assess.test.ts:362,406` | `C1/verify.js:524,530`; `M4/loop.sh:41` | CLI_SAMPLE, DOC, RECORD (`C3/facilitator/dry-run-output.txt`) |
| 13 | Jest: 12 files, among them `gerd-trial.test.ts:46-58`, `assessment-*.test.ts`, `compile-*.test.ts`, `recommendation-*.test.ts`, `try-assess.test.ts:14`, `try-ppl.test.ts:234` (full list in the script output) | `C1/verify.js:27`; `C2/predictions.js:6`, `C2/verify.js:28`; `M4/iso.cjs:27`, `M4/loop.sh:6`, `M4/probe.cjs:14` | CLI_SAMPLE, DOC, RECORD |
| 14 | Jest `raw-configuration-errors.test.ts:30,210`, `try-assess.test.ts:405`, `try-ppl.test.ts:22` | — | CLI_SAMPLE, DOC |
| 15 | Jest `raw-configuration-errors.test.ts:29,206,220`, `try-assess.test.ts:404`, `try-ppl.test.ts:21` | — | CLI_SAMPLE, DOC |

Paths in the table are abbreviated:
- `C1/`, `C2/`, `R6/`, `R7/`, `R9/` are under `provider-assessment-loop/artifacts/`;
- `M4/` and `M4-F1/` are under `merge-readiness/artifacts/`;
- Jest files are under `libs/pathway-language/src/__tests__/`.

**Three kinds of use, kept apart:**
1. **A historical harness executed automatically.** Only `R1/check.js`, run in CI at `ppl-ci.yml:93`. No other PAL or merge-readiness harness is invoked by CI or by `npm test`.
2. **A historical program consumed by an automated test.**
   - the R6 GERD companion (row 8), in two Jest suites;
   - the A1 UTI companion (row 3);
   - the two R1 sketches (rows 6–7), in Jest and in CI `R1/check.js`.
3. **Programs used only by historical harnesses, or as records.** Rows 4, 5 (C2 edits), 9 (R6 UTI companion), 10 and 11 (R9 variants).

## Where expected outcomes live

No program carries an expected outcome inside itself. Expected outcomes live in:
- conformance fixture `expected` blocks;
- program-example `expected` blocks;
- historical PAL prediction files.

[inventory-expectations.md](inventory-expectations.md) has the full shape inventory.
