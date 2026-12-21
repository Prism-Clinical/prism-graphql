# AV-A3 — Synthetic case and expected-outcome contracts

Executor: Claude Opus 5.5 execution session for AV-A3 (not the reviewer)
Status: in-review
Branch: feat/ppl-authoring-validation-workstream
Base commit: 4524c7cc2901bcb0ba9fcadd4e28c031847e5278
Expectations commit: d0dd3ded92f6305fc75b038cb6dd35d39e12c18f

## Summary for the owner

Five file formats let a physician write a source plan, synthetic patients and expected outcomes **before** any PPL exists, and let a tool later tie them to a program without touching the predictions.

- The physician writes two things by hand: the patients and the expected outcomes, with a reason and a source reference for each. A tool calculates every fingerprint.
- The first set of predictions is locked and never replaced. Later changes are separate files, labelled by whether they came before or after the first result.
- Files, not a promise, keep expectations away from the engine. The case file has no place for an expected answer, and a file containing one is refused.
- Every outcome the pack requires can be read from the engine as it is today. One class, an engine crash, is a report category and cannot be predicted.
- One decision is proposed for you: D-AV-03, the physical formats (§ 12). It gates AV-B5, not this review.

The worked example is an **agent dry run** with an invented plan. It shows that the formats work, not that a physician finds them usable.

## Given → produced

**Given:** accepted A0 ([AV-A0.md](AV-A0.md)), [SPEC.md](../SPEC.md) §§ 4.4, 6.1–6.10, the existing library at `6a7be52` (unchanged since).

**Produced:**

| Path | Content |
|---|---|
| [AV-A3/schemas.json](AV-A3/schemas.json) | Proposed structure of all formats (JSON Schema 2020-12) |
| [AV-A3/worked/](AV-A3/worked/) | Complete submission: source, manifest, cases, drafts, baseline, revisions, programs, bindings, history, disclosures |
| [AV-A3/outcomes/](AV-A3/outcomes/) | One example per remaining outcome class, and what the engine returned |
| [AV-A3/invalid/](AV-A3/invalid/) | 36 invalid documents over a small valid context |
| [AV-A3/examples.json](AV-A3/examples.json) | Which documents must be accepted, and the exact refusal of each invalid one |
| [AV-A3/check-formats.py](AV-A3/check-formats.py), [AV-A3/probe-outcomes.cjs](AV-A3/probe-outcomes.cjs) | Evidence helpers |
| [AV-A3/expectations.md](AV-A3/expectations.md) | Predictions committed before validation and execution |

**On "No code".** The two helpers follow the AV-A0 precedent. They validate this slice's examples and show that outputs are readable. They are not the importer (AV-B5), executor (AV-B6) or comparator (AV-B7), are not imported by anything, and define no contract. The contract is the schemas plus this document.

## Authority and decisions

Relied on: SPEC §§ 4.4 and 6; `OD-5`; R-TEST-1, 2, 4, 5, 8; R-IND-1, 4, 5. No approved `D-AV-*` was needed.
Proposed: **D-AV-03** (status `proposed`; gates the start of AV-B5). The unreviewed AV-A5a submission was not relied on.

## 1. Existing capabilities

| Existing structure | Where | Used here |
|---|---|---|
| Scenario fields: snapshot, context, records, retractions, coverage, failures, rejectedItems | `libs/pathway-language/try/README.md`, `src/try/try-ppl.ts` | **Reused unchanged** as a case's `input`. No new evidence model |
| Snapshot statement member names | `src/s6/gaps.ts` `FORMATS` | Reused as the closed member list |
| Request → validate → convert → next snapshot → reevaluate | `try:ppl request` / `respond` | **Reused** for assessment cases. The case holds only the author's part: query, answer, actor, next snapshot statements |
| Decision, evidence, disposition, unresolved components, marker, diagnostics | `src/execute/types.ts`, `src/recommendation.ts`, compiler | Field names and values reused in `expected` |
| Need existence and deferral | `experimentalQueryNeed` (`src/need.ts`) | Kind and unresolved bindings reused. The Need **key** is not: it is program-derived |
| RFC 8785 + SHA-256 | library identity code | Reused for fingerprints |
| EA fixture `expected` | [inventory](AV-A0/inventory-expectations.md) | Vocabulary source only |
| PPL-xx examples | [inventory](AV-A0/inventory-expectations.md) | **Not reusable** as a format: they hold program, inputs and expectations in one file |

**G20: an existing `expected` field is not proof.** Three kinds are never compared with engine output: `diagnostics`, `outcome` and `preview` in EA-051a/b; `equalPayload` in the CAN fixtures under Jest; and `needs.obligations`. Consequences:

- No expectation here is copied from a fixture as if verified. Every outcome class was observed on an existing result (§ 7).
- **`obligations` is not an expectation member.** The engine produces none, so nothing could check it.
- An author's expectation that cannot be read is written as `unsupported` and retained. It is not dropped.

**New representations needed:** source manifest, case collection wrapper, commitment, revision, binding, configuration, history, disclosure. Nothing equivalent exists.

## 2. Rules shared by all formats

