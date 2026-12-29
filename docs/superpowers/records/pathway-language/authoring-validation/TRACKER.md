# Tracker

The only status list for this workstream. Baseline `6a7be52c51899d0399cdef2a0675f2d4e94e76ee` ([README.md § Baseline](README.md#baseline)). It does not change PAL, Composition, merge-readiness, clinical-review or C3 status.

**Planning package:** `accepted` ([re-review 2](reviews/AV-PLAN.md)). See the slice rows below for current eligibility.

## Slices

`Requires` lists slices that must be *effectively accepted* (below). `External gates` refers to [DEPENDENCIES.md](DEPENDENCIES.md) (`start` blocks `ready`; `accept` blocks `accepted`). Decision gates are in [DECISIONS.md](DECISIONS.md). Kinds: `planning`, `discovery`, `specification`, `implementation`, `human`.

| ID | Slice | Kind | Requires | External gates | State | Evidence |
|---|---|---|---|---|---|---|
| AV-PLAN | [Planning package](README.md) | planning | — | — | accepted | [artifact](artifacts/AV-PLAN.md), [review](reviews/AV-PLAN.md) |
| AV-A0 | [Capability inventory and architectural boundaries](prompts/AV-A0.md) | discovery | AV-PLAN | — | accepted | [artifact](artifacts/AV-A0.md), [review](reviews/AV-A0.md) |
| AV-A1 | [Authoring principles and representative examples](prompts/AV-A1.md) | specification | AV-A0 | — | accepted | [artifact](artifacts/AV-A1.md) |
| AV-A2a | [Lexical and grammar specification](prompts/AV-A2a.md) | specification | AV-A1 | — | accepted | [artifact](artifacts/AV-A2a.md) |
| AV-A2b | [Lowering, source-map and diagnostic specification](prompts/AV-A2b.md) | specification | AV-A2a | — | accepted | [artifact](artifacts/AV-A2b.md) |
| AV-A3 | [Synthetic case and expected-outcome contracts](prompts/AV-A3.md) | specification | AV-A0 | — | accepted | [artifact](artifacts/AV-A3.md) |
| AV-A4 | [Execution and comparison specification](prompts/AV-A4.md) | specification | AV-A3 | — | awaiting-decision | [artifact](artifacts/AV-A4.md) |
| AV-A5a | [Integration boundary and safeguards](prompts/AV-A5a.md) | specification | AV-A0 | — | accepted | [artifact](artifacts/AV-A5a.md) |
| AV-A5b | [Testing experience specification](prompts/AV-A5b.md) | specification | AV-A4, AV-A5a | — | queued | — |
| AV-A6 | [Reconciliation with the K1c capability matrix](prompts/AV-A6.md) | specification | AV-A2b, AV-A4 | EXT-K1C (start) | queued | — |
| AV-B1a | [Lexer and source positions](prompts/AV-B1a.md) | implementation | AV-A2a | EXT-FOUNDATION (start) | queued | — |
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
| AV-B9 | [Prediction commitment, submission binding and report assembly](prompts/AV-B9.md) | implementation | AV-B8 | — | queued | — |
| AV-B10 | [Native test-execution convergence](prompts/AV-B10.md) | implementation | AV-B4b, AV-B9 | — | queued | — |
| AV-C1 | [Native PPL authoring guide and reference](prompts/AV-C1.md) | specification | AV-A6, AV-B10 | — | queued | — |
| AV-C2a | [Testing execution boundary (backend)](prompts/AV-C2a.md) | implementation | AV-A5b, AV-B10 | — | queued | — |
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

States: `queued` · `ready` · `in-progress` · `in-review` · `changes-requested` · `awaiting-decision` · `awaiting-human-review` · `accepted` · `reopened` · `suspended`. There is no `skipped` (no slice is conditional) and no `blocked`: a missing owner input is `awaiting-decision`, and a missing upstream keeps a slice `queued`.

| From | To | Who | Condition |
|---|---|---|---|
| queued | ready | Reviewer | All `Requires` effectively accepted; start gates (external and decision) satisfied; `AV-PLAN` accepted |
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
| reopened | in-progress | Executor | Repair claim; its own `Requires` effectively accepted |
| in-progress, in-review, changes-requested, awaiting-decision, awaiting-human-review | suspended | Reviewer | A prerequisite is no longer effectively accepted (reopened or awaiting recheck). Work is preserved on its branch; nothing is reverted |
| suspended | in-progress | Executor | Every prerequisite effectively accepted again; the executor re-verifies the work against them and records the result |
| suspended | queued | Reviewer | The suspended work is abandoned; its commits stay in history |
| accepted | accepted | Reviewer | **Reaffirmation** after a recheck: history note `reaffirmed: <ancestor IDs> (<finding>)`, matching a `Verdict: reaffirmed` review entry |

Nothing moves by elapsed time or silence. The executor never sets `accepted`. `check-pack.py` checks every history line against this table.

### Historical acceptance and current eligibility

Added by Repair 1 (F3). `accepted` is historical: the slice was accepted once. Whether that acceptance can satisfy a gate *now* is separate:

- A slice is **effectively accepted** when its state is `accepted`, it has no outstanding recheck, and every prerequisite is itself effectively accepted (transitively).
- When a slice moves `accepted → reopened`, every accepted descendant (transitively, through any path) gets an **outstanding recheck** on it. The descendant's row stays `accepted`; its acceptance is not erased, but it cannot satisfy any gate until rechecked.
- A recheck is offered only when the reopened ancestor is effectively accepted again and the descendant's own prerequisites are effective. Rechecks proceed top-down: a descendant whose parent is still awaiting its own recheck is not yet offered.
- The reviewer resolves a recheck by **reaffirming** (`accepted → accepted`, naming the ancestors, recording the no-impact finding) or **reopening** the descendant (`accepted → reopened`, then repair and re-review). A descendant with several reopened ancestors is reaffirmed only after all of them are effective again, naming all of them.
- Non-accepted descendants: a `ready` one is demoted to `queued`; an active one (in progress, in review, changes requested, awaiting a decision or human review) is `suspended` and may not be accepted; a `queued` one simply cannot be promoted. Slices outside the reopened slice's descendants are unaffected.
- `check-pack.py` replays the history to compute effective acceptance and outstanding rechecks; `--next` offers corrective actions (DEMOTE, SUSPEND) first and never offers PROMOTE, EXECUTE, RESUME or RECHECK on a slice whose prerequisites are not effective. Reopening `AV-PLAN` applies the same rule to every accepted slice.

## Current work

- Next action: given by `check-pack.py --next`.
- **AV-B1a is retired by the owner (2026-12-29).** Do not execute, repair, review, merge or build on it. Branch `feat/ppl-av-b1a` is kept, unmerged, for reference. This pack has no `retired` state, so the row is `queued` behind the start gate EXT-FOUNDATION ([DEPENDENCIES.md](DEPENDENCIES.md)), which stays unsatisfied unless the owner reverses the retirement. Reason: the PPL text foundation replaces the syntax decision D-AV-02 that AV-B1a waited on. Record: `8ec163521936752eafb27eb4dec79cf7788534ca:docs/superpowers/plans/2026-12-24-ppl-foundation/README.md`, section "Paused work in the other PPL plans". AV-B1b and every later slice that requires AV-B1a stay `queued`.
- **AV-A4 is paused by the owner (paused 2026-12-27; confirmed 2026-12-29).** Do not review, repair or continue it until the owner lifts the pause (decision D-AV-11 in [DECISIONS.md](DECISIONS.md#d-av-11--owner-pause-on-av-a4)). Paused is not retired: the work is kept and may resume, re-planned against the text format. Where the work stood: Repair 5 (re-review 4 findings R10–R12, O1; candidate 04483487aebb47c345fed4caa4527755c78fd862) was submitted at aaf669d3aa7d8d337b98dbe02af13c3a3549373f and was waiting for independent re-review 5, which has not been done. Record: `8ec163521936752eafb27eb4dec79cf7788534ca:docs/superpowers/plans/2026-12-24-ppl-foundation/README.md`, section "Paused work in the other PPL plans": "Still paused: owner, 2026-12-29. Re-plan it against text after P3.5". `check-pack.py --next` prints `OWNER DECISION for AV-A4: D-AV-08, D-AV-11`: the decision that lifts the pause is D-AV-11; approving D-AV-08 alone does not. Slices that require AV-A4 stay `queued`.
- Blockers recorded at planning: EXT-K1C (A6 start), EXT-K1B8 (D1 acceptance), EXT-ADMIN authorization (C2b start), and D-AV-01…10 not yet approved.

## History

Format: `- YYYY-MM-DD <ID>: <from> → <to> — <note>`. Append only.

- 2026-12-20 AV-PLAN: — → in-review — planning package submitted on feat/ppl-authoring-validation-workstream from base 6a7be52

- 2026-12-20 AV-PLAN: in-review → changes-requested — independent review at cff77d5, F1–F5. A0 remains queued.
- 2026-12-20 AV-PLAN: changes-requested → in-progress — repair 1 claimed for review da8ada12 (F1–F5, O1–O2) on feat/ppl-authoring-validation-workstream at da8ada1253d6ae0a5bb938d956f6a41994363226
- 2026-12-20 AV-PLAN: in-progress → in-review — repair 1 submitted (F1–F5, O1–O2 addressed; AV-B9, AV-B10 added; A0 and all slices remain queued)

- 2026-12-20 AV-PLAN: in-review → changes-requested — re-review 1 at bcf6f67, R1 prediction revision timing. A0 remains queued.
- 2026-12-20 AV-PLAN: changes-requested → in-progress — repair 2 claimed for re-review 1 (4911c0ba, R1) on feat/ppl-authoring-validation-workstream at 4911c0bac6bb7a006218da5d08525aff2de1d51a
- 2026-12-20 AV-PLAN: in-progress → in-review — repair 2 submitted (R1: prediction eligibility rule SPEC §6.10, cases AVC-C17–C32, H09, H10; A0 and all slices remain queued)
- 2026-12-20 AV-PLAN: in-review → accepted — independent re-review 2 at 2996169, R1 resolved.
- 2026-12-20 AV-A0: queued → ready — AV-PLAN accepted. Discovery only.
- 2026-12-20 AV-A0: ready → in-progress — claimed on feat/ppl-authoring-validation-workstream at 81d816f1cf47e3e882c5ca13e3a6e9ea4886d780
- 2026-12-20 AV-A0: in-progress → in-review — inventory submitted (SPEC § 1: 46 facts, 45 confirmed, 1 differs, 0 not found; controls PC-a…c, NC-a…b matched expectations 14ebe59; suite 1939/1939); awaiting independent review
- 2026-12-20 AV-A0: in-review → changes-requested — independent review at 0146ae5, F1–F4. Successors remain queued.
- 2026-12-21 AV-A0: changes-requested → in-progress — repair 1 claimed for review adca6bbf (F1–F4, O1–O2) on feat/ppl-authoring-validation-workstream at adca6bbf0f74c9351f4a261feb3d50e3917e96d4
- 2026-12-21 AV-A0: in-progress → in-review — repair 1 submitted for review adca6bbf (F1–F4, O1–O2): 9 package IDs, 8 expected shapes, SPEC § 1 at fact level (90 facts: 87 confirmed, 2 differ, 1 not found), portable reproduction script 59/59 from a clean checkout, negative controls 15/15 as predicted (expectations 4bd1fbd); suite 1939/1939
- 2026-12-21 AV-A0: in-review → accepted — independent re-review at 5fab5a2. F1–F4 and O1–O2 resolved.
- 2026-12-21 AV-A1: queued → ready — AV-A0 accepted, start gates satisfied.
- 2026-12-21 AV-A3: queued → ready — AV-A0 accepted, start gates satisfied.
- 2026-12-21 AV-A5a: queued → ready — AV-A0 accepted, start gates satisfied.
- 2026-12-21 AV-A5a: ready → in-progress — claimed on feat/ppl-authoring-validation-workstream at ea30a9c898fb008150186cf14ca594782d7f098d
- 2026-12-21 AV-A3: ready → in-progress — claimed on feat/ppl-authoring-validation-workstream at 4524c7cc2901bcb0ba9fcadd4e28c031847e5278
- 2026-12-21 AV-A1: ready → in-progress — claimed on feat/ppl-authoring-validation-workstream at ea30a9c898fb008150186cf14ca594782d7f098d
- 2026-12-21 AV-A5a: in-progress → in-review — boundary and safeguards submitted (four options against every SPEC § 7 safeguard, AVC-P05; X2 resolved for the repository's Node gateway); D-AV-04 and D-AV-05 proposed, neither approved; awaiting independent review
- 2026-12-21 AV-A1: in-progress → in-review — 14 principles, 21 concepts, 7 example pairs; expectations 4e6baef; script 51/51 (committed predictions held on the first run, 47/47)
- 2026-12-21 AV-A3: in-progress → in-review — five formats and supporting records submitted (AVC-P03, AVC-C01, AVC-C31); expectations d0dd3ded92f6305fc75b038cb6dd35d39e12c18f; examples 85/85, 36 invalid documents refused as predicted; engine defect illustrated only; D-AV-03 proposed, not approved; awaiting independent review
- 2026-12-21 AV-A1: in-review → changes-requested — F1 worked examples for two coverage rows.
- 2026-12-21 AV-A3: in-review → changes-requested — F1 case separation and F2 independence evidence.
- 2026-12-21 AV-A5a: in-review → accepted — options analysis accepted, D-AV-04 and D-AV-05 remain proposed.
- 2026-12-21 AV-A1: changes-requested → in-progress — repair 1 claimed for review 52adc30d (F1) on feat/ppl-authoring-validation-workstream at 52adc30deeeaf941ac0d58fe00aa96a93337096d
- 2026-12-21 AV-A3: changes-requested → in-progress — repair 1 claimed for review 52adc30d (F1, F2, O1) on feat/ppl-authoring-validation-workstream at 52adc30deeeaf941ac0d58fe00aa96a93337096d
- 2026-12-21 AV-A1: in-progress → in-review — repair 1 submitted for review 52adc30d (F1): example pairs H (nested all, predicate reading a predicate) and I (citation owned by a hole); 9 pairs; expectations 779abb8; script 91/91 on the first run and from a clean clone; 21 faults caught as predicted; awaiting independent re-review
- 2026-12-21 AV-A3: in-progress → in-review — repair 1 submitted for review 52adc30d (F1, F2, O1) on feat/ppl-authoring-validation-workstream: no structured content at any of 147 case positions; `verified` needs affirmative evidence (matrix 56/56, submitted checker 31/56); checks 124/124, 70/70, 103/103, faults 10/10; expectations eae1838161e95eb628fe176884b2a73d8c91570b; pre-Q₀ category open for the owner; D-AV-03 proposed, not approved
- 2026-12-21 AV-A1: in-review → accepted — F1 resolved at bf3cb349.
- 2026-12-21 AV-A2a: queued → ready — AV-A1 accepted.
- 2026-12-21 AV-A3: in-review → changes-requested — 818bd238 R1 and R2, ordering evidence.
- 2026-12-21 AV-A2a: ready → in-progress — claimed on feat/ppl-authoring-validation-workstream at 681aa3f2ada2cecdd4739458c1c789831faadd3a
- 2026-12-21 AV-A3: changes-requested → in-progress — repair 2 claimed for re-review 681aa3f2 (R1, R2) on feat/ppl-authoring-validation-workstream at b97eae7cc4cdc974f4801f83cad014166ef65a13
- 2026-12-21 AV-A2a: in-progress → in-review — grammar specification submitted: 41 productions, LL(1) with 0 conflicts; 9/9 examples derivable; 76/76 rejected inputs and 64/64 compiler checks as predicted (expectations d6b5718033938e98cd23bc2b8e5624c7c4e032d0); D-AV-02 proposed, not approved; awaiting independent review
- 2026-12-21 AV-A3: in-progress → in-review — repair 2 submitted for re-review 681aa3f2 (R1, R2): every program event must be proven; earlier programs found by decoded package ID in every blob of every commit not after the lock or Q0, unreadable look-alikes and git failures give unverified; matrix 66/66 (64 predicted, 2 recorded discrepancies), Repair 1 matrix 56/56, checks 124/124, 70/70, 103/103, faults 11/11 + 10/10; expectations 1a8e1cf7; D-AV-03 proposed, not approved
- 2026-12-21 AV-A2a: in-review → changes-requested — a906dc27 F1 quoted keyword values.
- 2026-12-21 AV-A3: in-review → changes-requested — 43f639a7 R3–R4 program identity validation.
- 2026-12-21 AV-A3: changes-requested → in-progress — repair 3 claimed for re-review 50d708c3 (R3, R4) on feat/ppl-authoring-validation-workstream at 50d708c3d4b0bc5ebcd1f57f439513e00a6f8fdd
- 2026-12-21 AV-A2a: changes-requested → in-progress — repair 1 claimed for review 50d708c3 (F1, O1, O2) on feat/ppl-authoring-validation-workstream at 50d708c3d4b0bc5ebcd1f57f439513e00a6f8fdd
- 2026-12-21 AV-A2a: in-progress → in-review — repair 1 submitted for review 50d708c3 (F1, O1, O2): L8 compares typed tokens (lexical 36/36, string sweep 1428/1428, name sweep 940/940); explicit-stack checker (wide and deep 21/21, differential 2175/2175); contract-hole and Need-identity wording corrected (compiler 11/11, native 4/4, identity 11/11 + 4/4); faults 24/24; regression 41 productions, 9/9, 20/20, 76/76, 64/64; expectations 978fa52d01d735b077169df082e3e27e5c5529ce; D-AV-02 proposed, not approved
- 2026-12-21 AV-A3: in-progress → in-review — repair 3 submitted for re-review 50d708c3 (R3, R4) on feat/ppl-authoring-validation-workstream: JSON numbers kept as Number tokens (numeric package IDs are not programs, "42" still is), unpaired-surrogate IDs give unverified PACKAGE-ID-UNSEARCHABLE before any search, blank = JavaScript White_Space; matrix 106/106 as predicted on the first run, Node differential 93 + 2 by design, faults 15/15; Repair 1 and 2 evidence unchanged (124/124, 70/70, 103/103, 56/56, 66/66, faults 10/10 + 11/11); expectations fb7ca766327843624818913b471208d729c412b8; D-AV-03 proposed, not approved
- 2026-12-21 AV-A2a: in-review → accepted — dfc0e1a7 independent re-review 1 passed.
- 2026-12-21 AV-A2b: queued → ready — AV-A2a accepted.
- 2026-12-21 AV-B1a: queued → ready — AV-A2a accepted. Provisional on D-AV-02.
- 2026-12-21 AV-A3: in-review → accepted — 7076728a independent re-review 3 passed.
- 2026-12-21 AV-A4: queued → ready — AV-A3 accepted.
- 2026-12-21 AV-A2b: ready → in-progress — claimed on feat/ppl-authoring-validation-workstream at e5627e689b7c7fbca57fece2d603156027d18954
- 2026-12-21 AV-A4: ready → in-progress — claimed on feat/ppl-authoring-validation-workstream at cf76f4acedc5f3e3c084b1ac5046265c22b097e4
- 2026-12-21 AV-A2b: in-progress → in-review — submitted; expectations 649a46917f197372e442c5c9403536431e90955a and 6fe9875f50a5e8f8ec5c0f4bd1c2ebf27c40ee8d precede it. D-AV-01 stays proposed.
- 2026-12-21 AV-A4: in-progress → in-review — submitted (expectations 12fb5c626b4b018f7debf7e30edf0956dd9a1571); D-AV-08 proposed, not approved.
- 2026-12-21 AV-A2b: in-review → changes-requested — 6c3294dd F1 diagnostic spans.
- 2026-12-21 AV-A4: in-review → changes-requested — 7fc0ac80 F1–F3 output fields, refused runs and scoring precedence.
- 2026-12-22 AV-A2b: changes-requested → in-progress — repair 1 claimed for review c6298cdc (F1) on feat/ppl-authoring-validation-workstream at c6298cdcc375ed0f89cce85ab3a5668227cd8b32
- 2026-12-22 AV-A4: changes-requested → in-progress — repair 1 claimed for review c6298cdc (F1–F3, O1–O2) on feat/ppl-authoring-validation-workstream at 63f6225c6eb3b599c09600dd13f1dc9b18758810
- 2026-12-22 AV-A2b: in-progress → in-review — repair 1 submitted for review c6298cdc (F1): diagnostic locations are chars / point (insertion, eof, invalid-bytes) / file by explicit kind; raw B1a span → native table; offset-based UTF-16 editor ranges; 31 cases (locations 94/94, with the 58e36610 lexer 125/125, RAW 31/31), faults LF1–LF9 as predicted; original verify 47/47, spans 107/107, VF1–VF7 unchanged; expectations 5834edb374c2081035629fc00e7607894346d941; D-AV-01 stays proposed.
- 2026-12-22 AV-A4: in-progress → in-review — repair 1 submitted for review c6298cdc (F1–F3, O1–O2): output inventory from the engine types (2220 positions, 7 Recommendation members classified; 0 violations over 45 real runs, 11 injections found at the exact path); actual-results/2 with separate authored and compiled package IDs, independent C4 checks keeping every reason (reviewer counterexample → failed-execution ENGINE-IDENTITY-MISMATCH); one primary outcome per item, owner rulings Q1/Q2 applied (retry view never replaces the original); lowered deferred to AV-B10; exit tables; check-a4-r1 76/76 (61 checks, 12/12 faults), check-a4 11/11; expectations 28e2381b60ddffcf96474ad02d05869f82e27b29; D-AV-08 stays proposed; SPEC §6.10 amendment routed, not applied.
- 2026-12-22 AV-A2b: in-review → accepted — 11e0d07c independent re-review 1. F1 resolved.
- 2026-12-22 AV-A4: in-review → changes-requested — 66f0a625 independent re-review 1. R1 retry baseline and R2 attempt attribution.
- 2026-12-22 AV-A4: changes-requested → in-progress — repair 2 claimed for re-review 36254975 (R1, R2) on feat/ppl-authoring-validation-workstream at 36254975ae7c84b6db5108a246e30625bb67fe3e
- 2026-12-22 AV-A4: in-progress → in-review — repair 2 submitted for re-review 36254975 (R1, R2): retry admission binds the original execution and comparison identities (policy, track, binding, baseline, item mapping; declared identity checked against the report), attempt records with explicit original, append sequence and retryOf, per-item supplying attempt and report, first eligible recovery kept, inconsistent/conflicts listed, refused records retained; reviewer counterexample now refused (7/8 stays, 8/8 gone; retry-2 named as supplier); check-a4-r2 85/85 (60 checks incl. 50 cases, 18/18 faults, 6/6 prerequisites incl. check-a4 11/11 and check-a4-r1 76/76); expectations 771af3c7a809982d56ec20a9bee420c7f57a945c; no owner decision raised; D-AV-08 stays proposed.
- 2026-12-22 AV-A4: in-review → changes-requested — independent re-review 2 at 8ad6ef33. R1–R2 resolved. R3–R6 concern recovery eligibility, conflicts, attempt evidence and duplicates.
- 2026-12-22 AV-A4: changes-requested → in-progress — repair 3 claimed for re-review 0d1a57af (R3–R6) on feat/ppl-authoring-validation-workstream at 0d1a57af9d1749a81a34e238f359ee6e66b8e8a6
- 2026-12-22 AV-A4: in-progress → in-review — repair 3 submitted for re-review 0d1a57af (R3–R6): recovery only from genuine eligible observations; conflicts and original inconsistencies withhold the retry score (diagnostic counts kept, J-R2-1); structural validation of envelope, fingerprints and report for original and retries (ORIGINAL-INVALID / ACCOUNTING-INPUT-INVALID controlled, no input raises); duplicates by position and content, label excluded; D-R3-1 case-level items of a rank-4 case not evaluated (J-R3-1 for the reviewer); check-a4-r3 148/152 as predicted (110/110 checks, 29/33 faults: 4 recorded prediction errors D-R3-P1..P4, 8/8 prerequisites incl. check-a4 11/11, check-a4-r1 76/76, check-a4-r2 85/85); expectations 0e285042af6fa68b93929ea3336c2ab17cf482c3, candidate 8fdce06bcc138546f8b9e58ecae76679ae3993ee; no owner decision raised; D-AV-08 stays proposed.
- 2026-12-22 AV-A4: in-review → changes-requested — independent re-review 3 at 26a89664. R3–R6 reproductions resolved. R7–R9 cover JSON type equality, invalid report metadata and malformed Unicode in retry evidence.
- 2026-12-22 AV-A4: changes-requested → in-progress — repair 4 claimed for re-review 3ef6c57c (R7–R9) on feat/ppl-authoring-validation-workstream at 3ef6c57cd3e0bcf0a903721f8f58fd57dfebc922
- 2026-12-22 AV-A4: in-progress → in-review — repair 4 submitted for re-review 3ef6c57c (R7–R9): one type-sensitive JSON equality for every comparison (declared multisets by canonical element texts; equivalent = no differences, difference report complete); presence by membership only, no in-band marker; malformed Unicode (unpaired surrogates in strings or member names) refused with located diagnostics before comparison, hashing or scoring, valid siblings kept, no fallback or replacement; check-a4-r4 117/119 as predicted (94/95 checks, 22/23 faults, clean rerun 1/1; recorded prediction errors D-R4-P1 SUBST-RETRY 5/6390 code list and D-R4-P2 G09 KeyError; fault detection 23/23; R3-REG 109/109; HIST-R3 check-a4-r3 148/152 with exactly F14 F17 F18 F24); expectations 01e167f8a12fa0a7d68442335f6f13e8d988ce63, candidate 7c679caf5e4d1b3c3d482eb70821a22c5a091a31; fresh clone identical; no owner decision raised; reviewer judgments J-R4-1, J-R4-2; D-AV-08 stays proposed.
- 2026-12-22 AV-A4: in-review → changes-requested — independent re-review 4 at 835a93a8. R7–R9 resolved. R10–R12 cover nested duplicate identity, exceptions while handling rejected data and structural attribution of Unicode errors.
- 2026-12-23 AV-A4: changes-requested → in-progress — repair 5 claimed for re-review 42ed747b (R10–R12, O1) on feat/ppl-authoring-validation-workstream at 42ed747b85259da92141f122efceb159b485d164
- 2026-12-23 AV-A4: in-progress → in-review — repair 5 submitted for re-review 42ed747b (R10–R12, O1): duplicate identity by one iterative canonical encoder (exact json.dumps text at any depth, member order ignored at every supported depth, no repr, integers over 1920 bits as tagged hex); rejected input never rendered recursively or converted to long decimals (5000/20000-deep and 10**5000 refused, sibling 8/8); Unicode ownership by structural top-level member, JSON Pointer escaping; portable historical comparison (versions may differ, optimize 0, exact substantive lines, accepted deviation A-R4-HDR for the 116/119 header-only form); check-a4-r5 80/80 as predicted (72/72 checks incl. HIST-R3 148/152 and HIST-R4 117/119 exact, 8/8 faults), -O 80/80, fresh clone identical; expectations 1e56f1fba18eb948fc641e8555a155d14bc3f205, candidate 04483487aebb47c345fed4caa4527755c78fd862; no prediction deviation; no owner decision raised; reviewer judgments J-R5-1, J-R5-2; D-AV-08 stays proposed.
- 2026-12-29 AV-B1a: ready → queued — retired by the owner on 2026-12-29 ("ok yes retire it"; "yes mark it as retired in the tracker"). Newly recorded start gate EXT-FOUNDATION, unsatisfied. Do not execute, repair, merge or build on it; branch feat/ppl-av-b1a is kept, unmerged, for reference. Record: foundation plan README at 8ec163521936752eafb27eb4dec79cf7788534ca, section "Paused work in the other PPL plans". Recorded on the owner's instruction, not a review verdict.
- 2026-12-29 AV-A4: in-review → awaiting-decision — paused by the owner; needs owner decision D-AV-11 (lift the pause). Paused 2026-12-27 until the foundation trial report; on 2026-12-29 the owner said "yep keep that paused" and "yes please" to marking it paused in this tracker. Not retired: the work may resume, re-planned against the text format. Where the work stood: Repair 5 (re-review 4 findings R10–R12, O1; candidate 04483487aebb47c345fed4caa4527755c78fd862) was submitted at aaf669d3aa7d8d337b98dbe02af13c3a3549373f and was waiting for independent re-review 5, which has not been done. Record: foundation plan README at 8ec163521936752eafb27eb4dec79cf7788534ca, section "Paused work in the other PPL plans". Recorded on the owner's instruction; no review of Repair 5 was performed and the entry in reviews/AV-A4.md says so.
