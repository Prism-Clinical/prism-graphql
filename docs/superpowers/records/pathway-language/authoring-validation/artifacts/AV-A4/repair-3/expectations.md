# AV-A4 Repair 3 — expectations (committed before the repaired accounting)

Review: independent re-review 2 (commit `0d1a57af`, target `8ad6ef33`), findings **R3** (an unevaluated retry consumes the recovery slot), **R4** (conflicting evaluated results can claim a perfect score), **R5** (missing or malformed attempt evidence passes or crashes), **R6** (duplicate detection depends on object identity), and reviewer determination **J-R2-1**. Claim `be25f798c34dac31fcc6f0edec06f771cf5b687d` (pre-claim head `0d1a57af9d1749a81a34e238f359ee6e66b8e8a6`).

Committed **before** any Repair 3 accounting, validation or checker code exists: this file, `expected.json` (written by `write-expected.py`, a hand-typed table), `world.py` (input builder: reports, records, histories, the malformed-input catalogue), `oracle.py` (independent abstract oracle for the generated matrix and the malformed table) and `repro/`. None of them imports the implementation (`account3.py`, written afterwards) and none was computed by it. The checker `check-a4-r3.py` is written afterwards; it compares observations with these files and never writes them. A wrong prediction is recorded as a discrepancy in the artifact; neither the prediction nor the check is edited.

Owner decisions Q1 and Q2 are preserved exactly as recorded in AV-A4.md § Repair 1 R5. J-R2-1 is applied as determined (SPEC §6.9, R-TEST-8) and is not widened. D-AV-08 stays `proposed`. All documents are synthetic and fictional. This is reference evidence for a specification, not AV-B9.

**Normative suite.** `repair-3/check-a4-r3.py` (with `account3.py`) embodies the Repair 3 behaviour. `check-a4.py`, `repair-1/check-a4-r1.py` and `repair-2/check-a4-r2.py` stay unedited and keep reproducing their historical results.

## 0. Reproductions before any change

Python 3.12.3, Node v20.20.0, against the unmodified Repair 2 files at `0d1a57af`. Scripts and outputs in `repro/`.