| Topic | Rule |
|---|---|
| Serialization | Strict JSON, UTF-8. A repeated member name refuses the file |
| Version | `formatVersion`, `ppl-av-<format>/<n>`. An unknown version is refused. Any change of meaning or members is a new `<n>`; old files are never rewritten |
| Unknown fields | Refused at every level, including inside records and snapshot statements. The one open part is a record's **values**, which stay lenient so that a malformed value can be tested (§ 4) |
| Author-chosen IDs | Start with a letter; letters, digits, `.`, `_`, `-`, `:`. Never a list position. A 64-digit hexadecimal run is refused, because it is a generated ID |
| Fingerprint | `{"scheme": S, "sha256": H}` |
| Fingerprint of a JSON document | `H = SHA-256(RFC 8785({"scheme": S, "content": P}))`. `P` is the whole document unless § 3 says otherwise. `S` is the `formatVersion` |
| Fingerprint of a source file or program | `H` = SHA-256 of the exact bytes (`ppl-av-source-bytes/1`, `ppl-av-program-bytes/1`) |
| Self-reference | A document never contains its own fingerprint. A tool computes it; the lock, binding or next revision records it |

### Validation stages

| Stage | Reads | Can show | Cannot show |
|---|---|---|---|
| **1. structural** | One document and its schema | Members, types, allowed values | Uniqueness across a list, truth, time, authorship |
| **2. in-document** | One document | Unique IDs, one kind per target, mapping rules, unbroken history chain | Whether the things named exist |
| **3. cross-document** | The documents it references; from the binding on, also the program | Fingerprints agree, case and declaration IDs exist | Which came first |
| **4. history** | The history and git | Recorded order, one baseline, revision category | That no earlier unrecorded draft existed |

**JSON Schema covers stage 1 only.** It proves nothing about chronology, authenticity or agreement between documents. No stage authenticates a person.

## 3. The five formats

Exact members and types: `$defs` in [schemas.json](AV-A3/schemas.json). Optional members are marked *opt*.

### 3.1 Source attachment manifest: `ppl-av-source-manifest/1`

- **Purpose.** Identify the exact plan document and give stable names to the passages cited. The document is kept as evidence and is **never parsed** for rules or expected outcomes.
- **Created by.** Author supplies author, date and citations; a tool fills file name, media type and fingerprint.

| Member | Type |
|---|---|
| `attachment` | `fileName`, `mediaType`, `fingerprint` (exact bytes) |
| `author` | text |
| `date` | `YYYY-MM-DD`; information only, never ordering evidence |
| `citations[]` | `citationId`; `locator` {`kind`: lines, page, section or whole; `value`}; `quote` *opt* |

- **Identity.** Its fingerprint. A changed plan is a new attachment and manifest.
- **Fingerprint inputs.** Whole manifest, so a changed citation is visible. **Excluded:** nothing.
- **Validation boundary.** Stage 3 checks the attachment bytes. Nothing checks that a quote or locator is right: a tool must not interpret the source.
- **One attachment per submission** in version 1.
- **Valid:** [source-manifest.json](AV-A3/worked/source-manifest.json). **Invalid:** a manifest whose fingerprint does not match the file is `X-SOURCE`; two equal citation IDs are `F-DUP-CITATION` (rules defined; no example document).

### 3.2 Synthetic case collection: `ppl-av-cases/1`

- **Purpose.** The only author file from which executor inputs are taken.
- **Created by.** Author, or a form that writes this file.

| Member | Type |
|---|---|
| `syntheticData` | must be `true`: the author's declaration. It cannot detect real data |
| `cases[].caseId` | author-chosen, unique |
| `cases[].description` *opt* | text for people |
| `cases[].compileMode` | `normal` or `preview` |
| `cases[].input` | the seven scenario fields of § 1: `snapshot`; `context` {subject, episode, encounter}; `records` (with revisions); `retractions`; `coverage`; `failures`; `rejectedItems` |
| `cases[].assessment` *opt* | `query`, `requestId`, `responseId`, `answer`, `actor` {actorId, grants}, `nextSnapshot` {snapshot, coverage, failures, rejectedItems}. `normal` mode only |

**Assessment.** The tool issues the request from the first evaluation, validates the answer, converts it to a record, forms the next snapshot and reevaluates. Expectations for that case refer to the **last** evaluation. An answer that is not offered is never recorded. One answer per case. `assessment.query` is the declaration's own ID, because mappings never reach the executor. This is the only place where a case names something in the program, so an assessment case written before authorship fixes that query's ID in advance.

**No clock or time field exists.** The evaluator has none.

**Three kinds of bad input**, kept apart:

| Situation | Result | Example |
|---|---|---|
| Unknown member, duplicate or positional ID, wrong version | The **file** is refused before any case runs | `case-with-clock` |
| A required input list is absent, or has the wrong type | That **case** is `invalid-case`; the others run | `snapshot-incomplete` |
| Complete, but the engine refuses the context or snapshot | That case is `configuration-error` | `visit-malformed` |
| Complete, but a clinical value is unreadable | Not an error: normal evaluation gives Unknown {Invalid} | `step-malformed-answer` |

- **Fingerprints.** *Case input* (`ppl-av-case-input/1`): `compileMode`, `input`, `assessment`. **Excluded:** `caseId` and `description`. *Collection* (`ppl-av-case-collection/1`): format version and the (case ID, case input fingerprint) pairs sorted by ID. Reordering changes nothing. Renaming a case changes the collection, not the case input.
- **Valid:** [cases.json](AV-A3/worked/cases.json). **Invalid:** N1–N3, N11, N18.

