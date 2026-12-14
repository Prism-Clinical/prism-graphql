# M4 predictions (written before execution)

EXPERIMENTAL, NONCLINICAL. These are independent expectations for the M4 §6, §8 and §11 checks. They were written and committed **before** any of the scenarios below were run against the candidate `6a09698`. Results are recorded separately in [`../M4.md`](../M4.md) and are never written back into this file.

**Sources of each expectation:**
- **EQ:** [evidence-query contract](../../../evidence-query-to-predicate-contract.md) §1–§4 (`explicit-assertion-v0`).
- **ID:** the [Need identity proposal](../../../need-identity-proposal.md), §1–§4.
- **R1:** [R1](../../../provider-assessment-loop/artifacts/R1.md) §3 rules and the §6.1 case table.
- **B:** the B1–B8 assessment contracts in [`provider-assessment-loop/artifacts`](../../../provider-assessment-loop/artifacts/).
- **C2:** [`C2/predictions.js`](../../../provider-assessment-loop/artifacts/C2/predictions.js), the accepted change matrices.

The implementation was not run to obtain any value below. Where a contract fixes only part of an output, only that part is predicted; the result table states how exactly each row was checked.

**Notation:**
- `T` and `F` are True and False. `U(c…)` is Unknown with exactly those causes.
- `U(⊇c)` is Unknown whose causes include `c`. Use it where accumulation (EQ §4.2) can add other causes.
- `cand` lists candidate record IDs and `sup` supporting record IDs, formatted `source/localId@revision`.

**Base inputs:**
- **Programs:**
  - GERD is the synthetic program `libs/pathway-language/try/gerd/synthetic.ppl.json`, with query `q.demo` and Finding `f.demo`. Affirmed establishes and Denied refutes. Its sources are s1, s2 and s-assess.
  - UTI is `provider-assessment-loop/artifacts/A1/uti-synthetic.ppl.json`, where Denied establishes and Affirmed refutes.
- **Context:** subject P1, episode E1, encounter N1.
- **Coverage:** `cov-all` declares s1 and s2 Complete; `cov-assess` declares s-assess Complete.
- **Variants:** each variant below is a disposable copy of the named GERD scenario with only the stated change.

## A. Evidence interpretation (EQ §2–§4)

| ID | Input | Prediction | Basis |
|---|---|---|---|
| A1 | `missing.json` (no record, complete coverage) | `f.demo` = `U(Missing)`, no candidates | EQ §4.2: no in-domain record |
| A2 | `affirmed.json` (s1/r1@1 Affirmed, same subject, episode and encounter, ClinicianDocumented) | `T`, sup `s1/r1@1` | EQ §3.5 establishes |
| A3 | `denied.json` | `F`, sup is the Denied record | EQ §3.5 refutes. Explicit refutation is evidence |
| A4 | `other-encounter.json` | `U(Inadmissible)`, cand is that record | EQ §2.4 same-encounter rule; §2.8 inadmissible candidate |
| A5 | `conflicting.json` (Affirmed and Denied, both admissible) | `U(Conflicting)`, both candidates | EQ §4.2: no authority rule picks one |
| A6 | `affirmed.json`, with `cov-all` narrowed to s1 and a new cell for s2 with status `Incomplete` | `U(⊇InsufficientEvidence)`, **not** `T` | EQ §4.1: a relevant gap (declared source, same type and subject) could hide a refutation |
| A7 | `affirmed.json` plus an `Incomplete` cell for a **different record type** (`demo-model/Other@0.1`) | `T`, sup `s1/r1@1` (unchanged from A2) | EQ §4.1: the gap is not relevant to this query |
| A8 | `missing.json` with the A6 gap | `U(⊇InsufficientEvidence)`, never `F` | Missing evidence never becomes False (EQ §4.2) |

## B. Revision history (EQ §1, S1, `demo-policy/same-source-amend@1`)

| ID | Input | Prediction | Basis |
|---|---|---|---|
| B1 | `corrected.json` (@1 Denied by u1; @2 Affirmed by u2 with amend permission, superseding @1) | `T`, sup `s1/r1@2` | A valid correction replaces the earlier revision |
| B2 | B1 plus a valid retraction of **@2** (by an author with amend permission) | `U(Missing)`; `F` from @1 must **not** come back | Retraction removes the key; it does not reinstate a superseded revision |
| B3 | B1 with the @2 author's permissions emptied | `U(⊇Missing)`; neither `T` nor `F`. Both revisions remain possible; none is invented as current | Unresolved authority (CorrectionAuthorityMissing) is an `UnresolvedRevision` key |
| B4 | B1 where the valid @2 changes `concept` to a code outside the value set (`demo-cs/item-other`) | `U(Missing)`, no candidates. Must **not** be `F` from @1 | S1 resolves history before S2's value-set filter: the current revision is out of domain |
| B5 | Fork: @1 Affirmed (u1) plus two authorized revisions @2a Affirmed and @2b Denied, both superseding @1 | Not `T` and not `F`. `U` with causes from S1 (`⊇Conflicting` expected) | S1 never picks a head arbitrarily. This shape touches the documented EA-083/EA-092 limitation, so causes beyond "Unknown, not Known" are predicted loosely |
| B6 | B1 and A5 with the `records` array reversed | Same as B1 and A5 respectively, including candidate order | Results do not depend on input order (canonical ordering) |

