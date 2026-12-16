# Composition case inventory

Planning-level acceptance inventory. Each row is a **category** of behavior or a requirement, not a patient scenario. No patient-specific expected value is given here: K3 derives concrete abstract cases (`KS-<example>-<nn>`) from the selected sources and maps each to one or more rows below; K4 materializes them; K5–K7 execute them.

Columns: **Primary** is the single owning slice that must account for the row in its artifact; **Supporting** slices contribute named evidence. **Class:** `mandatory` (satisfied only by being exercised; if it cannot be exercised under the slice's authority it is recorded as an explicit **coverage gap** with type and evidence per [SPEC §9.1](SPEC.md#91-coverage-gaps) — never "not applicable", never counted as capability success; a feasible case reported as a gap is a blocking review finding), `conditional` (the requirement itself exists only when its stated condition holds — e.g. an assumption was authorized or a limitation occurred), `deferred` (out of this workstream; destination named). Authority abbreviations: SPEC = [SPEC.md](SPEC.md); OD = [OD-K-1](DECISIONS.md); EQ = evidence-query contract; FP = first-program contract; PAL = provider-assessment loop.

The prompts link these IDs; the prompts and tracker do not restate their criteria. If a prompt and this file disagree, this file governs the case and the disagreement is a planning defect.

## K0 — R9 decisions and baseline

| ID | Investigates | Source / reason | Primary | Supporting | Prerequisites | Expected evidence | Authority | Class | Deferred to |
|---|---|---|---|---|---|---|---|---|---|
| K-001 | D-R7-1..4 reconciled clause-by-clause with their provisional wording, the contracts that cite them and the accepted R9 evidence; finalized as experimental decisions with limitations retained | OD item 1 | K0 | — | planning review accepted | reconciliation table per decision: wording, citing contracts, R9 evidence for/against, retained limitations, resulting status | OD; PAL R7 §3.0–3.4; PAL R9 | mandatory | — |
| K-002 | Owner direction recorded accurately (date, scope, non-grants) in every authoritative status location | OD | K0 | — | — | list of updated status locations with before/after text; no other wording change | OD | mandatory | — |
| K-003 | D-R7-5(a) unchanged | OD | K0 | K7 | — | byte-identical decision text; R7 §3.5 unchanged | PAL R7 §3.5 | mandatory | — |
| K-004 | R9 open findings (F4 cross-visit conflicts, F6, F7, F8, F9) carried forward with classification and destination | PAL R9 | K0 | K8 | — | carried-findings table | PAL R9 Findings | mandatory | — |
| K-005 | Executable baseline recorded and reproducible (SHA, Node 24 and 22, counts) with one baseline script | SPEC §8.5 | K0 | K4, K5, K6, K7 | — | script + results on both Node versions | SPEC §2.2 | mandatory | — |
| K-006 | Protected-input manifest and checker (corpus, fixtures, programs, PAL artifacts/reviews, C3 files, K-pack predictions once committed) | SPEC H-08 | K0 | K1a–K9 | — | manifest + checker + one negative control | SPEC §8.1 | mandatory | — |
| K-007 | Boundary preservation: no engine/runner/fixture/program change; no I7/F04/F05/F06/clinical/C3 promotion | SPEC §10 | K0 | K1a–K9 (each review) | — | diff-scope check recorded per slice | SPEC §10 | mandatory | — |
| K-008 | Status-line inconsistencies inventoried (artifact headers vs trackers, README episode-only line, corpus D-M1-1 line) | K0 baseline reading | K0 | — | — | inventory; only K0-authorized living status texts corrected | PAL TRACKER; merge-readiness TRACKER | mandatory | owner for anything K0 is not authorized to edit |

## K1 — Corpus-wide structural analysis

| ID | Investigates | Source / reason | Primary | Supporting | Prerequisites | Expected evidence | Authority | Class | Deferred to |
|---|---|---|---|---|---|---|---|---|---|
| K-010 | Every manifest file classified care-plan source vs design discussion; SHA-256 verified | OD item 3 | K1a | K1b | K0 | classification table with verified hashes | corpus manifest | mandatory | — |
| K-011 | Protocol: pattern taxonomy (the 15 named patterns + `other`), record schema, provenance classes, citation format, checker | assignment §6 K1 | K1a | — | K0 | protocol doc + checker + pilot records for one source | SPEC §6 | mandatory | — |
| K-012 | Every care-plan source analyzed; each attributed requirement has file, SHA-256, exact line range, verbatim excerpt | assignment §6 K1 | K1b | K1a | K1a | records for all 8 care documents; checker passes | SPEC §6 | mandatory | — |
| K-013 | Provenance classes applied (explicit / interpretation / unstated-clinical / authoring-assumption / implementation-limitation); no clinical rule inferred; no executable translation | assignment §6 K1 | K1b | K1a | K1a | per-record class; review sample | SPEC §6 | mandatory | — |
| K-014 | Missing source information catalogued per source | assignment §6 K1 | K1b | — | K1a | catalogue with citations of the surrounding text | SPEC §6 | mandatory | — |
| K-015 | Structural capability matrix: pattern × current support (supported / partial / unsupported / unknown) with evidence reference to contract, README or test | assignment §6 K1 | K1c | — | K1b | matrix with a reference per cell | SPEC §2 | mandatory | — |
| K-016 | Frequency and co-occurrence analysis (sources and occurrences per pattern; pattern pairs) | assignment §6 K1 | K1c | — | K1b | generated tables + generator script | — | mandatory | — |

## K2 — Example selection

| ID | Investigates | Source / reason | Primary | Supporting | Prerequisites | Expected evidence | Authority | Class | Deferred to |
|---|---|---|---|---|---|---|---|---|---|
| K-020 | Selection rubric committed before candidates are scored | assignment §6 K2 | K2 | — | K1c | rubric commit precedes scoring commit | SPEC §4 | mandatory | — |
| K-021 | At least four candidate sections scored, drawn from at least three sources; GERD/UTI not preselected (if chosen, justified by score) | assignment §6 K2 | K2 | — | K1c | scored candidate table | K1c matrix | mandatory | — |
| K-022 | The two examples are structurally distinct: differ in at least three capability-combination dimensions of the K1c matrix and do not share a template, terminology-only or polarity-only difference | assignment §6 K2 | K2 | — | K1c | distinctness table | K1c matrix | mandatory | — |
| K-023 | Source-grounding assessment per candidate (share of explicit vs interpretation vs unstated conditions) | assignment §6 K2 | K2 | — | K1b | per-candidate grounding counts | SPEC §6 | mandatory | — |
| K-024 | Bounded scope: exact line ranges, planned query count (at most 6 per example), Recommendation count | assignment §6 K2 | K2 | — | — | scope statement | — | mandatory | — |
| K-025 | Synthetic companion justified only where a required distinction is unsupported by any source without clinical interpretation | assignment §6 K2 | K2 | K3 | — | justification + OG-K2S request | DECISIONS OG-K2S | conditional (a required distinction lacks source support) | — |
| K-026 | Owner approval of the selection before K3 | OD non-grants | K2 | — | — | DECISIONS row with owner decision | DECISIONS OG-K2 | mandatory | — |
| K-027 | Coverage check before selection: every mandatory K5/K7 category tabulated against the candidate sections; uncovered categories disclosed as proposed `source` gaps in the OG-K2 request | review F3 | K2 | K3 | K1c | coverage table | SPEC §9.1 | mandatory | — |

## K3 — Mapping and predictions

| ID | Investigates | Source / reason | Primary | Supporting | Prerequisites | Expected evidence | Authority | Class | Deferred to |
|---|---|---|---|---|---|---|---|---|---|
| K-030 | Source-to-language mapping for every requirement in the selected sections, including "inexpressible" outcomes | assignment §6 K3 | K3 | — | K2 + OG-K2 | mapping table, citation-checked | SPEC §5–6 | mandatory | — |
| K-031 | Authored conditions and required observations, each with provenance class | assignment §6 K3 | K3 | — | K2 | condition/observation list | SPEC §6 | mandatory | — |
| K-032 | Assumption and hole register; each interpretation either held as a hole or listed for OG-K3 | assignment §6 K3 | K3 | K4 | K2 | register; OG-K3 request if any | DECISIONS OG-K3 | mandatory | — |
| K-033 | Abstract case matrix independently derived, covering every mandatory K5/K7 category (K-050–K-063, K-080–K-092) or recording it as a coverage gap with type and evidence | assignment §6 K3/K5 | K3 | K5 | K2 | matrix with category coverage table | EQ; PAL R1 | mandatory | — |
| K-034 | Semantic predictions (compile mode and every applicable output surface, SPEC §7) committed before K4 starts authoring; derived from contracts | assignment §6 K3 | K3 | K5 | K2 | predictions file + derivation citations; commit order | SPEC §5, §7 | mandatory | — |
| K-035 | List of representation-dependent values K4 must pin | SPEC §5 | K3 | K4 | — | pin list | SPEC §5 | mandatory | — |

## K4 — Authoring

| ID | Investigates | Source / reason | Primary | Supporting | Prerequisites | Expected evidence | Authority | Class | Deferred to |
|---|---|---|---|---|---|---|---|---|---|
| K-040 | Programs compile normal where complete, preview where incomplete; observed compile outcome vs K3 prediction | assignment §6 K4 | K4 | — | K3 | compile results; deviations for mismatches | FP; README | mandatory | — |
| K-041 | Unresolved source conditions preserved as holes; none silently completed | assignment §6 K4 | K4 | — | K3 | hole inventory equals K3 register | Stage A §2.3 | mandatory | — |
| K-042 | Labelled companions only for OG-K3-authorized assumptions, separate from the source-faithful program | assignment §6 K4 | K4 | — | OG-K3 approved | companion files + label + assumption IDs | DECISIONS OG-K3 | conditional (OG-K3 approved at least one assumption) | — |
| K-043 | Machine-verifiable mapping from every authored condition to a citation or assumption ID | assignment §6 K4 | K4 | — | K3 | checker + negative control | SPEC §6 | mandatory | — |
| K-044 | Compilation limitations recorded as findings; no unsupported workaround | assignment §6 K4 | K4 | K8 | — | finding entries | SPEC §9 | conditional (a limitation occurs) | — |
| K-045 | Representation pins (IDs, digests derived independently, Need keys, paths) committed before any evaluation | SPEC §5 | K4 | K5 | K3 | pins file; commit order | need-identity §3; canonicalization | mandatory | — |
| K-046 | Concrete scenarios materialized mechanically from K3 abstract cases, checked, committed before evaluation | SPEC §5 | K4 | K5 | K3 | scenario files + materialization checker | SPEC §5 | mandatory | — |

## K5 — Mixed-scope composition evaluation

All K5 categories are mandatory. A category the selected examples cannot show is a coverage gap: a `source` gap disclosed by K2's coverage check before OG-K2, a `language` gap from K3/K4, or a `prerequisite` gap if K5 is skipped (SPEC §9.1). K8 carries every gap.

| ID | Investigates | Source / reason | Primary | Supporting | Prerequisites | Expected evidence | Authority | Class | Deferred to |
|---|---|---|---|---|---|---|---|---|---|
| K-050 | All required conditions satisfied | assignment §6 K5 | K5 | K3 | K4 | executed cases, all surfaces compared | EQ; PAL R1 | mandatory | — |
| K-051 | Missing prerequisite evidence (absence is not denial) | assignment §6 K5 | K5 | K3 | K4 | as K-050 | EQ coverage; README Recommendations | mandatory | — |
| K-052 | Explicitly refuted prerequisite | assignment §6 K5 | K5 | K3 | K4 | as K-050 | README Recommendations | mandatory | — |
| K-053 | Confirmed exclusion | assignment §6 K5 | K5 | K3 | K4 | as K-050 | README Recommendations | mandatory | — |
| K-054 | Unknown exclusion | assignment §6 K5 | K5 | K3 | K4 | as K-050 | README Recommendations | mandatory | — |
| K-055 | Unresolved applicability or indication | assignment §6 K5 | K5 | K3 | K4 | as K-050 | PAL R1 D-R1-7 | mandatory | — |
| K-056 | New encounter within the same episode (encounter-specific vs episode-only queries in one program) | assignment §6 K5 | K5 | K3 | K4 | as K-050 | D-R7-1..3 | mandatory | — |
| K-057 | New episode | assignment §6 K5 | K5 | K3 | K4 | as K-050 | EQ episode rule | mandatory | — |
| K-058 | Conflicting evidence, within and across encounters | assignment §6 K5 | K5 | K3 | K4 | as K-050; causes reported but not used for acquisition (L-1) | EQ; D-R7-4 | mandatory | — |
| K-059 | Unknown encounter or episode | assignment §6 K5 | K5 | K3 | K4 | as K-050; F8 presentation noted | D-R7-3; PAL R9 F8 | mandatory | — |
| K-060 | Incomplete coverage; stale coverage | assignment §6 K5 | K5 | K3 | K4 | incomplete: executed. Stale: exercised if the contract defines staleness; otherwise a `language` gap citing the contract, never an invented rule | EQ coverage | mandatory | evidence currency workstream (K9 candidate) if unsupported |
| K-061 | Malformed and inadmissible records | assignment §6 K5 | K5 | K3 | K4 | as K-050; never patient truth | EQ admissibility | mandatory | — |
| K-062 | Authoring holes in a composed program (preview) | assignment §6 K5 | K5 | K4 | K4 | preview outputs and marking | Stage A §2.3; D-R1-6 | mandatory | — |
| K-063 | Independent vs shared evidence across queries (one record admissible to several queries; one isolated) | assignment §6 K5 | K5 | K3 | K4 | as K-050 | EQ selection | mandatory | F04.1.b for deduplication semantics |
| K-064 | Every applicable output surface (SPEC §7) compared for every case | assignment §6 K5 | K5 | K6, K7 | K4 | per-surface comparison counts | SPEC §7 | mandatory | — |
| K-065 | Harness meets H-01..H-15; behavior mutations caught by behavioral assertions with clean guards, verification controls failing for their intended reasons, positive controls passing (SPEC §8.2) | assignment §9 | K5 | K0, K6, K7 | K4 | fault table, controls | SPEC §8 | mandatory | — |
| K-066 | Trial execution completeness and capability success reported separately | assignment §6 K8 | K5 | K6, K7, K8 | — | two verdicts | SPEC §11 | mandatory | — |

## K6 — Change isolation

| ID | Investigates | Source / reason | Primary | Supporting | Prerequisites | Expected evidence | Authority | Class | Deferred to |
|---|---|---|---|---|---|---|---|---|---|
| K-070 | Edits justified by the examples: at least two per example that has a normal-mode program; across those examples at least four distinct edit kinds and at least one edit predicted to propagate across queries; each shortfall a coverage gap naming the missing construct or program | assignment §6 K6 | K6 | — | K5 | edit table with justification | — | mandatory | — |
| K-071 | Per-edit predictions committed before the copy is compiled: intended diffs, invariants, legitimate propagation, contract-digest changes, Need-key changes, descriptor-identity changes, request-validity changes | assignment §6 K6 | K6 | — | K5 | prediction file; commit order | need-identity §3; PAL B2b-P7; PAL R7 case 159 | mandatory | — |
| K-072 | Each copy differs from its base in exactly the predicted JSON pointers (machine check) | PAL R9 practice | K6 | — | — | structural check + negative control | — | mandatory | — |
| K-073 | Observed vs predicted for changed and invariant outputs; every mismatch explained (SPEC §8.3) | assignment §6 K6 | K6 | K8 | — | results + deviations | SPEC §8.3 | mandatory | — |

## K7 — Provider assessment in a composed program

Every K7 row is mandatory: exercised, or a coverage gap with evidence. K7 runs in *full* mode only with an authored question in a **normal-mode** program; questions only in preview programs give *refusal-only* mode (requests from preview are refused by `try-assess`), where loop cases are `runner` gaps; with no authored question, or K5 skipped, K7 is skipped by independent review and its rows are gaps (see [prompts/K7.md](prompts/K7.md)).

| ID | Investigates | Source / reason | Primary | Supporting | Prerequisites | Expected evidence | Authority | Class | Deferred to |
|---|---|---|---|---|---|---|---|---|---|
| K-080 | Explicitly selected provider questions, each traced to a source citation or authorized assumption | assignment §6 K7 | K7 | K4 | K5 | question table | PAL B1 | mandatory | — |
| K-081 | Multiple simultaneous unresolved Needs in one normal-mode evaluation (needs at least two Need-capable queries; a single Need is not evidence) | assignment §6 K7 | K7 | — | K5 | Needs listed per query | FP I7 existence | mandatory | F04 for materiality/dedup |
| K-082 | A response resolves its intended question only (bound to exactly one request) | assignment §6 K7 | K7 | — | K5 | before/after per query | PAL B2a | mandatory | — |
| K-083 | Other questions remain unresolved after one accepted answer | assignment §6 K7 | K7 | — | K5 | remaining Needs | PAL B2b | mandatory | — |
| K-084 | Answer evidence legitimately affects several queries where authored to | assignment §6 K7 | K7 | — | K5 | multi-query effect | EQ selection | mandatory | F04.1.b |
| K-085 | Answer evidence isolated from queries not authored to admit it | assignment §6 K7 | K7 | — | K5 | unchanged query outputs | EQ selection | mandatory | — |
| K-086 | Accepted answer with incomplete coverage stays Unknown | assignment §6 K7 | K7 | — | K5 | Unknown with coverage reason | PAL B2b coverage | mandatory | — |
| K-087 | Conflicting answer vs existing evidence stays explicit (no precedence) | assignment §6 K7 | K7 | — | K5 | Conflicting result | D-R7-4; B-15 deferred | mandatory | Stage A §4.4 (B-15) |
| K-088 | Changed encounter or episode rejects the response; nothing written | assignment §6 K7 | K7 | — | K5 | `OriginEncounterChanged` / scope rejection | D-R7-5(a) | mandatory | — |
| K-089 | Request binding and replay (exact replay, changed-payload replay) | assignment §6 K7 | K7 | — | K5 | runner outcomes with observed exit codes | PAL B2a/B2b | mandatory | — |
| K-090 | A Recommendation remains unresolved after an accepted answer | assignment §6 K7 | K7 | — | K5 | disposition ELIGIBILITY_UNRESOLVED or as predicted | PAL R1 | mandatory | — |
| K-091 | Follow-up request from answered state is refused (L-2); recorded as `runner or workflow limitation`; not bypassed and not simulated | assignment §6 K7 | K7 | K9 | K5 | observed refusal and exit code | PAL B2b-P7 | mandatory | iterative-assessment workstream (K9 candidate) |
| K-092 | Distinction table per question: Need exists / question issued / answer accepted / evaluation changed | assignment §6 K7 | K7 | — | K5 | table | L-3 | mandatory | — |

## K8 — Findings

| ID | Investigates | Source / reason | Primary | Supporting | Prerequisites | Expected evidence | Authority | Class | Deferred to |
|---|---|---|---|---|---|---|---|---|---|
| K-100 | Every result and finding of K0–K7 classified with exactly one SPEC §8.4 class; none dropped | assignment §6 K8 | K8 | — | K6, K7 | findings register + completeness check against slice artifacts | SPEC §8.4 | mandatory | — |
| K-101 | Each finding records reproduction, cases, observed/expected, reference, impact, generality, disposition, decision needed (machine check) | assignment §6 K8 | K8 | — | — | checker | SPEC §8.4 | mandatory | — |
| K-102 | Completeness vs capability success separated at workstream level | assignment §6 K8 | K8 | — | — | two verdicts | SPEC §11 | mandatory | — |
| K-103 | Generality across both examples and K1c frequency for each finding | assignment §6 K8 | K8 | — | K1c | generality column | — | mandatory | — |
| K-104 | Every coverage gap from K2–K7 carried with type, evidence, originating slice and destination; none reported as capability success | SPEC §9.1 | K8 | K9 | K6, K7 | gap register + checker | SPEC §9.1 | mandatory | — |

## K9 — Roadmap recommendation

| ID | Investigates | Source / reason | Primary | Supporting | Prerequisites | Expected evidence | Authority | Class | Deferred to |
|---|---|---|---|---|---|---|---|---|---|
| K-110 | Each candidate workstream evaluated: iterative assessment, Need lifecycle, evidence currency/temporal semantics, provider override/correction, conflict attribution, shared evidence, authoring validation, diagnostic/trace presentation, Recommendation-level information requirements | assignment §6 K9 | K9 | — | K8 | evaluation table | — | mandatory | — |
| K-111 | Prioritized by recurrence, demonstrated impact, dependency order, risk, generality, reviewability, independent testability — each score citing K8/K1c evidence | assignment §6 K9 | K9 | — | K8 | scored ranking | — | mandatory | — |
| K-112 | Defer/skip recommended where existing capability suffices | assignment §6 K9 | K9 | — | — | explicit defer/skip rows | — | mandatory | — |
| K-113 | Each recommendation mapped to I7/F04/F05/F06 or a new proposal, without duplicating an existing story | SPEC §3 | K9 | — | — | mapping table | SPEC §3 | mandatory | — |
| K-114 | No implementation and no semantic approval; OG-K9 request prepared for the owner | SPEC §10 | K9 | — | — | decision request | DECISIONS OG-K9 | mandatory | — |

## Deferred requirements

| ID | Investigates | Source / reason | Primary | Supporting | Prerequisites | Expected evidence | Authority | Class | Deferred to |
|---|---|---|---|---|---|---|---|---|---|
| K-120 | Multi-request iterative assessment from answered state | L-2 | K9 | K7 | — | K9 evaluation row | PAL B2b-P7 | deferred | iterative-assessment workstream (if chosen at OG-K9) |
| K-121 | Need lifecycle, obligations, `fulfilled_by` | L-10 | K9 | — | — | K9 evaluation row | FP §8 | deferred | I7 |
| K-122 | Program-level materiality and deduplication of shared Needs | L-10 | K9 | K5, K7 | — | K9 evaluation row | Level 3 F04.1.b, F04.2.a | deferred | F04 / I7 |
| K-123 | Persisted session and concurrency | PAL SPEC §2 | K9 | — | — | K9 note | Level 3 F05.2.a | deferred | F05.2.a |
| K-124 | Refusal and unable-to-assess events | PAL SPEC §5 | K9 | — | — | K9 note | Level 3 F05.2.b | deferred | F05.2.b |
| K-125 | Authorized provider precedence | Stage A B-15 | K9 | K7 | — | K9 note | Stage A §4.4 | deferred | §4.4 selection-contract work |
| K-126 | Encounter ordering, recency and clinical currency | L-4, L-5 | K9 | K5 | — | K9 evaluation row | EQ; PAL R9 F7, F9 | deferred | evidence currency and temporal semantics workstream (if chosen) |
| K-127 | Complete conflict attribution (EA-083/EA-092) | L-1 | K9 | K5 | — | K9 evaluation row | FP I5 | deferred | S1 open question / conflict-attribution workstream |
| K-128 | Production integration, acquisition, dispatch | SPEC §10 | K9 | — | — | not exercised | SPEC §10 | deferred | outside the language workstreams |
| K-129 | Clinical validation of any interpretation used | OD non-grants | K8 | K3 | — | list of interpretations needing review | corpus README | deferred | separate clinical adjudication |
| K-130 | C3 human usability review | L-8 | K0 | — | — | K0 records C3 unchanged | PAL C3 | deferred | PAL C3 (unchanged) |