### 3.3 Prediction commitment (stage 1): `ppl-av-predictions/1`

- **Purpose.** What the author expects, made and validated with no program.
- **Created by.** Author. A tool may fill the two reference fingerprints. It must not fill, suggest or correct an expected value.

| Member | Type |
|---|---|
| `commitmentId` | author- or tool-chosen name |
| `designation` | `draft` or `baseline` |
| `predecessor` | null, or {`commitmentId`, `fingerprint`} |
| `author` | text |
| `provenance` | `author-before-execution` or `generated-from-actual`. A baseline must have the first |
| `source`, `cases` | `file`, and `fingerprint` (*opt* in a draft, required in a baseline) |
| `expectations[]` | `caseId`, `targetId`, `kind`, `scope` *opt*, `expected`, `cites[]`, `rationale` |

`targetId` is the name the author intends to give a declaration, or any other name to be mapped later. § 4 lists kinds and scopes. An `unsupported` item has `described` text in place of `expected`.

**Forbidden, and refused at stage 1:** program, program fingerprint, compiled package, actual result, generated identifier. There is no member that could hold one, and a generated ID used as a target ID is refused by pattern (AVC-C01).

**How it is validated without a program.** Stages 1–2 read the commitment. Stage 3 reads the source manifest and cases. The checker's function for this takes no program argument, and `check --stage-1` opens no program, binding, configuration or history file. A misspelled *target* cannot be found yet, because nothing declares it. It appears at binding as `missing target`.

**Lock evidence** is outside the document, in the history (§ 6): a commitment cannot contain proof of its own time. A timestamp is not an accepted evidence type.

- **Fingerprint inputs.** The whole document, including rationale. **Excluded:** nothing.
- **Valid:** [baseline](AV-A3/worked/predictions.baseline.json), [draft 1](AV-A3/worked/predictions.draft-1.json) (no fingerprints, as first typed). **Invalid:** N4–N7, N10, N15–N17, N19–N21.

### 3.4 Submission binding (stage 2): `ppl-av-binding/1`

- **Purpose.** State exactly which source, cases, predictions, program and configuration belong together, before execution.
- **Created by.** Tool; the author writes explicit mappings and approves.

| Member | Type |
|---|---|
| `bindingId`, `revision`, `predecessor` | revision 1 has predecessor null |
| `change` | `kind`: initial, source-revision, case-correction, prediction-revision, program-correction, mapping-change, configuration-change; `reason` |
| `source` | fingerprints of attachment and manifest |
| `cases` | collection fingerprint, and one fingerprint per case |
| `program` | `packageId`, `revision`, `fingerprint` |
| `configuration` | fingerprint |
| `tracks.original.baseline` | the baseline fingerprint, always present, never another prediction set |
| `tracks.revised` | null, or the ordered revision fingerprints |
| `targets[]` | `targetId`, `outcome`, and `method`, `declarationId`, `mappedBy`, `reason` as applicable |
| `approvedBy` | author |

`method` is `direct` (IDs exactly equal) or `explicit` (author-written, with name and reason). There is no third method, so no similarity, label or AI mapping can be recorded. A tool may show the names that do not match; it may not propose which goes with which. Every target of the bound prediction sets must be listed.

A binding contains **no expected value**. It points to predictions by fingerprint, so changing one breaks the binding.

- **Fingerprint inputs.** Whole document. **Excluded:** nothing.
- **Validation boundary.** Stages 1–3. Only here is a program first read. Whether a mapping is clinically right is the author's judgment.
- **Valid:** [binding 1](AV-A3/worked/binding-1.json), [binding 2](AV-A3/worked/binding-2.json). **Invalid:** N8, N9, N22–N24.

### 3.5 Execution configuration: `ppl-av-configuration/1`

- **Purpose.** Everything besides program and cases that could change a run.
- **Created by.** Tool or operator. The author never edits it.

| Member | Type |
|---|---|
| `compiler`, `evaluator` | `package`, `version`, `gitSha` |
| `languageVersion`, `capabilityProfileVersion` | `ppl-1`, `ppl-core-v0` |
| `compileModes` | modes this run admits. Each case names its own mode |
| `limits` | `maxCases`, `maxCaseInputBytes`, `caseTimeoutMs`, `totalTimeoutMs`, `maxMemoryMiB`: positive integer or **null = not set** |
| `reportOnly` *opt* | `label`, `notes` |

- **Execution-affecting or report-only.** Everything except `reportOnly` can change whether or how a case runs, so it is fingerprinted. A label cannot, so it is excluded, and editing it does not make a result stale.
- **Unresolved on purpose.** Limit **values** are null here. They belong to D-AV-04 and later slices. What happens when a limit is hit is for AV-A4.
- **Must not** name the expectations, binding or source: that would lead the executor to them (N11).
- **Validation boundary.** The schema cannot confirm that the running engine is the one named. The executor must (AV-B6).
- **Valid:** [configuration.json](AV-A3/worked/configuration.json). **Invalid:** `configuration-naming-expectations`.

### 3.6 Supporting records

Metadata that arises after the lock is kept out of the commitment, so the commitment stays program-free.