## C. Identity and scope (EQ §2.4–§2.5, ID §1–§4)

| ID | Input | Prediction | Basis |
|---|---|---|---|
| C1 | `affirmed.json` with the record's `subject` = P2 (context P1) | Not `T`: no P2 record is used for P1. Expected `U(Missing)`, no candidates, or an input refusal | S2 subject identity |
| C2 | `other-episode.json` | `U(Inadmissible)`, cand is that record | EQ §2.5 same-episode rule |
| C3 | `other-encounter.json` | `U(Inadmissible)` (as A4) | EQ §2.4; same-encounter is the only implemented encounter rule |
| C4 | `experimentalQueryNeed` on `missing.json` with encounter N1, then N2 | Both `evidence(Missing)`. The keys differ **only** in the encounter component; contract digests are equal | ID §2: the Need key includes the encounter; the digest excludes it |
| C5 | Need digest for GERD vs GERD with the `s2` source removed | Digests differ (`5177d1e2…` vs `386fdaff…`) | ID §2.1 projection includes `retrieve.sources`; C2 `CONTRACT` |
| C6 | GERD vs GERD with only `assessment.prompt` edited | Contract digest **unchanged**. An old request answered under the edited program is rejected as `StaleDescriptor`, exit 4, with nothing written | B1-P2: the descriptor is excluded from the digest; B2a descriptor binding |
| C7 | A program with two queries, `q.demo` and `q.demo2`, that have identical contracts and identical prompts (label collision) | Both get Needs on `missing.json`. The keys differ in the query component (`id`); the digests are equal | ID §2: the structured query identity, not the display text |

## D. Authoring and preview (first-program contract; compiler preview)

| ID | Input | Prediction | Basis |
|---|---|---|---|
| D1 | `try:ppl` `try/programs/schematic.ppl.json` + `try/scenarios/established.json` | exit 0, `f.demo` `T` | Complete program |
| D2 | `try:ppl` `try/programs/schematic-preview.ppl.json` without `--preview` | exit 1, `UNRESOLVED_AUTHORING_HOLE` | Normal compilation refuses holes |
| D3 | The same with `--preview` + `try/scenarios/refuted.json` | exit 0. The holed Finding shows a marker naming its hole; the complete Finding `f.demo` is `F` | Preview keeps markers; a complete component still evaluates |
| D4 | D3: the marker is reported as a marker, not as `Unknown(...)` | No patient cause is attached to the marker | An authoring marker is not patient uncertainty |
| D5 | `try:ppl request` on `try/gerd/source-preview.ppl.json` (holed source program) | exit 1. No state is written | A provider response cannot fill an authoring hole (B8) |

## E. Recommendation semantics (R1 §3, §6.1)

**E1–E7: public `experimentalReduceRecommendation`.** Each row is A, I_local, P, X → disposition / reason, with qualifications [q] and unresolved [u] where non-empty. Values come from the R1 §6.1 table.

| ID | R1 case | Inputs | Prediction |
|---|---|---|---|
| E1 | C01 | T, T, T, F | Proposed / ELIGIBLE |
| E2 | C02 | T, F, T, F | NotApplicable / NOT_INDICATED |
| E3 | C07 | T, T, F, F | NotApplicable / PREREQUISITE_UNSATISFIED |
| E4 | C09 | T, U(Missing), F, F | NotApplicable / PREREQUISITE_UNSATISFIED, [u] indication |
| E5 | C10 | T, T, T, T | Withheld / EXCLUSION_ESTABLISHED |
| E6 | C04 | T, U(Missing), T, F | Unresolved / ELIGIBILITY_UNRESOLVED, [u] indication |
| E7 | C12 | T, U(Missing), T, T | Withheld / EXCLUSION_ESTABLISHED, [q] INDICATION_UNRESOLVED, [u] indication |

Every reduction carries `safety: NoChecksDeclared` under `nonclinical-no-safety-checks@0`, plus `reviewRequirement: Clinician`, `finalization: NotSupported` and `selection: NotInChoice`. A Proposed result never authorizes or finalizes anything.

**E8–E11: end-to-end** through the R6 GERD companion, or a disposable variant of it, run with GERD scenarios.

