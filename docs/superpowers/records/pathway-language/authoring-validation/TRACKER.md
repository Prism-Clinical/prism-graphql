# Tracker

The only status list for this workstream. Baseline `6a7be52c51899d0399cdef2a0675f2d4e94e76ee` ([README.md § Baseline](README.md#baseline)). It does not change PAL, Composition, merge-readiness, clinical-review or C3 status.

**Planning package:** `in-progress` (repair 1 of the [planning review](reviews/AV-PLAN.md); row `AV-PLAN`). A0 becomes `ready` only when an independent reviewer accepts the plan.

## Slices

`Requires` lists slices that must be `accepted`. `External gates` refers to [DEPENDENCIES.md](DEPENDENCIES.md) (`start` blocks `ready`; `accept` blocks `accepted`). Decision gates are in [DECISIONS.md](DECISIONS.md). Kinds: `planning`, `discovery`, `specification`, `implementation`, `human`.

| ID | Slice | Kind | Requires | External gates | State | Evidence |
|---|---|---|---|---|---|---|
| AV-PLAN | [Planning package](README.md) | planning | — | — | in-progress | [artifact](artifacts/AV-PLAN.md), [review](reviews/AV-PLAN.md) |
| AV-A0 | [Capability inventory and architectural boundaries](prompts/AV-A0.md) | discovery | AV-PLAN | — | queued | — |
| AV-A1 | [Authoring principles and representative examples](prompts/AV-A1.md) | specification | AV-A0 | — | queued | — |
| AV-A2a | [Lexical and grammar specification](prompts/AV-A2a.md) | specification | AV-A1 | — | queued | — |
| AV-A2b | [Lowering, source-map and diagnostic specification](prompts/AV-A2b.md) | specification | AV-A2a | — | queued | — |
| AV-A3 | [Synthetic case and expected-outcome contracts](prompts/AV-A3.md) | specification | AV-A0 | — | queued | — |
| AV-A4 | [Execution and comparison specification](prompts/AV-A4.md) | specification | AV-A3 | — | queued | — |
| AV-A5a | [Integration boundary and safeguards](prompts/AV-A5a.md) | specification | AV-A0 | — | queued | — |
| AV-A5b | [Testing experience specification](prompts/AV-A5b.md) | specification | AV-A4, AV-A5a | — | queued | — |
| AV-A6 | [Reconciliation with the K1c capability matrix](prompts/AV-A6.md) | specification | AV-A2b, AV-A4 | EXT-K1C (start) | queued | — |
| AV-B1a | [Lexer and source positions](prompts/AV-B1a.md) | implementation | AV-A2a | — | queued | — |
| AV-B1b | [Expression parser](prompts/AV-B1b.md) | implementation | AV-B1a | — | queued | — |
| AV-B1c | [Declaration and program parser](prompts/AV-B1c.md) | implementation | AV-B1b | — | queued | — |
| AV-B2 | [Lowering into the compiler input](prompts/AV-B2.md) | implementation | AV-B1c, AV-A2b | — | queued | — |
| AV-B3 | [Source-aware diagnostics](prompts/AV-B3.md) | implementation | AV-B2 | — | queued | — |
| AV-B4a | [Semantic-equivalence harness](prompts/AV-B4a.md) | implementation | AV-A2b | — | queued | — |
| AV-B4b | [Native translations of accepted programs and equivalence run](prompts/AV-B4b.md) | implementation | AV-B4a, AV-B3 | — | queued | — |
| AV-B5 | [Case import and validation](prompts/AV-B5.md) | implementation | AV-A3 | — | queued | — |
| AV-B6 | [Deterministic test execution](prompts/AV-B6.md) | implementation | AV-B5, AV-A4 | — | queued | — |
| AV-B7 | [Expected-versus-actual comparison](prompts/AV-B7.md) | implementation | AV-B6 | — | queued | — |
| AV-B8 | [Explanations, provenance and report rendering](prompts/AV-B8.md) | implementation | AV-B7 | — | queued | — |
| AV-C1 | [Native PPL authoring guide and reference](prompts/AV-C1.md) | specification | AV-A6, AV-B4b | — | queued | — |
| AV-C2a | [Testing execution boundary (backend)](prompts/AV-C2a.md) | implementation | AV-A5b, AV-B3, AV-B7 | — | queued | — |
| AV-C2b | [Testing page shell in the admin UI](prompts/AV-C2b.md) | implementation | AV-C2a | EXT-ADMIN (start) | queued | — |
| AV-C3 | [Import and compilation feedback](prompts/AV-C3.md) | implementation | AV-C2b | — | queued | — |
| AV-C4 | [Execution and results review](prompts/AV-C4.md) | implementation | AV-C3, AV-B8 | — | queued | — |
| AV-C5 | [End-to-end verification and fault testing](prompts/AV-C5.md) | implementation | AV-C4, AV-C1 | — | queued | — |
| AV-D1 | [Trial design, unseen plan selection, exposure controls](prompts/AV-D1.md) | specification | AV-A4 | EXT-K1B8 (accept) | queued | — |
| AV-D2 | [Independent authorship of source, cases, expectations and PPL](prompts/AV-D2.md) | human | AV-D1, AV-C1 | — | queued | — |
| AV-D3 | [Author-led submission and execution](prompts/AV-D3.md) | human | AV-D2, AV-C5 | — | queued | — |
| AV-D4 | [Author assessment of actual outcomes](prompts/AV-D4.md) | human | AV-D3 | — | queued | — |
| AV-D5 | [Discrepancy classification and prioritized findings](prompts/AV-D5.md) | human | AV-D4 | — | queued | — |
| AV-D6 | [Readiness assessment and next recommendations](prompts/AV-D6.md) | specification | AV-D5 | — | queued | — |

## States and allowed transitions

States: `queued` · `ready` · `in-progress` · `in-review` · `changes-requested` · `awaiting-decision` · `awaiting-human-review` · `accepted` · `reopened`. There is no `skipped` (no slice is conditional) and no `blocked`: a missing owner input is `awaiting-decision`, and a missing upstream keeps a slice `queued`.

| From | To | Who | Condition |
|---|---|---|---|
| queued | ready | Reviewer | All `Requires` accepted; start gates (external and decision) satisfied; `AV-PLAN` accepted |
| ready | queued | Reviewer | A newly found prerequisite or gate; reason recorded |
| ready | in-progress | Executor | Claim with base SHA (EXECUTE § 3) |
| in-progress | in-review | Executor | Artifact and checks complete |
| in-progress | awaiting-decision | Executor | Names the decision |
| in-progress | awaiting-human-review | Executor | Kind `human` only; materials ready, observations missing |
| awaiting-decision | in-progress | Executor | Decision approved and linked |
| awaiting-decision | in-review | Reviewer | Decision approved; the work under review is otherwise complete |
| awaiting-human-review | in-review | Executor or facilitator | Genuine observations recorded |
| in-review | accepted | Reviewer | REVIEW § 5; acceptance gates satisfied; reviewer ≠ executor; kind `human` needs a human reviewer |
| in-review | changes-requested | Reviewer | Blocking findings |
| in-review | awaiting-decision | Reviewer | Acceptance needs an unapproved decision |
| in-review | awaiting-human-review | Reviewer | Kind `human`; observations missing |
| changes-requested | in-progress | Executor | Repair claim |
| accepted | reopened | Reviewer or owner | Defect or upstream change recorded with commit |
| reopened | in-progress | Executor | Repair claim |

Nothing moves by elapsed time or silence. The executor never sets `accepted`. `check-pack.py` checks every history line against this table.

## Current work

- Next action: repair AV-PLAN under EXECUTE §7 (`check-pack.py --next`).
- Blockers recorded at planning: EXT-K1C (A6 start), EXT-K1B8 (D1 acceptance), EXT-ADMIN authorization (C2b start), and D-AV-01…10 not yet approved.

## History

Format: `- YYYY-MM-DD <ID>: <from> → <to> — <note>`. Append only.

- 2026-12-20 AV-PLAN: — → in-review — planning package submitted on feat/ppl-authoring-validation-workstream from base 6a7be52

- 2026-12-20 AV-PLAN: in-review → changes-requested — independent review at cff77d5, F1–F5. A0 remains queued.
- 2026-12-20 AV-PLAN: changes-requested → in-progress — repair 1 claimed for review da8ada12 (F1–F5, O1–O2) on feat/ppl-authoring-validation-workstream at da8ada1253d6ae0a5bb938d956f6a41994363226