| Format | Purpose | Main members |
|---|---|---|
| `ppl-av-prediction-revision/1` | A category B or C change | `revisionId`, `predecessor`, `category`, `reasonKind`, `reason`, `provenance`, `appliesTo` {program, cases, binding}, `resultsObserved`, `originalEligible` (always `false`), `expectations`, `withdrawals` |
| `ppl-av-history/1` | Append-only list of events; each entry holds the fingerprint of the one before | `seq`, `event`, `subject`, `note`, `recordedBy`, `evidence`, `previousEntry` |
| `ppl-av-independence/1` | Author disclosure or facilitator record | author: five yes/no answers matching the Q₀ list, results seen, assistance, prior exposure; facilitator: whether the lock came before program work (`yes`, `no`, `not-observed`) |

## 4. Expected-outcome vocabulary

| Target | `kind` | `expected` members | Scopes besides `exact` | Read from |
|---|---|---|---|---|
| Compilation (`case:compile`) | `compile` | `outcome`: Compiled, PreviewPackage, CompileFailure; `codes` | `outcome-only` | compile result |
| Execution class (`case:execution`) | `execution` | `class`: evaluated, response-not-recorded, invalid-case, configuration-error | — | runner result |
| Finding | `finding` | `status`; `urgency` where declared | `value-only` | output |
| Predicate / Decision | `predicate` | `decision` | `value-only` | output |
| Evidence query and its Need | `query` | `evidence` {status, value or causes}; `need` {kind, unresolvedBindings} | `evidence-only`, `need-only` | output; `experimentalQueryNeed` |
| Recommendation | `recommendation` | `disposition` {value, reason, qualifications}; `unresolvedComponents` | `disposition-and-reason`, `disposition-only` | output |
| Preview marker | on finding, predicate, query, recommendation | `marker` {holes} | — | preview output |
| Cannot be stated | `unsupported` | none; `described` text | — | nothing |

- The scope decides which members are present. A member outside the scope is refused, so an ignored expectation cannot look like a checked one (N19).
- Evidence and Need are **one** target. SPEC § 6.8 refuses two targets for one declaration, so separate targets would be impossible to bind.
- Not targets: evidence item IDs, traces, locations, Need keys, request fingerprints. They are generated.

### Situations that must stay distinct

| Situation | How the formats show it |
|---|---|
| Correctly predicted Unknown | An expectation with value Unknown and its causes. An ordinary expectation, not an absence |
| Missing prediction | A declaration with no `targets` entry. Nothing in the predictions; AV-A4 lists it as `untested` |
| Unsupported comparison | `kind: unsupported` in the predictions, `unsupported comparison` in the binding |
| Missing target | An ordinary expectation, with `missing target` in the binding |
| Invalid input | The file is refused, or the case is `invalid-case` |
| Genuine mismatch | Expectation and actual both exist and differ, for example `rash-present/leaflet` in run 1. Named by AV-A4, never by the author |
| Execution failure | A class of the run: `configuration-error`, or engine defect |

This slice defines no comparison algorithm, verdict or score.

## 5. Keeping expectations away from the engine

1. **No place for one.** In `cases` every object is closed. Schema excerpt (`$defs/case`):

   ```json
   {"additionalProperties": false, "required": ["caseId", "compileMode", "input"],
    "properties": {"caseId": {}, "description": {}, "compileMode": {}, "input": {}, "assessment": {}}}
   ```

   `expected` beside the input is refused at `/cases/0/expected`, and inside a record at `/cases/0/input/records/0/expected` (N3).
2. **What the executor receives.** Program bytes, configuration, and per case `caseId`, `compileMode`, `input`, `assessment`. It never receives `description`, which is free text and could state the answer.
3. **A combined convenience file** is allowed only as an importer input: `{"sourceManifest": …, "cases": …, "predictions": …}`. The importer, before anything runs: (a) reads it strictly; (b) takes the three members as three documents and refuses any other member; (c) validates each on its own; (d) computes each fingerprint; (e) stores three files; (f) passes only `cases` on. The parts have the same fingerprints as if written separately (checked; § 10). The combined form is never locked, bound or executed.

## 6. Prediction independence and revisions

The policy is SPEC § 6.10. Nothing here changes it or adds a score.

### 6.1 Worked chronology

[history.json](AV-A3/worked/history.json); each entry names the real commit holding the document.

| # | Event | Document | Category | Commit |
|---|---|---|---|---|
| 1 | Draft 1: would give the leaflet although the reading check is missing | `predictions.draft-1.json` | Draft | `d0dd3de` |
| 2 | Draft 2: corrected; lacks one case | `predictions.draft-2.json` | Draft | `d0dd3de` |
| 3 | Baseline designated and locked | `predictions.baseline.json` | **A** | `d0dd3de` |
| 4 | First PPL authorship (Q₀) | `program-1.json` | — | `1472a96` |
| 5 | Prediction corrected before any run | `revision-b1.json` | **B** | `da27b4d` |
| 6 | Binding 1 | `binding-1.json` | — | `da27b4d` |
| 7–8 | First execution, results read (X₀) | `run-1.txt` | — | `fe01d36` |
| 9 | Wrong cause corrected | `revision-c1.json` | **C**, expectation correction | `7f52e28` |
| 10 | Line 8 read differently; one item withdrawn | `revision-c2.json` | **C**, changed interpretation | `7f52e28` |
| 11–12 | Program 2, binding 2 | `program-2.json`, `binding-2.json` | — | `7f52e28` |
| 13–14 | Second execution, results read | `run-2.txt` | — | `0a8d65e` |

