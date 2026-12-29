# Dependencies

Slice-to-slice prerequisites live in [TRACKER.md](TRACKER.md). This file holds **external** dependencies and the rules for upstream change.

## External dependency register

`Status` is `satisfied` or `unsatisfied`. Only a dated history line below, citing commit evidence, changes it. The gate type (start or acceptance) is set per slice in the TRACKER `External gates` column.

| ID | Upstream artifact | Required status | Status | Evidence (pinned) |
|---|---|---|---|---|
| EXT-ENGINE | `libs/pathway-language` at the branch baseline | Present and green on `PPL gate` | satisfied | `6a7be52`; re-verified by AV-A0 |
| EXT-K1C | Composition K1c capability matrix (`composition/artifacts/K1c.md`, `artifacts/K1/matrix.md`) | `accepted` in the Composition tracker | unsatisfied | K1c `queued` at `5d8840b:docs/superpowers/records/pathway-language/composition/TRACKER.md` |
| EXT-K1B8 | Composition K1b.8 consolidated corpus inventory (`composition/artifacts/K1b.md`) | `accepted` | unsatisfied | K1b.8 `queued`; K1b.7 `changes-requested` awaiting the K1b PLAN amendment for approved D-K1b-2 (five parts K1b.7a–e) at `6f21e95:docs/superpowers/records/pathway-language/composition/K1b/TRACKER.md` |
| EXT-ADMIN | `Prism-Clinical/prism-admin-dashboard` `origin/master` | Repository reachable; owner authorizes changes for C2b | unsatisfied | `bc6ba48779ae711cd423eeeecc24d8f807f0d58c`; authorization not yet given |
| EXT-FOUNDATION | PPL text foundation plan (`docs/superpowers/plans/2026-12-24-ppl-foundation/README.md` on branch `docs/ppl-gap-analysis`), section "Paused work in the other PPL plans" | The owner reverses the retirement of AV-B1a recorded there | unsatisfied | `8ec163521936752eafb27eb4dec79cf7788534ca:docs/superpowers/plans/2026-12-24-ppl-foundation/README.md`: "AV-B1a, reader for the old syntax", "Retired by the owner on 2026-12-29" |

<a id="ext-admin"></a>**EXT-ADMIN detail.** The admin UI is a separate repository with default branch `master`. It has no tests and no authentication. Its existing Monaco editor (`src/components/editor/JsonEditor.tsx`) and upload server action (`src/app/pathways/actions.ts`) are the reuse candidates. Do not create a replacement frontend if it is unavailable: stop with `awaiting-decision` instead.

## Composition references (commit-pinned; not on this branch)

These exist only on `feat/ppl-composition-workstream`. Read them with `git show <sha>:<path>`. Never link them relatively.

- `5d8840b:docs/superpowers/records/pathway-language/composition/TRACKER.md`: Composition slice states.
- `5d8840b:docs/superpowers/records/pathway-language/composition/prompts/K1c.md`: K1c scope (cases K-015 classification `supported`/`partial`/`unsupported`/`unknown`; K-016 frequency).
- `5d8840b:docs/superpowers/records/pathway-language/composition/artifacts/K1/PROTOCOL.md`: K1a extraction method, r3.
- `5d8840b:docs/superpowers/records/pathway-language/composition/K1b/TRACKER.md`: K1b batch states and source inventory.
- `5d8840b:docs/superpowers/records/pathway-language/composition/artifacts/K1/corpus-classification.json`: the corpus the Composition work has read (input to the unseen-plan check in D1).
- `5d8840b:docs/superpowers/records/pathway-language/composition/prompts/K9.md`: lists "authoring validation" as candidate successor K-110.

Status at planning, verified 2026-12-20: at `5d8840b`, K1a accepted (r3); K1b.1–K1b.6 accepted; K1b.7 awaiting-decision (D-K1b-2, split proposal); K1b.8 queued; K1c queued. Re-read at `6f21e95` before submission: D-K1b-2 approved (option A, five parts K1b.7a–e); K1b PLAN reopened and repair 3 claimed; K1b.7 `changes-requested` until that amendment; K1b.8 and K1c still queued. The upstream path to K1c is therefore: K1b PLAN amendment → K1b.7a–e → K1b.8 → K1c.

