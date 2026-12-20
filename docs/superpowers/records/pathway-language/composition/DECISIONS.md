# Composition decision register

This file records owner directions and decisions **for this workstream**, and the owner gates its slices may raise. It does not restate or replace decisions owned by other records; it links them. An entry's status changes only by a dated line that quotes or links the owner's actual decision. No approval by silence, elapsed time or a successful run. An agent reviewer cannot set any row to `approved`.

Statuses: `approved` (owner decided; scope as written), `pending` (raised, awaiting the owner), `planned gate` (will be raised by the named slice; not yet a question), `not raised`.

PAL = [provider-assessment-loop](../provider-assessment-loop/).

## 1. Owner direction

### OD-K-1 — Composition workstream authorization (approved 2026-12-15)

Recorded from the owner's planning assignment of 2026-12-15 (baseline `main` at `6a7be52`, after R9 was accepted and merged through PR #67). The owner explicitly approved three recommendations:

1. **Finalize D-R7-1 through D-R7-4 as experimental language decisions**, retaining all documented clinical and presentation limitations. The formal reconciliation of these decisions with the existing contracts belongs to [K0](prompts/K0.md); it was **not** performed by the planning assignment.
2. **Create a reviewed Composition work pack** with a specification, tracker, individual execution prompts and acceptance criteria covering K0 through K9 (this package).
3. **Begin the next development phase with a corpus-wide structural analysis** ([K1](prompts/K1a.md)) before selecting additional care-plan sections or implementing new language features.

D-R7-5(a) remains approved and unchanged.

**Not granted** by OD-K-1 (verbatim scope from the assignment): clinical approval; approval of any new language semantics; approval of a specific clinical interpretation; approval of a specific care-plan section; approval of new implementation requirements; approval to bypass existing human-review gates; approval to change existing accepted behavior.

Consequences for this pack: the example selection (K2), any experimental assumption or synthetic companion (K2–K4), any new semantics discovered, and the choice of the next implementation workstream (after K9) each need their own owner decision (§3).

## 2. Inherited decisions used by this workstream

| ID | Decision (short) | Authoritative record | Status at `6a7be52` | Composition treatment |
|---|---|---|---|---|
| D-R7-1 | Explicit per-query `{"anyInEpisode": true}` encounter rule; existing programs unchanged (option (c) with 1′) | PAL [R7 §3.0](../provider-assessment-loop/artifacts/R7.md) (table, detail §3.1) | approved, **provisional** pending practical testing (R7.md line 89); **finalized (experimental), OD-K-1, 2026-12-15** ([K0](artifacts/K0.md) §3.1) | OD-K-1 item 1 approves finalization as an experimental language decision; K0 reconciles and records |
| D-R7-2 | Omit `encounter` from episode-only Need keys (4 members), with 2(b)-i (request records origin encounter) | PAL R7 §3.0 / §3.2 | approved, provisional; **finalized (experimental), OD-K-1, 2026-12-15** ([K0](artifacts/K0.md) §3.1) | as D-R7-1 |
| D-R7-3 | Option (ii): an unknown encounter does not block asking when the query does not depend on the encounter | PAL R7 §3.0 / §3.3 | approved, provisional; **finalized (experimental), OD-K-1, 2026-12-15** ([K0](artifacts/K0.md) §3.1) | as D-R7-1 |
| D-R7-4 | Cross-encounter disagreement shows as a conflict for a provider to resolve; no "latest wins" | PAL R7 §3.0 / §3.4 | approved, provisional; **finalized (experimental), OD-K-1, 2026-12-15** ([K0](artifacts/K0.md) §3.1) | as D-R7-1; R9 F4 (newly surfaced cross-visit conflicts) and D-R7-4 limitations retained |
| D-R7-5(a) | Accept a response only if the validation encounter equals the request's origin encounter (`OriginEncounterChanged`, nothing written) | PAL R7 §3.5 | approved | unchanged; asynchronous cross-encounter acceptance stays deferred (R7 §3.0 item 5) |
| D-R1-1..7 | Recommendation declaration, Education action, safety, review, output shape, preview marking, applicability edge | PAL [R1 §7](../provider-assessment-loop/artifacts/R1.md) | approved | used as accepted contract; not reopened |
| B2a-P1..P6, B2b-P1..P7 | Response binding/trust; evidence mapping, next input, replay, snapshot binding (B2b-P7: one request per runner state) | PAL [B2a](../provider-assessment-loop/artifacts/B2a.md), [B2b](../provider-assessment-loop/artifacts/B2b.md) | approved | used as accepted contract; the B2b-P7 restriction is a recorded runner/workflow limitation for K7 |
| Need identity O1–O5 | Need key, digest projection, unresolved bindings | [need-identity-proposal.md](../need-identity-proposal.md) | reviewed 2026-11-12; §§1–4 implemented experimentally; I7 incomplete | used as accepted contract |
| D-M1-1 | Corpus may remain in `main` | [merge-readiness TRACKER](../merge-readiness/TRACKER.md) | recorded there as approved 2026-12-14; [corpus/README.md](../corpus/README.md) still says open | not decided here; K0 records the inconsistency as a finding |

Open owner-review items carried from R9 (not decided by OD-K-1, which retains limitations without resolving them): F6 question wording "episode **and encounter**" (unresolved authoring decision), F7 whether an earlier-visit UTI is "current" (clinical interpretation requiring review), F8 unknown encounter presented as `Conflicting` (presentation limitation), F9 no encounter ordering (language limitation). See PAL [R9 §Findings](../provider-assessment-loop/artifacts/R9.md). K0 carries each forward with a destination.

