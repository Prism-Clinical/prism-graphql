# C3 answer key (facilitator only; do not show to the participant before the session ends)

Each expected result is grounded in an accepted contract and was confirmed by `dry-run.js` at the commit named in `../../C3.md`. These are **agent preparation** values, not participant results. Where the key lists "key points", a participant's explanation does not need the contract's words. Record what they actually wrote; do not score it against this key on the worksheet.

Paths, used throughout:
- EQ: `docs/superpowers/records/pathway-language/evidence-query-to-predicate-contract.md`
- FP: `…/first-program-implementation-contract.md`
- Stage A: `docs/superpowers/specs/2026-09-30-pathway-language-stage-a-spec.md`
- B1, B2a and B2b: in `artifacts/`

## Task 1: authoring hole versus missing patient evidence (PA-001, PA-022)

| Command | Expected (observed in dry run) | Basis |
|---|---|---|
| synthetic + `missing` | Compiles; `f.demo  Unknown(Missing)`; query `Unresolved(Missing)`, cause `NoInDomainRecord`; exit 0 | EQ §4.2 rule 5: no in-domain record seen, with complete coverage, gives `Missing`, never False (§4.3) |
| clinical draft, normal mode | `Compile: REFUSED, 3 diagnostic(s); nothing was executed`; three `UNRESOLVED_AUTHORING_HOLE` (H-SCOPE, H-EVIDENCE, H-URGENCY); exit 1 | FP diagnostics; Stage A §2.3: holes block normal compilation |
| clinical draft, `--preview` | Evaluates; `f.alarm  Marker[H-EVIDENCE, H-SCOPE]`; `q.pd` "whole-contract hole: no stage ran and no record was read"; exit 0 | EQ §6.1 (authoring holes versus patient uncertainty, by boundary); preview keeps markers |

**Key points (1b):**
- The first "unknown" is **patient uncertainty**: the rule is complete, and the patient data doesn't resolve it.
- The second and third are **unfinished authoring**: the rule itself is undecided. The second isn't evaluated at all; in the third, no record is even read.
- A provider answer can supply patient evidence for a complete query; that is the request loop of tasks 2 and 3. It **cannot fill an authoring hole**. Preview programs cannot issue requests (B1-P3; SPEC §3: "A provider answer cannot fill a source-language hole automatically").

**Watch for:** treating `Marker[…]` as "Unknown", or assuming that adding records to the scenario would change the draft's result.

## Task 2: recorded assertion versus Finding (PA-002, H variant)

| Step | Expected | Basis |
|---|---|---|
| request | Question shown with `Answers: affirmed \| denied`; `f.demo Unknown(Missing)`; evidence Need `[Missing]`; exit 0 | B1-P3; B2b §8 W0 |
| respond `affirmed` | `accepted`; `recorded assertion Affirmed: a provider answer, not a Finding`; `f.demo Unknown(Missing) → False`; `Query q.demo: Unresolved(Missing) → Known(false)`; Need `→ none (current)`; exit 0 | B1-P1 (`affirmed` → `AssertionValue.Affirmed`); B2b-P3 (record assertion = reported assertion); UTI `refutes` = `assertion == Affirmed`, so EQ §4.2 rule 3 gives Known(false); A3 polarity, H: A → False |

**Key points (2b):**
- The **recorded assertion** is what the provider said, mapped by the question's fixed answer list (`assessment.answers`).
- The **Finding** comes only from the program's criteria applied to that record. In the UTI program, Affirmed *refutes* the absence Finding.
- An affirmative answer therefore gives False here. The same answer gives True in the GERD program.

**Watch for:** expecting True because the answer was "affirmed"; or thinking the tool reversed or misrecorded the answer.

## Task 3: accepted answer, Finding still Unknown (PA-008)

| Step | Expected | Basis |
|---|---|---|
| request from `chart-start.json` | `f.demo Unknown(InsufficientEvidence)`, candidate `s1/chart-r1@1`; evidence Need `[InsufficientEvidence]`; request issued; exit 0 | EQ §1.5: an `Incomplete` statement makes cells s1/s2 gaps; §4.2 rule 4: one Supporting record plus a relevant gap gives Unresolved |
| respond `denied` with complete chart statements | `accepted`; `recorded assertion Denied`; `f.demo Unknown(InsufficientEvidence) → Unknown(Conflicting)`, candidates `s-assess/…`, `s1/chart-r1@1`; query `→ Unresolved(Conflicting)`, `AssertionConflict`; Need `[InsufficientEvidence] → [Conflicting]` (still open); exit 0 | B2b §8 W5; EQ §4.2 rule 1: Supporting and Refuting both present gives Conflicting; EQ §4 "no latest wins, no source or author precedence"; B2b-P2: an answer is an attestation, not a correction |

