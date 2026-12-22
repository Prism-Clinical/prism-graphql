# AV-A4 Repair 2 — expectations (committed before the repaired accounting)

Review: independent re-review 1 (commit `36254975`), findings **R1** (a retry can use a different prediction baseline) and **R2** (multiple retries lose the identity of the supplying attempt). Claim `fd2924f809ba87a3fbfc5b7b4533c6ce6d85113e` (pre-claim head `36254975ae7c84b6db5108a246e30625bb67fe3e`).

This file, `expected.json`, `write-expected.py` (the hand-typed table that writes `expected.json`), `build-r2.py`, `examples/` and `repro/` are committed **before** any repaired admission, provenance or accounting code exists. Nothing here was computed by the repaired accounting. The checker `check-a4-r2.py` is written afterwards; it compares every observation with `expected.json` and never writes it. A wrong prediction is recorded as a discrepancy in the artifact; the prediction and the check are not edited.

All documents are synthetic and fictional. This is reference evidence for a specification, not AV-B9 and not human validation.

## 0. Reproduction before any change

Recorded in `repro/` (Node v20.20.0, Python 3.12.3), against the unmodified Repair 1 `account()` at `36254975`:

| Run | Observed | Mechanism |
|---|---|---|
| `repro/reviewer-repro.py` (the review's script, verbatim, run from the pack root) | `7/8`, `8/8`, `retry-1` (`repro/reviewer-before.txt`) | R1: admission compares only `attempt["execution"] != attempts[0]["execution"]` (repair-1/check-a4-r1.py:135). The execution fingerprint excludes predictions by design (§5.9), so a report compared against any binding or prediction set passes. R2: the view is labelled `admissible[0]["id"]` (:150) and filled by `next(...)` over the list (:148), which stores only the primary, not the supplier |
| `repro/extra-repro.py` R1-x1 | a report relabelled `track: revised`, `policy: /2` is admitted, 8/8 | the report's `policy` and `track` are never read |
| R1-x2 | an attempt declaring the original execution fingerprint with a report of another execution is admitted, 8/8 | the declared `execution` is never compared with `report.inputs.execution` |
| R2-x1 | three retries, only the third succeeds: the view is labelled with the first | as R2 above |
| R2-x2 | `retryOf` unknown, self or null: admitted | `retryOf` is never read |
| R2-x3 | duplicate attempt IDs: admitted | no uniqueness rule |
| R2-x4 | swapping two admissible retries changes the retry score (8/8 vs 7/8) | order = list position |

## 1. Rules (what the repaired reference implements; restated normatively in AV-A4.md § Repair 2)

### 1.1 Attempt record

One record per execution-and-comparison attempt, appended to the submission history (P7, append-only, R-IND-5):

| Member | Content |
|---|---|
| `attemptId` | Non-empty string. The attempt's identity. Unique within one evaluation's history |
| `sequence` | Integer. Its position in the append-only history, assigned when the record is appended. The only ordering key |
| `retryOf` | `null` for the original. For a retry: the `attemptId` of the original attempt. Retries are never retries of retries |
| `execution` | Declared `ppl-av-execution/1` fingerprint |
| `actualResults` | Declared fingerprint of its actual-results document |
| `report` | Its `ppl-av-comparison-report/1` document |
| `label` | Optional display text. Never read |

Any other member, a non-string or empty `attemptId`, or an `execution`/`actualResults` that is not a `{scheme, sha256}` fingerprint: `ATTEMPT-RECORD-INVALID`.

### 1.2 The original

The original is the attempt the measure-1 record designates (P3: first execution of the first bound program). It is passed to the accounting explicitly, never found by position. It must be self-consistent, or the accounting refuses to produce any measure (`ORIGINAL-INVALID`, a defect in the history, raised, not scored): `retryOf` null; integer `sequence`; a report; declared `execution` and `actualResults` equal to the report's `inputs`; `track` `original`; `inputs.predictions` exactly `[baseline fingerprint]`; every baseline key in the report exactly once. The original record never changes (Q2).

### 1.3 Identities: checked directly, established by fingerprints, derived

| Identity the task names | How a retry establishes it |
|---|---|
| Original attempt identity | **Direct**: `retryOf` equals the original's `attemptId` |
| Execution fingerprint | **Direct**: `report.inputs.execution` equals the original report's `inputs.execution`; the declared `execution` must equal the report's |
| Submitted program identity (bytes, format) | **By fingerprint**: `ppl-av-execution/1` covers `program.{format, fingerprint}` (§5.9) |
| Execution configuration | **By fingerprint**: execution (configuration fingerprint) and binding (`configuration`) |
| Patient case collection and case identities | **By fingerprint**: execution (`cases`, the AV-A3 collection fingerprint, which covers every case fingerprint) and binding (`cases.collection`, `cases.items`) |
| Engine identity, executor version | **By fingerprint**: execution (`engine`, `executor`) |
| Program binding (bound program fingerprint, package ID, revision) | **By fingerprint**: binding (`program`) |
| Locked prediction baseline fingerprint | **Direct**: `report.inputs.predictions` equals `[baseline]`; also inside the binding (`tracks.original.baseline`) |
| Comparison track | **Direct**: `report.track` equals `original` |
| Target identities and mappings | **By fingerprint**: binding (`targets`). **Direct cross-check** of the report body: for every baseline key, the retry item's `kind`, `scope` and `from` equal the original item's, and its `declarationId` too whenever both items carry one (a not-compared item carries none) |
| Comparison policy version | **Direct**: `report.policy` equals the original report's |
| Source identity | **By fingerprint**: binding (`source`) |
| The baseline item set | **Derived**: the keys `(baseline fingerprint, caseId, targetId)`; the report must contain each exactly once |
| Actual-results identity | **Direct**: declared `actualResults` equals `report.inputs.actualResults`. Not required to equal the original's: a retry's actual results differ by definition |

No new fingerprint is introduced. The comparison identity of a report is the tuple `(policy, track, inputs.binding, inputs.predictions)` plus the item mapping fields; the execution identity is `inputs.execution`.

### 1.4 Admission checks

Every check runs independently; every failing check adds its reason; reasons are sorted by UTF-16 code units. A retry is **admitted** only with no reason. A report-based check is skipped when the report or the member it reads is absent (then `ATTEMPT-REPORT-MISSING` or `RETRY-REPORT-INVALID` applies).

| Reason | When |
|---|---|
| `ATTEMPT-RECORD-INVALID` | §1.1 shape |
| `ATTEMPT-ID-DUPLICATE` | Another record (a retry, or the original) has the same `attemptId`, and every record with that ID is identical. Every such retry record is refused |
| `ATTEMPT-ID-CONFLICT` | As above, but the records with that ID differ |
| `ATTEMPT-SEQUENCE-INVALID` | `sequence` is not an integer greater than the original's |
| `ATTEMPT-SEQUENCE-DUPLICATE` | A retry record with a different `attemptId` has the same `sequence` |
| `RETRY-LINK-MISSING` | `retryOf` absent or null |
| `RETRY-SELF-REFERENCE` | `retryOf` equals the record's own `attemptId` |
| `RETRY-ORIGINAL-UNKNOWN` | `retryOf` names no attempt of this history |
| `RETRY-LINK-INVALID` | `retryOf` names a known attempt that is neither the original nor the record itself (retries of retries, cycles) |
| `RETRY-NOT-PERMITTED` | The original has no externally not-evaluated item (kept from Repair 1) |
| `ATTEMPT-REPORT-MISSING` | No report |
| `ATTEMPT-REPORT-CONTRADICTS` | Declared `execution` or `actualResults` differs from the report's `inputs` |
| `RETRY-INPUTS-DIFFER` | `report.inputs.execution` differs from the original's (kept from Repair 1, now read from the report, not the declaration) |
| `RETRY-POLICY-DIFFERS` | `report.policy` differs |
| `RETRY-TRACK-DIFFERS` | `report.track` is not `original` |
| `RETRY-BINDING-DIFFERS` | `report.inputs.binding` differs |
| `RETRY-BASELINE-DIFFERS` | `report.inputs.predictions` is not exactly `[baseline]` |
| `RETRY-MAPPING-DIFFERS` | §1.3 item cross-check fails for some baseline key |
| `RETRY-REPORT-INVALID` | A required identity member (`policy`, `track`, `inputs.binding`, `inputs.predictions`, `inputs.execution`, `inputs.actualResults`) is absent or null, or the report does not contain every baseline key exactly once |

### 1.5 Approach

Of the two approaches in the task, the repair takes **(1) verify that the retry report was produced against the exact original comparison baseline and binding**:
- it uses only identities that already exist (binding, predictions and execution fingerprints, policy, track), so nothing new enters the executor or the execution fingerprint;
- the measure record is already read from reports (§9.2, §R5), and the original's report is trusted to the same extent; requiring a retry's report to carry the same comparison identity adds no new trust assumption;
- a retry whose report was made against other inputs is refused, and nothing is lost: its actual results are preserved, and the pipeline can compare them against the original binding (P5) and append that as a new attempt, which then gives exactly what the original baseline gives.

Approach (2), recomparison inside the accounting, would make the measure step depend on the comparator and on the prediction documents. It stays available to AV-B9 as defence in depth (§8).

### 1.6 Ordering

Admitted retries are ordered by `sequence` (unique by admission). Input order, `attemptId`, `label`, timestamps and file order are never read. Refused records are listed by `(sequence if an integer, else after all integers; attemptId; reasons)`.

### 1.7 Retry view and per-item provenance

A retry view exists when at least one retry is admitted. For each baseline key:
- **Original result** (original primary is not `not-evaluated`): the view keeps the original's record, supplied by the original attempt. Every admitted retry with a *result* (primary not `not-evaluated`) whose observation differs from the original's is listed in `inconsistent`, never adopted.
- **Externally not evaluated in the original**: supplied by the **first** admitted retry, by `sequence`, that has a result for this key; `recovered: true`. Every later admitted retry with a result whose observation differs from the credited one is listed in `conflicts`, never adopted. If no retry has a result, the original's `not-evaluated` record stays, supplied by the original.
- An observation is `(primary, item status, item fields)`. A retry that did not evaluate an item never conflicts and is never credited for it.
- Each view item carries `primary`, `attribution`, `recovered`, and its supplying attempt's `attemptId`, `sequence`, report fingerprint and `actualResults` fingerprint.
- The view lists `admitted` (by sequence) and `contributing` (admitted retries that supplied at least one item, by sequence). It has no single attempt identity and no execution identity of its own: it is a combination of attempts, never presented as one execution.
- Every refused record is listed with its `attemptId`, `sequence` and reasons. Nothing is dropped.

### 1.8 Compared output (per case)

`original`: measure of the original report (`denominator`, `status`, `numerator`, `score`, non-zero `counts`); `refused`: `[{attemptId, sequence, reasons}]`; `retry`: null, or `{measure, admitted, contributing, items: {key: {primary, attempt, recovered}}, inconsistent: [{key, attempt, original, observed}], conflicts: [{key, credited, attempt, creditedPrimary, observedPrimary}]}` (`inconsistent` and `conflicts` sorted by key, then sequence). Report and actual-results fingerprints per item are checked by P-PROV, not by the case checks.

## 2. Inputs

`expected.json` `reports` names every report a scenario uses: committed reports, reports made by AV-A4's preserved reference comparator (`check-a4.py` `compare()`, unchanged) from `build-r2.py` documents, and six constructed reports (R-01 with the listed edits). `reportStatuses` predicts the comparator's item statuses for every non-committed report (check RPT). Execution override notation in a case: `{"executionOf": R}` = the declared `execution` is report R's `inputs.execution`; `{"actualResultsOf": R}` likewise. Otherwise the declared values are the report's own.

`P-01x` and `B-01x` are re-review 1's exact construction (P-01 with `missing/applicability` expected False; B-01 with its baseline replaced). Check REV-INPUTS requires them to equal the reviewer's in-memory construction byte for byte.

## 3. Admission and provenance matrix

Original measure of `R-03`, `RX-F` and `RID10`: 4 match, 4 not-evaluated, `partial`, no score. Every case below is a check with the same ID; it passes only if the whole compared output (§1.8) equals `expected.json`.

| Case | Situation | Original | Later attempts (`id#sequence report`) | Original measure | Refused: reasons | Retry view | Recovered items by supplying attempt | Inconsistent / conflicts |
|---|---|---|---|---|---|---|---|---|
| R1-01 | identical execution and comparison identities | a0#0 R-03 | a1#1 R-01 | partial 4/8, score none | — | complete 8/8, score 8/8; admitted a1; contributing a1 | a1: missing/applicability match, missing/f.demo match, missing/p.demo match, missing/q.demo match | — |
| R1-02 | identical execution; a different locked prediction fingerprint (rationale only) and its binding | a0#0 R-03 | a1#1 RR-S | partial 4/8, score none | a1#1: RETRY-BASELINE-DIFFERS, RETRY-BINDING-DIFFERS | none | — | — |
| R1-02b | constructed: report claims the original binding but a different prediction fingerprint | a0#0 R-03 | a1#1 R-01-pred | partial 4/8, score none | a1#1: RETRY-BASELINE-DIFFERS | none | — | — |
| R1-03 | identical execution; a different binding, same baseline | a0#0 R-03 | a1#1 RB-S | partial 4/8, score none | a1#1: RETRY-BINDING-DIFFERS | none | — | — |
| R1-04 | identical execution; applicability and p.demo mapped to each other's declaration | a0#0 R-03 | a1#1 RM-S | partial 4/8, score none | a1#1: RETRY-BINDING-DIFFERS, RETRY-MAPPING-DIFFERS | none | — | — |
| R1-04b | constructed: report claims the original binding; its p.demo items name another declaration | a0#0 R-03 | a1#1 R-01-map | partial 4/8, score none | a1#1: RETRY-MAPPING-DIFFERS | none | — | — |
| R1-05 | constructed revised-track report: track revised, baseline plus a revision, one item from the revision | a0#0 R-03 | a1#1 R-01-rev | partial 4/8, score none | a1#1: RETRY-BASELINE-DIFFERS, RETRY-MAPPING-DIFFERS, RETRY-TRACK-DIFFERS | none | — | — |
| R1-05b | constructed: only the track relabelled | a0#0 R-03 | a1#1 R-01-track | partial 4/8, score none | a1#1: RETRY-TRACK-DIFFERS | none | — | — |
| R1-06 | constructed: policy /2 | a0#0 R-03 | a1#1 R-01-policy | partial 4/8, score none | a1#1: RETRY-POLICY-DIFFERS | none | — | — |
| R1-07 | changed program bytes | a0#0 R-03 | a1#1 RP | partial 4/8, score none | a1#1: RETRY-INPUTS-DIFFER | none | — | — |
| R1-08 | changed case input | a0#0 R-03 | a1#1 RC | partial 4/8, score none | a1#1: RETRY-INPUTS-DIFFER | none | — | — |
| R1-09 | changed configuration | a0#0 R-03 | a1#1 RK | partial 4/8, score none | a1#1: RETRY-INPUTS-DIFFER | none | — | — |
| R1-10 | changed engine identity; every item matched | a0#0 R-03 | a1#1 RE | partial 4/8, score none | a1#1: RETRY-INPUTS-DIFFER | none | — | — |
| R1-11 | attempt declares the original execution fingerprint; its report is of another execution | a0#0 R-03 | a1#1 RE execution={"executionOf": "R-03"} | partial 4/8, score none | a1#1: ATTEMPT-REPORT-CONTRADICTS, RETRY-INPUTS-DIFFER | none | — | — |
| R1-11b | attempt declares AR-S's actual results; its report is of AR-F | a0#0 R-03 | a1#1 R-03 actualResults={"actualResultsOf": "R-01"} | partial 4/8, score none | a1#1: ATTEMPT-REPORT-CONTRADICTS | none | — | — |
| R1-11c | the original's declared execution contradicts its report | a0#0 R-03 execution={"executionOf": "R-02"} | a1#1 R-01 | — | raises `ORIGINAL-INVALID` | — | — | — |
| R1-12 | report without its binding identity | a0#0 R-03 | a1#1 R-01-nobinding | partial 4/8, score none | a1#1: RETRY-REPORT-INVALID | none | — | — |
| R1-13 | re-review 1 counterexample: a different prediction would improve the retry score (8/8) | a0#0 RX-F | a1#1 R-01 | partial 4/8, score none | a1#1: RETRY-BASELINE-DIFFERS, RETRY-BINDING-DIFFERS | none | — | — |
| R1-14 | a different prediction that would worsen the retry score (7/8) | a0#0 R-03 | a1#1 RX-S | partial 4/8, score none | a1#1: RETRY-BASELINE-DIFFERS, RETRY-BINDING-DIFFERS | none | — | — |
| R1-15 | unchanged baseline; genuine external failure (ID-10, LIMIT-TOTAL-TIME); valid successful retry | a0#0 RID10 | a1#1 R-01 | partial 4/8, score none | — | complete 8/8, score 8/8; admitted a1; contributing a1 | a1: missing/applicability match, missing/f.demo match, missing/p.demo match, missing/q.demo match | — |
| REV-1 | reviewer: retry with the locked prediction baseline: 7/8 | orig#0 RX-F | next#1 RX-S | partial 4/8, score none | — | complete 7/8, score 7/8; admitted next; contributing next | next: missing/applicability mismatch, missing/f.demo match, missing/p.demo match, missing/q.demo match | — |
| REV-2 | reviewer: retry compared with different predictions: was 8/8, now refused | orig#0 RX-F | next#1 R-01 | partial 4/8, score none | next#1: RETRY-BASELINE-DIFFERS, RETRY-BINDING-DIFFERS | none | — | — |
| REV-3 | reviewer: retry-1 failed again, retry-2 supplied every recovered item | orig#0 RX-F | retry-1#1 RX-F; retry-2#2 RX-S | partial 4/8, score none | — | complete 7/8, score 7/8; admitted retry-1, retry-2; contributing retry-2 | retry-2: missing/applicability mismatch, missing/f.demo match, missing/p.demo match, missing/q.demo match | — |
| REV-4 | both reviewer comparisons in one history: the different-prediction one cannot improve the view | orig#0 RX-F | next#1 RX-S; next2#2 R-01 | partial 4/8, score none | next2#2: RETRY-BASELINE-DIFFERS, RETRY-BINDING-DIFFERS | complete 7/8, score 7/8; admitted next; contributing next | next: missing/applicability mismatch, missing/f.demo match, missing/p.demo match, missing/q.demo match | — |
| REV-4r | as REV-4 with the different-prediction comparison first | orig#0 RX-F | next2#1 R-01; next#2 RX-S | partial 4/8, score none | next2#1: RETRY-BASELINE-DIFFERS, RETRY-BINDING-DIFFERS | complete 7/8, score 7/8; admitted next; contributing next | next: missing/applicability mismatch, missing/f.demo match, missing/p.demo match, missing/q.demo match | — |
| R2-01 | one failed original, one successful retry | a0#0 R-03 | a1#1 R-01 | partial 4/8, score none | — | complete 8/8, score 8/8; admitted a1; contributing a1 | a1: missing/applicability match, missing/f.demo match, missing/p.demo match, missing/q.demo match | — |
| R2-02 | failed retry, then a successful retry | a0#0 R-03 | a1#1 R-03; a2#2 R-01 | partial 4/8, score none | — | complete 8/8, score 8/8; admitted a1, a2; contributing a2 | a2: missing/applicability match, missing/f.demo match, missing/p.demo match, missing/q.demo match | — |
| R2-03 | two retries recover different items | a0#0 RF2 | a1#1 R-03; a2#2 RFe | not-evaluated 0/8, score none | — | complete 8/8, score 8/8; admitted a1, a2; contributing a1, a2 | a1: established/applicability match, established/f.demo match, established/p.demo match, established/q.demo match; a2: missing/applicability match, missing/f.demo match, missing/p.demo match, missing/q.demo match | — |
| R2-04 | a partial retry, then another partial retry | a0#0 RF2 | a1#1 RFe; a2#2 RFe | not-evaluated 0/8, score none | — | partial 4/8, score none; admitted a1, a2; contributing a1 | a1: missing/applicability match, missing/f.demo match, missing/p.demo match, missing/q.demo match | — |
| R2-05 | a later retry disagrees with an already recovered result | a0#0 R-03 | a1#1 R-01; a2#2 RSx | partial 4/8, score none | — | complete 8/8, score 8/8; admitted a1, a2; contributing a1 | a1: missing/applicability match, missing/f.demo match, missing/p.demo match, missing/q.demo match | conflict missing/f.demo (credited a1 match; a2 mismatch) |
| R2-05r | the first recovery is unfavourable; a later favourable result cannot replace it | a0#0 R-03 | a1#1 RSx; a2#2 R-01 | partial 4/8, score none | — | complete 7/8, score 7/8; admitted a1, a2; contributing a1 | a1: missing/applicability match, missing/f.demo mismatch, missing/p.demo match, missing/q.demo match | conflict missing/f.demo (credited a1 mismatch; a2 match) |
| R2-06 | a retry disagrees with an originally evaluated result | a0#0 R-03 | a1#1 RSy | partial 4/8, score none | — | complete 8/8, score 8/8; admitted a1; contributing a1 | a1: missing/applicability match, missing/f.demo match, missing/p.demo match, missing/q.demo match | inconsistent established/f.demo (a1 mismatch, original match) |
| R2-07 | retryOf names a retry, not the original | a0#0 R-03 | a1#1 R-03; a2#2 R-01 retryOf="a1" | partial 4/8, score none | a2#2: RETRY-LINK-INVALID | partial 4/8, score none; admitted a1; contributing none | nothing recovered | — |
| R2-08 | no retryOf | a0#0 R-03 | a1#1 R-01 retryOf=null | partial 4/8, score none | a1#1: RETRY-LINK-MISSING | none | — | — |
| R2-09 | retryOf names no known attempt | a0#0 R-03 | a1#1 R-01 retryOf="a9" | partial 4/8, score none | a1#1: RETRY-ORIGINAL-UNKNOWN | none | — | — |
| R2-10 | the same attempt record twice | a0#0 R-03 | a1#1 R-01; a1#1 R-01 | partial 4/8, score none | a1#1: ATTEMPT-ID-DUPLICATE; a1#1: ATTEMPT-ID-DUPLICATE | none | — | — |
| R2-11 | two different attempts with the same ID | a0#0 R-03 | a1#1 R-03; a1#2 R-01 | partial 4/8, score none | a1#1: ATTEMPT-ID-CONFLICT; a1#2: ATTEMPT-ID-CONFLICT | none | — | — |
| R2-11b | a retry reusing the original's ID | a0#0 R-03 | a0#1 R-01 | partial 4/8, score none | a0#1: ATTEMPT-ID-CONFLICT, RETRY-SELF-REFERENCE | none | — | — |
| R2-12 | an attempt referencing itself | a0#0 R-03 | a1#1 R-01 retryOf="a1" | partial 4/8, score none | a1#1: RETRY-SELF-REFERENCE | none | — | — |
| R2-13 | a cycle between two retries | a0#0 R-03 | a1#1 R-01 retryOf="a2"; a2#2 R-01 retryOf="a1" | partial 4/8, score none | a1#1: RETRY-LINK-INVALID; a2#2: RETRY-LINK-INVALID | none | — | — |
| R2-14 | retry of another evaluation (EX-02) submitted against this original | a0#0 R-03 | a1#1 R-02 | partial 4/8, score none | a1#1: RETRY-BASELINE-DIFFERS, RETRY-BINDING-DIFFERS, RETRY-INPUTS-DIFFER, RETRY-REPORT-INVALID | none | — | — |
| R2-15 | R2-05 with the retries given in the other input order | a0#0 R-03 | a2#2 RSx; a1#1 R-01 | partial 4/8, score none | — | complete 8/8, score 8/8; admitted a1, a2; contributing a1 | a1: missing/applicability match, missing/f.demo match, missing/p.demo match, missing/q.demo match | conflict missing/f.demo (credited a1 match; a2 mismatch) |
| R2-16 | a refused retry, then a valid retry | a0#0 R-03 | a1#1 RR-S; a2#2 R-01 | partial 4/8, score none | a1#1: RETRY-BASELINE-DIFFERS, RETRY-BINDING-DIFFERS | complete 8/8, score 8/8; admitted a2; contributing a2 | a2: missing/applicability match, missing/f.demo match, missing/p.demo match, missing/q.demo match | — |
| R2-17 | every retry fails | a0#0 R-03 | a1#1 R-03; a2#2 RID10 | partial 4/8, score none | — | partial 4/8, score none; admitted a1, a2; contributing none | nothing recovered | — |
| R2-18 | the original has no externally unevaluated item | a0#0 R-01 | a1#1 R-01 | complete 8/8, score 8/8 | a1#1: RETRY-NOT-PERMITTED | none | — | — |
| R2-19 | an attempt record with an unknown member | a0#0 R-03 | a1#1 R-01 score="8/8" | partial 4/8, score none | a1#1: ATTEMPT-RECORD-INVALID | none | — | — |
| R2-20 | two attempts with the same sequence | a0#0 R-03 | a1#1 R-03; a2#1 R-01 | partial 4/8, score none | a1#1: ATTEMPT-SEQUENCE-DUPLICATE; a2#1: ATTEMPT-SEQUENCE-DUPLICATE | none | — | — |
| R2-21 | a retry not after the original | a0#0 R-03 | a1#0 R-01 | partial 4/8, score none | a1#0: ATTEMPT-SEQUENCE-INVALID | none | — | — |
| R2-22 | an attempt without a report | a0#0 R-03 | a1#1 None execution={"executionOf": "R-01"} actualResults={"actualResultsOf": "R-01"} | partial 4/8, score none | a1#1: ATTEMPT-REPORT-MISSING | none | — | — |
| W | worked example: three visits, one original, four later attempts | w0#0 RW0 | w1#1 RW1; w2#2 RW2; w3#3 RW3; w4#4 RW4 | partial 3/12, score none | w4#4: RETRY-BASELINE-DIFFERS, RETRY-BINDING-DIFFERS | complete 10/12, score 10/12; admitted w1, w2, w3; contributing w1, w2 | w1: visit-2/applicability match, visit-2/f.demo match, visit-2/p.demo match, visit-2/q.demo match; w2: visit-3/applicability match, visit-3/f.demo match, visit-3/q.demo match, visit-3/p.demo mismatch | conflict visit-2/f.demo (credited w1 match; w3 mismatch) |

## 4. Worked example (case `W`)

A fictional clinical author locks predictions for three synthetic visits of the schematic program (`P-W`, 12 baseline items; `B-W`). Two of their predictions are wrong: visit-1 `f.demo` (they predicted False) and visit-3 `p.demo` (they predicted Unknown{Missing}). Then:

- **w0, the original** (`AR-W0`): visit-1 is evaluated; visits 2 and 3 hit an engine defect (constructed). Those 8 items are `not-evaluated`, attributed to no one.
- **w1** (`AR-W1`): visit-2 is evaluated; visit-3 hits a case time limit (constructed).
- **w2** (`AR-W2`): visit-3 is evaluated; visit-2 fails again.
- **w3** (`AR-W3`): everything is evaluated, but visit-2 `f.demo` comes back Unknown{Conflicting} (constructed nondeterminism; under SPEC §6.9 a re-run with identical inputs must be byte-identical, so this difference is engine-defect evidence).
- **w4**: someone compares w2's actual results against a different prediction document `P-W2` (visit-3 `p.demo` changed to True after seeing w2), with its binding `B-W2`.

| Item | Locked prediction | w0 observed | w0 status | w1 | w2 | w3 | Credited from | Retry view | Excluded or conflicting |
|---|---|---|---|---|---|---|---|---|---|
| visit-1 applicability | True | True | match | match | match | match | w0 | match | — |
| visit-1 f.demo | False | True | **mismatch** (author) | mismatch | mismatch | mismatch | w0 | mismatch | — |
| visit-1 p.demo | True | True | match | match | match | match | w0 | match | — |
| visit-1 q.demo | Known true, no need | same | match | match | match | match | w0 | match | — |
| visit-2 applicability | True | — | not-evaluated (external) | match | not-evaluated | match | w1 | match | — |
| visit-2 f.demo | Unknown{Missing} | — | not-evaluated (external) | match | not-evaluated | mismatch | w1 | match | w3 disagrees: kept in `conflicts`, not credited |
| visit-2 p.demo | Unknown{Missing} | — | not-evaluated (external) | match | not-evaluated | match | w1 | match | — |
| visit-2 q.demo | Unresolved{Missing}, evidence need | — | not-evaluated (external) | match | not-evaluated | match | w1 | match | — |
| visit-3 applicability | True | — | not-evaluated (external) | not-evaluated | match | match | w2 | match | — |
| visit-3 f.demo | True | — | not-evaluated (external) | not-evaluated | match | match | w2 | match | — |
| visit-3 p.demo | Unknown{Missing} | — | not-evaluated (external) | not-evaluated | **mismatch** (actual True) | mismatch | w2 | mismatch | w4 (prediction changed to True afterwards) refused: `RETRY-BASELINE-DIFFERS`, `RETRY-BINDING-DIFFERS` |
| visit-3 q.demo | Known true, no need | — | not-evaluated (external) | not-evaluated | match | match | w2 | match | — |

- **Original (w0):** 3 match, 1 mismatch, 8 not-evaluated (external). Status `partial`: **no score**. The 8 unevaluated items are not the author's errors and are not counted against them; the original record never changes.
- **Retry view:** 10 match, 2 mismatch. Status `complete`, **10/12**, shown separately from the original and labelled as a retry view. Admitted w1, w2, w3; contributing w1 (visit-2) and w2 (visit-3); w3 contributed nothing and its disagreement is listed; w4 is refused and listed.
- The author's two wrong predictions stay wrong in both. Changing a prediction after seeing a result (w4) cannot enter either.

## 5. Properties

| Check | Holds when |
|---|---|
| P-ORDER | For every case with two or more later attempts, every permutation of the attempt list gives the same output; and for every case, reversing the order of cases, items and reasons inside every report gives the same output |
| P-LABEL | Adding `label` (all the same text) to every record changes no output |
| P-PROV | Every view item names an attempt that is the original or an admitted retry; its `sequence`, report fingerprint and `actualResults` equal that record's; its primary equals the primary that attempt's report gives for that key; an item the original evaluated is supplied by the original; a recovered item is supplied by the lowest-sequence admitted retry with a result for it |
| P-RECON | Every view has each baseline key once; counts recomputed from its items equal its counts and sum to the denominator; numerator = match count; recovered keys are a subset of the original's not-evaluated keys; items supplied by a retry are exactly the recovered items; `contributing` = the distinct retry suppliers by sequence |
| P-ORIG | Every case's original output equals the output with no later attempts |
| P-RETAIN | Every later record appears exactly once, in `admitted` or in `refused` |
| P-DET | Processing every case twice from fresh copies gives identical canonical output |

Plus REV-INPUTS (P-01x and B-01x equal the reviewer's construction), RPT (comparator statuses equal `reportStatuses`) and W-ENGINE (the evaluated case records of `AR-W0`–`AR-W3` equal the engine's projection, `probe-a4.cjs`, of the schematic program over `cases-W`).

## 6. Faults (each predicted before implementation)

Each fault is a switch in `check-a4-r2.py` read by the branch it names; the branch counts a hit only when the defective behaviour actually differs from the correct one. A fault is detected only if (a) its hit count is positive and (b) the set of failing checks equals the predicted set exactly. The clean run must pass before and after the faults.

| Fault | Mutation | Predicted failing checks (exactly this set) |
|---|---|---|
| F01 | Admission compares the execution fingerprint only (policy, track, binding, baseline and mapping checks off) | R1-02, R1-02b, R1-03, R1-04, R1-04b, R1-05, R1-05b, R1-06, R1-13, R1-14, REV-2, REV-4, REV-4r, R2-14, R2-16, W |
| F02 | Prediction-baseline identity ignored | R1-02, R1-02b, R1-05, R1-13, R1-14, REV-2, REV-4, REV-4r, R2-14, R2-16, W |
| F03 | Binding identity ignored | R1-02, R1-03, R1-04, R1-13, R1-14, REV-2, REV-4, REV-4r, R2-14, R2-16, W |
| F04 | Target-mapping identity ignored | R1-04, R1-04b, R1-05 |
| F05 | A revised-track report accepted as an original-baseline retry | R1-05, R1-05b |
| F06 | The attempt's declared execution fingerprint trusted despite its report (no contradiction check; INPUTS-DIFFER on the declared value) | R1-11, R1-11b |
| F07 | retryOf ignored | R2-07, R2-08, R2-09, R2-11b, R2-12, R2-13 |
| F08 | Duplicate attempt IDs accepted | R2-10, R2-11, R2-11b |
| F09 | Every recovered item attributed to the first admitted retry | REV-3, R2-02, R2-03, W, P-PROV |
| F10 | Every recovered item attributed to the latest admitted retry | R2-03, R2-04, R2-05, R2-05r, R2-15, W, P-PROV |
| F11 | A later favourable (match) result replaces the first eligible recovered result | R2-05r, P-PROV |
| F12 | A retry overwrites an originally evaluated item it disagrees with (first such retry; not flagged as recovered) | R2-06, P-PROV, P-RECON |
| F13 | Refused retries are fill candidates as well (the admitted list itself is unchanged) | R1-02, R1-02b, R1-03, R1-04, R1-04b, R1-05, R1-05b, R1-06, R1-07, R1-08, R1-09, R1-10, R1-11, R1-11b, R1-12, R1-13, R1-14, REV-2, REV-4, REV-4r, R2-07, R2-08, R2-09, R2-10, R2-11, R2-11b, R2-12, R2-13, R2-14, R2-16, R2-18, R2-19, R2-20, R2-21, R2-22, W, P-PROV |
| F14 | Admitted retries processed in input order instead of sequence order | R2-15, P-ORDER, P-PROV |
| F15 | Conflicting and inconsistent observations dropped | R2-05, R2-05r, R2-06, R2-15, W |
| F16 | The original measure replaced by the retry view's measure | R1-01, R1-15, REV-1, REV-3, REV-4, REV-4r, R2-01, R2-02, R2-03, R2-04, R2-05, R2-05r, R2-06, R2-15, R2-16, W, P-ORIG |
| F17 | Each recovered item counted twice in the retry view's counts | R1-01, R1-15, REV-1, REV-3, REV-4, REV-4r, R2-01, R2-02, R2-03, R2-04, R2-05, R2-05r, R2-06, R2-15, R2-16, W, P-RECON |
| F18 | Recovered items carry the original's report fingerprint | P-PROV |

How the sets were derived: F01–F05 fail every case whose expected reasons include a bypassed reason (the reasons are compared exactly), plus every case where the bypass admits a retry. F13 fails every case with a refused record (the refused record becomes a fill candidate, so a view appears or changes) and P-PROV. F16 and F17 fail every case whose view recovers an item; R2-07 and R2-17 have views that recover nothing and are unaffected.

## 7. Pass criteria of `check-a4-r2.py`

- Prerequisites, each must pass unchanged: `build-examples.py --check`, `check-a4.py` (11/11), `repair-1/build-r1.py --check`, `repair-1/check-a4-r1.py` (76/76), `repair-2/build-r2.py --check`, `repair-2/write-expected.py --check`.
- Clean run: every check in `expected.json` `checks` holds.
- Every fault F01–F18 detected as in §6.
- A final clean run after the faults holds again.
- The summary line is `check-a4-r2: N/N as predicted (checks, faults, prerequisites)`; exit 0 only when everything holds.

## 8. Not predicted here; limits

- The retry report is trusted to have been produced by the comparator from the inputs it names, exactly as the original's report is. A forged report whose body contradicts its identity is caught only where the body shows it (keys, mapping fields). AV-B9 may recompare stored actual results against the original baseline as defence in depth.
- Authentication, signing and persistence of attempt records are out of scope (task).
- Conflicts and inconsistencies are listed; they do not withhold the retry view's score (as Repair 1 AC-2b). Whether they should is a judgment for the reviewer, not decided here.