**What the original record shows after all of this**, baseline items only:

| Baseline item | Run 1 | Run 2 | What later files say |
|---|---|---|---|
| `rash-present/leaflet` | different | same | Program 1 was wrong. Run 1 is kept |
| `rash-other-visit/leaflet` | different | different | Revised in C2; the original still differs |
| `reading-check-not-done/leaflet` | different | different | Revised in B1; the original still differs |
| `step-not-recorded/q.veltry-step` | different | different | Revised in C1; the original still differs |
| `all-met/f.reading-check-done` | no output | no output | `missing target` in both bindings |
| `all-met/repeat-reading-check` | unsupported | unsupported | Withdrawn in C2 from the revised set only |

All revised items agree with run 2, and the original record does not move. The baseline file and fingerprint are unchanged since `d0dd3de`. Both bindings carry it, and there is no member through which a revision could replace it. No ratio is given: measures belong to AV-A4.

### 6.2 What each kind of change looks like

| Change | Representation | Link to predecessor | Example |
|---|---|---|---|
| Expectation correction | Revision, `reasonKind: expectation-correction` | `predecessor` | `revision-b1`, `revision-c1` |
| Changed interpretation of the same source | Revision, `changed-interpretation` | `predecessor` | `revision-c2` |
| Changed source document | New attachment and manifest; binding `source-revision`; history `source-revised` | binding `predecessor` | Rule only |
| Case correction | New collection; binding `case-correction`. Per-case fingerprints show which cases changed | binding `predecessor` | [binding 3](AV-A3/worked/variants/binding-3.case-correction.json): only `step-denied` changes |
| Program correction | New program revision; binding `program-correction` | binding `predecessor` | `binding-2` |
| Mapping change | Binding `mapping-change`; earlier results stale | binding `predecessor` | [mapping 1](AV-A3/worked/variants/mapping-1.json) → [mapping 2](AV-A3/worked/variants/mapping-2.json) |
| Configuration change | Binding `configuration-change` | binding `predecessor` | Rule only |
| Withdrawn item | `withdrawals[]` with a reason; the baseline item remains | revision `predecessor` | `revision-c2` |
| Unsupported item | `kind: unsupported` from the start | — | `repeat-reading-check` |
| Repeated execution | Second `executed` entry under the same binding; must give identical results | — | Rule only; AV-A4 |
| Report revision | Not an input format | — | AV-A4, AV-B8 |

Binding 3 and the mapping pair illustrate formats and were not executed.

A change **after the lock but before Q₀** is not named in SPEC § 6.10. These formats place it in category B, because the baseline is already fixed (see *Judgments to challenge*).

### 6.3 Independence evidence

| Evidence | Status given | Why |
|---|---|---|
| Git order + clean disclosure + facilitator `yes` | `verified` | Everything agrees |
| Same, no facilitator present | `verified` | SPEC requires the record only where a facilitator was present |
| Disclosure: a draft program existed earlier | `not-independent` | The disclosure outweighs correct git order |
| Facilitator `not-observed` | `unverified` | Incomplete |
| No author disclosure | `unverified` | Incomplete |
| History without git evidence | `unverified` | A file its own holder can rewrite proves no order |

**Limits.** Git orders what was recorded. It cannot show a draft kept elsewhere, and a branch owner can rewrite unpublished commits, so the lock should be pushed. The history chain detects a partial edit, not a complete rewrite. The checker tests that the *first recorded program path* is absent at the lock; it does not search the repository for other programs of the same source. A reviewer must. Names in disclosures are statements, not authentication.

`verified` in the table is the format's result for fictional statements. **This dry run is not independent:** one agent wrote the plan, predictions and programs, and planned the disagreements.

## 7. Coverage of outcome classes

Predicted before execution, then read from the existing engine: [run-1.txt](AV-A3/worked/run-1.txt), [run-2.txt](AV-A3/worked/run-2.txt), [observed.txt](AV-A3/outcomes/observed.txt).

| Outcome class | Example (case / target) | Observed as predicted |
|---|---|---|
| Known true | `all-met/f.veltry-step` | yes |
| Known false | `step-denied/f.veltry-step`; evidence Known false: `step-corrected/q.veltry-step` | yes |
| Unknown: Missing | `step-not-recorded/f.veltry-step` | yes |
| Unknown: Conflicting | `step-conflicting` | yes |
| Unknown: Unavailable | `step-source-failed` | yes |
| Unknown: Invalid | `step-malformed-answer` | yes |
| Unknown: Inadmissible | `step-other-visit` | yes |
| Unknown: InsufficientEvidence | `step-indeterminate` | yes |
| Predicate true/false/unknown | `outcomes/predictions.predicate.json` (false, Conflicting) | yes |
| Recommendation NotApplicable | `step-denied/leaflet` | yes |
| Proposed | `all-met/leaflet` | yes |
| Withheld + reason | `rash-present/leaflet` | yes, program 2 |
| Unresolved + components | `reading-check-missing/leaflet` [prerequisites] | yes |
| Need present | `reading-check-missing/q.reading-check` | yes |
| Need deferred | `visit-unknown/q.veltry-step` [encounter] | yes |
| Need absent | `step-corrected/q.veltry-step` | yes |
| Provider answer used | `step-answered` | yes |
| Authoring-hole marker | `unfinished-rule-preview/f.both`, `/q.alt` | yes |
| Invalid program | `refused-program`, `unfinished-rule-normal` | yes |
| Invalid case input | `snapshot-incomplete` | yes |
| Configuration error | `visit-malformed` | yes |
| Engine defect (exit 70) | Illustration below | **not observed, not provoked** |

