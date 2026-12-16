# Composition work pack (Pathway Language)

Do existing PPL capabilities compose into realistic care-plan structures — several interacting conditions, each with its own evidence requirements, with predictable and explainable results and no diagnosis-specific engine logic? This pack plans the investigation as slices K0–K9 (K1 split into K1a–K1c). It uses the existing language only; it is not clinical validation.

## Where things are

| File | Purpose |
|---|---|
| [TRACKER.md](TRACKER.md) | **The only status list.** Find the next slice here. |
| [SPEC.md](SPEC.md) | Purpose, authority, limitations, decomposition, prediction ordering, harness rules, boundaries |
| [EXECUTE.md](EXECUTE.md) | How an executor claims, runs, verifies and stops |
| [REVIEW.md](REVIEW.md) | How an independent reviewer verifies and records verdicts |
| [DECISIONS.md](DECISIONS.md) | Owner direction OD-K-1, inherited decisions, owner gates |
| [CASES.md](CASES.md) | Acceptance categories K-001… with a single primary owner each |
| [prompts/](prompts/) | One prompt per slice |
| [ARTIFACT-TEMPLATE.md](ARTIFACT-TEMPLATE.md), [artifacts/](artifacts/), [reviews/](reviews/) | Executor outputs and review records |
| [check-pack.py](check-pack.py) | Planning consistency checks (`--self-test` for its own negative controls) |
| [K1b/](K1b/README.md) | Batch pack for K1b (subdivided under D-K1b-1): its own tracker, prompts, protocols and `check-batches.py` |

## The four instructions

**Review the plan** (first; it is `in-review`):

> Review the Composition planning package under docs/superpowers/records/pathway-language/composition/REVIEW.md §7. Record the verdict in reviews/PLAN.md. Do not execute any slice.

**Execute:**

> Execute the next eligible Composition slice under EXECUTE.md.

**Review:**

> Review the current Composition slice under REVIEW.md.

**Repair:**

> Repair the changes-requested Composition slice under EXECUTE.md §9.

## When to stop

An executor stops after one slice reaches `in-review` or `awaiting-decision`. A reviewer stops after recording a verdict and promoting eligible successors. Everyone stops when the next step is an owner decision (listed in DECISIONS.md) — report the exact decision ID and question. The owner's recurring input is limited to: continuing, deciding OG-K2 (example selection, after K2 prepares it), OG-K2S/OG-K3 (only if raised; they block only the dependent work), any `D-Kn-m`, and OG-K9 (next workstream, after K9 is accepted). See [SPEC §4.1](SPEC.md#41-gate-timing).

## Boundaries in one line

No engine, runner, contract, fixture, program, corpus or C3 changes; no invented clinical rules; no status promotion; no PR or merge without the owner's instruction. See [SPEC §10](SPEC.md#10-scope-and-roadmap-governance).
