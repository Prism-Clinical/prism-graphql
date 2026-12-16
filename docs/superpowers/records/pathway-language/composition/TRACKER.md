# Composition tracker

Sole operational status list for the Composition workstream. It does not change I7, Stage A, F04/F05/F06, clinical-review or C3 status. Baseline: `main` at `6a7be52`. Owner direction: [OD-K-1](DECISIONS.md#od-k-1--composition-workstream-authorization-approved-2026-12-15). Branch: `feat/ppl-composition-workstream`.

## Slices

| ID | Slice / prompt | Requires | State | Evidence / review |
|---|---|---|---|---|
| PLAN | [Planning package](README.md) | — | in-progress | [Independent planning review](reviews/PLAN.md) at `9f2a95f`, F1–F4; repair claimed at `a007c99` |
| K0 | [Close R9 decisions and establish the baseline](prompts/K0.md) | PLAN | queued | — |
| K1a | [Structural-analysis protocol and pilot](prompts/K1a.md) | K0 | queued | — |
| K1b | [Structural records for every care-plan source](prompts/K1b.md) | K1a | queued | — |
| K1c | [Capability matrix and frequency analysis](prompts/K1c.md) | K1b | queued | — |
| K2 | [Select two structurally distinct examples](prompts/K2.md) | K1c | queued | owner gate OG-K2 (mandatory) |
| K3 | [Source mapping and independent predictions](prompts/K3.md) | K2 | queued | — |
| K4 | [Author composed programs](prompts/K4.md) | K3 | queued | — |
| K5 | [Mixed-scope composition evaluation](prompts/K5.md) | K4 | queued | — |
| K6 | [Change isolation and generality](prompts/K6.md) | K5 | queued | — |
| K7 | [Provider assessment in a composed program](prompts/K7.md) (conditional) | K5 | queued | — |
| K8 | [Consolidate and classify findings](prompts/K8.md) | K6, K7 | queued | — |
| K9 | [Prioritize subsequent implementation](prompts/K9.md) | K8 | queued | OG-K9 follows (owner) |

"Requires" lists slices that must be `accepted` (or `skipped`, where the prompt allows a skip). For K0, `PLAN` means the planning review in `reviews/PLAN.md` is `accepted`. Owner gates are named in [DECISIONS.md](DECISIONS.md) §3 and in each prompt; a gate must have a linked decision before its dependent slice becomes `ready`.

## States

`queued` · `ready` · `in-progress` · `in-review` · `changes-requested` · `awaiting-decision` · `awaiting-human-review` · `accepted` · `skipped`.

## Allowed transitions

| From → to | Who | Condition |
|---|---|---|
| queued → ready | reviewer (on promotion) or executor (EXECUTE §1) | every prerequisite `accepted`/`skipped`, every owner gate of the slice decided, planning review accepted |
| ready → queued | anyone, with a dated entry | a prerequisite is invalidated or a new prerequisite/gate is recorded; reason preserved |
| ready → in-progress | executor | claim committed and pushed with base SHA |
| in-progress → ready | executor or owner | abandoned claim released; earlier claim text preserved |
| in-progress → in-review | executor | artifact and required checks complete |
| in-progress → awaiting-decision | executor | a `D-Kn-m` row is pending in DECISIONS.md |
| in-review → awaiting-decision | reviewer | required owner decision pending (named) |
| awaiting-decision → in-progress | executor | owner decision recorded and linked |
| awaiting-decision → in-review | executor | decision recorded and no further executor work is needed; review continues |
| in-review → accepted | independent reviewer | REVIEW §5; owner gates of the slice decided |
| in-review → changes-requested | independent reviewer | blocking findings |
| changes-requested → in-progress | executor | repair mode (EXECUTE §9) |
| in-review → skipped | independent reviewer | conditional slice; skip criteria verified |
| in-review → awaiting-human-review | reviewer | only if acceptance unexpectedly depends on absent human observations |
| awaiting-human-review → in-review | executor | actual observations recorded |
| accepted → changes-requested | independent reviewer | a later review records evidence that the accepted work is wrong; dependents return to `queued`; earlier acceptance preserved |

No elapsed-time or silence-based transition. The executor never sets `accepted` or `skipped`. An agent never records an owner decision without the owner's actual words.

## Log

2026-12-15. Planning package created on `feat/ppl-composition-workstream` from `main` at `6a7be52c51899d0399cdef2a0675f2d4e94e76ee` under owner direction OD-K-1. Baseline verified on Node 24.24.0 and 22.24.0: npm ci, typecheck, build, 1939/1939 tests in 45 suites, test inventory, 181 fixtures / 156 contract cases and self-test, canonical cross-check, programs, R1, whitespace, CI helpers, audit, `git diff --check`, R7 scripts (committed outputs restored), R9 trial (162 calls, 6 explained, 0 unexplained, 0 stale), derive, digest, R9 faults 33/33 with positive controls. PLAN in-review; K0–K9 queued. No slice executed; D-R7-1..4 reconciliation not performed (K0). C3 unchanged.

2026-12-15. [PLAN review](reviews/PLAN.md) at `9f2a95f` requested changes to owner gate timing, baseline isolation, partial coverage and fault controls. K0–K9 remain queued.

2026-12-16. **PLAN repair claimed** under EXECUTE §9 on `feat/ppl-composition-workstream` at review commit `a007c99` (clean tree). Repairing review F1 (gate timing), F2 (baseline isolation), F3 (partial coverage), F4 (fault controls) and both optional improvements. K0–K9 remain queued.