**Engine defect** is a class of the *run*, not an admissible expected value. If it could be predicted, a crash could be reported as agreement (N20). Illustration of how it relates to a prediction: the author expects `all-met/leaflet` Proposed; the runner exits 70; there is no actual value. AV-A4 decides the report line; the expectation stays, and it is never a match.

**Stop condition not met.** Every target that SPEC § 6.3–6.4 requires is readable in at least one mode. One by-design limit: a Need is not produced for a preview package, so an expected Need in a preview case is refused (N17).

## 8. SPEC § 6.8, row by row

| Situation | Disposition in these formats | Stage | Evidence |
|---|---|---|---|
| Direct match | `bound`, `method: direct`, IDs equal | 2, 3 | `f.veltry-step` |
| Explicit mapping | `bound`, `method: explicit`, with `mappedBy`, `reason` | 1, 3 | `leaflet` → `r.walking-leaflet` |
| Target with no declaration and no mapping | `missing target` with a reason; expectation retained | 3 | `f.reading-check-done` |
| One target → several declarations | Refused `F-MAP-AMBIGUOUS` | 2 | N22 |
| Two mappings for one target, or two targets → one declaration | Refused `F-MAP-DUPLICATE` | 2 | N22 (second form) |
| Expectation for a case not in C | Refused `X-CASE-UNKNOWN`, already at the commitment | 3 | N16 |
| Expectation whose target produces no output | Not known at binding. Target is `bound`; AV-A4 reports `missing output`, never a pass | after execution | Rule only |
| Declaration with no expectation | Nothing to bind. Derived from program minus `targets`: `untested` | after binding | `p.veltry-step` in the worked binding |
| Program, case or source fingerprint differs | Refused `X-PROGRAM-STALE`, `X-CASE-STALE`, `X-SOURCE`; results `incompatible` | 3 | N24 (program form) |
| Prediction fingerprint differs | Refused `X-PREDICTION-ALTERED` | 3 | N8 |
| Target kind not supported | `unsupported comparison`; retained | 3 | `repeat-reading-check` |
| Declared Recommendation with no bound expectation | Derived like `untested`; AV-A4 marks it `incomplete` | after binding | Rule only |

Added beyond that table: a mapping to a declaration of another kind (`X-KIND`), to an unknown declaration (`X-DECLARATION-UNKNOWN`), a stale configuration (`X-CONFIGURATION-STALE`), and a target left out (`X-TARGET-SET`, N23) are refused.

## 9. Invalid documents

Most are an accepted document from [invalid/context](AV-A3/invalid/context/) with the one fault named; the history documents are short sequences over the same accepted documents, and `prediction-duplicate-member` is a fragment. All 36 refusals were predicted, with stage, code and location, before the first check.

| ID | Document(s) in `invalid/` | Rule violated | Stage |
|---|---|---|---|
| N1 | `case-duplicate-id` | Case IDs are unique | in-document |
| N2 | `case-positional-id`, `prediction-by-index` | IDs are author-chosen names, never positions | structural |
| N3 | `case-with-expectation`, `case-record-with-expectation` | No expected outcome in a case | structural |
| N4 | `prediction-unknown-kind` | Closed list of target kinds | structural |
| N5 | `prediction-without-provenance` | Provenance is required | structural |
| N6 | `prediction-with-program-fingerprint` | A commitment is program-free | structural |
| N7 | `prediction-with-actual-result`, `prediction-with-generated-id` | No actual result or generated ID | structural |
| N8 | `binding-with-expected-value`; `binding-to-altered-prediction` | A binding never changes a prediction | structural; cross-document |
| N9 | `binding-similarity-mapping`; `binding-label-as-direct` | Exact ID or author-written mapping only | structural; in-document |
| N10 | `prediction-duplicate-target` | One expectation per case and target | in-document |
| N11 | `case-with-clock`, `configuration-naming-expectations` | No unknown executable field | structural |
| N12 | `history-invalid-predecessor` | A revision follows a recorded prediction | history |
| N13 | `history-second-baseline`, `history-baseline-edited-after-lock` | One baseline, never replaced | history |
| N14 | `revision-claims-original`; `history-late-baseline`, `history-category-understated` | Post-authorship is never original | structural; history |
| N15 | `baseline-generated-from-actual` | Generated predictions are not independent | structural |
| N16 | `prediction-unknown-case` | The case exists | cross-document |
| N17 | `prediction-need-in-preview` | Preview yields no Need | cross-document |
| N18 | `case-not-declared-synthetic` | Synthetic declaration is required | structural |
| N19 | `prediction-causes-under-value-only` | No member outside the scope | structural |
| N20 | `prediction-of-engine-defect` | A crash cannot be expected | structural |
| N21 | `prediction-duplicate-member` | No repeated JSON member | structural (reader) |
| N22 | `binding-ambiguous-target`, `binding-two-targets-one-declaration` | Mapping is one-to-one | in-document |
| N23 | `binding-dropped-target` | No target silently omitted | cross-document |
| N24 | `binding-stale-program` | Bound program is the given one | cross-document |
| N25 | `history-rewritten-entry` | History is append-only | in-document |
| N26 | `history-timestamp-as-evidence` | A timestamp is not ordering evidence | structural |

