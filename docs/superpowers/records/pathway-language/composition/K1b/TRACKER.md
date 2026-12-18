# K1b batch tracker

The only status list for the K1b batches, and the single source for the batch inventory. The parent row K1b in the [Composition tracker](../TRACKER.md) follows K1b.8 mechanically ([README §5](README.md#5-parent-and-child-status)). Authority: [D-K1b-1](../DECISIONS.md#4-raised-decisions). Rules: [README](README.md); execution: [EXECUTE.md](EXECUTE.md); review: [REVIEW.md](REVIEW.md); checks: [check-batches.py](check-batches.py).

## Method lock

The accepted K1a method (r3 accepted at `164c31b`, [review](../reviews/K1a.md)). Every batch uses these files unchanged; `check-batches.py` compares their SHA-256. Only an accepted K1a repair may change them, and its acceptance updates this table ([README §7](README.md#7-methodology-defects)).

| File | SHA-256 |
|---|---|
| `artifacts/K1/PROTOCOL.md` | `6475f3ff2d80e3661aa7aa4156da0c6638a75b25dafc70e9d3aeb2ba48fddb08` |
| `artifacts/K1/records.schema.md` | `d49223ff0d596b8aa3ba7c387e751d003a1fb2ef8b7d8502114898b6c3f1b2b5` |
| `artifacts/K1/check-records.py` | `0bb496b4c266e46d67c8bb1ca18b5004e9087adc2486e278ffbc451fa4163af6` |
| `artifacts/K1/corpus-classification.json` | `3b767911992d470de018cdb8ae0b4f9b02ef0096a1040453f912aead50b2849c` |
| `artifacts/K1/records/GBS-Pregnancy-Care-Plan.json` | `26f4fbe54602519c8f3629a839109a5e9b4d32e4a94e1f49e0dd49c997854e96` |

## Source inventory

Every [manifest](../../corpus/manifest.json) entry exactly once. Line counts are `wc -l` at the pinned hash (sizing only).

| Manifest file | SHA-256 | Class (K1a) | Capacity | Batch | Prefix | Records | Lines |
|---|---|---|---|---|---|---|---|
| `GBS-Pregnancy-Care-Plan.docx.txt` | `b97d8adc4fbcd3ee1ec534feab44999328fa391eb7e9eacd63daf13e5950e93a` | care-plan source | accepted pilot | K1a | `GBS` | `artifacts/K1/records/GBS-Pregnancy-Care-Plan.json` | 264 |
| `hyperthyroidism-pregnancy-structured.txt` | `ea4a6cea16d84e8080f08a07af1665d18428c504431690f15ba5b4110f5d5737` | care-plan source | extraction | K1b.1 | `THY` | `artifacts/K1/records/hyperthyroidism-pregnancy-structured.json` | 321 |
| `gestational-diabetes-care-plan.txt` | `def603cdb765ccbc777b559e03b4e8d33b2582e23041e45c2613e209e45693bd` | care-plan source | extraction | K1b.2 | `GDM` | `artifacts/K1/records/gestational-diabetes-care-plan.json` | 420 |
| `UTI_Pregnancy_Care_Pathway.txt` | `f8b6ed55c0b5100bf2f69db9ce7264fa8b3ffc3375551d947fe9add7d4173188` | care-plan source | extraction | K1b.3 | `UTI` | `artifacts/K1/records/UTI_Pregnancy_Care_Pathway.json` | 585 |
| `GERD-Pregnancy-Care-Pathway.txt` | `937859b9b22f672e4d212cdd99b188f1e1d12b6cd4217459155d2c34a8f67032` | care-plan source | extraction | K1b.4 | `GERD` | `artifacts/K1/records/GERD-Pregnancy-Care-Pathway.json` | 615 |
| `Chronic_Hypertension_Pregnancy_Care_Pathway.txt` | `15382949c3ab4f651c7eb8b68d934b1bd9b4c448cac4869448e293f2ea3f77e4` | care-plan source | extraction | K1b.5 | `CHTN` | `artifacts/K1/records/Chronic_Hypertension_Pregnancy_Care_Pathway.json` | 643 |
| `pregnancy-prior-uterine-surgery-care-pathway.txt` | `bccd0c26c9a871fb7f00ee6e64bae586bf393f89b8c74d9b58d8065ee3f52b40` | care-plan source | extraction | K1b.6 | `UTSURG` | `artifacts/K1/records/pregnancy-prior-uterine-surgery-care-pathway.json` | 895 |
| `hypertensive-disorders-pregnancy-care-pathway.txt` | `43c31b56a4eaddd99e98852d9f7c78a99425ef8e8ad7c405d3ccfff87fdd807e` | care-plan source | extraction | K1b.7 | `HDP` | `artifacts/K1/records/hypertensive-disorders-pregnancy-care-pathway.json` | 1678 |
| `temporal-logic-in-prism-node-pathway.txt` | `5fb2b9b99db42fc343f62aa2858d15e6f83025138a198a9167b263c01807e92c` | design discussion | not extracted | — | — | — | 88 |
| `time-acuity-reading-of-data.txt` | `420161d246ce198c8b0912daa8165da1e797de4af19d62a55702beb00a2f6908` | design discussion | not extracted | — | — | — | 139 |

## Batches

| ID | Prompt | Requires | State | Evidence / review |
|---|---|---|---|---|
| PLAN | [Subdivision planning](README.md) | K1a | accepted | [Planning record](../artifacts/K1b/PLAN.md) (repairs 1–2); [Review](../reviews/K1b/PLAN.md) F1–F4 and re-review F2; repair 2 accepted at `0653693` |
| K1b.1 | [Hyperthyroidism](prompts/K1b.1.md) | PLAN, K1a | accepted | [Accepted at `aedeb03`](../reviews/K1b/K1b.1.md). Repair 2 (F4) submitted 2026-12-16 ([artifact §14](../artifacts/K1b/K1b.1.md), claim `0e383a3`, base `857e9a4`; R183 ambiguity wording only, counts unchanged); [Re-review](../reviews/K1b/K1b.1.md) F4. Repair 1 submitted 2026-12-16 ([artifact §13](../artifacts/K1b/K1b.1.md), claim `1d013a1`, base `230b005`; 132 records, 125 distinct; checker pass); [Review](../reviews/K1b/K1b.1.md), F1–F3.  claimed at `2974d3b`; submitted 2026-12-16: [artifact](../artifacts/K1b/K1b.1.md), records `artifacts/K1/records/hyperthyroidism-pregnancy-structured.json` (128 records, 119 distinct; checker pass) |
| K1b.2 | [Gestational diabetes](prompts/K1b.2.md) | K1b.1 | accepted | [Accepted at `7430e79`](../reviews/K1b/K1b.2.md). Repair 2 submitted 2026-12-17 ([artifact §14](../artifacts/K1b/K1b.2.md), claim `21a921a`, base `5196a88`; R175/R176 wording only, counts unchanged); [Re-review](../reviews/K1b/K1b.2.md) F1 wording only. Repair 1 submitted 2026-12-17 ([artifact §13](../artifacts/K1b/K1b.2.md), claim `12ce1e9`, base `5ca4fb4`; 155 records, 139 distinct; checker pass); [Review](../reviews/K1b/K1b.2.md) F1–F5. Claim `0977ae9`, base `165952d`. [Artifact](../artifacts/K1b/K1b.2.md); records `artifacts/K1/records/gestational-diabetes-care-plan.json`: 154 records (138 distinct), 6 omissions; checker pass. |
| K1b.3 | [UTI](prompts/K1b.3.md) | K1b.2 | accepted | [Repair 3 accepted](../reviews/K1b/K1b.3.md) at `0d62d18`. Repair 3 submitted 2026-12-18 ([artifact §15](../artifacts/K1b/K1b.3.md), claim `bb965a4`, expectations `cb7f1a7`, base `b3bf3ad`; `k1-records/3`, PROTOCOL r3: R135 absent under the narrow reading, alternatives a negated prerequisite in R038/R043/R044/R069/R135/R136; 149 records, 149 distinct; checker pass). Historical: [Blocker confirmed](../reviews/K1b/K1b.3.md) at `e8504fb`, pending K1a repair. Submission 2026-12-17 (repair 2, [artifact §14 and Blocker](../artifacts/K1b/K1b.3.md), claim `e339296`, base `8a45091`: line 511 needs a record that exists in one reading only; records unchanged from `10703b4`); [Re-review](../reviews/K1b/K1b.3.md) F2 remains. Repair 1 submitted 2026-12-17 ([artifact §13](../artifacts/K1b/K1b.3.md), claim `9792e95`, base `2e65030`; 149 records, 149 distinct; checker pass); [Review](../reviews/K1b/K1b.3.md) F1–F4. Submitted 2026-12-17 (claim `7dea138`, base `08d409e`). [Artifact](../artifacts/K1b/K1b.3.md); records `artifacts/K1/records/UTI_Pregnancy_Care_Pathway.json`: 146 records (146 distinct), 254 conditions, 34 groups, 2 omissions; checker pass. |
| K1b.4 | [GERD](prompts/K1b.4.md) | K1b.3 | in-progress | Repair 1 claimed 2026-12-18 at base `734b5cb`. [Review](../reviews/K1b/K1b.4.md) at `0aac47b`, F1–F3. Submitted 2026-12-18 ([artifact](../artifacts/K1b/K1b.4.md), claim `9233431`, expectations `77a6901`, base `4531025`; `k1-records/3`, PROTOCOL r3). Records `artifacts/K1/records/GERD-Pregnancy-Care-Pathway.json`: 165 records (153 distinct), 153 conditions, 24 groups, 20 ambiguities (6 structural), 3 omissions; 0 absent, 1 unconditional reading; checker pass; semantic 60/60 rows, faults 20/20 detected. |
| K1b.5 | [Chronic hypertension](prompts/K1b.5.md) | K1b.4 | queued | — |
| K1b.6 | [Prior uterine surgery](prompts/K1b.6.md) | K1b.5 | queued | — |
| K1b.7 | [Hypertensive disorders](prompts/K1b.7.md) | K1b.6 | queued | — |
| K1b.8 | [Consolidation and completeness](prompts/K1b.8.md) | K1b.1, K1b.2, K1b.3, K1b.4, K1b.5, K1b.6, K1b.7 | queued | — |

States and transitions are the Composition ones ([tracker](../TRACKER.md#allowed-transitions)) with the batch rules of [README §6](README.md#6-transitions). `skipped` is not available to any batch. **Next eligible step:** see `check-batches.py --next` and [the execution protocol](EXECUTE.md).

## Log

2026-12-16. K1b subdivided under owner authorization [D-K1b-1](../DECISIONS.md#4-raised-decisions) (planning only) from `7be2e3c` (K0 and K1a accepted; K1b ready and unclaimed; K1c–K9 queued). Subdivision planning in review. K1b.1–K1b.8 queued. No source extracted.

2026-12-16. **PLAN changes-requested** at `2df4b11` ([review](../reviews/K1b/PLAN.md)). Repair consolidation scope, blocker handoff, serial dispatch and self-test state isolation. All batches remain queued.

2026-12-16. **PLAN repair claimed**: in-progress at review commit `d179fe92` (clean tree), under Composition EXECUTE §9. Repairing review F1 (scope per work type), F2 (blocker handoff), F3 (serial dispatch and reopening) and F4 (self-test independent of live state). K1b.1–K1b.8 remain queued.

2026-12-16. **PLAN repair submitted** for re-review (claim `57048f4`). F1: work-type scopes and `--scope`. F2: blocked submissions and the method-repair lifecycle. F3: serial order in every state, documented reopening and single-action dispatch (`--next`). F4: structured synthetic fixtures, with `--lifecycle` over 13 states. Self-test 102/102, 10/10 injected faults detected. K1b.1–K1b.8 remain queued; parent derived `in-progress`.

2026-12-16. **PLAN changes-requested** at `6f9b8cf` ([re-review](../reviews/K1b/PLAN.md)). F1, F3 and F4 resolved. F2 needs a valid PLAN recovery path after extraction has started. All batches queued.

2026-12-16. **PLAN repair 2 claimed**: in-progress at review commit `29b5ca9` (clean tree), under Composition EXECUTE §9. Repairing the remaining F2 finding: PLAN reopening after extraction has started. K1b.1–K1b.8 remain queued.

2026-12-16. **PLAN repair 2 submitted** for re-review (claim `d066054`). Initial planning is separated from a documented reopening of an accepted PLAN (README §6 rule 11). History is preserved during a repair, with no promotion, claim, batch repair or consolidation. Re-acceptance resumes the stopped batch. Self-test 156/156, lifecycle 17/17, 6/6 injected faults detected. K1b.1–K1b.8 remain queued; parent derived `in-progress`.

2026-12-16. **PLAN accepted** at `0653693` ([second re-review](../reviews/K1b/PLAN.md)). F2 recovery verified with zero and two prior accepted extractions. K1b.1 ready and unclaimed. K1b.2–K1b.8 queued.

2026-12-16. **K1b.1 claimed**: in-progress on `feat/ppl-composition-workstream` at base `2974d3bb18d9a7317eb837f8fda3ede41289d584` (clean tree; PLAN accepted at `2974d3b`; K0 and K1a accepted; K1b.2–K1b.8 queued). Source `hyperthyroidism-pregnancy-structured.txt`, prefix `THY`.

2026-12-16. **K1b.1 submitted** for independent review (claim `541ba00`, base `2974d3b`). Records `artifacts/K1/records/hyperthyroidism-pregnancy-structured.json`: 128 records (119 distinct), 162 conditions, 21 groups, 12 records with ambiguities (7 structural), 3 omissions; checker pass, `--controls` all applicable controls behaved as intended. [Artifact](../artifacts/K1b/K1b.1.md) reports finding F1 (three incompatible switch times, recorded as `conflicts-with`, unresolved) and method observations M1–M7 (README §7 not triggered). No `D-K1b-n` raised. K1b.2–K1b.8 remain queued.

2026-12-16. **K1b.1 changes-requested** at `130d537`. [Review](../reviews/K1b/K1b.1.md) requires action splits, decision dependencies and restatement repair. K1b.2 stays queued.

2026-12-16. **K1b.1 repair claimed**: in-progress on `feat/ppl-composition-workstream` at review commit `230b005bbce3812a9e2e78c8eaca0768a4c7b01d` (clean tree; `check-batches.py` 0 errors, `--next` "repair K1b.1"), under Composition EXECUTE §9. Repairing review F1 (combined actions), F2 (missing decision dependencies), F3 (restatement classification) and the optional §7.6 clarification. K1b.2–K1b.8 remain queued.

2026-12-16. **K1b.1 repair 1 submitted** for re-review (claim `1d013a1`, base `230b005`). [Artifact §13](../artifacts/K1b/K1b.1.md): F1 three goal pairs and the line 231 regimen split (G22–G25); F2 six `depends-on` edges (three named, three found by audit at 274 and 303); F3 R031 and, by audit, R084 `restates` → `refines`; shares-evidence R023/R054 insufficient in either reading (described, not recorded). Records renumbered without reuse (old R003–R128 → R129–R258, crosswalk §13.2): 132 records (125 distinct), 165 conditions, 25 groups, 15 ambiguity records (7 structural), 3 omissions; checker pass. K1b.2–K1b.8 remain queued.

2026-12-16. **K1b.1 changes-requested** at `712ea96`. [Re-review](../reviews/K1b/K1b.1.md) closes F1–F3 and requests a source attribution correction in R183 and §13.6 (F4). K1b.2 stays queued.

2026-12-16. **K1b.1 repair 2 claimed**: in-progress on `feat/ppl-composition-workstream` at re-review commit `857e9a43` (clean tree; `check-batches.py` 0 errors, `--next` "repair K1b.1"), under Composition EXECUTE §9. Scope: re-review F4 only (R183 ambiguity wording and artifact §13.6 source attribution); F1–F3 closed. K1b.2–K1b.8 remain queued.

2026-12-16. **K1b.1 repair 2 submitted** for re-review (claim `0e383a3`, base `857e9a4`). [Artifact §14](../artifacts/K1b/K1b.1.md): F4 corrected. R183's ambiguity no longer attributes the TRAb result to a check in INT-008 or INT-002. Under the direct-requirement reading R152 and R183 share evidence by the same-terms branch of §7.6 (described per §9, not recorded; no physical-measurement reuse claimed; follow-up producer unassigned). §13.6 entry corrected from INT-007 to INT-008. JSON comparison: only `THY-R183.ambiguities[0].description` changed; all counts unchanged (132 records, 125 distinct). K1b.2–K1b.8 remain queued.

2026-12-16. **K1b.1 accepted** at `aedeb03`. [Independent re-review](../reviews/K1b/K1b.1.md) confirmed F4 resolved. K1b.2 (Gestational diabetes) ready and unclaimed. K1b.3–K1b.8 remain queued.

2026-12-16. **K1b.2 claimed**: in-progress on `feat/ppl-composition-workstream` at base `165952d4648eded9a656aa20d22462e4fd4e1cb7` (clean tree; K1b.1 accepted at `aedeb03`; method lock unchanged; `check-batches.py` 0 errors, `--next` "claim K1b.2"). Source `gestational-diabetes-care-plan.txt`, prefix `GDM`. K1b.3–K1b.8 remain queued.

2026-12-16. **K1b.2 submitted** for independent review (claim `0977ae9`, base `165952d`). Records `artifacts/K1/records/gestational-diabetes-care-plan.json`: 154 records (138 distinct), 277 conditions, 33 groups, 29 records with ambiguities (12 structural), 6 omissions; checker pass, `--controls` all applicable controls behaved as intended. [Artifact](../artifacts/K1b/K1b.2.md) reports method question M3 (k-of-n, proportion and windowed-count criteria kept as one verbatim condition under §5.2; README §7 blocker if review rejects that reading), observations M1–M10, no `conflicts-with` (reading-dependent incompatibilities described in ambiguities). No `D-K1b-n` raised. K1b.3–K1b.8 remain queued.

2026-12-16. **K1b.2 changes-requested** at `1afae8b`. [Review](../reviews/K1b/K1b.2.md) requests F1–F5. M3 accepted for inventory. K1b.3 remains queued.

2026-12-17. **K1b.2 repair claimed**: in-progress on `feat/ppl-composition-workstream` at review commit `5ca4fb47f1d4595d33cddf0ca947ffc9733e1200` (clean tree; `check-batches.py` 0 errors, `--next` "repair K1b.2"; K1b.1 accepted), under Composition EXECUTE §9. Repairing review F1 (reading-dependent relations), F2 (metformin group), F3 (double-counted Normal classification), F4 (breastfeeding initiation and support) and F5 (nested prerequisite). M3 accepted by review; not reopened. K1b.3–K1b.8 remain queued.

2026-12-17. **K1b.2 repair 1 submitted** for re-review (claim `12ce1e9`, base `5ca4fb4`). Records `artifacts/K1/records/gestational-diabetes-care-plan.json`: 155 records (139 distinct), 278 conditions, 35 groups, 6 omissions; checker pass, `--controls` all applicable controls behaved as intended. [Artifact §13](../artifacts/K1b/K1b.2.md) maps F1–F5 to fixes: reading-dependent relations on R173/R175/R176 (old R106/R108/R109) and the counseling records described rather than recorded; G33 restored with 367–368 excluded; the double-counted classification removed from R164/R165 (old R097/R098) and, found by the audit, R019–R021; R089 split into R155/R156 (IDs from R089 on renumbered to R155–R221, crosswalk §13.2); R204 (old R137) findings split with four nested readings. No `D-K1b-n` raised. K1b.3–K1b.8 remain queued.

2026-12-17. **K1b.2 changes-requested** at `842c318`. [Re-review](../reviews/K1b/K1b.2.md) closes F2–F5 and F1 relationships. R175/R176 wording and references remain. K1b.3 stays queued.

2026-12-17. **K1b.2 repair 2 claimed**: in-progress on `feat/ppl-composition-workstream` at re-review commit `5196a884` (clean tree; `check-batches.py` 0 errors, `--next` "repair K1b.2"), under Composition EXECUTE §9. Repairing the remaining re-review F1 wording finding only: neutral statements for R175/R176 and explicit R174 references in their ambiguity descriptions. F2–F5 and the F1 relation corrections are not reopened. K1b.3–K1b.8 remain queued.

2026-12-17. **K1b.2 repair 2 submitted** for re-review (claim `21a921a`, base `5196a88`). Re-review F1 wording only: R175/R176 statements now label the tracked term inside the intact bullet "Requires insulin or oral hypoglycemic agents", and their ambiguity descriptions name GDM-R174 and its c4/c5 instead of "preceding record". The records differ from the baseline in exactly those four scalar values; all counts unchanged (155 records, 139 distinct); checker pass. [Artifact §14](../artifacts/K1b/K1b.2.md). No `D-K1b-n` raised. K1b.3–K1b.8 remain queued.

2026-12-17. **K1b.2 accepted** at `7430e79`. [Independent re-review](../reviews/K1b/K1b.2.md) closes F1. K1b.3 (UTI) ready and unclaimed. K1b.4–K1b.8 remain queued.

2026-12-17. **K1b.3 claimed**: in-progress on `feat/ppl-composition-workstream` at base `08d409e59037f7d84e0727b4d6b559b386eefe79` (acceptance `08d409e5`; clean tree; `check-batches.py` 0 errors, `--next` "claim K1b.3"). Source `UTI_Pregnancy_Care_Pathway.txt`. No analysis before this claim. K1b.4–K1b.8 remain queued.

2026-12-17. **K1b.3 submitted** for independent review (claim `7dea138`, base `08d409e`). Records `artifacts/K1/records/UTI_Pregnancy_Care_Pathway.json`: 146 records (146 distinct; 0 restates, 57 refines), 254 conditions (46 interpretation), 34 groups, 34 ambiguities (19 structural), 2 omissions; checker pass, `--controls` all applicable controls behaved as intended; 18 targeted semantic fault checks all detected (5 by the checker, 18 by source-derived assertions). [Artifact](../artifacts/K1b/K1b.3.md) reports observations M1–M4 and seven potential conflicts (none recorded as `conflicts-with`; README §7 not triggered). No `D-K1b-n` raised. K1b.4–K1b.8 remain queued.

2026-12-17. **K1b.3 changes-requested** at `5d33a64`. [Independent review](../reviews/K1b/K1b.3.md) requests F1–F4 and notes optional O1. K1b.4–K1b.8 remain queued.

2026-12-17. **K1b.3 repair claimed**: in-progress on `feat/ppl-composition-workstream` at review commit `2e65030c8048462b596f88363f1e35d550ece84c` (clean tree; `check-batches.py` 0 errors, `--next` "repair K1b.3"), under Composition EXECUTE §9. Repairing review F1 (line-17 screening recommendation excluded), F2 (line-511 restriction lost from structure), F3 (line-421 nested comorbidities flattened) and F4 (R129 duration-scope statement), and the optional clarification O1 (line-161 heading wording). K1b.4–K1b.8 remain queued.

2026-12-17. **K1b.3 repair 1 submitted** for re-review (claim `9792e95`, base `2e65030`). Records `artifacts/K1/records/UTI_Pregnancy_Care_Pathway.json`: 149 records (149 distinct), 262 conditions (216 explicit, 46 interpretation), 34 groups, 34 ambiguities (20 structural), 2 omissions; checker pass, `--controls` all applicable controls behaved as intended. [Artifact §13](../artifacts/K1b/K1b.3.md) maps F1 (line-17 USPSTF recommendation analyzed and recorded as the first screening occurrence; lines 34 and 149 refine it), F2 (line 511 split into avoidance and use-restriction records, alternatives negated; TMP-SMX restriction reading-dependent), F3 (line 421 and, by the same rule, line 411 category and named items separated, illustrative/both/either readings crossed with the outer list), F4 (neutral oral-step statement and timing at line 504) and O1 (heading 'and' explained). Audit E also neutralised four statements (R006/R007, R100/R101). IDs renumbered with a crosswalk (§13.2). 11 repair fault checks all detected (4 by the checker). No `D-K1b-n` raised. K1b.4–K1b.8 remain queued.

2026-12-17. **K1b.3 changes-requested** at `10703b4`. [Re-review](../reviews/K1b/K1b.3.md) closes F1, F3, F4 and O1. F2 remains on line 511. O2 optional. K1b.4–K1b.8 stay queued.

2026-12-17. **K1b.3 repair 2 claimed**: in-progress on `feat/ppl-composition-workstream` at re-review commit `8a45091ba1d1f0a94a51d7e688dcbb220dbbc67a` (clean tree; `check-batches.py` 0 errors, `--next` "repair K1b.3"), under Composition EXECUTE §9. Repairing re-review F2 (line-511 restriction: R135 narrow reading yields TMP-SMX permission) and optional O2 (avoidance condition roles). F1, F3, F4 and O1 are resolved and preserved. K1b.4–K1b.8 remain queued.

2026-12-17. **K1b.3 repair 2 submitted as a blocker** (claim `e339296`, base `8a45091`). Re-review F2 is confirmed as a method limitation in the executor's analysis: line 511's "(use only if no alternatives)" restricts TMP-SMX only under one structural reading, and the locked method (PROTOCOL r2 §§2, 5.1, 6.4, 9; schema read-once logic; checker `E-AMBIG`/`E-LOGIC`) has no device for a record that exists in one reading only. Twelve representations rejected ([artifact §14.4](../artifacts/K1b/K1b.3.md)); proposed recovery is a K1a repair (§14.5). O2 is resolved by explanation (§14.7, no record change). The records file is unchanged from `10703b4` (149 records, checker pass). Row in-review with `blocker requested`; it awaits the reviewer's blocker confirmation (REVIEW §5). No K1a or parent-tracker change made. No `D-K1b-n` raised. K1b.4–K1b.8 remain queued.

2026-12-17. **K1b.3 blocker confirmed** at `e8504fb`. [Review](../reviews/K1b/K1b.3.md) confirms F2 and closes O2. K1a repair first. K1b.4–K1b.8 remain queued.

2026-12-18. [K1a r3 accepted](../reviews/K1a.md) at `164c31b`. Refreshed protocol, schema and checker hashes. No reopened batches. K1b.3 remains changes-requested and may resume in repair mode.

2026-12-18. **K1b.3 repair 3 claimed**: in-progress on `feat/ppl-composition-workstream` at K1a acceptance commit `b3bf3ad39f07d360c6c75a4862dcad759b6aef37` (clean tree; `check-batches.py` 0 errors, `--next` "repair K1b.3"; `check-pack.py` 0 errors; K1a r3 accepted, method lock refreshed; K1b.1 and K1b.2 accepted), under Composition EXECUTE §9. Scope: the confirmed F2 (line 511, R135 under the narrow reading) under the accepted r3 method, migration of the records to `k1-records/3`, and the six r3 candidates (R038, R043, R044, R069, R135, R136). F1, F3, F4, O1 and O2 closed and preserved. K1b.4–K1b.8 remain queued.

2026-12-18. **K1b.3 repair 3 submitted** for re-review (claim `bb965a4`, expectations `cb7f1a7` committed before the records changed, base `b3bf3ad`). Completed submission under accepted K1a r3, not a blocker request. Records `artifacts/K1/records/UTI_Pregnancy_Care_Pathway.json` migrated to `k1-records/3`. F2: R135 is `instructed` with 'alternatives available' a negated prerequisite under the broad reading and `absent` under the narrow reading, with no relations; R136 is `instructed` with the same prerequisite; no permission derives from 'only if'. Six-candidate audit: R038 keeps `permitted`/'Acceptable'; R038/R043/R044/R069 alternatives exclusion → negated prerequisite; no further instance found. 149 records (149 distinct), 262 conditions, 34 groups, 34 ambiguities, 2 omissions; certain exclusions 18→13, prerequisites 5→9, temporal 85→84; 1 record absent under some reading; checker pass, self-test 180/180, `--controls` all applicable controls behaved as intended. [Artifact §15](../artifacts/K1b/K1b.3.md): matrix 8/8 against source expectations, 24 deliberate faults each caught (17 only by source-based checks). F1, F3, F4, O1, O2 preserved. No `D-K1b-n` raised. K1b.4–K1b.8 remain queued.

2026-12-18. **K1b.3 accepted** at `0d62d18`. [Independent review](../reviews/K1b/K1b.3.md) closes F2. K1b.4 ready, unclaimed.

2026-12-18. **K1b.4 claimed**: in-progress on `feat/ppl-composition-workstream` at base `453102527154f175175bb9ee010de93154c1e6a3` (K1b.3 acceptance; clean tree; `check-batches.py` 0 errors, `--next` "claim K1b.4"; `check-pack.py` 0 errors; method lock matches the files on disk, K1a r3). Source `GERD-Pregnancy-Care-Pathway.txt`, prefix `GERD`. No analysis before this claim. K1b.5–K1b.8 remain queued.

2026-12-18. **K1b.4 submitted** for independent review (claim `9233431`, expectations `77a6901` committed before any record, base `4531025`). Records `artifacts/K1/records/GERD-Pregnancy-Care-Pathway.json` under the locked r3 method (`k1-records/3`; the prompt's r2/89-control references are superseded and recorded in the artifact header, no planning document or checker edited). 165 records (153 distinct), 153 conditions, 24 groups, 20 ambiguities (enumeration 5 and qualifier-scope 1 structural; reference 5, temporal-anchor 9), 3 omissions (strong indication, long-term PPI use, essential medications); no `absent` reading, one `unconditional` reading (592). R042 'Reserved for' keeps a prerequisite (no permission); exceptions at 170/304/325/329 are negated exclusions and grant nothing. Semantic verification with the accepted oracle: 60 hand-written rows, 0 mismatches, structural checks S1–S9 pass; 20 deliberate faults detected (7 by the verifier alone), positive control clean. Self-review corrected R055 (restates → refines). Findings: cue vocabulary outside §4 (F1), quality metrics not recorded (F2), line 584 (F3), coding-table-only content (F4), six potential conflicts reported. No D-K1b-n decision. Checks: corpus hashes 10 OK, self-test 180/180, five record files pass, `--controls` caught, check-batches/check-pack 0 errors, 450 protected. K1b.5–K1b.8 remain queued.

2026-12-18. **K1b.4 changes-requested** at `0aac47b`. [Review](../reviews/K1b/K1b.4.md) requests alternative grouping, education links and H2RA follow-up repairs. K1b.5 stays queued.

2026-12-18. **K1b.4 repair 1 claimed**: in-progress on `feat/ppl-composition-workstream` at base `734b5cb2c7ba75fbda66d581439ec55fc21d22e4` (K1b.4 review, changes-requested F1–F3, O1–O2; clean tree; `check-batches.py` 0 errors, `--next` "repair K1b.4"; `check-pack.py` 0 errors; method lock K1a r3 matches the files on disk). Scope: GERD records, artifact K1b.4.md, this tracker. No analysis before this claim. K1b.5–K1b.8 remain queued.