| ID | Program / scenario | Prediction |
|---|---|---|
| E8 | Companion + `affirmed.json` | Proposed / ELIGIBLE |
| E9 | Companion + `denied.json` | NotApplicable / NOT_INDICATED |
| E10 | Variant: indication = an always-True predicate (`all: []`), prerequisites = [`p.gerd…`], + `denied.json` | NotApplicable / PREREQUISITE_UNSATISFIED (C07 shape). With `missing.json`: Unresolved, [u] prerequisites (C08) |
| E11 | Variant: indication always True, exclusions = [`p.gerd…`], + `affirmed.json` | Withheld / EXCLUSION_ESTABLISHED (C10). With `missing.json`: Unresolved, [u] exclusions (C14) |
| E12 | Companion with `safety` replaced by a `SafetyRequirement` hole, compiled in preview, + `affirmed.json` | Safety is a marker naming the hole, **not** `NoChecksDeclared`. Normal compilation refuses the program |

If an always-True Predicate is not in the compiler subset, E10 and E11 cannot be run end to end. That would be recorded as a limitation, not a defect, with E3 and E5 still covering the rules.

## §8. Provider-assessment loop (B4–B8; runner `try:ppl request` / `respond`)

Start: `try/assess/start.json` (no record), program GERD or UTI, `--chart-statements try/assess/chart-snap-2.json` unless stated.

| ID | Step | Prediction |
|---|---|---|
| L1 | `request` on the start scenario | exit 0. Before: `f.demo` `U(Missing)`; query Need `evidence(Missing)` with key {query {package, `q.demo`}, digest, P1, E1, N1}. A request is written tied to that key and to the descriptor (the prompt and answers `affirmed`/`denied`) |
| L2 | GERD `affirmed` | exit 0, accepted. A new `s-assess` record with assertion Affirmed, subject P1, episode E1, encounter N1, and provenance naming the response. Snapshot `snap-2`; `f.demo` `T` supported by the new record; Need none |
| L3 | GERD `denied` | exit 0, accepted, assertion Denied. `f.demo` `F` |
| L4 | UTI `affirmed` / `denied` | The same Affirmed/Denied records as L2/L3 (the mapping is the descriptor's), but `f.demo` `F` / `T` (opposite criteria) |
| L5 | GERD `affirmed` with `no-chart-snap-2.json` (chart sources not covered at snap-2) | exit 0, accepted, record created. `f.demo` `U(⊇InsufficientEvidence)`; Need remains |
| L6 | Start = `C1/w5-snap-1.json` (an existing chart Affirmed record), answer `denied` | Accepted. `f.demo` `U(Conflicting)`, **not** `F`: the answer does not override the chart |
| L7 | Exact retry of an accepted response | exit 4, duplicate. No new record or snapshot file; state bytes are unchanged |
| L8 | Response with the subject or query binding altered | Rejected (binding mismatch), exit 4; state is unchanged |
| L9 | Response answered under a program whose query contract changed (e.g. `C2/gerd-sources-edit.ppl.json`) | Rejected `StaleContract`, exit 4 |
| L10 | Prompt edited only (C6) | Rejected `StaleDescriptor`, exit 4 |
| L11 | Extra member in the response; answer `maybe` | Malformed `UnexpectedMember`, and rejected `AnswerNotInDescriptor`; each exit 4, state unchanged |
| L12 | After L2, the previous snapshot (`snap-1`) content | Byte-identical to before; the new snapshot adds to it, not replaces it |
| L13 | A failed write (state directory made read-only before `respond`) | Non-zero exit that is not 0 or 4 (config error 3 or defect 70). No transition is reported as accepted, and no partial snapshot is presented as current |

## §11. Change isolation (C2 matrices, R6)

| ID | Edit | Affected (predicted) | Unaffected controls (predicted) |
|---|---|---|---|
| I-A | GERD: remove `s2` from `retrieve.sources` (`C2/gerd-sources-edit.ppl.json`) | `conflicting.json` (s1 Affirmed + s2 Denied): `U(Conflicting)` → `T` sup s1 record only. The contract digest changes (`5177d1e2…` → `386fdaff…`), so an old request becomes `StaleContract` | `affirmed`, `denied`, `missing`, `other-encounter`, `retracted`: unchanged. Records are not rewritten |
| I-B | UTI: exchange establishes and refutes (`C2/uti-criteria-swap.ppl.json`) | `affirmed` `F` → `T`; `denied` `T` → `F`. Record assertions are unchanged (still Affirmed/Denied). The digest changes (`0168a0b2…` → `5177d1e2…`), so an old request becomes `StaleContract` | `missing`, `conflicting`, `other-encounter`: unchanged |
| I-C | GERD companion: change only `action.text` | Only the printed action text | Every disposition, reason, Finding, query evidence and Need digest is unchanged across `affirmed`, `denied`, `missing`, `conflicting` |
