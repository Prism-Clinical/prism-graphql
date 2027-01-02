# R9 mapping (pre-execution)

Written and committed before either episode-only copy was compiled or evaluated. Experimental and nonclinical: fictional patient P1, fictional records, no clinical claim.

## 1. The one authored change

| Example | Source (unchanged) | Labelled R9 copy | Changed pointer | From → to |
|---|---|---|---|---|
| GERD | [`R6/gerd-education.companion.ppl.json`](../R6/gerd-education.companion.ppl.json) | [`gerd-education.episode-only.ppl.json`](gerd-education.episode-only.ppl.json) | `/nodes/0/contract/admissible/encounter` | `{"eq":[{"field":["c","encounter"]},{"ref":"ctx.encounter"}]}` → `{"anyInEpisode": true}` |
| UTI | [`R6/uti-education.companion.ppl.json`](../R6/uti-education.companion.ppl.json) | [`uti-education.episode-only.ppl.json`](uti-education.episode-only.ppl.json) | same | same |

[`derive.js`](derive.js) produced each copy by a minimal text edit. Its check, also run by the harness, compares the parsed JSON: each copy differs from its source only at that pointer, with exactly those values. The GERD and UTI copies differ from each other exactly as the R6 companions do. Each file's label is its name and location. **No metadata changed** (allowlist empty for programs).

**Preserved byte-identically:**
- the package namespace and query ID;
- the sources `s1`, `s2`, `s-assess`, and the value set;
- the episode and assertion-kind rules;
- establishes and refutes;
- the assessment question, answers and mapping, and therefore the descriptor digest;
- the predicate and Recommendation expressions;
- the action text, citations and references;
- `sourceStatus`, the rationale and the safety and applicability assumptions (R6 A-SCOPE, A-IND, A-SRC, A-PRE/A-EXC, A-SAFE).

**Contract digests,** derived independently by [`digest.py`](digest.py) (NI §§2.1–2.4, Python, no library code). The GERD values equal R7 case 159.

| Example | Same-encounter (R6) | Episode-only (R9) |
|---|---|---|
| GERD | `b42fb95e42eae707…` | `8a9b5a124b86c21f…` |
| UTI | `0072ab8c3e83238a…` | `9f88f9482d518bb7…` |

## 2. Authoring mismatch kept on purpose (both examples)

The copies keep wording written for the same-encounter rule. That wording is now inaccurate.

| Text | GERD | UTI | Why kept | Classification |
|---|---|---|---|---|
| Assessment prompt: "In this pregnancy episode **and encounter**, does the clinician report…" | `/nodes/0/assessment/prompt` | same pointer | Part of the descriptor digest (R7 §5 case 159); a rewording is an authoring change outside the one-rule trial | Unresolved authoring decision; presentation limitation. The question tells the provider the answer is scoped to this encounter, but under the episode-only rule it is reused across the episode |
| Rationale A-ADM: "only a ClinicianDocumented assertion in the current episode and encounter is admissible (the subset requires both context rules)" | `/nodes/0/rationale` | same | Instruction to preserve the rationale; not executable | Presentation/explanation limitation: the stated rationale contradicts the rule. Nothing in the language checks rationale against rules |

UTI only: the question asks about a **current** urinary tract infection. Under the episode-only rule, an earlier visit's answer counts at later visits of the pregnancy. Whether a UTI documented earlier in the episode is still "current" is a clinical interpretation requiring review (R7 D-R7-4 consequence; R7 §3.0 deferred recency). The trial does not decide it.

## 3. Requirement → case (R9 prompt C4)

The scenarios added by R9 are in [`scenarios/`](scenarios/). Each derives from one R6 scenario, or from `try/assess/start.json`, with exactly one executable change plus a new `description`; `derive.js` checks this.