**Key points (3b):**
- The answer was **accepted** and recorded, but it doesn't replace or correct the chart record.
- The program's policy counts every admissible assertion equally, with **no provider precedence** and no "latest wins".
- So one Affirmed record plus one Denied record is a conflict, and the Need stays open.
- To become True/False, one record would have to go:
  - an authorized correction or retraction of the chart record by its own source (the provider answer cannot do this);
  - or a different authored policy, such as precedence, which this language subset doesn't support (PA-028, deferred).

  More answers wouldn't help.

**Watch for:** "the newest answer should win"; or confusing acceptance (the answer was valid) with resolution (the question is answered).

## Task 4: valid authored change and unaffected controls (additional case; cf. PA-014c's edit)

The edit is `admissible.assertionKind.in`: `["ClinicianDocumented", "PatientReport"]` → `["ClinicianDocumented"]`. A participant may write it differently, for example by deleting the element; that is fine if the meaning is the same. Record what they did.

| Scenario | Record | Original (observed) | Edited (expected = observed) | Basis |
|---|---|---|---|---|
| affirmed | s1, Affirmed, ClinicianDocumented, N1 | True | **True (unaffected control)** | EQ §2.6 Matches; §4.2 rule 2 |
| denied | s1, Denied, ClinicianDocumented, N1 | False | **False (unaffected control)** | §2.6 Matches; rule 3 |
| patient-report | s1, Affirmed, **PatientReport**, N1 | True | **Unknown(Inadmissible)** | §2.6 `AssertionKindNotAllowed` → §2.7 Inadmissible → §2.8 key Inadmissible → §4.2 rule 5 `InadmissibleSeen` |
| other-encounter | s1, Affirmed, ClinicianDocumented, **N2** | Unknown(Inadmissible) | **Unknown(Inadmissible)**: same result, *different reason* (encounter, not assertion kind) | §2.4 OtherEncounter; the edit doesn't touch it |

These values agree with the independently specified restricted-edit row in `src/__tests__/gerd-trial.test.ts`, for all nine scenarios.

**Key points (4b):**
- Only the PatientReport record is newly excluded.
- `affirmed` and `denied` are unaffected controls, because their records are ClinicianDocumented.
- `other-encounter` is unchanged, but only because it was already excluded for its encounter. A participant who notices this has distinguished a true control from a coincidentally unchanged result.
- Excluded is not False: an inadmissible record makes the Finding Unknown(Inadmissible).

**Not asked, but true:** the edit changes the contract digest and Need key (need-identity row X8). A request issued under the original program would be rejected as `StaleContract`.

## Task 5: overlapping edit and its diagnostic (additional case; PA-014 family's invalid-edit counterpart)

| Expected (observed) | Basis |
|---|---|
| `Compile: REFUSED, 1 diagnostic(s); nothing was executed`; `EXCLUSIVE_BRANCH_OVERLAP  at /nodes/0/contract/obligations/0`; message `a record with c.assertion = Affirmed satisfies both criteria`; exit 1. No Finding or evaluation result | FP §2: `disjoint(establishes, refutes)` with equal literals gives `EXCLUSIVE_BRANCH_OVERLAP`. FP diagnostic table: location "The `obligations` element". Stage A: the witness satisfies both alternatives |

**Key points (5b):**
- Both criteria would accept the same record, so the program could not say whether an Affirmed record supports or refutes.
- The compiler rejects this before any data is read. It is a program error, never a patient result.
- The message names a witness value (Affirmed).
- **Fix:** make the two criteria test different values again, for example by restoring `refutes` to Denied.

**Specified behavior that may still be usability evidence:** the diagnostic points at the `obligations` entry (`/nodes/0/contract/obligations/0`), not at the edited `refutes` line. The contract specifies this location, so it is **not** an implementation defect. If the participant found it misleading, record it as they classify it (likely **MD** or **SF**); it is genuine usability evidence about a specified choice. Do not suggest this point to them before they answer 5b.

## Concept map

| Concept (C3 prompt) | Task | PA / basis |
|---|---|---|
| Authoring hole versus missing patient evidence | 1 | PA-001, PA-022; EQ §6.1 |
| Recorded assertion versus Finding | 2 (also 3) | PA-002 (H); B1-P1, B2b-P3 |
| Accepted answer leaving a Finding Unknown because of conflict | 3 | PA-008; B2b W5 |
| Predict a valid authored change before running it | 4 | Additional; EQ §2.6–2.8 |
| Identify an unaffected control | 4 | Additional |
| Overlapping/invalid edit and its compiler diagnostic | 5 | Additional; FP §2 |
