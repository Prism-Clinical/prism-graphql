# AV-A3 — Synthetic case and expected-outcome contracts

Executor: Claude Opus 5.5 execution session for AV-A3 (not the reviewer)
Status: in-review
Branch: feat/ppl-authoring-validation-workstream
Base commit: 4524c7cc2901bcb0ba9fcadd4e28c031847e5278
Expectations commit: d0dd3ded92f6305fc75b038cb6dd35d39e12c18f
Repair 1: base 52adc30deeeaf941ac0d58fe00aa96a93337096d, expectations eae1838161e95eb628fe176884b2a73d8c91570b
Repair 2: pre-claim b97eae7cc4cdc974f4801f83cad014166ef65a13, claim 28c303939d7fba2e48fb3e48a1a66e6e891337b0, expectations 1a8e1cf7

## Summary for the owner

Five file formats let a physician write a source plan, synthetic patients and expected outcomes **before** any PPL exists, and let a tool later tie them to a program without touching the predictions.

- The physician writes two things by hand: the patients and the expected outcomes, with a reason and a source reference for each. A tool calculates every fingerprint.
- The first set of predictions is locked and never replaced. Later changes are separate files, labelled by whether they came before or after the first result.
- Files, not a promise, keep expectations away from the engine. The case file has no place for a structured expected answer, and a file containing one is refused. (True only since [Repair 1](#repair-1--review-52adc30d-f1-f2-o1-2026-12-21): the submitted schema had such places. Free text is not searched for hints.)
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
| [AV-A3/invalid/](AV-A3/invalid/) | 57 invalid documents over a small valid context (36 submitted, 21 from Repair 1) |
| [AV-A3/repair-1/](AV-A3/repair-1/) | Repair 1: expectations, positive controls, independence matrix, fault checks, second worked chronology |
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
| Unknown fields | Refused at every level, including inside records and snapshot statements. Where the evaluator reads one **value**, any plain JSON value, an empty object or an empty list may stand, so that a malformed value can be tested (§ 3.2). No other object or list may. *(Corrected by Repair 1. The submission left values fully open.)* |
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
| Unknown member, an object or list with content where one value belongs, duplicate or positional ID, wrong version | The **file** is refused before any case runs | `case-with-clock`, `case-assertion-expectation` |
| A required input list is absent, or has the wrong type | That **case** is `invalid-case`; the others run | `snapshot-incomplete` |
| Complete, but the engine refuses the context or snapshot | That case is `configuration-error` | `visit-malformed` |
| Complete, but a clinical value is unreadable | Not an error: normal evaluation gives Unknown {Invalid} | `step-malformed-answer`; more in [cases.malformed-values.json](AV-A3/repair-1/cases.malformed-values.json) |

**What a value position admits** (Repair 1): text, an integer, `true`, `false`, `null`, `{}` or `[]`. `sources`, `permissions` and `unknown` are lists of such values. The positions are listed in [Repair 1](#repair-1--review-52adc30d-f1-f2-o1-2026-12-21).

- **Fingerprints.** *Case input* (`ppl-av-case-input/1`): `compileMode`, `input`, `assessment`. **Excluded:** `caseId` and `description`. *Collection* (`ppl-av-case-collection/1`): format version and the (case ID, case input fingerprint) pairs sorted by ID. Reordering changes nothing. Renaming a case changes the collection, not the case input.
- **Valid:** [cases.json](AV-A3/worked/cases.json). **Invalid:** N1–N3, N11, N18, N27.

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
| `ppl-av-independence/2` (Repair 1) | Author disclosure that also states whether a facilitator took part | Version 1 plus `facilitatorPresent` (`yes`, `no`, `unknown`). The facilitator record stays at version 1 |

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

1. **No place for one.** In `cases` every object is closed and every value position holds a plain value or an empty container (Repair 1; the submission closed only the objects). Schema excerpt (`$defs/case`):

   ```json
   {"additionalProperties": false, "required": ["caseId", "compileMode", "input"],
    "properties": {"caseId": {}, "description": {}, "compileMode": {}, "input": {}, "assessment": {}}}
   ```

   `expected` beside the input is refused at `/cases/0/expected`, and inside a record at `/cases/0/input/records/0/expected` (N3). As the content of a value, `{"expected": …}` or any other non-empty object or list is refused at that value, for example `/cases/0/input/records/0/assertion` (N27).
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

A change **after the lock but before Q₀** has no category in SPEC § 6.10, whose category B starts at Q₀. These formats write it as category B **provisionally**. That is a proposal, not an approved extension. It never replaces the baseline and never counts as original, whatever name it gets. Example and open question: Repair 1, O1.

### 6.3 Independence evidence

| Evidence | Status given | Why |
|---|---|---|
| Lock and first program both recorded, in that git order, + clean disclosure + facilitator `yes` | `verified` | Everything agrees |
| Same, and the author states (version 2) that no facilitator took part | `verified` | SPEC requires the record only where a facilitator was present |
| Same, but nothing says whether a facilitator took part | `unverified` | *Corrected by Repair 1; the submission said `verified`.* A missing document is not proof of absence |
| Lock recorded, no program recorded yet | `unverified` | *Added by Repair 1; the submission returned `verified`.* The lock is valid, but nothing is ordered against it |
| Disclosure: a draft program existed earlier | `not-independent` | The disclosure outweighs correct git order |
| Facilitator `not-observed` | `unverified` | Incomplete |
| No author disclosure | `unverified` | Incomplete |
| History without git evidence | `unverified` | A file its own holder can rewrite proves no order |

**Limits.** Git orders what was recorded. It cannot show a draft kept elsewhere, and a branch owner can rewrite unpublished commits, so the lock should be pushed. The history chain detects a partial edit, not a complete rewrite. The checker looks for every recorded program (its path, its bytes and its package ID in JSON files) before the lock and before Q₀. It cannot recognize a program for the same source under another package ID, or in native syntax. A reviewer must examine the repository for that. *(Repair 1; the submission checked one path.)* The complete decision table is in Repair 1. Names in disclosures are statements, not authentication.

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

Most are an accepted document from [invalid/context](AV-A3/invalid/context/) with the one fault named; the history documents are short sequences over the same accepted documents, and `prediction-duplicate-member` is a fragment. All 36 submitted refusals were predicted, with stage, code and location, before the first check; so were the 21 of Repair 1 (N27).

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
| N27 | 21 documents of Repair 1: `case-…-expectation`, `case-records-as-prediction`, `case-context-with-binding`, `configuration-limit-expectation` | No structured prediction content at any position the executor reads | structural |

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
| The checker's structural verdicts are not peculiar to it | E2 | [code] | `jsonschema` 4.10.3 agreed on 71/71; since Repair 1, 4.10.3 and 4.26.0 agree on 103/103 |
| Fingerprint rule matches the library's canonicalization | E2, six documents | [code] | `probe-outcomes.cjs fingerprints` |
| Formats preserve SPEC § 6.10 | E1 | [contract] | § 6, N12–N15; [matrix.json](AV-A3/repair-1/matrix.json) 56/56 (Repair 1) |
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
| AVC-P03 | Every § 6.4 class has a worked example; an expectation cannot be put in the case file | §§ 5, 7; N3, N27; sweep of all 147 positions (Repair 1) | pass for structured content, after Repair 1; the submission failed this (F1). Free text is not examined. Engine defect is illustrated, not observed |
| AVC-C01 | Commitment valid and fingerprinted with nothing program-derived present or required | § 3.3; baseline committed at `d0dd3de`, program at `1472a96`; `check --stage-1` 70/70 (39/39 submitted), also with every program, binding, history and result file deleted; N6, N7 | pass |
| AVC-C31 | Formats express § 6.10 in full, with an example per category | § 6; `worked/`; `repair-1/matrix.json` | pass for the formats, after Repair 1; the submitted independence rule was wrong (F2). The interval between lock and Q₀ has a provisional category and needs an owner answer (O1) |

## Controls and faults

Fault injection does not apply to a specification slice. Invalid documents are the negative controls (§ 9). The accepted context documents show that a refusal comes from the fault and not from the surrounding content.

**Deviations and additions after the expectations commit**, all recorded in commits:

- No committed prediction failed, and none was edited.
- `check-formats.py`: the author's "results seen before lock" was ignored at first. It now also gives `not-independent`. No example exercises that member.
- The predicate example, the case-correction and mapping examples were added later. Each was committed before being run.

## Verification

Node v20.20.0. From the repository root, with `P=docs/superpowers/records/pathway-language/authoring-validation`:

The counts below are those of the submission. Current counts are in Repair 1.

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

1. A change after the lock and before Q₀ is placed in category B, although SPEC § 6.10 does not name it. (Provisional; see Repair 1, O1.)
2. Engine defect cannot be an expected value, although § 6.4 lists it as an outcome class.
3. Evidence and Need are one target.
4. `description` is outside the case fingerprint, so its wording can change after the lock without the fingerprint showing it (git still does).
5. Closing the member names inside records means a misspelled member refuses the file; it cannot be tested as malformed evidence.
6. Kind mismatch is refused, which § 6.8 does not list.
7. With no facilitator present, `verified` is possible on disclosure and git alone (read from § 6.10). Since Repair 1 the absence must be stated.
8. Whether two evidence helpers fit the "No code" exclusion.

**Next:** independent review of AV-A3. D-AV-03 needs the owner before AV-B5 starts. AV-A4 was not started.

## Repair 1 — review 52adc30d (F1, F2, O1), 2026-12-21

Base `52adc30deeeaf941ac0d58fe00aa96a93337096d`, claim `603034222838c061b8296cb25a7189d3736604e2`, expectations `eae1838161e95eb628fe176884b2a73d8c91570b` ([expectations.md](AV-A3/repair-1/expectations.md)). Both findings were correct and are repaired.

**For the owner, in short**

- An expected answer could be hidden inside a patient record's value. It is now refused at every position the engine reads.
- "Independent" could be reported with no program in the record, or with the facilitator's paper in place of the author's. Now every piece of evidence must be present, name the right baseline and come from the right person. Otherwise the predictions earn no original credit.
- The author must now say whether a facilitator took part. Silence no longer means "nobody".
- One question for you: what to call a prediction changed after the lock but before any program exists (O1, below). It earns no original credit in any case.

### Reproduction, before any change

Submitted files, Python 3.12.3, `jsonschema` 4.10.3:

| Finding | Input | Submitted result | Cause |
|---|---|---|---|
| F1 | `worked/cases.json`, `cases[0].input.records[0].assertion` = `{"expected":{"value":"True"}}` | Accepted by the checker and by `jsonschema` | `schemas.json` `$defs/record`: `"assertion": {}` |
| F2 A | `worked/history.json` entries 1–3, supplied disclosure and facilitator record | `verified`, with `q0` null | `check-formats.py` `check_history`: `git_ok = True` first, tested only `if lock and q0` |
| F2 B | Full history, `facilitator-record.json` in both positions | `verified` | `independence`: `author not in said` tests membership in a list, not a role |

**Root causes.** F1: the schema closed objects by naming members, but said nothing about values, or about the other JSON type (a list where an object belongs, an object where a list belongs). F2: the function looked for evidence *against* independence and returned `verified` when it found none. Missing evidence therefore passed.

**Found in the audit, same classes:**

- F1: 93 positions admitted an arbitrary object, list or both, not one.
- F2: the submitted checker differs from the prediction in 25 of 56 matrix rows. In 23 it says `verified`. In 2 (author disclosure in the facilitator position) it crashes.
- One of those rows was listed as correct in `examples.json` and § 6.3: no facilitator document, no statement about it, `verified`. That expectation is corrected.
- § 3.2 said that a list of the wrong type makes a case `invalid-case`. `completeInput` did not check the type. It does now.

### F1: corrected structure

**Rule.** Where the evaluator reads one value, a case may hold text, an integer, `true`, `false`, `null`, `{}` or `[]`. `{}` and `[]` stand for "wrong container" and hold no data. Every other object has a fixed member list and every other list a fixed item rule. The rule does not depend on the word `expected`.

| Family (under `cases[]`) | Submitted | Evaluator reads | Malformed forms still possible | Now |
|---|---|---|---|---|
| `caseId`, `description`, `compileMode` | Closed | Not read, except the mode | — | Unchanged. `description` stays outside the executor input and the fingerprint |
| `input.snapshot` | Open | Text | Any plain value, `{}`, `[]` | value |
| `input.context`, `.subject` | List form open; `subject` open | Object; text | Any plain value, `{}`, `[]` | closed members, else value |
| `context.episode`, `.encounter` | Open | `{known: text}` or `{unknown: [causes]}` | Both or neither member, wrong value, unknown cause, plain value; for the visit also `{"visit": text}` | closed members, else value |
| `records`, `retractions`, `coverage`, `failures`, `rejectedItems` | Object form open | List | Any plain value, `{}` (`invalid-case`) | list of closed items, else value |
| Record `key`, `supersedes`; retraction `key`, `target` | List form and every member value open | `source`, `localId`, `revision`: text | Missing member, any plain value | closed members holding values, else value |
| `concept` | Same | `system`, `code`: text | Same | Same |
| `author` | Same; `permissions` open | `actor`; `permissions`: list of text | Same; a non-text permission | Same; `permissions` a list of values |
| `provenance` | Same | Kept, not interpreted | Same | Same |
| `revision`, `recordType`, `subject`, `episode`, `encounter`, `assertion`, `assertionKind`, retraction `id` | Open | Text | Any plain value, `{}`, `[]` | value |
| Statement `appliesTo` | Open | `{snapshot: text}` | Missing or non-text snapshot, plain value | closed `{snapshot}`, else value |
| Statement `sources` | Open | Non-empty list of text | Empty list, non-text entry, plain value | list of values |
| Other statement members (`id`, `status`, `attestedBy`, `attempt`, `outcome`, `reason`, …) | Open | Text | Any plain value, `{}`, `[]` | value |
| `assessment`: `query`, IDs, `answer`, `actor`, `grants[]` | Closed | Text | Any text | Unchanged |
| `assessment.nextSnapshot` statements | Open (same definitions) | As above | As above | As above |
| Configuration | Closed | Pins and limits | — | Unchanged |

The rule belongs to stage 1 (structural), so JSON Schema enforces it. Three neighbouring rules do not: `invalid-case` is a separate check per case (`completeInput`, applied by the importer); `configuration-error` and patient-level `Invalid` are the engine's.

| Kind | Example | Result |
|---|---|---|
| A. Invalid file structure | `assertion: {"expected": …}` | File refused |
| B. Invalid case input | `records: "none"` | That case is `invalid-case`; the others run |
| C. Malformed clinical value | `assertion: 7`, `{}`, `[]`, `"perhaps"` | Evaluated; Unknown {Invalid} |
| D. Ordinary value | `assertion: "Denied"` | Evaluated |

**No evaluator behaviour is lost.** `probe-outcomes.cjs values` puts `{"expected":{"value":"True"}}` and then an admitted malformed value at each of 528 positions in five kinds of input. The engine's class, outputs and causes are equal every time; 376 of these replacements change the result, so the comparison is not empty. No legitimate malformed value conflicts with the separation, so there is no specification question here. Existing fixtures use only plain values (numbers, null, booleans) at these positions.

**One concession for the reviewer.** `outcomes/cases.json` (kept) writes the visit as `{"visit": "N1"}` to obtain a configuration error. `visit` is therefore admitted by name, with text only. Every other name is refused.

**New examples.** 21 refused documents (N27), covering each item of the assignment: nested in `assertion`, `concept`, `key`, `provenance`, `author`, a list of permissions, a retraction, coverage (two), a failure, a rejected item, an actor, a grant, the next snapshot; a differently named object; a pair list; a list as context; a prediction in place of the records; a binding reference in the context; a prediction in a configuration limit. The submitted schema accepted 18; the actor, grant and configuration documents were already refused and are controls. Accepted: [cases.all-members.json](AV-A3/repair-1/cases.all-members.json), using all 147 admitted positions, and [cases.malformed-values.json](AV-A3/repair-1/cases.malformed-values.json).

**Sweep.** The checker puts five kinds of prediction content at every position of the all-members file and two unknown members into every object: 1439 documents, all refused by the checker and by `jsonschema`. It also walks the schema itself and finds no open position; the all-members file is shown to use every position, so none escapes the sweep.

**Differences between the two implementations.** None in the verdicts. They differ in reach: `jsonschema` gives accept or refuse; the exact location and keyword are compared only by the checker. Repeated members, fractional numbers and lone surrogates are refused by the strict reader before any schema, so `jsonschema` cannot show those.

### F2: decision table

`Q₀ evidence` means: an `authorship-started` entry whose fingerprint is of program bytes, whose git file has those bytes and is a PPL program.

| Status | Exact condition |
|---|---|
| (history refused) | More than one baseline (`H-SECOND-BASELINE`); lock after any program, binding or run entry (`H-LATE-BASELINE`); lock not matching the baseline (`H-LOCK-MISMATCH`); a draft after the lock (`H-LATE-DRAFT`); a wrong category (`H-CATEGORY`); a revision or binding naming a program not recorded before it (`H-PROGRAM-UNRECORDED`); a binding to another baseline (`H-BINDING-BASELINE`); evidence whose commit is missing or unreachable, or whose file or bytes do not match (`H-GIT`). No status, no credit |
| `not-independent` | An author disclosure or facilitator record **for this baseline** states earlier drafting, translation, editing or compiling, results seen, or program work before the lock. Outweighs everything below |
| `verified` | All of: 1. one lock of this baseline; 2. Q₀ evidence; 3. the lock commit strictly before the Q₀ commit in git; 4. no recorded program (path, bytes, package ID) before the lock, none before Q₀; 5. an author disclosure: right role, this baseline, signed by the baseline's author, nothing adverse; 6. **either** a facilitator record (right role, this baseline, another signer, `yes`) that the author does not contradict, **or** the author's statement that none took part, with no entry up to Q₀ recorded by anyone else; 7. every binding entry supplied |
| `unverified` | Anything else. The checker lists every reason |

| Facilitator | Shown by | Result |
|---|---|---|
| None took part | Author disclosure version 2, `facilitatorPresent: no` | Condition 6 met |
| Took part, valid record | The record itself | Condition 6 met |
| Took part, record missing | `facilitatorPresent: yes`, no record | `unverified` |
| Not known | `unknown`, or a version 1 disclosure without a record | `unverified` |

Kept apart, as the assignment asks: a **valid commitment** needs no program and no history. A **valid lock** needs a history. **Verified** also needs the program. The lock alone is valid and `unverified`, and becomes `verified` only when the later evidence exists.

**From SPEC § 6.10:** the three statuses, conditions 1, 3, 4 and 5, the facilitator record where one was present, disclosure outweighing git, no timestamps, and the first execution record as an ordering point. **Read into it by this repair:** that an empty set of recorded programs orders nothing; that a facilitator's absence must be stated; that a signer must match; that someone else's entry contradicts "no facilitator"; that an adverse statement counts wherever it was filed; that an execution record alone ends category B.

**What a person must still examine.** `verified` means *on the recorded evidence*. The software cannot see:

1. a program for this source in git under another package ID, or in native syntax (row M25 shows the software answering `verified` for this);
2. drafts, translations or runs that were never recorded;
3. whether free text (`assistance`, `priorExposure`, `notes`) admits earlier work;
4. whether a signer is who the record says, or tells the truth.

A reviewer of a real submission must search the repository for 1, read 3, and record the result. The checker prints this condition next to every `verified`. No check here establishes that a real physician worked independently.

### F2: regression matrix

Inputs are built from the unchanged worked files by [check-repair.py](AV-A3/repair-1/check-repair.py); rows about git order use a temporary repository. Credit is the number of baseline items that may count. *Submitted* is what the original checker answers. All 56 predictions held.

| ID | Input history and evidence | Baseline | Author disclosure | Facilitator | History: predicted | Status (reason): predicted | Credit | Observed | Submitted |
|---|---|---|---|---|---|---|---|---|---|
| M01 | Complete history, matching evidence | worked | clean, v1 | record: yes | valid | verified | 17/17 | verified | same |
| M02 | Complete history, author states that no facilitator took part | worked | clean, v2: facilitator no | no record | valid | verified | 17/17 | verified | same |
| M03 | Lock alone, before any program | worked | clean, v1 | record: yes | valid | unverified (NO-Q0) | 0/17 | unverified NO-Q0 | verified |
| M04 | Worked history cut after baseline-locked (reviewer F2 A) | worked | clean, v1 | record: yes | valid | unverified (NO-Q0) | 0/17 | unverified NO-Q0 | verified |
| M05a | Q0 entry without a fingerprint | worked | clean, v1 | record: yes | valid | unverified (Q0-NOT-PROGRAM) | 0/17 | unverified Q0-NOT-PROGRAM | verified |
| M05b | Q0 entry points at the predictions | worked | clean, v1 | record: yes | valid | unverified (Q0-NOT-PROGRAM) | 0/17 | unverified Q0-NOT-PROGRAM | same |
| M05c | Q0 entry points at the plan text, fingerprinted as a program | worked | clean, v1 | record: yes | valid | unverified (Q0-NOT-PROGRAM) | 0/17 | unverified Q0-NOT-PROGRAM | same |
| M05d | Q0 entry left out while a revision names program 1 | worked | clean, v1 | record: yes | refused `H-PROGRAM-UNRECORDED` | — | 0/17 | refused `H-PROGRAM-UNRECORDED` | verified |
| M05e | Q0 entry left out, only the binding and runs kept | worked | clean, v1 | record: yes | refused `H-PROGRAM-UNRECORDED` | — | 0/17 | refused `H-PROGRAM-UNRECORDED` | verified |
| M06 | No author disclosure | worked | **none** | record: yes | valid | unverified (NO-AUTHOR) | 0/17 | unverified NO-AUTHOR | same |
| M07 | Facilitator record in both positions (reviewer F2 B) | worked | *facilitator record* | record: yes | valid | unverified (AUTHOR-ROLE) | 0/17 | unverified AUTHOR-ROLE, FACILITATOR-IDENTITY | verified |
| M08 | Author disclosure in both positions | worked | clean, v1 | *author disclosure* | valid | unverified (FACILITATOR-ROLE) | 0/17 | unverified FACILITATOR-ROLE | crash (KeyError 'lockBeforeProgramWork') |
| M09a | Author disclosure names another baseline | worked | names another baseline | record: yes | valid | unverified (AUTHOR-BASELINE) | 0/17 | unverified AUTHOR-BASELINE | same |
| M09b | Facilitator record names another baseline | worked | clean, v1 | record names another baseline | valid | unverified (FACILITATOR-BASELINE) | 0/17 | unverified FACILITATOR-BASELINE | same |
| M09c | Lock entry has a wrong fingerprint | wrong at the lock | clean, v1 | record: yes | refused `H-LOCK-MISMATCH` | — | 0/17 | refused `H-LOCK-MISMATCH` | same |
| M10a | The two records are swapped | worked | *facilitator record* | *author disclosure* | valid | unverified (AUTHOR-ROLE) | 0/17 | unverified AUTHOR-ROLE, FACILITATOR-ROLE | crash (KeyError 'lockBeforeProgramWork') |
| M10b | Disclosure signed by someone other than the baseline author | worked | signed by another person | record: yes | valid | unverified (AUTHOR-IDENTITY) | 0/17 | unverified AUTHOR-IDENTITY | verified |
| M10c | Facilitator record signed by the author | worked | clean, v1 | record signed by the author | valid | unverified (FACILITATOR-IDENTITY) | 0/17 | unverified FACILITATOR-IDENTITY | verified |
| M11 | Author says a facilitator took part; no record | worked | clean, v2: facilitator yes | no record | valid | unverified (FACILITATOR-RECORD-MISSING) | 0/17 | unverified FACILITATOR-RECORD-MISSING | verified |
| M12a | Nothing says whether a facilitator took part | worked | clean, v1 | no record | valid | unverified (PARTICIPATION-UNKNOWN) | 0/17 | unverified PARTICIPATION-UNKNOWN | verified |
| M12b | Author does not know whether one took part | worked | clean, v2: facilitator unknown | no record | valid | unverified (PARTICIPATION-UNKNOWN) | 0/17 | unverified PARTICIPATION-UNKNOWN | verified |
| M12c | Author says none took part, but a record exists | worked | clean, v2: facilitator no | record: yes | valid | unverified (PARTICIPATION-CONTRADICTED) | 0/17 | unverified PARTICIPATION-CONTRADICTED | verified |
| M12d | Author says none took part, but someone else recorded the lock | worked | clean, v2: facilitator no | no record | valid | unverified (PARTICIPATION-CONTRADICTED) | 0/17 | unverified PARTICIPATION-CONTRADICTED | verified |
| M12e | Author says one took part, and a valid record exists | worked | clean, v2: facilitator yes | record: yes | valid | verified | 17/17 | verified | same |
| M13a | Earlier program draft disclosed | worked | earlier draft | record: yes | valid | not-independent (DISCLOSED) | 0/17 | not-independent DISCLOSED | same |
| M13b | Earlier translation of a condition disclosed | worked | earlier translation | record: yes | valid | not-independent (DISCLOSED) | 0/17 | not-independent DISCLOSED | same |
| M13c | Earlier compiler run disclosed | worked | earlier compiler run | record: yes | valid | not-independent (DISCLOSED) | 0/17 | not-independent DISCLOSED | same |
| M13d | Earlier draft disclosed and Q0 also missing | worked | earlier draft | record: yes | valid | not-independent (DISCLOSED) | 0/17 | not-independent DISCLOSED | same |
| M14 | Results seen before the lock disclosed | worked | results seen | record: yes | valid | not-independent (DISCLOSED) | 0/17 | not-independent DISCLOSED | same |
| M15a | Facilitator says program work came first; git looks right | worked | clean, v1 | record: no | valid | not-independent (DISCLOSED) | 0/17 | not-independent DISCLOSED | same |
| M15b | Facilitator did not observe the order | worked | clean, v1 | record: not observed | valid | unverified (FACILITATOR-NOT-OBSERVED) | 0/17 | unverified FACILITATOR-NOT-OBSERVED | same |
| M15c | Facilitator says yes; git shows the program first | worked | clean, v1 | record: yes | valid | unverified (ORDER) | 0/17 | unverified ORDER, PROGRAM-BEFORE-LOCK | same |
| M16a | No git evidence | worked | clean, v1 | record: yes | valid | unverified (NO-GIT) | 0/17 | unverified NO-GIT | same |
| M16b | Lock and program in the same commit | worked | clean, v1 | record: yes | valid | unverified (ORDER) | 0/17 | unverified ORDER, PROGRAM-BEFORE-LOCK | same |
| M16c | Lock and program on unrelated branches | worked | clean, v1 | record: yes | valid | unverified (ORDER) | 0/17 | unverified ORDER | same |
| M16d | Commit does not exist | worked | clean, v1 | record: yes | refused `H-GIT` | — | 0/17 | refused `H-GIT` | same |
| M16e | Commit exists but is not reachable from the submitted head | worked | clean, v1 | record: yes | refused `H-GIT` | — | 0/17 | refused `H-GIT` | verified |
| M16f | Evidence names the wrong file | worked | clean, v1 | record: yes | refused `H-GIT` | — | 0/17 | refused `H-GIT` | same |
| M16g | Program bytes differ from the recorded fingerprint | worked | clean, v1 | record: yes | refused `H-GIT` | — | 0/17 | refused `H-GIT` | same |
| M16h | The same program already existed at another path | worked | clean, v1 | record: yes | valid | unverified (PROGRAM-BEFORE-LOCK) | 0/17 | unverified PROGRAM-BEFORE-LOCK, Q0-NOT-FIRST | verified |
| M16i | The program existed before the lock and was deleted | worked | clean, v1 | record: yes | valid | unverified (PROGRAM-BEFORE-LOCK) | 0/17 | unverified PROGRAM-BEFORE-LOCK, Q0-NOT-FIRST | verified |
| M16j | An earlier revision of the same package was committed before the lock | worked | clean, v1 | record: yes | valid | unverified (PROGRAM-BEFORE-LOCK) | 0/17 | unverified PROGRAM-BEFORE-LOCK, Q0-NOT-FIRST | verified |
| M16k | Program 2 presented as the first program | worked | clean, v1 | record: yes | valid | unverified (Q0-NOT-FIRST) | 0/17 | unverified Q0-NOT-FIRST | verified |
| M17 | Prediction revised after authorship started (category B) | worked | clean, v1 | record: yes | valid | verified | 17/17 | verified | same |
| M18a | Predictions revised after results (category C) | worked | clean, v1 | record: yes | valid | verified | 17/17 | verified | same |
| M18b | Category B claimed after an execution, before the results entry | worked | clean, v1 | record: yes | refused `H-CATEGORY` | — | 0/17 | refused `H-CATEGORY` | verified |
| M19a | Revision between lock and Q0 (O1) | P1 of `pre-q0/` | clean, v2: facilitator no | no record | valid | verified | 2/2 | verified | same |
| M19b | Revision before Q0 that names a program | P1 of `pre-q0/` | clean, v2: facilitator no | no record | refused `H-PROGRAM-UNRECORDED` | — | 0/2 | refused `H-PROGRAM-UNRECORDED` | verified |
| M20a | Second baseline | two locked | clean, v1 | record: yes | refused `H-SECOND-BASELINE` | — | 0/17 | refused `H-SECOND-BASELINE` | same |
| M20b | Lock after authorship | worked | clean, v1 | record: yes | refused `H-LATE-BASELINE` | — | 0/17 | refused `H-LATE-BASELINE` | same |
| M20c | Lock after an execution, authorship never recorded | worked | clean, v1 | record: yes | refused `H-LATE-BASELINE` | — | 0/17 | refused `H-LATE-BASELINE` | verified |
| M21 | Draft saved after the lock | worked | clean, v1 | record: yes | refused `H-LATE-DRAFT` | — | 0/17 | refused `H-LATE-DRAFT` | verified |
| M22 | Binding names another baseline | worked; binding differs | clean, v1 | record: yes | refused `H-BINDING-BASELINE` | — | 0/17 | refused `H-BINDING-BASELINE` | verified |
| M23 | Bad order, then a correct later program | worked | clean, v1 | record: yes | valid | unverified (ORDER) | 0/17 | unverified ORDER, PROGRAM-BEFORE-LOCK | same |
| M24 | No lock entry | none locked | clean, v1 | record: yes | valid | unverified (NO-LOCK) | 0/17 | unverified NO-LOCK, AUTHOR-BASELINE, AUTHOR-IDENTITY, FACILITATOR-BASELINE | same |
| M25 | BOUNDARY: an earlier program for the source, committed under another package name and never listed | worked | clean, v1 | record: yes | valid | verified | 17/17 | verified | same |

M13d: explicit adverse evidence decides, although Q₀ is also missing. M23: a later correct program repairs nothing. M17, M18a and M19a: the baseline keeps its status, and the revision items earn nothing in every row (`originalEligible` can only be `false`).

### O1: revision after the lock, before authorship

SPEC § 6.10 starts category B at Q₀ and ends drafts at the lock. It gives the interval between them no name. The formats write such a change as category B, **provisionally**; the history check lists it separately (`betweenLockAndQ0`). This is a proposal and does not extend SPEC.

Worked example, fictional plan, real commits ([pre-q0/](AV-A3/repair-1/pre-q0/)):

| # | Event | Document | Commit |
|---|---|---|---|
| 1 | P1 designated and locked | `predictions.baseline.json` | `eae1838` |
| 2 | P2 written; names no program and no binding | `revision-p2.json` | `eddc3fe` |
| 3 | PPL authorship starts (Q₀) | `program.json` | `8faf063` |
| 4 | Program bound | `binding.json` | `106039c` |
| 5–6 | Run, results read (X₀) | `run.txt` | `a929511` |

| Item | P1 = original | P2 | Actual | Original record | Revised record |
|---|---|---|---|---|---|
| `nod-affirmed/f.glim-nod` | True | — | True | same | — |
| `nod-not-recorded/f.glim-nod` | False | Unknown {Missing} | Unknown {Missing} | **different** | same |

The original is P1 before and after. Its record has two items, one same and one different. P2 is kept with its own ID, predecessor and reason, and is right, but it is not one of the two items. P2 cannot improve the result because the binding's original track holds the baseline fingerprint, `originalEligible` can only be `false`, and nothing in any format replaces a locked baseline. A revision before Q₀ that names a program is refused (M19b).

**Open question for the owner or the reviewer (not a new decision entry).** Should SPEC § 6.10 name this interval? Options: (a) widen category B to "after the lock, before X₀"; (b) add a category of its own; (c) leave it unnamed and keep the provisional label. Recommendation: (a), with the interval shown. No option changes any count, so the repair does not depend on the answer. It would matter to the wording of AV-A4 reports and AV-B9 records.

### Format versions and compatibility

| Change | Kind | Version |
|---|---|---|
| Value positions closed; `invalid-case` checks list types | Structural. No member added, removed or given another meaning; no accepted meaning changes | `ppl-av-cases/1` kept. Every accepted example stays accepted with the same fingerprint. A file that used the hole is now refused; none was tracked |
| Whether a facilitator took part | New member, new meaning | New version `ppl-av-independence/2`, as § 2 requires. Version 1 files stay valid and unchanged; on this point they say nothing |
| Independence and history rules | Semantic, in the rule, not in a file | No format change. No history file was changed |

No historical document was migrated or rewritten. The one changed expectation in `examples.json` is about the rule, not a document.

### Historical evidence

Compared with `b03f4cb`: every file under `worked/`, `outcomes/` and the 36 submitted `invalid/` documents with their context are byte-identical, as is `expectations.md`. The chronology `d0dd3de` → `1472a96` → `da27b4d` → `fe01d36` → `7f52e28` → `0a8d65e` is still valid and `verified` with its own two records. Changed: `schemas.json`, `check-formats.py`, `examples.json` (rows added; one expectation corrected), `probe-outcomes.cjs` (two modes added).

### Verification

Python 3.12.3, Node v20.20.0, git history complete. `P` as above; library built with `npm ci` and `npm run build`.

| Command (`A=$P/artifacts/AV-A3`) | Submitted | Now |
|---|---|---|
| `python3 $A/check-formats.py check` | 85/85 | 124/124 |
| `python3 $A/check-formats.py check --stage-1` | 39/39 | 70/70 |
| `python3 $A/check-formats.py cross`, `jsonschema` 4.10.3 and 4.26.0 | 71/71 | 103/103 with both |
| `python3 $A/repair-1/check-repair.py matrix` | 31/56 (`--submitted`) | 56/56 |
| `python3 $A/repair-1/check-repair.py faults` | — | 10/10 detected, clean run passes |
| `node $A/probe-outcomes.cjs worked-1`, `worked-2`, `outcomes`, `fingerprints` | As predicted | As predicted, output identical |
| `node $A/probe-outcomes.cjs pre-q0`, `values` | — | As predicted |

All 85 submitted checks are among the 124; 84 have the same expectation.

**Clean checkout.** A new full-history clone of the pushed branch at `c41a0a67c322c22ad6287cc132b8a433a458a891` gave every result in the *Now* column, plus: `check-pack.py` PASS (default base, and `--base 52adc30deeeaf941ac0d58fe00aa96a93337096d`), `git diff --check` clean, `.github/scripts/ppl-whitespace.sh` PASS (782 files). In a copy of this folder with every program, binding, configuration, revision, history, disclosure and result file deleted, `check --stage-1` still gives 70/70.

**Fault checks.** Each puts one submitted behaviour back, alone and in memory:

| Fault | Checks that fail |
|---|---|
| Values open again | 16 of the N27 documents, the schema walk, the sweep, the reviewer's example |
| Only the member name `expected` refused | The same 19, so a rule about that name would not be enough |
| Missing Q₀ accepted | M03, M04 become `verified` |
| Author position: role and signers not checked | M07, M10c become `verified`; M10a loses its reason |
| Facilitator position: role not checked | M08 becomes `verified` |
| Absent facilitator document read as "none" | M11, M12a, M12b become `verified`; the corrected row of `examples.json` |
| Author's baseline not checked | M09a becomes `verified` |
| Commit order not checked | M16c becomes `verified`; M15c, M16b, M23 lose the reason |
| Results counted only from the results entry | M18b accepted as category B |
| Unrecorded program accepted | M05d, M05e, M19b no longer refused |

**Predictions.** All held on the first run of the repaired checker; none was edited. Additions not in the expectations: the counts of the `values` probe, M10a's second reason, and grouping the author role with the signer check in one fault, because the signer check alone also stops M07. Two corrections to the new evidence itself, before submission: the first form of the second fault was not a valid schema change and was rewritten; the `values` probe first used one input with every kind of problem at once (156 positions, all equal), which could hide an effect, and now uses five separate inputs.

**Not run:** the library's test suite, typecheck and lint (no library file changed); anything by a physician.

**What this does not show.** Passing structure checks says nothing about clinical correctness, about the evaluator being right, or about a person having worked independently. All people, plans and statements here are fictional, written by an agent.

### Remaining limitations and decisions

1. Text can hint at an answer (`"assertion": "Affirmed, expect Proposed"`, or a telling ID). Not detected, by scope.
2. The checker's program recognition covers the JSON form only. A native program gives `unverified` here; AV-B9 needs its own rule.
3. Q₀ must be a recorded program file. An author who truthfully records an earlier uncommitted start, without a file, gets `unverified`.
4. A lock in an append-only store other than git gives `unverified`. SPEC allows such a store; D-AV-03 has not chosen one.
5. `H-GIT` also refuses a commit that is not reachable from the checked-out head, so the check must run on the branch that holds the evidence.
6. D-AV-03 stays **proposed**, unchanged. The O1 question above is open.

**Judgments to challenge:** the six readings listed under the decision table; keeping `ppl-av-cases/1`; admitting `visit`; refusing (not only `unverified`) a draft after the lock and an unrecorded program; row M25 as a documented boundary.

**Next:** independent re-review of AV-A3. AV-A4 was not started.

## Repair 2 — re-review 681aa3f2 (R1, R2), 2026-12-21

Pre-claim `b97eae7cc4cdc974f4801f83cad014166ef65a13`, claim `28c303939d7fba2e48fb3e48a1a66e6e891337b0`, expectations `1a8e1cf7` ([repair-2/expectations.md](AV-A3/repair-2/expectations.md), [matrix.json](AV-A3/repair-2/matrix.json)). Both findings were correct and are repaired. F1 stays resolved; nothing about case inputs changed.

**For the owner, in short**

- "Independent" could still be reported when a later program change was written down without any proof. Now every program entry must be proven, or the predictions earn no original credit.
- An earlier copy of the same program escaped notice if it was saved as `.txt` or spelt with an escape code. The checker now reads every earlier file in the repository and compares the package name the compiler would read. Copies that it cannot read but that name the package also block `verified`, for a person to look at.
- Nothing here needs a decision from you. The question from Repair 1 (what to call a change between the lock and the first program) is still open.

### Reproduction, before any change

On a disposable clone of `681aa3f2` with the reviewer's `verify` function (details and commands in [expectations.md § 1](AV-A3/repair-2/expectations.md)):

| Finding | Input | Repair 1 result | Required |
|---|---|---|---|
| R1 | Worked entries 1–4, then `program-revised`, fingerprint `null`, `ledger-only` | `verified` | Not `verified` |
| R1 | Same with the baseline's fingerprint | `verified` | Not `verified` |
| R1 control | Same with program 2's fingerprint | `unverified NO-GIT` | Unchanged |
| R2 control | `prior.json` (program 1 as `revision 0.`), lock, `program.json` | `unverified PROGRAM-BEFORE-LOCK Q0-NOT-FIRST` | Unchanged |
| R2 | Same bytes as `prior.txt` | `verified` | As the control |
| R2 | `prior.json` with `fictional\u002eveltry-step-education` | `verified` | As the control |

The three R2 files were read back from git (`git cat-file`): the bytes are as written, the decoded package ID is `fictional.veltry-step-education` in all three, and the literal ID is absent from the escaped one. Each history is `start → A prior.* → A p.json → A program.json`.

**Root causes.** R1: `ordering` selected program entries by their fingerprint scheme. An entry with no fingerprint or another scheme was not a program to it, so its missing evidence was never asked for. R2: the earlier-program search was `git log -S'"<ID>"' -- '*.json'`, plus path and blob searches. It looked for the ID's spelling, not its meaning, and only in files named `*.json`.

**Same shape found in the audit** (rows of the matrix, all `verified` on the submission): a null fingerprint with real git evidence (E06); the baseline file offered as a program (E03); a program fingerprinted as `ppl-av-source-bytes/1`, since any `-bytes/1` scheme hashed the file (E04); a second `authorship-started` with nothing (E12); a draft entry holding the program before the lock (E20); a run committed before the lock (E21). For git: a file deleted before the lock (H11), or added and deleted on a branch merged before it, which `git log`'s history simplification skips (H14); the lock commit itself holding the program (H13); branches cut before the lock (H16, H17) or beside Q₀ (H18); unrecorded work between lock and Q₀ (H19); every unreadable draft (L01–L08); a Q₀ file the PPL runner cannot read (L09); a shallow clone, a missing or damaged object (G01–G03); a `git replace` ref or grafts file inventing the order (G04, G05). One row crashed with `KeyError` (E05): fingerprint failures were not caught. `git show` also ran textconv filters and listed directories as if they were files.

### R1: evidence for every program event

A **program event** is an entry whose event is `authorship-started` or `program-revised`, or whose fingerprint has the program scheme, whatever its event name. It is found by these properties, never by a correct fingerprint alone, and it is never dropped. For each one, `verified` needs:

| Requirement | Otherwise |
|---|---|
| Fingerprint scheme `ppl-av-program-bytes/1` | `PROGRAM-FINGERPRINT` (`Q0-NOT-PROGRAM` for Q₀) |
| Git evidence | `NO-GIT` |
| Commit reachable from the submitted head, file present, bytes equal to the fingerprint, content fingerprintable under its scheme | History refused, `H-GIT` (as before; a fingerprint failure now refuses instead of crashing) |
| Bytes are a PPL program in the supported form (below) | `NOT-A-PROGRAM` (`Q0-NOT-PROGRAM`) |
| Entry after Q₀ in the record, commit Q₀'s or a descendant | `Q0-NOT-FIRST` |

The same commit rule applies to every `binding-made`, `executed` or `results-observed` entry with git evidence. A ledger-only binding or run is still not refused: it names a program that must itself be a proven program event (H-PROGRAM-UNRECORDED), so it adds no unproven program.

**Supported program form**, the form `try:ppl` reads (`readFileSync` UTF-8, `JSON.parse`): UTF-8 without a byte-order mark, valid JSON, a `ppl` object with `languageVersion`, and a `package.id` string with a non-space character (the compiler's `identifier`). Identity is the decoded string, compared exactly; escapes decode as JSON decodes them; case and every character are kept; nothing else is normalized. Duplicate member names, which `JSON.parse` resolves to the last, are not accepted as proof (see the identity control below).

### R2: historical identity search

1. **History.** Every commit reachable from `HEAD` or from any ref, with its parents (`git rev-list --parents --all HEAD`). A shallow repository, or a parent that is not in the list, is incomplete. Replace refs and grafts are switched off (`GIT_NO_REPLACE_OBJECTS`, `GIT_GRAFT_FILE`); inherited `GIT_*` variables are removed; pathspecs are literal.
2. **Content.** Every blob in the tree of every commit that is not a strict descendant of the lock, and of every commit that is not Q₀ or a descendant (`git rev-list --objects`, `git cat-file --batch-check`, then `--batch`). Whole trees are read, so deleted, moved, renamed and merge-only content is covered without relying on `git log`'s diffs or its history simplification. Every requested object must come back.
3. **Classification** against the package IDs of the recorded program events:
   - *program*: valid JSON (UTF-8, no duplicate names) holding, at any depth, an object with a `ppl` object and `package.id` equal to one of the IDs;
   - *unresolved*: otherwise names one of the IDs as a package: an object with that `package.id` but no `ppl` header, or text, a JSON string, or JSON in another encoding or with a byte-order mark or duplicate names, which after JSON unescaping has a `package` member and an `id` member with the ID;
   - *unrelated*: everything else, including prose that mentions the ID, JSON holding it under other names, and binary, broken or non-UTF-8 files that do not name it.

   For speed, a blob is classified only if it contains the ID's UTF-8 bytes, a backslash, a NUL byte or a UTF-16 byte-order mark. Each form that the classification can read contains at least one of these.
4. **Reasons.** A program in the lock commit or an ancestor → `PROGRAM-BEFORE-LOCK`. In a commit that is neither ancestor nor descendant of the lock → `PROGRAM-NOT-AFTER-LOCK` (new). In any commit that is not Q₀ or a descendant → `Q0-NOT-FIRST`. Any unresolved blob in those commits → `UNRESOLVED-CONTENT` (new). Any failed git operation, short answer, missing object, shallow clone or missing parent → `GIT-INCOMPLETE` (new). Repair 1's exact-bytes check is kept: a blob identical to a recorded program is a program. Repair 1's path check is kept as `PATH-USED-BEFORE` (new name) for the path of a recognized program, reported when no reason above already explains the history. It is not an identity claim: the file may have held anything.
5. Each reason gives `unverified`, not a refused history: it is missing or contradicting evidence (SPEC § 6.10), not an invalid record. The checker also returns `earlier`: each reason with the blob and a path, for the person who must look.

**A blob that names the package but cannot be decoded** is `unresolved`: `unverified`, never `verified`, and never counted as proof of earlier authorship. It may be an earlier draft of this program, which SPEC § 6.10 counts as authorship, and the checker cannot tell. Treating it as unrelated would turn "could not read" into evidence of independence. Treating it as a program would assert authorship that nobody showed. Unreadable files that do not name the package cannot be tied to it and are ignored, so unrelated binary or broken files never block a history (row N06). The complete worked history still verifies.

### Revised independence decision table

Replaces condition 4 and adds to condition 2 of the Repair 1 table. Other conditions unchanged.

| Status | Exact condition |
|---|---|
| (history refused) | As in Repair 1. `H-GIT` now also covers a fingerprint that cannot be computed for the file and a path that is a directory |
| `not-independent` | As in Repair 1. Still outweighs everything below (row E23) |
| `verified` | All of: 1. one lock of this baseline; 2. Q₀ evidence, and **every program event** proven as in the R1 table; 3. the lock commit strictly before Q₀'s; 4. **the complete reachable history read, with no program of a recorded package ID, and nothing unresolved, in any commit not after the lock or not from Q₀**, and no run, binding or program commit before Q₀'s; 5–7 as in Repair 1 |
| `unverified` | Anything else, with every reason |

Original credit (every baseline item) needs `verified`. In every unverified or refused row of the matrix it is 0 of 17.

### Positive and negative controls

[repair-2/matrix.json](AV-A3/repair-2/matrix.json), 66 rows, run by `check-repair-2.py matrix` through the unchanged reviewer path (`check_history`, then `independence` with the worked disclosure and facilitator record unless the row says otherwise). Every row compares the complete set of reasons. In the temporary repositories, a separate search checks every commit not after the lock, one file at a time, with plain `git show` and `json.loads`. It shares no code with the checker and must agree with the program reasons.

Positive controls that hold: lock only, `unverified NO-Q0` (E18); valid later revisions, a repeated complete `authorship-started`, two revisions (E13–E15); the worked history (Repair 1 M01, M02, M12e, M17, M18a, M19a); a clean repository (H01); a program changed after the lock, recorded (H20) or not (H21); another package, another case, a longer ID, prose, unrelated JSON, unreadable unrelated files (N01–N06). The adverse disclosure still decides (E23). The commitment is still valid with no program (`matrix` first line of Repair 1; `check --stage-1`).

### Before-and-after independence matrix

| Row | Control | Case | Repair 1 submission | Now | Original credit now |
|---|---|---|---|---|---|
| E01 | 1 | Later revision without a fingerprint (reviewer R1) | verified | unverified NO-GIT PROGRAM-FINGERPRINT | 0/17 |
| E02 | 2 | Later revision with the baseline's fingerprint (reviewer R1) | verified | unverified NO-GIT PROGRAM-FINGERPRINT | 0/17 |
| E03 | 2 | Later revision whose evidence really is the baseline file | verified | unverified NOT-A-PROGRAM PROGRAM-FINGERPRINT Q0-NOT-FIRST (†) | 0/17 |
| E04 | 3 | Program 2 fingerprinted as source bytes | verified | unverified PROGRAM-FINGERPRINT | 0/17 |
| E05 | 2 | Baseline fingerprint on the file of program 2 | crash (`KeyError`) | H-GIT | 0/17 |
| E06 | 1 | No fingerprint, although commit and path are given | verified | unverified PROGRAM-FINGERPRINT | 0/17 |
| E07 | 4 | Later revision recorded in the ledger only | unverified NO-GIT | unverified NO-GIT | 0/17 |
| E08 | 5 | Later revision with the wrong bytes | H-GIT | H-GIT | 0/17 |
| E09 | 6 | Later revision with a missing path | H-GIT | H-GIT | 0/17 |
| E10 | 7 | Later revision in an unreachable commit | H-GIT | H-GIT · search: none | 0/17 |
| E11 | 5 | Later revision whose bytes are not a program | unverified NOT-A-PROGRAM | unverified NOT-A-PROGRAM | 0/17 |
| E12 | 8 | Second authorship-started without evidence | verified | unverified NO-GIT PROGRAM-FINGERPRINT | 0/17 |
| E13 | 8 | Second authorship-started with complete evidence | verified | verified | 17/17 |
| E14 | 9 | Valid later revision | verified | verified | 17/17 |
| E15 | 9 | Two valid later revisions | verified | verified | 17/17 |
| E16 | 10 | Complete worked history, then an unsupported revision | verified | unverified NO-GIT PROGRAM-FINGERPRINT | 0/17 |
| E17 | 11 | Unsupported revision between two valid ones | verified | unverified NO-GIT PROGRAM-FINGERPRINT | 0/17 |
| E18 | 12 | Valid lock, nothing after it | unverified NO-Q0 | unverified NO-Q0 | 0/17 |
| E19 | — | Program named only under another event name, ledger-only | unverified NO-GIT | unverified NO-GIT | 0/17 |
| E20 | — | Program recorded as a draft before the lock entry | verified | unverified Q0-NOT-FIRST | 0/17 |
| E21 | — | Run committed before the lock | verified | unverified Q0-NOT-FIRST · search: none | 0/17 |
| E22 | — | No repository supplied | unverified NO-GIT | unverified NO-GIT | 0/17 |
| E23 | 1 | Unsupported revision and an adverse disclosure | not-independent DISCLOSED | not-independent DISCLOSED | 0/17 |
| E24 | 1 | Unsupported revision, author states no facilitator took part | unverified PARTICIPATION-CONTRADICTED | unverified NO-GIT PROGRAM-FINGERPRINT PARTICIPATION-CONTRADICTED | 0/17 |
| H01 | 25 | No earlier program | verified | verified · search: none | 17/17 |
| H02 | 13 | Earlier program in prior.json (reviewer control) | unverified PROGRAM-BEFORE-LOCK Q0-NOT-FIRST | unverified PROGRAM-BEFORE-LOCK Q0-NOT-FIRST · search: found | 0/17 |
| H03 | 14 | Same bytes in prior.txt (reviewer R2) | verified | unverified PROGRAM-BEFORE-LOCK Q0-NOT-FIRST · search: found | 0/17 |
| H04 | 15 | Same bytes, no extension | verified | unverified PROGRAM-BEFORE-LOCK Q0-NOT-FIRST · search: found | 0/17 |
| H05 | 16 | Package ID written with \u002e (reviewer R2) | verified | unverified PROGRAM-BEFORE-LOCK Q0-NOT-FIRST · search: found | 0/17 |
| H06 | 16 | Member names escaped too | verified | unverified PROGRAM-BEFORE-LOCK Q0-NOT-FIRST · search: found | 0/17 |
| H07 | 17 | Other whitespace, member order and line ends | verified | unverified PROGRAM-BEFORE-LOCK Q0-NOT-FIRST · search: found | 0/17 |
| H08 | 18 | Other path and other content, same ID | verified | unverified PROGRAM-BEFORE-LOCK Q0-NOT-FIRST · search: found | 0/17 |
| H09 | 17 | A 5,000-digit number in the program | verified | unverified PROGRAM-BEFORE-LOCK Q0-NOT-FIRST · search: found | 0/17 |
| H10 | 18 | Program inside a larger JSON file | unverified PROGRAM-BEFORE-LOCK Q0-NOT-FIRST | unverified PROGRAM-BEFORE-LOCK Q0-NOT-FIRST · search: found | 0/17 |
| H11 | 19 | Earlier program deleted before the lock | verified | unverified PROGRAM-BEFORE-LOCK Q0-NOT-FIRST · search: found | 0/17 |
| H12 | 20 | Earlier program moved before the lock | unverified PROGRAM-BEFORE-LOCK Q0-NOT-FIRST | unverified PROGRAM-BEFORE-LOCK Q0-NOT-FIRST · search: found | 0/17 |
| H13 | — | Earlier program in the lock commit itself | verified | unverified PROGRAM-BEFORE-LOCK Q0-NOT-FIRST · search: found | 0/17 |
| H14 | 21 | Added and deleted on a branch, merged before the lock | verified | unverified PROGRAM-BEFORE-LOCK Q0-NOT-FIRST · search: found | 0/17 |
| H15 | 21 | Exists only in the content of a merge commit | unverified PROGRAM-BEFORE-LOCK Q0-NOT-FIRST | unverified PROGRAM-BEFORE-LOCK Q0-NOT-FIRST · search: found | 0/17 |
| H16 | 21 | Branch cut before the lock, merged after Q0 | verified | unverified PROGRAM-NOT-AFTER-LOCK Q0-NOT-FIRST · search: found | 0/17 |
| H17 | 21 | Branch cut before the lock, never merged | verified | unverified PROGRAM-NOT-AFTER-LOCK Q0-NOT-FIRST · search: found | 0/17 |
| H18 | 21 | Branch cut after the lock, beside Q0 | verified | unverified Q0-NOT-FIRST · search: none | 0/17 |
| H19 | — | Unrecorded program between lock and Q0 | verified | unverified Q0-NOT-FIRST · search: none | 0/17 |
| H20 | — | Program changed after the lock and recorded | verified | verified · search: none | 17/17 |
| H21 | — | Program changed after Q0, change not recorded | verified | verified · search: none | 17/17 |
| N01 | 22 | Earlier program of another package | verified | verified · search: none | 17/17 |
| N02 | 22 | ID differs only in capital letters | verified | verified · search: none | 17/17 |
| N03 | 22 | ID is this ID plus a suffix | verified | verified · search: none | 17/17 |
| N04 | 23 | Prose that names the package ID | verified | verified · search: none | 17/17 |
| N05 | 24 | JSON that contains the ID but is not a program | unverified PROGRAM-BEFORE-LOCK Q0-NOT-FIRST | verified · search: none | 17/17 |
| N06 | — | Binary, broken, empty, very deep and Latin-1 files | verified | verified · search: none | 17/17 |
| N07 | — | The program's path held something else before the lock | unverified PROGRAM-BEFORE-LOCK Q0-NOT-FIRST | unverified PATH-USED-BEFORE · search: none | 0/17 |
| L01 | — | First half of an earlier program | verified | unverified UNRESOLVED-CONTENT · search: none | 0/17 |
| L02 | — | Same, with an escaped ID | verified | unverified UNRESOLVED-CONTENT · search: none | 0/17 |
| L03 | — | Earlier program saved as UTF-16 | verified | unverified UNRESOLVED-CONTENT · search: none | 0/17 |
| L04 | — | Earlier program with a byte-order mark | verified | unverified UNRESOLVED-CONTENT · search: none | 0/17 |
| L05 | — | Earlier program with two id members | verified | unverified UNRESOLVED-CONTENT · search: found | 0/17 |
| L06 | — | package object with this ID, no ppl header | verified | unverified UNRESOLVED-CONTENT · search: none | 0/17 |
| L07 | — | Complete program inside a Markdown file | verified | unverified UNRESOLVED-CONTENT · search: none | 0/17 |
| L08 | — | Complete program as text inside a JSON log | verified | unverified UNRESOLVED-CONTENT · search: none | 0/17 |
| L09 | — | Q0 file starts with a byte-order mark | verified | unverified Q0-NOT-PROGRAM · search: none | 0/17 |
| G01 | 26 | Shallow clone that cuts the earlier program away | verified | unverified GIT-INCOMPLETE | 0/17 |
| G02 | 26 | Object of the earlier program missing | verified | unverified GIT-INCOMPLETE | 0/17 |
| G03 | 26 | Object of the earlier program damaged | verified | unverified GIT-INCOMPLETE | 0/17 |
| G04 | 26 | Order pretended with git replace | verified | unverified ORDER PROGRAM-NOT-AFTER-LOCK Q0-NOT-FIRST (†) | 0/17 |
| G05 | 26 | Order pretended with a grafts file | verified | unverified ORDER PROGRAM-NOT-AFTER-LOCK | 0/17 |

(†) differs from the committed prediction; recorded in [discrepancies.json](AV-A3/repair-2/discrepancies.json), below. "search" is the separate search's answer. E-rows in the worked repository have no separate search. Row titles and constructions are in `matrix.json`.

### Differences from the expectations

The expectations commit was not edited. On the first run of the repaired checker:

| Where | Predicted | Observed | Explanation |
|---|---|---|---|
| E03 | `PROGRAM-FINGERPRINT` | also `NOT-A-PROGRAM`, `Q0-NOT-FIRST` | The entry points at the baseline file in the lock commit: not a program, and before Q₀. Both reasons follow from the committed rules. Status and credit as predicted |
| G04 | `ORDER`, `PROGRAM-NOT-AFTER-LOCK` | also `Q0-NOT-FIRST` | `git replace --graft` writes a real commit holding the program, with a ref. The checker ignores the replacement for ordering, but it reads every ref, so it finds that commit, which is not after Q₀. G05 (grafts file, no commit) is exactly as predicted |
| Fault "missing ordering evidence" | E01, E07 and the `NO-GIT` rows become `verified` | E07, E19, E22 become `verified`; E01, E02, E12, E16, E17 stay `unverified` on `PROGRAM-FINGERPRINT` | Those rows have two independent reasons. The fault removes one |
| Fault "decoded identity not compared" | N01–N03 not `verified` | N03 and every worked-repository row become `unverified`; N01 and N02 stay `verified` | The fast pre-filter skips blobs without the ID's bytes or a backslash. So a program of another name is never compared, and the fault only shows where the ID's bytes occur. This is the intended invariant, shown through N03 and the worked repository, which holds other PPL programs before the lock |
| Fault "deleted content ignored" | H11, H14 | H11, H14 and also H15–H18 | The faulty version reads only the lock's and Q₀'s parents' trees. The first version of this fault also listed H19, which the committed expectations did not name; H19's file is not deleted, so it was removed from the fault's intended rows before the final run |

Found while running against the committed predictions, and fixed in the checker, not in the predictions: (1) the path check first ran for unrecognized artifacts too, giving E11 an extra `PATH-USED-BEFORE`; it now covers only recognized programs, whose path is meaningful; (2) the content cache was keyed by object ID only, so a damaged object (G03) was not re-read in a repository where it was damaged; it is now kept per repository; (3) reading `cat-file` output was quadratic (95 s); it is now linear (14 s).

**Earlier expectations affected.** No file of Repair 1 or the submission changed. One Repair 1 row reports one more reason: M16c (lock and program on unrelated branches) gives `unverified ORDER PROGRAM-NOT-AFTER-LOCK`, where Repair 1 gave `ORDER`. Its predicted reason is still present and its status is unchanged, so `repair-1 matrix` is 56/56. All other 55 rows give exactly Repair 1's full result (compared row by row with the `818bd238` checker). In `repair-1 faults`, "commit order not checked" no longer makes M16c `verified`; M16c instead loses `ORDER`, which still fails the row. M15c, M16b and M23 fail as before.

### Regression and fault results

Python 3.12.3, git 2.43.0, Node v20.20.0, `jsonschema` 4.10.3. Library built with `npm ci --offline --ignore-scripts` and `npm run build` (not committed).

| Command (`A=$P/artifacts/AV-A3`) | Repair 1 | Now |
|---|---|---|
| `python3 $A/check-formats.py check` | 124/124 | 124/124 |
| `python3 $A/check-formats.py check --stage-1` | 70/70 | 70/70 |
| `python3 $A/check-formats.py cross` | 103/103, sweep 1,439 | 103/103, sweep 1,439 |
| `python3 $A/repair-1/check-repair.py matrix` | 56/56 | 56/56 |
| `python3 $A/repair-1/check-repair.py faults` | 10/10, clean | 10/10, clean |
| `node $A/probe-outcomes.cjs` `worked-1`, `worked-2`, `outcomes`, `fingerprints`, `pre-q0`, `values` | as predicted | as predicted |
| `python3 $A/repair-2/check-repair-2.py matrix` | — | 66/66 (64 as predicted, 2 as recorded) |
| `python3 $A/repair-2/check-repair-2.py matrix --submitted` | 66/66 recorded; 38 false `verified`, 1 crash | — |
| `python3 $A/repair-2/check-repair-2.py git-failures` | — | 70/70 runs not `verified` (68/68 in the clean clone) |
| `python3 $A/repair-2/check-repair-2.py identity` | — | 26 samples: 25 equal to `JSON.parse`, 1 differs by design |
| `python3 $A/repair-2/check-repair-2.py faults` | — | 11/11 detected, clean run passes |

**git-failures.** In the worked history (55 git calls in this worktree, 53 in the clean clone, which has fewer refs) and H01 (15 calls), each call is made to fail alone (exit 128, no output). Every run is `H-GIT`, `ORDER` or `GIT-INCOMPLETE`; none is `verified`. Not tested: git exiting 0 with incomplete output. Only `cat-file` answers are counted against the request.

**identity.** Package IDs of the 26 program-like samples (the two worked programs, the earlier program, its escaped form and every single-file row) agree with Node's `JSON.parse` of the UTF-8 text, under the compiler's `identifier` test. The one difference is by design: with two `id` members, `JSON.parse` takes the last; the helper refuses to read the file as a program, and the file is `unresolved` (L05).

**Faults.** Each puts one defect back, alone, in memory, and must make its intended rows read as given. Every fault changed the source text (asserted), and all ran.

| Fault | Invariant weakened | Intended rows observed |
|---|---|---|
| Fingerprint-only event selection | Program events found by event name | E01, E02, E12 `verified` (also E04, E06, E16, E17) |
| Later revisions not checked | Every program event checked | E01, E06, E16, E17 `verified` |
| Any `-bytes/1` scheme accepted | Program scheme required | E04 `verified` |
| Missing ordering evidence read as verified | No git evidence = unshown order | E07, E19 `verified` (also E22) |
| `*.json` only | Content read whatever the file name | H03, H04 `verified` (and 14 more rows: H, L and G03) |
| Literal ID only | Every JSON spelling read | H05, H06, L03 `verified` (also L02) |
| Decoded identity not compared | Same decoded ID only | N03 `unverified PROGRAM-BEFORE-LOCK` (and every worked-repository row) |
| Deleted content ignored | Every earlier commit's tree read | H11, H14 `verified` (also H15–H18) |
| Failed git inspection ignored | Failure is never "nothing found" | G01, G02, G03 `verified` |
| Package text read as authorship | Naming is not a package | N04, N05 `unverified UNRESOLVED-CONTENT` (also N03) |
| Replace refs and grafts honoured | Ancestry as committed | G05 `verified` (G04 changes) |

Clean run after the faults: 66/66. Repair 1's ten faults are still detected (above).

### Reproduction commands

From the repository root (`P=docs/superpowers/records/pathway-language/authoring-validation`, `A=$P/artifacts/AV-A3`), full history, `jsonschema` for `cross` only, Node for the probes and `identity`:

~~~sh
python3 $A/check-formats.py check
python3 $A/check-formats.py check --stage-1
python3 $A/check-formats.py cross
python3 $A/repair-1/check-repair.py matrix
python3 $A/repair-1/check-repair.py faults            # about 4 minutes
python3 $A/repair-2/check-repair-2.py matrix          # about 15 seconds
python3 $A/repair-2/check-repair-2.py matrix --submitted
python3 $A/repair-2/check-repair-2.py git-failures    # about 1 minute
python3 $A/repair-2/check-repair-2.py identity
python3 $A/repair-2/check-repair-2.py faults          # about 2 minutes
npm ci --offline --ignore-scripts --prefix libs/pathway-language && npm run build --prefix libs/pathway-language
for m in worked-1 worked-2 outcomes fingerprints pre-q0 values; do node $A/probe-outcomes.cjs $m; done
python3 $P/check-pack.py && python3 $P/check-pack.py --base 28c303939d7fba2e48fb3e48a1a66e6e891337b0
git diff --check; bash .github/scripts/ppl-whitespace.sh
~~~

The reviewer's two snippets in `reviews/AV-A3.md` now print `unverified NO-GIT PROGRAM-FINGERPRINT` twice (R1) and `unverified PROGRAM-BEFORE-LOCK Q0-NOT-FIRST` three times (R2): rows E01, E02, H02, H03, H05.

### Historical evidence

Unchanged, byte for byte, since `818bd238`: every file under `worked/` (history, predictions, programs, records), `outcomes/`, `invalid/`, `repair-1/`, plus `examples.json`, `schemas.json` and `expectations.md`. The worked chronology `d0dd3de` → `1472a96` → `da27b4d` → `fe01d36` → `7f52e28` → `0a8d65e` is still valid and `verified` with its own records. Changed: `check-formats.py` (ordering, git reading, H-GIT fingerprint failure) and this file. Added: `repair-2/`.

### Remaining limitations

1. **Not detectable, by scope** (unchanged): drafts never committed; untruthful disclosures or records; the same plan under another package ID (row M25 is still `verified`, now with H-row companions N01–N03); authorship outside the repository; native PPL, which no helper here can read (a native Q₀ gives `Q0-NOT-PROGRAM`).
2. **What the repository holds.** The search reads every ref the clone has. A branch only on another remote or in another clone is not seen. More refs can only add reasons, never remove one.
3. **Content not read:** submodules, Git LFS pointers, compressed or archived files, encodings other than UTF-8, UTF-16 and UTF-32, and program-like text that does not have both a `package` and an `id` member with the ID. Examples: JavaScript or YAML written differently, or `"package": "<ID>"` as a plain string. Such content is `unrelated`.
4. **The unresolved pattern is a heuristic.** It errs towards `unverified`. A note that shows a `package` and `id` pair blocks `verified` until a person looks.
5. **Git that exits 0 with incomplete output** is detected only for `cat-file` answers and parent lists, not for a short `rev-list --objects` listing.
6. **Order among later revisions** is not checked: each must be at or after Q₀, but two revisions in reverse git order still verify. The lock precedes both.
7. **Ledger-only bindings and runs** are not refused or counted against: the program they name must itself be a proven program event.
8. Repair 1's limits 3–5 stand: Q₀ must be a recorded file, a non-git lock store gives `unverified`, and evidence must be reachable from the checked-out head.

### What a person must still examine

`verified` still means *on the recorded evidence*. It is not proof that a real physician worked independently. For a real submission, a person must:

1. read every item of `earlier` that the checker returns for an `unverified` history, and decide what each `UNRESOLVED-CONTENT`, `PATH-USED-BEFORE` or `PROGRAM-NOT-AFTER-LOCK` file was;
2. search the repository for the plan under another package ID or in native syntax (M25, N01);
3. check branches, remotes and clones the checker could not see, and content in submodules, LFS or archives;
4. read the free text of the disclosure and facilitator record, and confirm who signed them;
5. record the result. Nothing here replaces the author's and facilitator's statements.

### Outstanding decisions

- D-AV-03 stays **proposed**, unchanged. Not approved or widened.
- The pre-Q₀ revision category (Repair 1, O1) stays open for the owner, unchanged.
- No new decision is needed. The new reasons all give `unverified`, the existing status for missing or contradicting evidence. No refusal or `not-independent` rule was added.

### Judgments for the reviewer to challenge

1. Unreadable content that names the package gives `unverified` (not ignored, not a refusal, not `not-independent`).
2. All refs are read, not only the submitted head's history. A branch unrelated to the lock that holds the program gives `PROGRAM-NOT-AFTER-LOCK`, even if never merged (H17).
3. Duplicate member names are not accepted as proof of a program, although `JSON.parse` accepts them.
4. A Q₀ file with a byte-order mark is not a program (`Q0-NOT-PROGRAM`), because the PPL runner refuses it.
5. The path check is kept under a new name, `PATH-USED-BEFORE`, only for recognized programs, and only where no stronger reason exists.
6. The E03 and G04 explanations in `discrepancies.json`.
7. The pre-filter in note 3 of the R2 rules: it makes the "decoded identity" fault visible only where the ID's bytes occur.
8. A program-scheme fingerprint on another event name (for example `cases-revised`) makes that entry a program event (E19).

**Clean checkout.** A new full-history clone (`git clone --no-local`) of this branch at the expectations commit `1a8e1cf7`, with this submission's files copied over and committed in that scratch clone (`baf516c2`, not pushed), gave: `check` 124/124, `check --stage-1` 70/70, `cross` 103/103 (sweep 1,439), Repair 1 `matrix` 56/56 and `faults` 10/10 clean, Repair 2 `matrix` 66/66, `matrix --submitted` 66/66, `git-failures` 68/68, `identity` 26 (25 + 1 by design), `faults` 11/11 clean, all six probes as predicted after `npm ci --offline --ignore-scripts` and the build. It also gave `check-pack.py` PASS (after fetching `main`, whose clone copy was stale) and `--base 28c303939d7fba2e48fb3e48a1a66e6e891337b0` PASS, `git diff --check` clean, and `ppl-whitespace.sh` PASS. That clone's AV-A3 files differ from the pushed submission only in this paragraph. The concurrent AV-A2a commits (`d6b57180`, `a906dc27`) were merged afterwards and touch no AV-A3 file.

**Not run:** the library's test suite, typecheck and lint (no library file changed); anything by a physician.

**Next:** independent re-review of AV-A3. AV-A4 was not started.

## Repair 3 — re-review 50d708c3 (R3, R4), 2026-12-21

Pre-claim `50d708c3d4b0bc5ebcd1f57f439513e00a6f8fdd`, claim `58b39464aa383729a66ac13a297ccccce5c92ca0`, expectations `fb7ca766327843624818913b471208d729c412b8` ([repair-3/expectations.md](AV-A3/repair-3/expectations.md), [matrix.json](AV-A3/repair-3/matrix.json), [check-repair-3.py](AV-A3/repair-3/check-repair-3.py)), committed before `check-formats.py` changed. Both findings were correct and are repaired. R1, R2 and F1 stay resolved.

**For the owner, in short**

- A program whose package name was written as a number (`42`, not `"42"`) could earn "independent", although the compiler refuses such a program. The checker now keeps numbers and text apart, as the compiler does. A numeric name proves nothing and gives no original credit. A name such as `"42"` written as text is still a valid name.
- A package name containing a broken Unicode character (possible through an escape code) made the checker stop with an error instead of giving an answer. Such a name now gives "unverified", with a reason saying the history could not be searched for it. The compiler accepts such names; this is a limit of the evidence checker only.
- Nothing here needs a decision from you. The pre-Q₀ revision question (Repair 1, O1) is still open, and D-AV-03 is still proposed.

### Reproduction, before any change

Python 3.12.3, git 2.43.0, Node v20.20.0, the unchanged checker (byte-identical to `43f639a7`). The reviewer's shared snippet, unchanged, through `check-repair-3.py reviewer --submitted`:

| Package ID | `package_id` | Repair 2 result |
|---|---|---|
| `42` | `'42'` | `verified` |
| `1.75` | `'1.75'` | `verified` |
| `"demo"` | `'demo'` | `verified` |
| `"42"` | `'42'` | `verified` |
| `"\ud800"` | `'\ud800'` | `UnicodeEncodeError` in `scan` (`needles = [i.encode() for i in ids]`) |

Each run passes the structural and chain checks, `check_history`'s fingerprint and git checks (`H-GIT` not raised), the lock-before-Q₀ order, program identification and, except for the surrogate, the full-history scan and `independence`. Node, read directly: `JSON.parse` gives `number` for `42`, `0`, `-12`, `1.75`, `1e3`, `-1e-3` and long integers, and `string` for every quoted form. The library's `experimentalCompile` refuses every non-string package ID with `SOURCE_INVALID` at `/package/id`, and compiles `"42"`, `"0"`, `"-12"`, `"1.75"`, `"1e3"`, `"true"` and every unpaired-surrogate ID.

**Root causes.** R3: `decoded` used `parse_int=str, parse_float=str` (Repair 2, to avoid converting very long numbers), so a JSON number became a Python string that `package_id` accepted. R4: `package_id` returned any decoded string; an escape can decode to an unpaired surrogate, which `scan` then encoded as UTF-8.

**Same shape found in the audit** (rows of `matrix.json`, column `submitted`): earlier programs whose ID is a JSON number counted as programs of the string ID (T51–T57, T61, T63) and a header-less package object with number `42` as unresolved (T64); the text fallback turned an escaped unpaired surrogate into U+FFFD, matching an ID that really holds U+FFFD (U40); the pre-filter skipped invalid UTF-8 that the fallback would read as such an ID (U42); `str.isspace` called U+001C–U+001F blank, which the compiler does not (A05, A06, A11). Every row with an unpaired surrogate in a searched ID crashed (U01–U08, U21–U24, U43).

### R3: JSON types are kept

`decoded` now gives every JSON number as a `Number` holding its token text. It is not a string, never becomes `int` or `float` and never equals anything else, so long numbers need no limit and nothing is compared as a float. Booleans and `null` were already Python `True`, `False`, `None`. Duplicate member names, NaN, Infinity and malformed JSON still give `NOT_JSON`. Nothing tests whether a string "looks numeric": the distinction is the JSON type.

| Consumer | Behaviour now |
|---|---|
| `package_id` (Q₀ and every later program event) | only a `str` is an identity; a number, boolean, null, array or object is not a program: `Q0-NOT-PROGRAM` / `NOT-A-PROGRAM`, as the compiler refuses it |
| `classify` (earlier and nested programs) | `p["id"] in ids` with `ids` all strings: a numeric ID never matches `"42"`. A program or package object with number `42` is unrelated (T51–T58, T61, T63, T64); with string `"42"` it is a program (T59, T60, T62) or unresolved without a header (T65) |
| Text fallback `names` (unreadable files) | unchanged: it does not know JSON types, so unquoted `"id": 42` in unreadable text names `"42"` (T67). It can only give `UNRESOLVED-CONTENT`, never `program` or `verified` |
| Fingerprints (`strict`, `canonical`, `digest_bytes`), `check_binding` | do not use `decoded`; unchanged |

### R4: Unicode policy

- **Identity is the decoded string, exactly.** Escapes are decoded as JSON decodes them (an escaped pair is the same character as the literal one; `\u00e9`, `\u00E9` and `é` are the same). Case, U+0000, line feeds, U+200B, U+FFFD and every other character are kept. Composed and decomposed forms are different identities. Nothing is normalized.
- **An ID with an unpaired surrogate** (high D800–DBFF or low DC00–DFFF; Python joins valid escaped pairs, so any left is unpaired) is `UNSEARCHABLE`. `package_id` decides this before the ID can enter `ids`, the cache key, the pre-filter or the scan. `ordering` gives such a program event the new reason **`PACKAGE-ID-UNSEARCHABLE`**: `unverified`, no original credit, and that ID is not searched (other recorded IDs still are). Nothing is replaced, deleted or normalized, and the compiler is not said to refuse it.
- **Text fallback.** Escapes in unreadable text are decoded with `surrogatepass` both ways, so an escaped unpaired surrogate stays unpaired and never matches a real U+FFFD (U39, U40). Raw bytes that are not UTF-8 are still read with replacement, as `readFileSync(…, 'utf8')` reads them; such a file may name an ID holding a real U+FFFD and is then `unresolved` (U42).
- **Pre-filter.** When a searched ID contains U+FFFD, a blob that is not valid UTF-8 is classified even without the ID's bytes (U42). Otherwise unchanged.
- **Diagnostics.** Reasons are ASCII codes; no error path encodes an ID; the harness prints titles and IDs with `ascii()` or backslash escapes.

### Identity recognition boundaries

| Package ID | Compiler (observed) | Helper | Reason given |
|---|---|---|---|
| number, boolean, null, array, object | `SOURCE_INVALID` | not a program | `Q0-NOT-PROGRAM` / `NOT-A-PROGRAM` |
| empty, or only JavaScript `White_Space` | `SOURCE_INVALID` | not a program | same |
| string with an unpaired surrogate | compiles | `UNSEARCHABLE` | `PACKAGE-ID-UNSEARCHABLE` (helper limit) |
| file with duplicate member names | compiles, last wins | not accepted as proof (Repair 2 policy) | `Q0-NOT-PROGRAM` / `NOT-A-PROGRAM` = "not accepted as proof" |
| file that is not valid UTF-8 | compiles what the runner substitutes | not a program (Repair 2 supported form) | same |
| any other string | compiles | the exact string | — |

The last two rows are where the helper is narrower than the compiler and its reason code does not mean the compiler refuses. Blank now means JavaScript's `White_Space` (25 code points, `WHITE_SPACE`), the set the compiler's `identifier` uses, instead of `str.isspace` (which adds U+001C–U+001F).

### Expected and observed

`check-repair-3.py matrix`: **106/106 as predicted on the first run**, no difference from the expectations commit. `matrix --submitted`: 106/106 as recorded for `43f639a7`.

| Group | Rows | Repair 2 | Now |
|---|---|---|---|
| T01–T07 Q₀ ID a JSON number (42, 0, −12, 1.75, 1e3, −1e−3, 5,000 digits) | 7 | `verified` | `unverified Q0-NOT-PROGRAM`, 0/17 |
| T08–T14 Q₀ ID true, false, null, [], ["42"], {}, {"id":"42"} | 7 | `unverified Q0-NOT-PROGRAM` | same |
| T15–T23 Q₀ ID "42", "0", "-12", "1.75", "1e3", "true", "demo", dotted, "café-plan" | 9 | `verified` | `verified`, 17/17 |
| T31–T35 later revision, numeric ID | 5 | `verified` | `unverified NOT-A-PROGRAM` |
| T36–T39 later revision, true, null, [], object | 4 | `unverified NOT-A-PROGRAM` | same |
| T40–T43 later revision, "42", "1.75", "1e3", "true" | 4 | `verified` | `verified` |
| T51–T57 earlier program with a JSON number, Q₀ the same text as a string | 7 | `unverified PROGRAM-BEFORE-LOCK Q0-NOT-FIRST` | `verified` (different identity) |
| T58 earlier `true`, Q₀ `"true"` | 1 | `verified` | `verified` |
| T59, T60, T62 earlier or nested program with the same string | 3 | `PROGRAM-BEFORE-LOCK Q0-NOT-FIRST` | same |
| T61, T63 nested program with a number | 2 | `PROGRAM-BEFORE-LOCK Q0-NOT-FIRST` | `verified` |
| T64 / T65 header-less package object, number / string | 2 | `UNRESOLVED-CONTENT` / same | `verified` / `UNRESOLVED-CONTENT` |
| T66 unrelated data file | 1 | `verified` | `verified` |
| T67, T68 unreadable half, number / string | 2 | `UNRESOLVED-CONTENT` | same |
| T69 Q₀ `42`, earlier program `"42"` | 1 | `PROGRAM-BEFORE-LOCK Q0-NOT-FIRST` | `unverified Q0-NOT-PROGRAM` |
| U01–U08 Q₀ ID with unpaired surrogates (high, low, two high, two low, reversed, prefix + high, low + suffix, pair + high) | 8 | crash `UnicodeEncodeError` | `unverified PACKAGE-ID-UNSEARCHABLE` |
| U09–U17 Q₀ ASCII, é, 😀 literal and as escaped pair, mixed 𝒫, U+FFFD literal and escaped, decomposed é, escaped café | 9 | `verified` | `verified` |
| U21–U24 later revision with unpaired surrogates | 4 | crash | `unverified PACKAGE-ID-UNSEARCHABLE` |
| U25–U27 later revision, 😀 literal and escaped, U+FFFD | 3 | `verified` | `verified` |
| U31–U35, U38, U45 earlier program, same ID in another spelling (escaped pair, literal, nested, `\u00e9`, upper-case hex, escaped U+FFFD, `\u002e`) | 7 | `PROGRAM-BEFORE-LOCK Q0-NOT-FIRST` | same |
| U36, U37 composed versus decomposed | 2 | `verified` | `verified` |
| U39 earlier program with an escaped unpaired surrogate where Q₀ has U+FFFD | 1 | `verified` | `verified` |
| U40 same, unreadable half | 1 | `UNRESOLVED-CONTENT` | `verified` |
| U41 unreadable half with a real U+FFFD | 1 | `UNRESOLVED-CONTENT` | same |
| U42 earlier program with byte FF where Q₀ has U+FFFD | 1 | `verified` (skipped by the pre-filter) | `UNRESOLVED-CONTENT` |
| U43 Q₀ with an unpaired surrogate, earlier program with U+FFFD | 1 | crash | `unverified PACKAGE-ID-UNSEARCHABLE` |
| U44 earlier program whose ID is Q₀'s plus an unpaired surrogate | 1 | `verified` | `verified` |
| A01–A04 empty, space, tab/LF/U+3000, U+0085 | 4 | `Q0-NOT-PROGRAM` | same |
| A05, A06 U+001F, U+001C | 2 | `Q0-NOT-PROGRAM` | `verified` |
| A07–A09 U+200B, U+0000, escaped line feed | 3 | `verified` | `verified` |
| A10 two `id` members | 1 | `Q0-NOT-PROGRAM` | same (policy) |
| A11 Q₀ U+001F, earlier program U+001F | 1 | `Q0-NOT-PROGRAM` | `PROGRAM-BEFORE-LOCK Q0-NOT-FIRST` |
| A12 `DEMO` versus `demo` | 1 | `verified` | `verified` |

Every row also asserts, through the checker's own functions, the decoded JSON type of the varied token, the kind returned by `package_id`, and the classification of the earlier file. Original credit is 17/17 exactly on the `verified` rows and 0/17 elsewhere; no baseline, revision or binding changed.

The reviewer's snippet now prints (`check-repair-3.py reviewer`):

```
42 None ('unverified', ['Q0-NOT-PROGRAM'])
1.75 None ('unverified', ['Q0-NOT-PROGRAM'])
'demo' 'demo' ('verified', [])
'42' '42' ('verified', [])
'\ud800' UNSEARCHABLE ('unverified', ['PACKAGE-ID-UNSEARCHABLE'])
```

### Node differential comparison

`check-repair-3.py differential` writes every distinct program file of the matrix (95), reads each in Node with `readFileSync(…, 'utf8')` and `JSON.parse`, and compiles it with `experimentalCompile` from the built library. **93 agree** on all of: same JSON type of `package.id`; `package_id` is `None` exactly when the compiler refuses `/package/id`; identical UTF-16 code units of the ID (unpaired surrogates included); `UNSEARCHABLE` exactly when Node's ID has an unpaired surrogate. **2 differ by design**: A10 (duplicate names; `JSON.parse` keeps the last, the helper does not accept it as proof) and U42's earlier file (invalid UTF-8; Node substitutes U+FFFD, the helper does not read it as a program). 0 others. The compiler's verdict equals the matrix's `compiler` column on all 72 rows that have one. `WHITE_SPACE` equals JavaScript's 25 `White_Space` code points over all of U+0000–U+10FFFF; `isspace` differs at U+001C–U+001F. Repair 2's `identity` mode still gives 26 samples, 25 equal, 1 by design.

### Faults

`check-repair-3.py faults`: 15 faults, each alone, in memory, on a copy of the repaired source. Each mutation applied exactly once (asserted) and the source changed. A fault counts only when every intended row reads exactly as intended; a crash counts only where the intended result is the crash itself. All 15 detected; afterwards the unchanged checker passes all 106 rows.

| Fault | Intended rows, all observed | Other rows that failed |
|---|---|---|
| `parse_int=str` restored | T01–T03, T07, T31, T32, T35 `verified`; T51–T53, T57, T61, T69 `PROGRAM-BEFORE-LOCK`; T64 `UNRESOLVED-CONTENT` | T66 (status unchanged, decoded type `string`) |
| `parse_float=str` restored | T04–T06, T33, T34 `verified`; T54–T56, T63 `PROGRAM-BEFORE-LOCK` | none |
| numeric IDs accepted as strings | T01–T07, T31–T35 `verified`; T69 `PROGRAM-BEFORE-LOCK` | none |
| numeric-looking string IDs rejected | T15–T20, T59 `Q0-NOT-PROGRAM`; T40–T43 `NOT-A-PROGRAM` | T51–T58, T60–T68 (their Q₀ IDs are numeric-looking strings) |
| representability check skipped | U01–U08, U21–U24, U43 `crash (UnicodeEncodeError)` (the original R4) | none |
| unpaired high surrogate allowed | U01, U03, U06, U08, U21, U24, U43 crash | none (U05 still caught by its low surrogate) |
| unpaired low surrogate allowed | U02, U04, U07, U22 crash | none |
| malformed identity replaced with U+FFFD | U01–U08, U21–U24 `verified`; U43 `PROGRAM-BEFORE-LOCK` | none |
| supplementary characters rejected | U11–U13, U25, U26, U31–U33 `PACKAGE-ID-UNSEARCHABLE` | none |
| NFC normalization | U37 `PROGRAM-BEFORE-LOCK` | none |
| later revision identity skipped | T31–T39, U21–U24 `verified` | none |
| unsearchable identity not reported | U01–U08, U21–U24, U43 `verified` | none |
| Python whitespace restored | A05, A06, A11 `Q0-NOT-PROGRAM` | none |
| lossy escape decoding in the fallback | U40 `UNRESOLVED-CONTENT` | none |
| invalid UTF-8 skipped by the pre-filter | U42 `verified` | none |

**Masking by the pre-filter.** Last round's "decoded identity" fault was hidden on two rows by the speed pre-filter. Here every intended historical row holds the searched ID's bytes or a backslash, so the pre-filter cannot hide it, except U42, whose file has neither; the new invalid-UTF-8 condition is what reaches it, and its own fault (last row) shows that U42 is then lost. No intended row was masked. The three "only a crash" faults detect by the original exception; every other fault detects by a controlled status.

### Regression

Python 3.12.3, git 2.43.0, Node v20.20.0, `jsonschema` 4.10.3, library built with `npm run build` (not committed; `dist/` and `node_modules/` are ignored).

| Command (`A=$P/artifacts/AV-A3`) | Repair 2 | Now |
|---|---|---|
| `check-formats.py check` | 124/124 | 124/124 |
| `check-formats.py check --stage-1` | 70/70 | 70/70 |
| `check-formats.py cross` | 103/103, sweep 1,439 | 103/103, sweep 1,439 |
| `repair-1/check-repair.py matrix` / `--submitted` | 56/56 / 31/56 recorded | 56/56 / 31/56 recorded |
| `repair-1/check-repair.py faults` | 10/10, clean | 10/10, clean |
| `repair-2/check-repair-2.py matrix` | 66/66 (E03, G04 as recorded) | 66/66 (E03, G04 as recorded) |
| `repair-2/check-repair-2.py matrix --submitted` | 66/66 | 66/66 |
| `repair-2/check-repair-2.py git-failures` | 70/70 not `verified` here (68 in a clean clone) | 70/70 here (55 worked + 15 H01 calls), 68/68 in the clean clone (53 + 15) |
| `repair-2/check-repair-2.py identity` | 26: 25 + 1 by design | same |
| `repair-2/check-repair-2.py faults` | 11/11, clean | 11/11, clean |
| `probe-outcomes.cjs` six modes | as predicted | as predicted |
| `repair-3/check-repair-3.py matrix` / `--submitted` | — | 106/106 / 106/106 recorded |
| `repair-3/check-repair-3.py reviewer` | — | as above |
| `repair-3/check-repair-3.py differential` | — | 95: 93 + 2 by design |
| `repair-3/check-repair-3.py faults` | — | 15/15, clean |

No earlier prediction or control was adjusted. The git-call count depends on the refs of the checkout (the history graph reads every ref); no call count changed with this repair.

### Reproduction commands

From the repository root (`P=docs/superpowers/records/pathway-language/authoring-validation`, `A=$P/artifacts/AV-A3`), full history:

~~~sh
python3 $A/check-formats.py check; python3 $A/check-formats.py check --stage-1; python3 $A/check-formats.py cross
python3 $A/repair-1/check-repair.py matrix; python3 $A/repair-1/check-repair.py faults        # about 4 minutes
python3 $A/repair-2/check-repair-2.py matrix; python3 $A/repair-2/check-repair-2.py matrix --submitted
python3 $A/repair-2/check-repair-2.py git-failures; python3 $A/repair-2/check-repair-2.py identity; python3 $A/repair-2/check-repair-2.py faults
npm ci --offline --ignore-scripts --prefix libs/pathway-language && npm run build --prefix libs/pathway-language
python3 $A/repair-3/check-repair-3.py matrix; python3 $A/repair-3/check-repair-3.py matrix --submitted
python3 $A/repair-3/check-repair-3.py reviewer; python3 $A/repair-3/check-repair-3.py reviewer --submitted
python3 $A/repair-3/check-repair-3.py differential; python3 $A/repair-3/check-repair-3.py faults
for m in worked-1 worked-2 outcomes fingerprints pre-q0 values; do node $A/probe-outcomes.cjs $m; done
python3 $P/check-pack.py && python3 $P/check-pack.py --base 50d708c3d4b0bc5ebcd1f57f439513e00a6f8fdd
git diff --check; bash .github/scripts/ppl-whitespace.sh
~~~

### Historical evidence

Unchanged since the pre-claim `50d708c3`, compared with `git diff --quiet`: every file under `worked/`, `outcomes/`, `invalid/`, `repair-1/`, `repair-2/`, plus `examples.json`, `schemas.json`, `expectations.md`, `probe-outcomes.cjs`, every review record, `SPEC.md`, `DECISIONS.md`, `CASES.md` and `libs/`. The files of `worked/`, `outcomes/`, `invalid/`, `repair-1/`, `examples.json`, `schemas.json` and `expectations.md` are also unchanged since `818bd238`. `repair-3/` is unchanged since the expectations commit. Changed: `check-formats.py` (`Number`, `UNSEARCHABLE`, `WHITE_SPACE`, `scalar`, `utf8`, `package_id`, the fallback's escape decoding, the pre-filter, one reason in `ordering`), this file and the AV-A3 tracker row. The worked chronology is still `verified` with its own records.

### Remaining limitations

1. **Git evidence cannot prove**, unchanged: the absence of unpublished or uncommitted work; that a disclosure or record is true; earlier authorship under an unrelated package name (M25, N01–N03); history beyond the refs of the local repository; native PPL identity, which no helper here reads.
2. **Narrower than the compiler** (table above): an ID with an unpaired surrogate gives `PACKAGE-ID-UNSEARCHABLE`; duplicate member names and invalid UTF-8 keep Repair 2's "not accepted as proof". None of these can give `verified`.
3. **The text fallback ignores JSON types** in unreadable files (T67): an unquoted number there names the string ID and gives `UNRESOLVED-CONTENT`, never more.
4. **Different identities are different.** An earlier program under the number `42`, the decomposed form, other case or other whitespace is not the same package as `"42"`, the composed form, and so on. A person may judge it the same plan, as with M25.
5. Repair 2's limitations 2–8 stand.

### Outstanding decisions

- D-AV-03 stays **proposed**, unchanged.
- The pre-Q₀ revision category (Repair 1, O1) stays open for the owner, unchanged.
- No new decision. `PACKAGE-ID-UNSEARCHABLE` is an `unverified` reason, the existing status for evidence that cannot be shown.

### Judgments for the reviewer to challenge

1. A numeric package ID at Q₀ or in a revision is "not a program" (`Q0-NOT-PROGRAM` / `NOT-A-PROGRAM`), matching the compiler's refusal, rather than a new reason.
2. An unpaired-surrogate ID gets its own reason (`PACKAGE-ID-UNSEARCHABLE`) instead of `Q0-NOT-PROGRAM`, because the compiler accepts it.
3. An earlier program or package object whose ID is the JSON number `42` is unrelated to `"42"` (not unresolved), like an ID in other case (N02).
4. The text fallback still lets an unquoted number name a string ID (T67).
5. Invalid UTF-8 is read with replacement in the fallback, so it can name an ID with a real U+FFFD (U42 `unresolved`), while an escaped unpaired surrogate cannot (U40 `verified`).
6. `WHITE_SPACE` is a fixed list taken from Node 20's `\p{White_Space}`; a future Unicode change to that property would need the list updated (the differential check would show it).

**Clean checkout.** A new full-history clone (`git clone --no-local`, not shallow) of this branch at `4284ad21` (the expectations commit merged with the concurrent AV-A2a claim and expectations), with this submission's three changed files copied over and committed in that scratch clone (`fccca79d`, not pushed), the library installed with `npm ci --offline --ignore-scripts` and built: `check` 124/124, `check --stage-1` 70/70, `cross` 103/103 (sweep 1,439), Repair 1 `matrix` 56/56 and `faults` 10/10 clean, Repair 2 `matrix` 66/66, `matrix --submitted` 66/66, `git-failures` 68/68, `identity` 26 (25 + 1 by design), `faults` 11/11 clean, Repair 3 `matrix` 106/106, `matrix --submitted` 106/106, `reviewer` as above, `differential` 95 (93 + 2 by design), `faults` 15/15 clean, all six probes as predicted, `check-pack.py` PASS, `--base 50d708c3d4b0bc5ebcd1f57f439513e00a6f8fdd` PASS, `git diff --check` clean and `ppl-whitespace.sh` PASS. That clone's files differ from this submission only in this paragraph, the two after it, and the clean-clone count in the regression table's git-failures cell.

**Not run:** the library's test suite, typecheck and lint (no library file changed); `repair-1 matrix --submitted` and `reviewer --submitted` in the clean clone (both run in this worktree: 31/56 as recorded, and the original crash); anything by a physician.

**Next:** independent re-review of AV-A3. AV-A4 and AV-B5 were not started.