## Dependency matrix

### A. Can proceed immediately after planning acceptance

| Slice | Why no upstream wait |
|---|---|
| AV-A0 | Discovery of existing code and accepted contracts |
| AV-A1 | Principles and examples for **existing** capabilities only |
| AV-A3, AV-A4 | Case/expectation/comparison contracts over existing outcome types |
| AV-A5a, AV-A5b | UI and boundary discovery and specification |

### B. May proceed provisionally (start not blocked; acceptance has gates)

| Slice | Provisional because | Gate that holds acceptance |
|---|---|---|
| AV-A2a, AV-A2b | Grammar and lowering cover existing capabilities; K1c may add requirements later | A2a raises D-AV-02; A6 reconciles |
| AV-B1a–B1c | Parser built on reviewer-accepted A2a | D-AV-02 (accept) |
| AV-B2, AV-B3, AV-B4a, AV-B4b | Lowering, diagnostics and equivalence over existing programs | D-AV-01 (start B2, B4a) |
| AV-B5–B8 | Testing over current evaluator capability | D-AV-03 (start B5), D-AV-08 (start B7) |
| AV-C2a–C4 | Page over the existing capability set | D-AV-04/05/06 |
| AV-D1 | Trial design can start; the selected plan must be checked against the final corpus | EXT-K1B8 (accept), D-AV-10 (accept) |

### C. Requires K1c reconciliation

| Slice | Upstream | Gate type | Parallel meanwhile |
|---|---|---|---|
| AV-A6 | EXT-K1C accepted | **start** | All of A0–A5b, B1–B8 |
| AV-C1 (author guide, final scope) | AV-A6 accepted + D-AV-10 | start (through prerequisite) | C2a–C4 |
| AV-D1 acceptance, and everything in D after it | AV-A6 via D-AV-10 | accept | D1 preparation |

Topics that wait for K1c and are **not** designed before A6: final completeness claims; advanced composition; temporal constructs not in the evaluator; sequential treatment algorithms; escalation and stopping conditions; repeated assessments; cross-decision dependencies; choices and alternative recommendations; exception and override behavior; recommendation lifecycle. Until A6, syntax for these is absent, and any attempt to write them is a compile diagnostic (R-SEM-3).

There is no blanket K1c dependency: only A6 has a start gate on it.

## Upstream revision handling

| Upstream change | Effect |
|---|---|
| Composition K1c revised **after** A6 accepted | Reviewer reopens A6 (`accepted → reopened`). C1 and D slices already accepted are listed *re-check required*. Slices not yet accepted wait for A6 re-acceptance |
| K1b.7 split (D-K1b-2) or K1b.8 changes the corpus inventory before D1 is accepted | D1 re-runs its unseen-plan check against the new inventory. No other effect |
| `origin/main` changes `libs/pathway-language` semantics (an approved amendment elsewhere) | The next slice rerunning regression records it. If lowering equivalence (B4) changes, reopen B4b; if a construct is added, it enters the language only through an A2a amendment |
| An accepted AV contract (A2a/A2b/A3/A4) needs change | Reopen that slice; dependents follow the reopening rule in [REVIEW.md § 6](REVIEW.md#6-re-review-and-reopening) |
| Admin dashboard `master` moves | C2b–C5 rebase their branch normally on the new `master` and rerun checks; no reopening unless a reused component changed |

## History

- 2026-12-20: register created. EXT-ENGINE satisfied at `6a7be52`; EXT-K1C, EXT-K1B8 and EXT-ADMIN unsatisfied (evidence above).
- 2026-12-29: EXT-FOUNDATION added, `unsatisfied`, as a start gate on AV-B1a only. The owner retired AV-B1a on 2026-12-29 (`8ec163521936752eafb27eb4dec79cf7788534ca:docs/superpowers/plans/2026-12-24-ppl-foundation/README.md`). This gate is how the pack records a retirement, because it has no `retired` state: it is not expected to be satisfied. Only a dated owner reversal changes it. No other slice or gate changed.