**What these do not show.** N15 catches a document that *says* it was generated. An author who copies results and writes `author-before-execution` is not caught by any schema; only history, disclosure and facilitator records bear on that. N14 likewise depends on the history being recorded truthfully.

## 10. A complete submission, as the physician sees it

Fictional: "veltry step", its leaflet and the clinic do not exist.

**1. The plan** ([veltry-plan.txt](AV-A3/worked/veltry-plan.txt)), written in the physician's own way. Two of its sentences:

> If nobody has recorded an answer in the current visit, it is not known. Do not treat a missing answer as "no". (line 7)
> Do not give the leaflet when a paper rash is documented for the patient. (line 13)

**2. Synthetic patients**, one line each, plus the records behind them:

| Name the physician chose | Patient |
|---|---|
| `all-met` | Step documented, reading check done, rash denied |
| `step-denied` | Asked about step, denied |
| `rash-present` | As `all-met`, with a paper rash this visit |
| `rash-other-visit` | As `all-met`, rash recorded at another visit only |
| `reading-check-missing` | As `all-met`, reading check not recorded |
| `reading-check-not-done` | As `all-met`, reading check recorded as not done |
| `step-not-recorded` | Nobody recorded an answer about step |
| `step-answered` | Then the clinician answers "affirmed" |

**3. Expected outcomes, with reasons**, before writing PPL (excerpt):

| Patient | About | I expect | Because | Plan |
|---|---|---|---|---|
| `all-met` | leaflet | Proposed | Finding, reading check, no rash | 11–13 |
| `rash-present` | leaflet | Withheld | Rash is documented | 13 |
| `reading-check-missing` | leaflet | Unresolved: prerequisites | Not recorded, do not decide | 14 |
| `step-not-recorded` | veltry step | Unknown: Missing | A missing answer is not a no | 7 |
| `all-met` | repeat check in 14 days | *cannot be stated* | The plan asks for it | 20 |

**4. Lock.** The physician marks the set as the baseline and signs a short disclosure. A tool computes the fingerprint and records the commit.

**5. Program and matching.** After writing PPL, the physician matches one name: *leaflet* is `r.walking-leaflet`. Names already equal need nothing. `f.reading-check-done` has no counterpart and stays visible as missing.

**6. Actual results** come from the engine into separate records. The physician never types them.

| Who | Supplies |
|---|---|
| Physician | Plan; patients; expected outcomes, reasons, plan lines; choice of baseline; explicit mappings; reasons for revisions; disclosure |
| Tool | Fingerprints; structure checks; list of unmatched names; binding assembly; configuration; history entries |
| Engine | Actual results only |
| Nobody automatically | Expected values, clinical meaning, mapping suggestions |

**Authoring burden that remains.** By hand, a patient needs about 15 fields per record, plus coverage statements ("this source was completely read") that a clinician would not think of. The expected-outcome words (`Withheld`, `EXCLUSION_ESTABLISHED`) must be learned; `disposition-only` avoids the reason codes. JSON is a storage format here. A form that writes these files is a natural later step; designing one is outside this slice.

## 11. Claims by evidence class

| Claim | Class (SPEC § 5) | Label | Evidence |
|---|---|---|---|
| Existing results contain every required target | E2 | [code] | `probe-outcomes.cjs outcomes`, `worked-1`, `worked-2` |
| Fields named in G20 are never compared | E2, by A0 | [code] | [AV-A0.md](AV-A0.md) G20; not re-measured |
| The schemas accept and refuse as specified | E2 for these examples | [proposed] | `check-formats.py check` |
| The checker's structural verdicts are not peculiar to it | E2 | [code] | `jsonschema` 4.10.3 agrees on 71/71 |
| Fingerprint rule matches the library's canonicalization | E2, six documents | [code] | `probe-outcomes.cjs fingerprints` |
| Formats preserve SPEC § 6.10 | E1 | [contract] | § 6, N12–N15 |
| A physician can use the formats | E5 | [unknown] | None. Not claimed |

## 12. Owner decision D-AV-03 (proposed)

**Question.** In what physical form are cases, predictions and bindings stored? The independence guarantees are already fixed by SPEC and are not part of the question.

**Recommendation.** Separate, versioned JSON files as in § 3, structure stated in JSON Schema, order proven by git commits, and the history file as a readable index.