## 3. Composition owner gates

Gate types and their timing are defined in [SPEC §4.1](SPEC.md#41-gate-timing): `start` (blocks promotion of the named slice), `acceptance` (blocks only the raising slice's `accepted` verdict; the slice is prepared and reviewed first), `partial` (blocks only the named dependent work), `post-acceptance` (decided after the raising slice is accepted; blocks no Composition slice). A conditional gate that is never raised blocks nothing.

| ID | Raised by | Type | Exact decision requested | Blocks | Status |
|---|---|---|---|---|---|
| OG-K0 | K0 (conditional) | acceptance | Only if reconciliation finds that finalizing D-R7-1..4 *as worded* conflicts with an accepted contract or the R9 evidence, so that finalization would need different wording: approve the specific wording change, or keep the decision provisional. | K0 `accepted` (K0 is claimed, executed and reviewed first) | planned gate (conditional) |
| OG-K2 | K2 (mandatory) | acceptance | Approve the two selected source sections (file, SHA-256, line ranges), their bounded scope and their disclosed coverage gaps as the Composition examples — an approval of the experimental selection, not clinical approval. Alternatively choose another candidate pair from the K2 ranking (K2 then records it and returns to review), or decline (K2 stays `awaiting-decision`). | K2 `accepted`, hence K3 promotion. Not K2's start or preparation | planned gate |
| OG-K2S | K2 (conditional) | partial | Only if K2 shows a structure needed by a mandatory case is unsupported by every candidate source without clinical interpretation: authorize (or refuse) one labelled synthetic companion for that structure, with its stated purpose and limits. Refusal records a `source` coverage gap (SPEC §9.1). | only the K3–K7 work on that companion | planned gate (conditional) |
| OG-K3 | K3 (conditional) | partial | Only if a labelled executable companion would need an experimental assumption that is not source-explicit: authorize each listed assumption (ID, text, affected cases). Refusal keeps the condition as an authoring hole (preview) and any case needing it becomes a coverage gap. Never clinical approval. | only K4 companion files using it (K-042) and their cases | planned gate (conditional) |
| OG-K9 | K9 (mandatory) | post-acceptance | Choose, defer or reject the next implementation workstream recommended by K9. | any implementation slice after K9; not K9's acceptance | planned gate |
| OG-NEW | any slice (conditional) | classified when raised | A new semantic, contract amendment, scope deviation or change to an accepted decision that the slice cannot avoid. The raising executor states the type; the reviewer checks it. | as typed | not raised |

Raised questions are appended below as `D-Kn-m` rows: date, slice, question, options, recommendation, affected cases, status, and (once decided) the owner's decision verbatim with date.

## 4. Raised decisions

| ID | Date | Slice | Type | Question / owner decision | Status |
|---|---|---|---|---|---|
| D-K1b-1 | 2026-12-16 | K1b | scope deviation (OG-NEW), process only | Owner, verbatim: "I authorize subdividing K1b into individually reviewable care-plan batches while preserving the accepted K1a methodology, all existing K1b acceptance criteria and the existing K1c gate. This authorization covers planning and subdivision only. It does not authorize new language semantics, clinical interpretations, changes to accepted extraction rules or execution of any batch." Applied in the [K1b batch pack](K1b/README.md); the subdivision planning itself needs independent acceptance before K1b.1 is ready. | approved |
| D-K1b-2 | 2026-12-20 | K1b.7 | scope deviation (OG-NEW), `acceptance` (README §8 further subdivision; blocks only K1b.7 `accepted`) | Question: K1b.7's source `hypertensive-disorders-pregnancy-care-pathway.txt` (1678 lines) is projected at ≈530–690 records (1.8–2.3× K1b.6, the largest batch reviewed so far) with well over 100 structural ambiguities, so one independent review cannot reliably cover it ([K1b.7 artifact §2](artifacts/K1b/K1b.7.md)). Options: (A) split into five parts at top-level section banners: K1b.7a 1–382, K1b.7b 383–550, K1b.7c 551–983, K1b.7d 984–1428, K1b.7e 1429–1678, with one records file, append-only growth, provisional earlier acceptances and the full checker at the final part (README §8); (B) seven parts (K1b.7c and K1b.7d also split at 797 and 1172); (C) other section boundaries; (D) decline and execute K1b.7 as one batch. Recommendation: (A). Cross-part questions for the PLAN repair: artifact §4. Affected cases: none changed (K-012–K-014 accounted at the final part). No extraction performed. **Owner decision 2026-12-20**, verbatim: "D-K1b-2 — Approved, option A. Subdivide K1b.7 into five individually reviewable parts using the proposed banner-aligned source boundaries. Preserve: one cumulative records file; the accepted K1a r3 methodology; cross-section dependency tracking; provisional acceptance of individual parts; mandatory source-wide reconciliation before final acceptance; all existing K1b acceptance criteria; the existing K1c gate. The subdivision requires an independently reviewed PLAN amendment before extraction begins. K1b.8 remains gated on complete K1b.7 acceptance. This approval authorizes the subdivision and associated planning work only. It does not approve any clinical interpretation, methodology change, extraction result or implementation change." Applied: the independent reviewer reopened the accepted PLAN for the amendment ([PLAN review](reviews/K1b/PLAN.md), README §8 and §6 rule 11); K1b.7 is `changes-requested` until the amended plan is accepted. | approved |