| Run | Observed (before) | Cause |
|---|---|---|
| `repro/reviewer-repro.py` (re-review 2's block, verbatim, from the pack root) → `reviewer-before.txt` | ID-10b: `[] ('4/8', ['a1'], 'invalid')`; ID-01: the same; R2-05 complete `8/8` claimed true, 1 conflict; R2-06 complete `8/8` claimed true, 1 inconsistent; original without `actualResults` on both sides: `8/8`; empty scheme/digest on both sides: `8/8`; `[r, r]`: `8/8`, contributing a1; `[r, deepcopy(r)]`: both `ATTEMPT-ID-DUPLICATE`, no view | **R3** `has_result()` (`repair-2/check-a4-r2.py:162`) tests only `primary != not-evaluated`; `invalid` (rank 1/3) and `incompatible` (rank 2) items are never evaluated but count as results, are credited (first-supplier slot taken) and later genuine results become "conflicts". **R4** conflicts/inconsistencies are listed but `r1.measure()` scores the view regardless (`:363`). **R5** `validate_original` compares two absent values as equal (`:178`), `is_fp` accepts any two strings (`:122`), `ro in retry_ids` hashes an unhashable `retryOf` (`:227`, TypeError), `rep.get` on a non-object report (`:238`, AttributeError). **R6** `x is not r` (`:214`, `:221`) excludes every occurrence of the same Python object |
| `repro/extra-repro.py` → `extra-repro-before.txt` | R3-x1 configuration refusal: 4/8, and the later genuine results listed as 4 `conflicts`; R3-x2 ID-01: 4 `inconsistent` entries invented from unevaluated items; R4-x1 two mismatches with different values: `7/8` claimed true with a conflict; R5-x1/x2 `retryOf` `{}`/`[]`: TypeError; R5-x3/x4 report `"bad"`/`[]`: AttributeError; R5-x5/x6 original without binding / policy: original accepted and the retry refused `RETRY-BINDING-DIFFERS` / `RETRY-POLICY-DIFFERS`; R5-x7 item status `bogus`: KeyError; R5-x8 case reasons a string: `8/8`; R5-x9 whitespace `attemptId`: admitted; R5-x10 matched items without field evidence: `8/8` plus 4 invented inconsistencies; R5-x11 execution fingerprint with the binding scheme: not structurally refused; R6-x1/x3 `[r, r]`, `[r, r, r]`: `8/8`; R6-x2 the JSON round trip of `[r, r]`: both refused | as above; plus **D-R3-1** (Repair 1 precedence): a `case:execution` item mismatched in an engine-defect case is `mismatch`/`author`, a matched `case:compile` item in an engine-defect case is `match` |

## 1. Invariants

| # | Invariant | Controlling requirement | Expected behaviour | Positive control | Negative control | Fault mechanism |
|---|---|---|---|---|---|---|
| I01 | The original assessment is immutable | Q2; SPEC §6.10 fixation | The original measure with any history equals the original measure with no retries | INV-11 over every case | R3-04 vs F26 | F26 replaces it |
| I02 | The baseline denominator is fixed | SPEC §6.10 | Every view and original has denominator = baseline key count | INV-14 | F28 double count | F28 |
| I03 | Predictions and comparison information never enter the executor | §5.1, §5.9 | Repair 3 adds no executor input; `ppl-av-execution/1` unchanged | check-a4.py A3 (prerequisite) | check-a4.py fault K6 (prerequisite) | K6 (existing) |
| I04 | Only a structurally valid attempt can contribute evidence | R5 | An attempt with any structural defect is refused before admission or observation | R5-06 … R5-32 follow-ups admitted | every malformed r1 refused | F14–F18, F30 |
| I05 | An admitted attempt matches the required execution and comparison identities | Repair 2 §S2; R5 | Identity checks run only on validated values | R4-11, PRED-01, R2-REG | R5-21, R5-03 | F27 |
| I06 | A refusal, invalid submission or unevaluated item cannot supply an evaluated observation | R3 | §3 eligibility table | R3-03…R3-06 | R3-01, R3-02, R3-09, R3-11 | F01, F02, F03, F04 |
| I07 | An originally evaluated item cannot be replaced | Q2 | The original supplies it in every view; disagreements go to `inconsistent` | R4-02 | R4-02 under F08 | (Repair 2 F12 rule kept) |
| I08 | An externally unevaluated item may be recovered only by a genuine eligible observation | Q2, R3 | §3 | R3-10 | R3-11 | F05, F01 |
| I09 | The earliest eligible observation by sequence supplies the recovered result | Repair 2 §S3 | First admitted retry, by `sequence`, with an eligible observation | R4-13b, R3-06 | F06, F24 | F06, F24 |
| I10 | Every credited observation has a unique, traceable supplier | R2 | Each view item names one attempt, sequence, report and actual-results fingerprint; it is eligible there | INV-12 | F25 | F25 |
| I11 | Conflicting evaluated observations are preserved and prevent a claimed retry score | J-R2-1, SPEC §6.9, R-TEST-8 | §4 | R4-01 … R4-15 | R4-03, R4-12, R4-NORM | F07, F08, F09, F10, F11 |
| I12 | Identical serialized histories produce identical accounting regardless of memory representation | R6 | Positions, never references | R6-01…R6-04, R6-EQUIV, INV-04, INV-05 | F21 | F21, F22 |
| I13 | Invalid histories cannot produce a successful assessment | R5 | `ORIGINAL-INVALID` / `ACCOUNTING-INPUT-INVALID`, no measure | R5-01…R5-05, R5-25…R5-29 | F30 | F17, F30 |
| I14 | Reordering records without changing their sequence cannot change accounting | Repair 2 §S3 | Identical output | INV-01, R4-13, R6-12 | F24 | F24 |
| I15 | Every baseline item is accounted for exactly once | SPEC §6.10 | Items = baseline keys; counts sum to the denominator | INV-14 | F28 | F28 |
| I16 | Unknown or malformed evidence cannot silently be interpreted as a valid observation | R5 | Closed members, known enumerations and codes, field evidence consistent with the status | MALFORMED-RETRY | R5-16, R5-17, R5-20, R5-31, R5-32 | F18 |
| I17 | Missing or invalid metadata cannot establish identity by matching another missing or invalid value | R5 | Fingerprints validated before comparison; comparisons only between valid values | R5-01, R5-02, R5-06 | F13, F14 | F13, F14 |
| I18 | An inadmissible attempt cannot create a conflict, improve a score or prevent a later valid recovery | R3, R5 | Refused records never reach observation collection. **Integrity exception:** a record whose own `attemptId` or `sequence` is valid and collides with another record's applies the duplicate rules of §2.4 to both (reported separately, INV-06) | R4-11, R5-* follow-ups, INV-06, INV-18 | F13 (Repair 2 F13 analogue kept in matrix) | F02, F18 |
| I19 | Structural input defects produce controlled diagnostics rather than uncaught exceptions | R5 | No exception for any JSON-compatible input | NO-EXCEPTION over every call | F19, F20 | F19, F20 |
| I20 | A genuine change in observed execution behaviour cannot be hidden by an unchanged display label, aggregate status or primary category | R4, J-R2-1 | Observations compared on item status, case class and every field (§4.2); `label` never read | R4-06, R4-07, R4-08, R6-10 | F09, F10, F33 | F09, F10, F33 |

## 2. Rules implemented by the repaired reference (`account3.py`)

### 2.1 Inputs and outcomes

`account(baseline, keys, original, retries)`. `baseline`: the locked baseline fingerprint; `keys`: the baseline item keys as `[caseId, targetId]` pairs; `original`: the record the measure-1 record designates (never found by position); `retries`: a JSON array of the later records, in any order.

Outcomes: `ACCOUNTING-INPUT-INVALID` (baseline not a valid `ppl-av-predictions/1` fingerprint; keys not an array of distinct pairs of a valid caseId and targetId; `retries` not an array), `ORIGINAL-INVALID` (§2.3), otherwise `ASSESSED`. The two invalid outcomes carry diagnostics and no measure, no refused list and no view. No input that is JSON-compatible raises.

### 2.2 Structural validation boundary (attempt envelope, fingerprints, report)

Applied identically to the original and to every retry, before admission, observation collection or scoring. Diagnostics are record-rooted JSON pointers with a short problem text.

- **Envelope:** a JSON object with members exactly from `{attemptId, sequence, retryOf, execution, actualResults, report, label}`; `attemptId`, `sequence`, `retryOf`, `execution`, `actualResults`, `report` required; `label` optional. `attemptId`: a string matching AV-A3's targetId pattern `^[A-Za-z][A-Za-z0-9._:-]*$`, at most 128 characters (so no empty, whitespace-only or non-string identifier). `sequence`: a JSON integer (Python `int`, not `bool`, not `2.0`), ≥ 0. `retryOf`: `null` for the original; for a retry, a string of the `attemptId` representation (`null` → `RETRY-LINK-MISSING`). `label`: a string if present (empty allowed); never read.
- **Fingerprints** (`execution`, `actualResults` and every fingerprint in `report.inputs`): an object with exactly `{scheme, sha256}`; `sha256` matches `^[0-9a-f]{64}$`; `scheme` is a supported scheme of that role: execution `ppl-av-execution/1`; actual results `ppl-av-actual-results/1` or `/2`; binding `ppl-av-binding/1`; `inputs.predictions[0]` `ppl-av-predictions/1`; later prediction entries (revised track only) `ppl-av-prediction-revision/1`. Validated before any comparison; two absent or malformed fingerprints are never compared.
- **Report** (context-free): a JSON object with exactly `{formatVersion, policy, track, inputs, submission, cases}`; `formatVersion` `ppl-av-comparison-report/1`; `policy` `ppl-av-comparison-policy/1` (the only supported policy); `track` `original` or `revised`; `inputs` exactly `{binding, predictions, actualResults, execution}`, `predictions` a non-empty array; `submission` exactly `{verdict, reasons, cases}` with `reasons` = the union of the case reasons plus only `COLLECTION-DIFFERS`, `RECOMMENDATION-NOT-EXPECTED`, `NO-CASES`, `verdict` = the §7.3 verdict of `reasons`, `cases` exactly the six verdict counts, each equal to the number of cases with that verdict; `cases` an array of objects exactly `{caseId, verdict, reasons, class, items, untested}` with distinct `caseId` (AV-A3 caseId pattern), `reasons` an array of distinct known codes (the union of the §7.3 groups), `verdict` = the verdict of its reasons, `class` one of the eight §5.5 classes or `null`, `items` an array of objects exactly `{targetId, declarationId, kind, scope, from, status, fields}` with distinct `targetId` (AV-A3 targetId pattern), `kind` an AV-A3 kind, `scope` an AV-A3 scope (`null` exactly when `kind` is `unsupported`), `from` `baseline` on the original track (a non-empty string on the revised track), `status` one of the seven §6.3 statuses, `fields` an array of objects exactly `{path, class, reason, expected, actual}` (distinct `path`, `""` or starting with `/`; `class` `matched`/`mismatched`/`untested`/`unsupported`; `reason` string or null; `expected`/`actual` JSON values without non-integer numbers); `untested` an array of objects `{output, kind, reason, fields}`.
- **Report** (status/evidence consistency, so that no contradiction can create credit): `not-evaluated`/`not-compared` ⇒ `fields` empty and some case reason of rank ≤ 4; `matched` ⇒ at least one `matched` field, none `mismatched`/`unsupported`; `mismatched` ⇒ at least one `mismatched` field and `MISMATCHED` in the case reasons; `missing-output`/`missing-target` ⇒ non-empty fields, all `mismatched` with `actual` null, and `MISSING-OUTPUT`/`MISSING-TARGET` in the case reasons; `unsupported` ⇒ exactly the one unsupported field and `UNSUPPORTED` in the reasons; a `matched` field has a non-null `expected` equal to `actual` (§7.1, the six set members as multisets) and a `mismatched` field has them unequal; a `matched`/`mismatched`/`missing-output` item whose kind is not `compile`/`execution` has a string `declarationId` and lies in a case of class `evaluated` (or, for `missing-output`, a reproducible non-evaluated class `invalid-case`/`configuration-error`/`response-not-recorded`/`not-compiled` whose case holds a `matched` case-level item: the author expected the non-evaluation); a case of class `null` holds only `not-evaluated`/`not-compared` items; a case of class `evaluated` holds none; class `engine-defect`/`limit-exceeded`/`not-run` ⇒ `ENGINE-DEFECT`/`LIMIT-EXCEEDED`/`NOT-RUN` in its reasons.
- **Report** (against the baseline): every baseline key exactly once, and no item outside the baseline.
- Nothing is supplied for an absent value; legitimate `false`, `0`, `""`, `[]` and `null` (where the contract allows `null`) keep their meaning.

**Trusted-input boundary.** A report that passes these checks is trusted to have been produced by the comparator from the inputs it names (as Repair 2). Authentication, signing, persistence and proof against a deliberately forged but internally consistent report are out of scope.

### 2.3 The original

It must pass §2.2 with `retryOf` `null`, declared `execution`/`actualResults` equal to the report's `inputs`, `track` `original`, `inputs.predictions` exactly `[baseline]`, and the baseline coverage. Otherwise the outcome is `ORIGINAL-INVALID` with diagnostics and no measure.

### 2.4 Retry admission (every reason kept, sorted by UTF-16 code units)

| Phase | Reason | When |
|---|---|---|
| structural | `ATTEMPT-RECORD-INVALID` | Not an object; unknown member; a required member absent; `attemptId`, `retryOf` (other than `null`), `label`, declared `execution` or declared `actualResults` invalid |
| structural | `ATTEMPT-SEQUENCE-INVALID` | `sequence` absent or not a non-negative JSON integer, or not greater than the original's |
| structural | `ATTEMPT-REPORT-MISSING` | `report` absent or `null` |
| structural | `RETRY-REPORT-INVALID` | The report fails §2.2 (context-free or consistency), or lacks a baseline key, or holds a key twice or a key outside the baseline |
| integrity | `ATTEMPT-ID-DUPLICATE` / `ATTEMPT-ID-CONFLICT` | Another **occurrence** (a different position, the original included) has the same valid `attemptId`; DUPLICATE when every occurrence with that ID is identical after removing `label`, else CONFLICT. Every such retry occurrence is refused; the original never is |
| integrity | `ATTEMPT-SEQUENCE-DUPLICATE` | Another retry occurrence with a different `attemptId` has the same valid `sequence` (greater than the original's) |
| link | `RETRY-LINK-MISSING`, `RETRY-SELF-REFERENCE`, `RETRY-LINK-INVALID`, `RETRY-ORIGINAL-UNKNOWN` | `retryOf` absent or null; equals its own ID; names another known attempt that is not the original; names no attempt (only when `retryOf` is a valid identifier) |
| permission | `RETRY-NOT-PERMITTED` | The original has no externally not-evaluated item (Repair 1) |
| identity | `ATTEMPT-REPORT-CONTRADICTS` | Declared and attached fingerprints are both valid and differ |
| identity | `RETRY-INPUTS-DIFFER`, `RETRY-POLICY-DIFFERS`, `RETRY-TRACK-DIFFERS`, `RETRY-BINDING-DIFFERS`, `RETRY-BASELINE-DIFFERS`, `RETRY-MAPPING-DIFFERS` | As Repair 2 §S2, evaluated only when the report is context-free valid (§2.2); mapping over the baseline keys present exactly once |

The duplicate/sequence scans run over positions (`j != i`), never object references; identical serialized histories therefore give identical results whether records are shared, copied or round-tripped.

### 2.5 Ordering and output

Admitted retries by `sequence`; refused occurrences by (`sequence` if a valid integer else after all integers, canonical `attemptId`, canonical reasons, canonical record). Output projection compared by the checker (§3): `outcome`; `original` `{status, numerator, score, counts (non-zero)}`; `refused` `[[attemptId, sequence, reasons]]`; `retry` `null` or `{admitted, contributing, attempts: [[attemptId, supplied, eligible]] (admitted only, by sequence), items: {"caseId/targetId": [primary, supplier attemptId, recovered]}, conflicts: [[key, credited, attempt, differences]], inconsistent: [[key, attempt, differences]], measure: {status, numerator, counts, diagnosticScore, score, withheld, claimed}}`. Conflicts and inconsistencies are sorted by key, then attempt sequence. The `"caseId/targetId"` display key is unambiguous because both identifiers are validated against AV-A3 patterns that exclude `/`; internally keys are pairs (INV-17).

## 3. Observation eligibility (R3)

An attempt's report supplies an **eligible observation** for a baseline key only when (a) the attempt is admitted (or is the original), (b) the item's case carries **no** reason of rank 1–4 (including submission-only reasons of rank 1–2), and (c) the item status is `matched`, `mismatched`, `missing-output`, `missing-target` or `unsupported`, with the evidence §2.2 requires. A status name alone never decides it.

| Situation | Item status | Case verdict / class | Run status | Compilation | Observation available | Recovery-eligible | Conflict-eligible | Score contribution | Attribution | Required evidence |
|---|---|---|---|---|---|---|---|---|---|---|
| Matched | matched | passed (or mismatch/incomplete for other items) / evaluated | completed or failed-later | Compiled / PreviewPackage | yes | yes | yes | match: numerator | none | ≥1 matched field, expected = actual |
| Mismatched | mismatched | mismatch / evaluated | completed | compiled | yes | yes (an unfavourable result is evidence) | yes | mismatch | author | ≥1 mismatched field; `MISMATCHED` |
| Missing output (evaluated) | missing-output | mismatch / evaluated | completed | compiled | yes | yes | yes | missing-output | author | fields with actual null; `MISSING-OUTPUT` |
| Missing target | missing-target | mismatch / any | any | any | binding-determined (deterministic) | n/a (never not-evaluated in an original with the same binding) | yes | missing-target | author | `MISSING-TARGET` |
| Unsupported | unsupported | incomplete / any | any | any | binding-determined | n/a | yes | unsupported | capability | the unsupported field |
| Not evaluated (external) | not-evaluated | failed-execution / engine-defect, limit-exceeded, not-run, null | refused/failed or completed | any | **no** | no | no | not-evaluated | external | a rank-4 reason |
| Not compared | not-compared | invalid-submission / incompatible / failed-execution, class null | any | any | **no** | no | no | invalid / incompatible / not-evaluated by rank | author / process / external | a rank 1/2/3/4 reason |
| Invalid case | not-evaluated | invalid-submission / invalid-case | completed | any | **no** | no | no | invalid | author | `INVALID-CASE` (rank 3) |
| Invalid submission (predictions, binding, alteration) | not-compared | invalid-submission / null | n/a | n/a | **no** | no | no | invalid | author | rank-1 reason |
| Incompatible binding / stale program, case, configuration | not-compared | incompatible / null | any | any | **no** | no | no | incompatible | process | rank-2 reason |
| Configuration refusal (input refusal) | not-compared | invalid-submission / null | refused `CONFIGURATION-INVALID`/`CASES-INVALID`/`LIMIT-MAX-CASES` | none | **no** | no | no | invalid | author | rank-3 reason |
| Configuration error in a case | not-evaluated | invalid-submission / configuration-error | completed | compiled | **no** | no | no | invalid | author | `CONFIGURATION-ERROR` |
| Engine refusal | not-compared | failed-execution / null | refused `ENGINE-IDENTITY-MISMATCH` | none | **no** | no | no | not-evaluated | external | rank-4 reason |
| Engine defect | not-evaluated (any item of the case, case-level included — D-R3-1) | failed-execution / engine-defect | completed | compiled | **no** | no | no | not-evaluated | external | `ENGINE-DEFECT` |
| Host limit | not-evaluated | failed-execution / limit-exceeded | completed | compiled | **no** | no | no | not-evaluated | external | `LIMIT-EXCEEDED` |
| Interrupted execution | not-evaluated | failed-execution / not-run or null | failed `LIMIT-TOTAL-TIME`/`EXECUTOR-TERMINATED` | any | **no** | no | no | not-evaluated | external | `NOT-RUN` and the run reason |
| Expected compilation refusal | matched / mismatched (case:compile) or missing-output | incomplete / not-compiled | completed | CompileFailure / SourceUnreadable, expected | **yes** (genuine observation of the refusal) | yes | yes | by status | by status | matched case-level compile item; no rank 1–4 reason |
| Unexpected compilation refusal | not-evaluated (and any case-level item) | invalid-submission / not-compiled | completed | CompileFailure, not expected | **no** | no | no | invalid | author | `PROGRAM-REFUSED` (rank 3) |
| Preview with authoring holes | matched / mismatched | incomplete (`AUTHORING-INCOMPLETE`, rank 6) / evaluated | completed | PreviewPackage with holes | yes | yes | yes | by status | by status | as matched/mismatched |
| Partially completed execution | evaluated cases: as above; the rest not-evaluated | failed-execution for unfinished cases | failed | compiled | yes for cases that finished; no for the rest | per case | per case | per case | per case | per case |

**Primary outcome (amends Repair 1 R5 rows 7–10, D-R3-1):** an item whose case has a rank-4 reason and no rank 1–3 reason is `not-evaluated`/`external` whatever its status, unless the status is `unsupported` or `missing-target` (binding-determined, rows 5–6 unchanged). Every other row of Repair 1 R5 is unchanged. This applies Q2 ("affected items are not-evaluated; never attribute an engine defect … to the author") at case granularity; the alternative, item-level treatment of case-level compile items, is offered to the reviewer as judgment J-R3-1.

**Recovery:** an item externally not evaluated in the original is supplied by the first admitted retry by `sequence` with an eligible observation of it (`recovered: true`). An admitted retry without an eligible observation of the item stays visible in `admitted` and `attempts` (with `supplied 0` and its eligible count) and never occupies the slot.

## 4. Equivalence, conflicts and score withholding (R4, J-R2-1)

### 4.1 Separated situations

| # | Situation | Effect |
|---|---|---|
| 1 | First genuine recovery after an external failure | Credited; normal recovery; not a conflict |
| 2 | Consistent repeated evaluation | Equivalent observation; nothing recorded |
| 3 | Conflict with an originally evaluated item | `inconsistent` entry; original kept; view withheld (`ORIGINAL-RESULT-INCONSISTENT`) |
| 4 | Conflict with a previously recovered item | `conflicts` entry; first credited kept; view withheld (`EVALUATED-RESULT-CONFLICT`) |
| 5 | A further external failure that supplied no observation | Not an observation; nothing recorded |
| 6 | An inadmissible attempt | Refused, listed; never observed, never a conflict |
| 7 | An input revision representing a genuinely different evaluation | Refused by identity (`RETRY-INPUTS-DIFFER`, baseline/binding differs); not a conflict |

### 4.2 Equivalent observation

Two eligible observations of one key are **equivalent** iff their observation values are equal: the item `status`, the case `class`, and every field as `{path, class, reason, expected, actual}` keyed by `path`. Accepted representation-only normalizations, and only these: field, item, case and reason list order; the six members declared as sets in §7.1 (`causes`, `holes`, `unresolvedComponents`, `qualifications`, `codes`, `unresolvedBindings`) compared as multisets. There is no string, case, Unicode or number normalization. Primary category, match/mismatch status, case verdict and display labels never decide equivalence: different truth values, dispositions, reasons, unresolved components, causes, Need outcomes and any compared or out-of-scope field value are differences.

### 4.3 Differences

`differences` lists `#status` when item statuses differ, `#class` when case classes differ, and every field path whose field object differs, sorted.

### 4.4 Withholding

A retry view with any `conflicts` or `inconsistent` entry: `withheld` = the applicable codes, `score` null, `claimed` false; `numerator`, `counts` and `diagnosticScore` (the arithmetic `n/d` when the status is `complete`) are kept and labelled diagnostic; the denominator is fixed. Otherwise `withheld` is empty, `claimed` true, and `score` = `diagnosticScore` (`complete` only). The original measure is never withheld or changed (it has no score whenever retries are permitted). The first credited observation, every contradictory observation with its attempt, sequence, report and actual-results fingerprints, and the differing paths are preserved; nothing is replaced by the latest, most favourable or most frequent observation.

## 5. Generated matrix (world M) and its oracle

World M: cases `c1`, `c2`; targets `f` (finding, `/status/value`) and `p` (predicate, `/decision/value`); every expectation `True`. Per-case symbols: `('E', f, p)` with values `A` (matched, actual `True`), `B` (mismatched, `False`), `B2` (mismatched, `Unknown`); `NE` (engine-defect); `INV` (invalid-case); `INC` (CASE-STALE, not compared).

| Original state | c1 | c2 |
|---|---|---|
| FE fully evaluated | E B A | E A A |
| PE partially evaluated | E A A | NE |
| NE entirely externally unevaluated | NE | NE |
| IV structurally invalid | PE with a declared execution contradicting its report | |

| Retry state | Record |
|---|---|
| VM valid match / VX valid mismatch (c1 f=B) / VC conflicting value (c1 f=B2) | evaluated |
| VP1 / VP2 partial evaluation | c2 / c1 engine defect |
| EF external failure | both engine defect |
| IS invalid submission | both invalid-case |
| IN incompatible report | both CASE-STALE |
| IC incompatible identity | VM against another binding |
| MR missing report | `report: null` |
| MF malformed report | VM with c1/f status `bogus` |
| DI duplicate ID | VM with the previous record's ID |
| XD duplicate record | an exact copy of the previous record |
| SC sequence collision | VM with the previous record's sequence |
| WL wrong original reference | VM with `retryOf: "zz"` |

Records otherwise get ID `r<i>`, sequence `i`, `retryOf: "o"`; the original is `o#0`. **Enumeration:** every history of 0–3 retries over the 15 states for each of the 4 original states (exhaustive: 4, 60, 900, 13 500), plus 500 distinct histories of 4 retries drawn with `random.Random(20261222)`: **14 964 histories**. Shapes covered: original only, one, two, three and four retries, recovery of different items (VP1/VP2), mixed valid and invalid, multiple conflicts, duplicate and conflicting records, permuted order and different memory representations (by the invariance checks, §9). Excluded: histories longer than four retries (combinatorial; every rule is local to pairs of records); a malformed *original* beyond IV (covered by the catalogue, §6).

**Oracle** (`oracle.matrix_expect`): from the abstract records only: the §2.4 rules over `(id, seq, retryOf, report flag, binding flag)`, record identity by abstract equality, eligibility by symbol (A/B/B2 eligible), recovery by first eligible by sequence, conflicts/inconsistencies by symbol inequality with the §4.3 differences derived from the symbol pair, withholding as §4.4. Check **MATRIX** passes when the implementation's projection equals the oracle's for all 14 964 histories.

## 6. Malformed-input catalogue (R5)

`world.catalogue()`: 55 record-rooted pointers (envelope, declared fingerprints and their members, report members down to `cases/0/items/0/fields/0/actual`) × the variants applicable to the field type (missing, null, empty string, whitespace, `true`, `1`, `1.5`, `[]`, `{}`, plus by type: identifier pattern violation `a/b`; negative and `2.0` sequence; unknown property, wrong role, contradicting value for fingerprints; unsupported and wrong-role scheme; 63-character, non-hex and upper-case digest; unsupported enumeration `bogus`; empty array; unknown reason code; off-by-one count; a field value contradicting its class) = **576 entries**.

- **MALFORMED-RETRY:** world M, original PE `o#0`, the mutated `r1#1` (a labelled VM retry) and a valid `r2#2`. 6 entries do not change the value (skipped) and 5 are structurally valid (`label` absent/empty/whitespace, field `reason` empty/whitespace; excluded as not malformed): **565 histories**. Each passes when no exception is raised, `r1` is refused with exactly `oracle.retry_codes()`, `r2` is admitted and supplies c2 (view complete `4/4`, contributing `["r2"]`, no conflict), and, when `oracle.needs_location()`, some diagnostic pointer of `r1` is `located()` relative to the mutated pointer (equal, below it, or at most two levels above).
- **MALFORMED-ORIGINAL:** the same mutations on the original (with the valid `r1` as retry). 6 unchanged, 7 valid for an original (the five above, `sequence` 1, another binding fingerprint): **563 histories**. Each passes when the outcome is `ORIGINAL-INVALID` with no measure and, when `needs_location`, a located diagnostic.

### 6.1 Expected codes for a malformed retry (`oracle.retry_codes`)

| Mutated member | Variant | Codes |
|---|---|---|
| anything under `/report/` | contradicting value of `inputs.execution` / `actualResults` / `binding` / `predictions/0` | `ATTEMPT-REPORT-CONTRADICTS`+`RETRY-INPUTS-DIFFER` / `ATTEMPT-REPORT-CONTRADICTS` / `RETRY-BINDING-DIFFERS` / `RETRY-BASELINE-DIFFERS` |
| anything under `/report/` | any other | `RETRY-REPORT-INVALID` |
| `/report` | missing / null / other | `ATTEMPT-RECORD-INVALID`+`ATTEMPT-REPORT-MISSING` / `ATTEMPT-REPORT-MISSING` / `RETRY-REPORT-INVALID` |
| `/sequence` | missing / other | `ATTEMPT-RECORD-INVALID`+`ATTEMPT-SEQUENCE-INVALID` / `ATTEMPT-SEQUENCE-INVALID` |
| `/retryOf` | missing / null / other | `ATTEMPT-RECORD-INVALID`+`RETRY-LINK-MISSING` / `RETRY-LINK-MISSING` / `ATTEMPT-RECORD-INVALID` |
| `/execution`, `/actualResults` | contradicting value | `ATTEMPT-REPORT-CONTRADICTS` |
| every other envelope member or declared-fingerprint member | any | `ATTEMPT-RECORD-INVALID` |

## 7. Named cases

Every case below is a check with the same ID; it passes only when the whole §2.5 projection equals `expected.json` (hand-typed in `write-expected.py`). World R: B-01/P-01, original `a0#0` = committed R-03 (established evaluated, `missing` engine defect: 4 match, 4 not-evaluated, `partial`, no score); `r` = Repair 2 R2-01's `a1#1` (R-01). Report names: committed, Repair 2 `expected.json` reports, or `world.edited()`.

| Case | History (id#seq report) | Expected |
|---|---|---|
| R3-01 | a1#1 ID-01 (invalid-case) | admitted a1, supplies 0 (eligible 0); view partial, no score; nothing recovered |
| R3-02 | a1#1 CFG (run refused CONFIGURATION-INVALID) | as R3-01 |
| R3-03 | a1 ID-01; a2 R-01 | a2 supplies the 4 `missing` items; complete `8/8` |
| R3-04 | re-review 2's construction: a1#1 ID-10b; final#2 R-01 | final supplies all four; `8/8`; a1 eligible 0 visible in `attempts`; original unchanged |
| R3-05 | as R3-04 with ID-01 | as R3-04 |
| R3-06 | a1 ID-10b; a2 ID-01; a3 R-03; a4 R-01 | a4 supplies; `8/8` |
| R3-07 | as R3-06, a4 RSx | a4 supplies; missing/f.demo mismatch; `7/8` (unfavourable genuine result kept) |
| R3-08 | original RF2 (all engine defect); a1 ID-01; a2 R-03; a3 RFe | a2 supplies established, a3 missing; `8/8` |
| R3-09 | a1 ID-02a (engine refusal) | supplies nothing; partial |
| R3-10 | world Hn10: original = ID-03 inputs with the run failed (EXECUTOR-TERMINATED); a1 ID-03 (expected CompileFailure observed) | a1 recovers `case:compile` (match); `1/1` |
| R3-11 | world Hn11: original failed run; a1 ID-04 (unexpected compile failure, PROGRAM-REFUSED) | nothing recovered; status not-evaluated, no score |
| R3-12 | a1 R-01; a2 R-03 | a1 supplies; later external failure is not a conflict; `8/8` |
| R3-13 | a1 R-01; a2 ID-01; a3 R-01 | `8/8`, no conflict |
| R3-14 | a1 R-01; a2 ID-10b; a3 RSx | conflict missing/f.demo (a1 vs a3, `#status`, `/status/causes`); withheld; diagnostic `8/8` |
| R3-15 | a1 R-01-stale (missing CASE-STALE); a2 R-01 | a1 supplies nothing for `missing` (eligible 4: established); a2 supplies; `8/8` |
| R4-01 | R2-05: a1 R-01; a2 RSx | conflict missing/f.demo; withheld; diagnostic `8/8`; claimed false |
| R4-02 | R2-06: a1 RSy | inconsistent established/f.demo (`#status`, `/status/value`); withheld; diagnostic `8/8` |
| R4-03 | a1 R-01; a2 R-01 | agreement; `8/8` |
| R4-04 | a1 R-03; a2 R-01 | failure then recovery; `8/8` |
| R4-05 | a1 R-03; a2 RSx | failure then genuine mismatch; `7/8` |
| R4-06 | a1 RSx; a2 RSx2 (both mismatch, causes differ) | conflict (`/status/causes`); withheld; diagnostic `7/8` |
| R4-07 | world Y: c2 recovered by y1; y2 differs only in out-of-scope `/urgency` (both match) | conflict c2/f (`/urgency`); withheld; diagnostic `6/6` |
| R4-08 | world Y: Recommendation reason changes, disposition the same | conflict c2/r (`/disposition/reason`); withheld |
| R4-NORM | world Y: y2 = y1 with set member order and every list reversed | equivalent; `6/6` valid |
| R4-09 | a1 R-01; a2 RSx; a3 R-01 | one conflict (a2); later agreement does not lift it; withheld |
| R4-10 | a1 R-01; a2 RSxy | conflicts missing/f.demo and missing/p.demo; inconsistent established/f.demo; withheld (both codes) |
| R4-11 | a1 R-01; a2 RSx against another binding | a2 refused BINDING-DIFFERS; no conflict; `8/8` |
| R4-12 | a1 R-01; a2 R-03; a3 R-01 | `8/8` valid |
| R4-13 | R4-01 with the input order reversed | identical to R4-01 |
| R4-13b | a1 RSx; a2 R-01 | first (unfavourable) kept; conflict; withheld; diagnostic `7/8` |
| R4-14 | original RF2; a1 R-03; a2 R-03y | established recovered by a1; conflict established/f.demo; `missing` unresolved: partial, withheld, no diagnostic score |
| R4-15 | Repair 2's worked example W | original unchanged (3 match, 1 mismatch, 8 not-evaluated, no score); view withheld (`visit-2/f.demo` conflict w1 vs w3); diagnostic `10/12`; w4 refused |
| R5-01 … R5-05 | original without actualResults (both sides) / execution (both) / binding / policy / predictions | `ORIGINAL-INVALID` |
| R5-25, R5-26 | original report `"bad"`; original `null` | `ORIGINAL-INVALID` |
| R5-27, R5-28, R5-29 | retries an object; duplicate baseline key; malformed baseline fingerprint | `ACCOUNTING-INPUT-INVALID` |
| R5-06 | empty scheme/digest on both sides, then a valid a2 | a1 `ATTEMPT-RECORD-INVALID`+`RETRY-REPORT-INVALID`; a2 `8/8` |
| R5-07, R5-08 | `retryOf` `[]` / `{}`, then a2 | `ATTEMPT-RECORD-INVALID`; a2 `8/8` |
| R5-09, R5-10 | report `"bad"` / `null`, then a2 | `RETRY-REPORT-INVALID` / `ATTEMPT-REPORT-MISSING`; a2 `8/8` |
| R5-11 … R5-17, R5-20, R5-31, R5-32 | cases `{}`; items `"x"`; duplicate targetId; no caseId; no targetId; status `bogus`; matched items with no fields; case reasons a string; a matched field whose actual differs; matched items in an engine-defect case; each then a2 | `RETRY-REPORT-INVALID`; a2 `8/8` |
| R5-18, R5-19 | `sequence: true`; `attemptId: "   "`; then a2 | `ATTEMPT-SEQUENCE-INVALID`; `ATTEMPT-RECORD-INVALID`; a2 `8/8` |
| R5-21 | execution fingerprint with the binding scheme on both sides, then a2 | `ATTEMPT-RECORD-INVALID`+`RETRY-REPORT-INVALID` |
| R5-22 | declared actualResults with a non-hex digest, then a2 | `ATTEMPT-RECORD-INVALID` |
| R5-23, R5-24 | report `"bad"` alone; empty fingerprints alone | refused; no view (no claimed result) |
| R5-30 | a non-object record `"a1"`, then a2 | refused `[null, null, [ATTEMPT-RECORD-INVALID]]`; a2 `8/8` |
| R6-01 … R6-04 | `[r, r]` shared; two independently built; `[r, deepcopy(r)]`; JSON round trip | each: both occurrences `ATTEMPT-ID-DUPLICATE`, no view; R6-EQUIV: the four full outputs (diagnostics included) identical |
| R6-05 | `[r, r, r]` | three `ATTEMPT-ID-DUPLICATE` |
| R6-06, R6-07 | a1#1/a1#2; a1#1 R-01 / a1#1 RSx | both `ATTEMPT-ID-CONFLICT` |
| R6-08 | a1#1, a2#1 | both `ATTEMPT-SEQUENCE-DUPLICATE` |
| R6-09 | a0#1 retryOf a0 | `ATTEMPT-ID-CONFLICT`, `RETRY-SELF-REFERENCE` |
| R6-10 | a1#1 labelled "first" and "second" | both `ATTEMPT-ID-DUPLICATE` (`label` is never read) |
| R6-11 | `[r, r, a2#2]` | a1 twice DUPLICATE; a2 `8/8` |
| R6-12 | `[a2#2 R-01, a1#1 RSx, a1#1 R-01]` | a1 twice CONFLICT; a2 `8/8`; every permutation identical (INV-01) |
| D1-01 | original R-03c (case:execution mismatched in the engine-defect case); a1 R-01c | the original item is not-evaluated/external (original 4 match, 5 not-evaluated); a1 recovers 5; `9/9` |
| PRED-01 | a1 R-01 against P-01r/B-01r (changed prediction) | refused `RETRY-BASELINE-DIFFERS`, `RETRY-BINDING-DIFFERS`; no view |
| Z-01, Z-02 | world Z (false, 0, "", [] values; original sequence 0, label ""): z1 recovers c2/q; Z-02 adds z2 whose `/evidence/value` is absent | Z-01 `2/2`; Z-02 conflict (`#status`, `/evidence/value`), withheld |
| K-01 | world K: keys (a, b.c) and (a.b, c) | k1 recovers (a.b, c) as mismatch; `1/2`; (a, b.c) stays the original's match |

**R2-REG:** Repair 2's 50 cases are run through Repair 3 and compared with Repair 2's own `expected.json` on the reduced projection (original measure; refused `[id, seq, reasons]`; view `admitted`, `contributing`, items `[primary, supplier, recovered]`, conflicts `[key, credited, attempt]`, inconsistent `[key, attempt]`, measure `{status, numerator, score, counts}`), except these intentional differences: **R1-06** refused `RETRY-REPORT-INVALID` (policy `/2` is unsupported, a structural defect) instead of `RETRY-POLICY-DIFFERS`; **R1-11c** the controlled outcome `ORIGINAL-INVALID` instead of a raised error; **R2-05, R2-05r, R2-06, R2-15, W** view score `null` (withheld, J-R2-1). Every other case is predicted unchanged.

## 8. Faults (intended failing checks, predicted before implementation)

Each fault is a switch in `account3.py` read by the branch it names; a branch counts a hit only when the defective behaviour differs from the correct one. **Detected** = hits > 0, every intended check below fails, none of them fails by an uncaught exception (except F19 and F20, whose intended checks must fail by `TypeError` / `AttributeError`, distinguished from unrelated exceptions), and the clean run passes before and after the campaign. Extra failing checks are reported, not counted against detection. Faults run on the named cases, R2-REG, the 964-history fault subset of the matrix (every history of ≤ 2 retries), both catalogues and every invariance check.

| Fault | Mutation | Intended failing checks |
|---|---|---|
| F01 | `primary != not-evaluated` is the sole recovery test | R3-01, R3-03, R3-04, R3-05, MATRIX |
| F02 | an invalid-submission (rank 1/3) item is a genuine observation | R3-01, R3-03, R3-05, MATRIX |
| F03 | an incompatible (rank 2) item is a genuine observation | R3-15, MATRIX |
| F04 | the first admitted retry fills each slot whether or not it observed the item | R3-04, R3-06, MATRIX |
| F05 | an expected compilation failure (non-evaluated class) is not a genuine observation | R3-10 |
| F06 | a later favourable (match) result replaces the first eligible result | R4-13b, MATRIX |
| F07 | the view is scored despite a conflict | R4-01, R4-06, R4-07, R4-08, R4-15, R3-14, MATRIX, INV-08 |
| F08 | the view is scored despite an original-result inconsistency | R4-02, MATRIX |
| F09 | conflicts compare primary categories only | R4-06, R4-07, R4-08, MATRIX |
| F10 | conflicts ignore field values (status, class and paths only) | R4-06, R4-07, R4-08, MATRIX |
| F11 | conflicting observations are discarded from the evidence (withholding kept) | R4-01, R4-15, MATRIX |
| F12 | an externally unevaluated later observation counts as a contradictory evaluation | R3-12, R4-12, MATRIX |
| F13 | two absent fingerprints are accepted as equal (absence not flagged when both sides lack it) | R5-01, R5-02 |
| F14 | an empty fingerprint (empty scheme and digest) is accepted | R5-06, R5-24, MALFORMED-RETRY |
| F15 | an unsupported or wrong-role scheme is accepted | MALFORMED-RETRY, MALFORMED-ORIGINAL |
| F16 | a malformed digest is accepted | R5-22, MALFORMED-RETRY, MALFORMED-ORIGINAL |
| F17 | original-report validation skipped (only the declared identity and baseline checks of Repair 2 kept) | R5-03, R5-04, R5-05, MALFORMED-ORIGINAL |
| F18 | retry-report validation skipped (only identity presence and coverage of Repair 2 kept) | R5-11, R5-16, MALFORMED-RETRY |
| F19 | a malformed `retryOf` reaches a set lookup | R5-07, R5-08, NO-EXCEPTION (by TypeError) |
| F20 | a non-object report reaches `.get` | R5-09, NO-EXCEPTION (by AttributeError) |
| F21 | duplicate scans skip occurrences by object identity (`is not`) | R6-01, R6-05, R6-EQUIV, INV-04 |
| F22 | records are indexed in a dict by attemptId; earlier same-ID occurrences are silently overwritten | R6-06, R6-07 |
| F23 | two attempts with the same sequence are accepted | R6-08, MATRIX |
| F24 | input order instead of sequence decides recovery | R4-13, R6-12, INV-01 |
| F25 | a recovered item omits its supplying attempt | R3-04, INV-12 |
| F26 | the original measure is replaced by the view's after a retry | R3-04, INV-11, MATRIX |
| F27 | a retry with altered prediction identity is admitted (baseline check off) | PRED-01, INV-10, R2-REG |
| F28 | a recovered item is counted twice | R3-04, INV-14, MATRIX |
| F29 | validation changes a caller-owned input (sorts a report's cases in place and drops `label`) | NOMUTATE |
| F30 | an invalid original still produces measures (validation failures ignored) | R5-01, MALFORMED-ORIGINAL |
| F31 | D-R3-1 reverted: Repair 1 precedence for items of a rank-4 case | D1-01, PRIMARY-AUDIT |
| F32 | internal keys are `caseId + "." + targetId` | K-01, INV-17 |
| F33 | `label` takes part in the duplicate/conflict classification | R6-10 |

## 9. Invariance and property checks (all predicted to hold on the clean run)

Applied to every named case of outcome `ASSESSED` and to the matrix histories of ≤ 2 retries (964) plus the 500 four-retry histories, unless stated.

| Check | Holds when |
|---|---|
| INV-01 | every permutation of the retry list (all for ≤ 3 retries; 6 seeded for 4+) gives the identical full output |
| INV-02 | reversing every reason list inside every report gives the identical projection |
| INV-03 | reversing the case, item and field lists inside every report gives the identical projection |
| INV-04 | every record replaced by an independent deep copy, and every canonically equal subtree shared as one object, both give the identical full output (diagnostics included) |
| INV-05 | a JSON round trip of all inputs gives the identical full output |
| INV-06 | appending a malformed retry with a fresh ID and sequence leaves the projection unchanged except one added refused entry; appending one that reuses an existing valid ID is reported separately (integrity exception) and refuses both |
| INV-07 | appending a copy of a contributing supplier's report (fresh ID and sequence) changes no credited item and adds no conflict |
| INV-08 | appending, to a view without conflicts, a retry whose report differs on one recovered item keeps every earlier supplier, adds exactly that conflict and withholds the score |
| INV-09 | inserting an externally failed attempt before every retry (sequences shifted, IDs kept) changes no supplier, conflict or measure |
| INV-10 | appending a changed-prediction attempt (R-01-pred2 in world R; another baseline in world M) never changes the original, refuses that attempt and leaves the view unchanged |
| INV-11 | the original measure with the history equals the original measure with no retries |
| INV-12 | every recovered item names exactly one admitted retry, which is the lowest-sequence admitted retry whose report holds an eligible observation of it (re-derived by the checker's own eligibility function) |
| INV-13 | no supplier, conflict or inconsistency names a refused record |
| INV-14 | view items = baseline keys, each once; counts sum to the denominator; numerator = match count |
| INV-15 | processing the same inputs twice gives identical output |
| INV-16 | Z-01/Z-02 hold and every `false`, `0`, `""`, `[]` field value survives into the credited observation |
| INV-17 | K-01 holds: the two keys stay distinct |
| INV-18 | no history whose only retries are malformed (R5-23, R5-24, catalogue r1 alone) produces a view or a score |
| NOMUTATE | every call leaves its inputs canonically unchanged |
| NO-EXCEPTION | no call over every check raises |
| AUDIT-IDENTITY | `account3.py` has no `is`/`is not` comparison except with `None`, `True`/`False` constants or a type, and no `id()` call |
| REAL-VALID | every evidence report (committed AV-A4 reports, Repair 2 reports, Repair 3 edits and comparator reports) passes context-free validation except `R-01-nobinding` and `R-01-policy` |
| PRIMARY-AUDIT | over every item of every valid evidence report, the Repair 3 primary equals Repair 1's `record()` except exactly one item: R-03c `missing/case:execution` (D-R3-1) |
| REPORTS3 | the new comparator reports have the verdicts in `expected.json` `reports3` |

## 10. Pass criteria of `check-a4-r3.py`

- Prerequisites, each unchanged and passing: `build-examples.py --check`; `check-a4.py` (`11/11`); `repair-1/build-r1.py --check`; `repair-1/check-a4-r1.py` (`76/76`); `repair-2/build-r2.py --check`; `repair-2/write-expected.py --check`; `repair-2/check-a4-r2.py` (`85/85`); `repair-3/write-expected.py --check`.
- Clean run: every check in `expected.json` `checks` holds.
- Every fault F01–F33 detected as in §8.
- A final clean run identical to the first.
- Summary `check-a4-r3: N/N as predicted (…)`; exit 0 only when everything holds. Runs under `python3` and `python3 -O` alike (no `assert` is used for checking).

## 11. SPEC §6.10 amendment: additional wording (not applied; routed with Repair 1 R6)

Repair 1 R6's proposed amendment is preserved exactly. Repair 2 §S10 suggested narrowing its retry sentence to the original comparison identity. Repair 3 proposes, for the same separate planning procedure, replacing that sentence with:

> "A documented retry may be recorded as a separate attempt when its execution inputs are identical to the original execution (same `ppl-av-execution/1` identity) and its comparison report was produced against the original binding, locked baseline, track and comparison policy. It fills, in a separate view, only the items the original left not evaluated because of an external failure, and only from a genuine evaluated observation: an attempt whose item was refused, invalid, incompatible or not evaluated supplies nothing and does not prevent a later attempt from supplying it. The first genuine observation by append order is credited. Under §6.9 a different evaluated observation of the same item from identical inputs is evidence of an engine defect: every such observation is preserved, the first credited one and the original record are kept, and the retry view's score is withheld while the conflict stands. The retry view never changes the original record and never counts as the original result."
