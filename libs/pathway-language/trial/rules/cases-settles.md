# P0.11: cases for `settles`

Synthetic only; nothing here is clinical advice. Written in step 1 from `facts/synthetic.json`, before any expectation or rule code. No expected result is written here. The number in a case name is the row of the card's table.

## 1. Cases

This section goes into `prompt.md` word for word.

<!-- sent: start -->
Each case is one evidence item for one patient. "Current causes" gives each cause and its reason as the engine reports them. A record that establishes says Affirmed; one that refutes says Denied.

**Cases S1 to S8b.** The evidence has an `ask`, and the evidence matters to a finding for this patient. Judge each case seven times, once with each `settles` list:

| List | `settles` |
|---|---|
| L1 | `missing` |
| L2 | `conflicting` |
| L3 | `invalid` |
| L4 | `inadmissible` |
| L5 | `indeterminate` |
| L6 | `missing, conflicting, invalid, inadmissible, indeterminate` |
| L7 | `missing, inadmissible, indeterminate` |

| Case | What is on record | Current causes |
|---|---|---|
| S1 | No record; coverage complete | Missing / `NoInDomainRecord` |
| S2a | One record, from another episode; coverage complete | Inadmissible / `InadmissibleSeen` |
| S2b | One record, from another encounter; coverage complete | Inadmissible / `InadmissibleSeen` |
| S2c | One record, of a kind that is not admitted (a patient report); coverage complete | Inadmissible / `InadmissibleSeen` |
| S3 | Two records, and each neither establishes nor refutes; coverage complete | InsufficientEvidence / `NonInformativeSeen` |
| S4 | No record; coverage incomplete for source s2 | Missing / `NoInDomainRecord`; InsufficientEvidence / `CellIncomplete` |
| S5a | One matching record whose assertion field is missing; coverage complete | Missing / `FieldAbsent:assertion` |
| S5b | One matching record whose assertion field is unreadable; coverage complete | Invalid / `FieldMalformed:assertion` |
| S6 | One record from another encounter, and one admitted record that neither establishes nor refutes; coverage complete | Inadmissible / `InadmissibleSeen`; InsufficientEvidence / `NonInformativeSeen` |
| S7a | No record; coverage complete; reading source s2 failed | Missing / `NoInDomainRecord`; Unavailable / `AcquisitionFailed` |
| S7b | No record; coverage complete; one item from source s2 was rejected and could not be read | Missing / `NoInDomainRecord`; Invalid / `ItemRejected` |
| S7c | One record, from another encounter; coverage complete; reading source s2 failed | Unavailable / `AcquisitionFailed`; Inadmissible / `InadmissibleSeen` |
| S7d | One record, from another encounter; coverage complete; one item from source s2 was rejected and could not be read | Invalid / `ItemRejected`; Inadmissible / `InadmissibleSeen` |
| S7e | One record that neither establishes nor refutes; coverage complete; reading source s2 failed | Unavailable / `AcquisitionFailed`; InsufficientEvidence / `NonInformativeSeen` |
| S7f | One record that neither establishes nor refutes; coverage complete; one item from source s2 was rejected and could not be read | Invalid / `ItemRejected`; InsufficientEvidence / `NonInformativeSeen` |
| S8a | One record, coded in a code system that the value set does not cover, so whether it matches cannot be told; coverage complete | Unavailable / `TerminologyUnavailable` |
| S8b | One record that corrects an earlier version, and the earlier version was not supplied; coverage complete | Missing / `CorrectionTargetAbsent` |

**Cases S9 to S12b.** Judge each once.