| # | Requirement | Case | Base scenario → change | Mirrors |
|---|---|---|---|---|
| 1 | Qualifying record, current encounter | C2 | R6 `affirmed` | — |
| 2 | Another encounter, same episode | C5b; and LA at N2 (genuinely earlier: the answer was given at N1) | R6 `other-encounter` | 150, 159b |
| 3 | Another episode | N3 | `affirmed` → record `episode` E2 | 151 |
| 4 | No record encounter | N4 | `affirmed` → `encounter` removed | 152a, EA-010 |
| 5 | Malformed record encounter | N5 | `affirmed` → `encounter` 7 | 152b, EA-101 |
| 6 | Unknown current encounter | N6a (records), N6b (empty) | context encounter `{unknown:[Conflicting]}` | 153a/b, EA-102 |
| 7 | Unknown episode | N7 | context episode `{unknown:[Conflicting]}` | EA-012 |
| 8 | Explicit affirmative and negative | C2, C3 | R6 | — |
| 9 | Missing | C1 | start.json | — |
| 10 | Conflict across encounters | N10 | R6 `conflicting` → s1/r1 encounter N2 | 154, D-R7-4 |
| 11 | Excluded by assertion kind | C5a | R6 | — |
| 12 | Excluded by source | N12 | `affirmed` → key source s9 | 159c(i) |
| 13 | Missing or incomplete coverage | C1; LB | — | — |
| 14 | Answer that resolves | LA (C6) | start.json + chart-snap-2 | L1 |
| 15 | Accepted, still insufficient | LB (C7) | start.json + no-chart-snap-2 | — |
| 16 | Answer conflicting with existing evidence | LC | R6 `conflicting` + chart-snap-2 | — |
| 17 | Reuse at a later encounter | LA ordinary evaluation of the genuine snap-2 at E1/N2 (and E2/N2 as the boundary) | — | 159a/b, L9 |
| 18 | Same evidence, encounter-specific reader | Every case's `same` arm; LA at N2 | — | 159a |

D-R7-5(a) contrasts and the same-encounter controls are in LD. They use engine-level validation over requests the runner genuinely issued, because the CLI validates against the stored snapshot context and cannot vary it independently. The CLI rejection N1 → N2 is a labelled supplementary check (assumption A-CLICTX).

Also included:
- C8, the unchanged sketches, compared with R6 retained results;
- X1 and X2 on temporary copies of the episode-only programs;
- the baseline arm against R6's retained results for C1–C7.

## 4. R7 §6 destinations

| R7 §6 row | Destination |
|---|---|
| C5b: `Unresolved(Inadmissible)` → `Known(true) [s1/r1@1]`, Need none, indication True, `Proposed/ELIGIBLE` | `cases.C5b` (`eo` versus `same`) |
| C1–C5a, C6, C7, C8, X1, X2 projections unchanged; C5a stays Inadmissible | `cases.C1`–`C5a`, `loops.LA` (C6), `loops.LB` (C7), `C8`, `edits` |
| Full JSON: digest changes so every Need key changes, `(b)` keys lose `encounter`, S3 shows `NotConsulted` | `needKey` and `admissibility` fields in every case; `differences` lists separate these from clinical-facing fields |

## 5. Assumptions and disclosed limits

- **Labelled prediction assumptions:** A-ATTR, A-ENV, A-RESP and A-CLICTX ([predictions.json](predictions.json) `assumptions`). Every other prediction is marked `certain`.
- **No encounter order.** The language has no ordering of encounters. "Earlier" is shown only by time of answer (LA: answered at N1, read at N2). C5b is simply "another encounter".
- **One template.** Both companions come from one R6 template and share one experimental structure. The UTI run adds little evidence of generality; it shows that nothing diagnosis-specific is involved.
- **G6.** The `admissibility` field is a trial-layer re-derivation through the public `experimentalSelectForQuery` over the same captured input. It is not the execution trace and is not runner output.
- **Unchanged.** R6 gaps G1 and G3–G9 still apply, and no clinical claim is made.
