# R6 walkthrough: from a care-plan sentence to a proposed education action

EXPERIMENTAL and NONCLINICAL, written for a reader who has not seen the implementation. Every value quoted below comes from [`results.json`](results.json), produced by [`trial.js`](trial.js) using the real runner and public APIs. Where the engine does not emit a link, this page says so rather than filling it in.

## Two versions of each example

| | Source model (R1 sketch, unchanged) | Experimental companion (R6) |
|---|---|---|
| Files | [GERD](../R1/gerd-education.sketch.ppl.json), [UTI](../R1/uti-education.sketch.ppl.json) | [GERD](gerd-education.companion.ppl.json), [UTI](uti-education.companion.ppl.json) |
| Action text | Source line, verbatim | Same text and citation |
| Who it is for, exclusions, prerequisites, scope, safety | Five authoring holes | Labelled trial assumptions (A-* in [mapping.md](mapping.md)) |
| Can it run on patient records? | No. It previews as markers only | Yes, on fictional records and a provider answer |

## GERD: "Eat smaller, more frequent meals"

1. **Source text.** `GERD-Pregnancy-Care-Pathway.txt` line 109: "• Eat smaller, more frequent meals (4-6 small meals vs 3 large meals)".
   - The output's `action.cites` is `["src.gerd.l104-110"]`.
   - The compiled package resolves that reference to `/references/0`, lines 104–110, with the line-109 quote (`walkthrough.gerd.actionSource`).
   - The execution result itself carries only the ID; the lines are found through the package (gap G7).
2. **Authored rule (companion).** `r.gerd.small-frequent-meals`, made of:
   - indication `{ref: p.gerd.clinician-reported}`;
   - `p` = `evidenceValue(q.gerd.clinician-reported)`;
   - `q` = an explicit-assertion-v0 query admitting a ClinicianDocumented Affirmed/Denied assertion in this episode and encounter;
   - `prerequisites: []` and `exclusions: []` (trial assumptions of none);
   - the trial safety setting.

   The condition is assumption A-IND, not source text.
3. **Before any answer (C1).**
   - The query is `Unresolved(Missing)` and the Need is `evidence[Missing]`.
   - The indication is `Unknown(Missing)`, and the disposition is `Unresolved/ELIGIBILITY_UNRESOLVED` with `unresolvedComponents: ["indication"]`.
4. **Provider answer (C6).**
   - The request asks the companion's prompt; the answer is `affirmed`.
   - The converter records `s-assess/<digest>@1`: `ClinicianDocumented`, concept `trial-r6-cs/gerd-clinician-reported`, `provenance.acquisition` = the request ID, `sourceRecordRef` = the response ID.
   - snap-2 coverage: `s1,s2 Complete by demo-adapter@1` and `s-assess Complete by assessment-harness@1`.
5. **Component results after the answer**, from the C6 "after" trace:

   | Trace entry | Source | Result | Engine's `because` (abridged) |
   |---|---|---|---|
   | `p.gerd.clinician-reported` | `/nodes/1/expr` | True | "Known(true, [s-assess/…@1]) projects to True with the same supporting IDs" |
   | `….indication` | `/nodes/2/indication` | True | "I = all(applicability, indication) = all(True, True) = True; the applicability is bound by the compiler" |
   | `….prerequisites` | `/nodes/2/prerequisites` | True | "all() over the intentionally empty prerequisite group" |
   | `….exclusions` | `/nodes/2/exclusions` | False | "any() over the intentionally empty exclusion group" |
   | `….baseEligibility` | `/nodes/2` | True | "all(I, P, not X) = all(True, True, not False) = True … Safety is not part of base eligibility" |
   | `….disposition` | `/nodes/2` | Proposed / ELIGIBLE | "row 9 … an ActionProposal only, not approved, ordered, delivered or clinically cleared. Safety: … declares no checks (NoChecksDeclared); no safety assessment ran" |

   The answer record ID appears in the predicate's entry and in the indication output's `supportingEvidenceIds`. The disposition entry has no IDs, by design (D-R1-5). To get from the disposition to the record, read indication → predicate → query.
6. **The same answer without fresh chart coverage (C7).** Accepted and recorded identically. The query is `Unresolved(InsufficientEvidence)` with the answer as candidate, and the disposition stays `Unresolved`. Acceptance is not resolution.
7. **The source model (C8).**
   - Normal compilation is refused with five `UNRESOLVED_AUTHORING_HOLE` diagnostics.
   - Supplied-results preview gives `indication Marker[H-EDU-INDICATION, H-SCOPE]` and `disposition Marker[H-EDU-EXCLUSIONS, H-EDU-INDICATION, H-EDU-PREREQUISITES, H-EDU-SAFETY, H-SCOPE]`.
   - The request command is refused at compilation (`Compile: REFUSED, 5 diagnostic(s)`): no question can be issued, so no answer can fill a hole.

## UTI: "Patient education on adequate hydration"

The UTI chain is the same mechanism with different identifiers and text:
- line 153 → `src.uti.l148-155` (`/references/0`, lines 148–155, line-153 quote);
- `r.uti.hydration-education` ← `p.uti.clinician-reported` ← `q.uti.clinician-reported`;
- the answer record has concept `trial-r6-cs/uti-clinician-reported`.

The trace has the same six entries, sources and results as GERD (`walkthrough.uti.traceAfter`). The trial script checks that every one of the 11 case and edit projections is identical between GERD and UTI (`sameEngineBehavior`).

## Why a record cannot establish the indication (C5)

| Case | Record | Engine output | Authored rule (from the program, not the engine) |
|---|---|---|---|
| C5a | Affirmed, `PatientReport`, E1/N1 | `Unresolved(Inadmissible)`, candidate `s1/r1@1`; attribution `Inadmissible / S6 / InadmissibleSeen` | `assertionKind in [ClinicianDocumented]` (A-ADM) |
| C5b | Affirmed, ClinicianDocumented, E1/**N2** | Identical output and attribution | Same-encounter rule (A-ADM, forced by L-1) |

The engine reports which record was excluded and that it was excluded, but not which rule excluded it: both cases give the same attribution (gap G6). The right-hand column is the author's reading of the program, not engine output.

## What changed when the program changed (X1, X2)

- **X1, action text only.** All six cases have identical outputs (other than the text itself), traces, query evidence and Needs, for both examples.
- **X2, admit PatientReport too.** Only C5a changed:
  - query `Known(true) supporting [s1/r1@1]`;
  - Need `none`;
  - indication `True`;
  - disposition `Proposed/ELIGIBLE`.

  C1–C4 and C5b are identical in outputs and traces. C5b still fails, on the encounter rule.