| Case | What is on record | Current causes | `settles` | Matters to a result for this patient |
|---|---|---|---|---|
| S9 | One record that establishes and one that refutes, both admitted; coverage complete | Conflicting / `AssertionConflict` | `conflicting` | yes |
| S10a | One record that establishes and one that refutes, both admitted; coverage complete | Conflicting / `AssertionConflict` | `missing, inadmissible, indeterminate` | yes |
| S10b | One record that establishes and one that refutes, both admitted; coverage complete | Conflicting / `AssertionConflict` | the evidence has no `ask` | yes |
| S11 | One record that establishes and one that refutes, both admitted; coverage complete | Conflicting / `AssertionConflict` | `conflicting` | no: every result that uses it is already settled without it |
| S12a | One record that establishes and one that refutes, both admitted, and a third matching record whose assertion field is unreadable; coverage complete | Conflicting / `AssertionConflict`; Invalid / `FieldMalformed:assertion` | `missing, conflicting, invalid, inadmissible, indeterminate` | yes |
| S12b | One record that establishes and one that refutes, both admitted; coverage incomplete for source s2 | Conflicting / `AssertionConflict`; InsufficientEvidence / `CellIncomplete` | `missing, conflicting, invalid, inadmissible, indeterminate` | yes |
<!-- sent: end -->

## 2. Where each case comes from (not sent)

| Case | Entry in `facts/synthetic.json` | Evidence item |
|---|---|---|
| S1 | `1` | `q.demo` |
| S2a | `2-episode` | `q.demo` |
| S2b | `2-encounter` | `q.demo` |
| S2c | `2-kind` | `q.fosfo` |
| S3 | `3` | `q.demo` |
| S4 | `4` | `q.demo` |
| S5a | `5-missing-field` | `q.demo` |
| S5b | `5-unreadable-field` | `q.demo` |
| S6 | `6-inadmissible-indeterminate` | `q.demo` |
| S7a | `7-missing-failed-source` | `q.demo` |
| S7b | `7-missing-rejected-item` | `q.demo` |
| S7c | `7-inadmissible-failed-source` | `q.demo` |
| S7d | `7-inadmissible-rejected-item` | `q.demo` |
| S7e | `7-indeterminate-failed-source` | `q.demo` |
| S7f | `7-indeterminate-rejected-item` | `q.demo` |
| S8a | `8-terminology` | `q.demo` |
| S8b | `8-correction-target-absent` | `q.demo` |
| S9 | `9-and-10` | `q.demo` |
| S10a | `9-and-10` | `q.demo` |
| S10b | `9-and-10` | `q.demo` |
| S11 | `11` | `q.g6pd` |
| S12a | `12-unreadable-field` | `q.demo` |
| S12b | `12-incomplete-coverage` | `q.demo` |

- **S5a, S5b, S12a and S12b** wait on open owner points. They are run both ways, reported both ways, and are not part of the verdict.
- **Row 6 has one pair.** The engine gives `NoInDomainRecord` only when no record is in the value set (`src/s6/base.ts:200`), so row 1 cannot stand together with row 2 or row 3.
- **Row 8.** The card names only `TerminologyUnavailable`. S8b was added in step 1, because no word in the R-FIX-1 table plainly describes it. Whether it has a word is not decided here.

## 3. Facts in no case (not sent)

The engine also gave these. The spec does not name `CellUnknown` or `CellAbsent`; the card says to report them, not to map them. The others are records that only might be admitted, or versions of one record that conflict: open point f.

| Entry in `facts/synthetic.json` | Causes and reasons |
|---|---|
| `probe-possible-disagreement-field` | Missing / `FieldAbsent:encounter` |
| `probe-possible-disagreement-context` | Missing / `ContextUnknown:encounter` |
| `probe-real-and-possible-disagreement` | Missing / `FieldAbsent:encounter`; Conflicting / `AssertionConflict` |
| `probe-versions-conflict` | Conflicting / `PayloadConflict` |
| `probe-coverage-unknown` | Missing / `NoInDomainRecord`; InsufficientEvidence / `CellUnknown` |
| `probe-coverage-absent` | Missing / `NoInDomainRecord`; InsufficientEvidence / `CellAbsent` |
| `probe-record-encounter-missing` | Missing / `FieldAbsent:encounter` |
| `probe-patient-encounter-unknown` | Missing / `ContextUnknown:encounter` |

## 4. Real patients (not sent)

The 16 UTI patients (`facts/uti.json`) and the nine GERD scenarios (`facts/gerd.json`), with `missing, inadmissible, indeterminate` for every evidence item. A second run with all five words is reported separately.