| | **1. Separate JSON files + git (recommended)** | 2. One combined file, split on import | 3. Spreadsheet, CSV or YAML | 4. Markdown worksheet | 5. JSON files + history file only, no git |
|---|---|---|---|---|---|
| Authoring burden | High by hand; low through a form | High by hand; one file to send | Lowest for the outcome table; poor for nested patient records | Pleasant to read; strict layout needed | As 1 |
| Validation | Simple, standard schemas | As 1, plus the splitter | Needs a converter with typing rules (dates, `no` as false) | Needs a new parser | As 1 |
| Portability | Any language | As 1 | Tools differ on save | Low | As 1 |
| Versions and migration | A version per file; formats change independently | Any change touches the whole | No natural place for a version | Hard to migrate | As 1 |
| Author / executor separation | Physical: the executor gets another file | Depends on the splitter | Possible with separate sheets; easy to break | Weak | As 1 |
| Import-only UI | Upload files, or a form writes them | Upload one file | Upload plus conversion | Upload plus parsing | Needs its own append-only store |
| Order evidence | Strong once pushed | As 1 | As 1 if committed | As 1 if committed | `unverified` under § 6.3 |

**Compatible with 1 later, without a new decision about the guarantees:** 2 as an import convenience (§ 5), and a spreadsheet or form that *exports* these files.

**What would change the recommendation.** If the trial's physician cannot use git even through a facilitator, order evidence needs an append-only store held by someone other than the author. If hand-writing patients proves impractical, a form is needed before the trial. The stored format would stay.

**Costs of choosing 1.** Someone must commit and push the lock for the author. A stored format is hard to change once trial data exists, so `/1` should be treated as provisional until AV-B5.

**What approval covers:** file separation, JSON, JSON Schema, git as primary order evidence. **Not:** comparison rules (AV-A4), limit values, any UI.

## Acceptance accounting

| Case | Expected | Evidence | Status |
|---|---|---|---|
| AVC-P03 | Every § 6.4 class has a worked example; an expectation cannot be put in the case file | §§ 5, 7; N3 | pass. Engine defect is illustrated, not observed |
| AVC-C01 | Commitment valid and fingerprinted with nothing program-derived present or required | § 3.3; baseline committed at `d0dd3de`, program at `1472a96`; `check --stage-1` 39/39; N6, N7 | pass |
| AVC-C31 | Formats express § 6.10 in full, with an example per category | § 6; `worked/` | pass |

## Controls and faults

Fault injection does not apply to a specification slice. Invalid documents are the negative controls (§ 9). The accepted context documents show that a refusal comes from the fault and not from the surrounding content.

**Deviations and additions after the expectations commit**, all recorded in commits:

- No committed prediction failed, and none was edited.
- `check-formats.py`: the author's "results seen before lock" was ignored at first. It now also gives `not-independent`. No example exercises that member.
- The predicate example, the case-correction and mapping examples were added later. Each was committed before being run.

## Verification

Node v20.20.0. From the repository root, with `P=docs/superpowers/records/pathway-language/authoring-validation`:

```bash
npm ci --prefix libs/pathway-language && npm run build --prefix libs/pathway-language
python3 $P/artifacts/AV-A3/check-formats.py check            # 85/85
python3 $P/artifacts/AV-A3/check-formats.py check --stage-1  # 39/39, no program read
python3 $P/artifacts/AV-A3/check-formats.py cross            # 71/71; needs the jsonschema package
node $P/artifacts/AV-A3/probe-outcomes.cjs worked-1          # all as predicted
node $P/artifacts/AV-A3/probe-outcomes.cjs worked-2          # all as predicted
node $P/artifacts/AV-A3/probe-outcomes.cjs outcomes          # all as predicted
node $P/artifacts/AV-A3/probe-outcomes.cjs fingerprints      # 6/6
python3 $P/check-pack.py; python3 $P/check-pack.py --base 4524c7cc2901bcb0ba9fcadd4e28c031847e5278
git diff --check
```

`check-formats.py check` needs full git history, because the worked chronology names commits.

**Not run:** the library's test suite, typecheck and lint (no library file changed); any run by a physician.

## Remaining work and handoff

**Limitations and gaps**

1. Follow-up timing, due dates, doses and other content the engine has no output for can only be `unsupported`.
2. `obligations` cannot be expected (G20).
3. Needs cannot be expected in preview.
4. One provider answer per case; one source document per submission.
5. Limit values are unset (D-AV-04).
6. An assessment case must name the query's declaration ID in advance (§ 3.2).
7. `urgency` and `qualifications` are in the vocabulary. No example has a declared urgency or a nonempty qualification list.
8. Rules without an example document: source revision, configuration change, stale case, source and configuration, repeated execution, and kind or unknown-declaration mapping.
9. No author-usability evidence.

**Judgments to challenge**

1. A change after the lock and before Q₀ is placed in category B, although SPEC § 6.10 does not name it.
2. Engine defect cannot be an expected value, although § 6.4 lists it as an outcome class.
3. Evidence and Need are one target.
4. `description` is outside the case fingerprint, so its wording can change after the lock without the fingerprint showing it (git still does).
5. Closing the member names inside records means a misspelled member refuses the file; it cannot be tested as malformed evidence.
6. Kind mismatch is refused, which § 6.8 does not list.
7. With no facilitator present, `verified` is possible on disclosure and git alone (read from § 6.10).
8. Whether two evidence helpers fit the "No code" exclusion.

**Next:** independent review of AV-A3. D-AV-03 needs the owner before AV-B5 starts. AV-A4 was not started.
