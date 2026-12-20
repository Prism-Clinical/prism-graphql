# PPL Authoring and Testing work pack (AV)

**Status:** planning package `in-review`. No slice has been executed. Nothing here is clinical approval, language acceptance or production authorization.

## Objective

Make it possible for a clinical author, initially a technically comfortable physician, to do the following without an implementation agent translating, correcting or interpreting on their behalf:

1. write an original care plan in English;
2. write synthetic patient cases and their expected outcomes before execution;
3. translate the plan into **native PPL text** using a published reference;
4. compile it and get diagnostics that point at the source line;
5. execute it against the cases;
6. compare actual results with the expectations, deterministically;
7. judge whether the behavior matches the intended plan, and classify any discrepancy.

The workstream ends with an independent author-validation trial (phase D) on a care plan that did not inform the language design.

## Product direction

The owner's direction of 2026-12-20 is recorded verbatim as [DECISIONS.md OD-1 … OD-10](DECISIONS.md#owner-direction-approved). In short:

- PPL becomes the native, human-authored care-plan language.
- JSON *program authoring* is deprecated through a controlled migration. JSON as data interchange (cases, expectations, results) stays.
- Accepted evaluation semantics are preserved unless an approved amendment changes them.
- Production migration is out of scope and separately gated.

## Scope

**In:** a capability baseline; author-facing language principles, grammar and lowering specification; a parser that lowers into the existing compiler input; source-aware diagnostics; semantic equivalence with existing programs; contracts and a runner for synthetic cases, expectations and comparison; one contained testing page in the existing admin UI; an author guide; an independent author-validation trial.

**Out:** a second evaluator or any re-implementation of accepted semantics; new evaluation semantics; production migration; changes to live patient workflows; AI translation or correction of care plans; automatic generation of expectations; a full PPL editor; a standalone application. See [SPEC.md § 3](SPEC.md#3-non-goals).

## Current state

[TRACKER.md](TRACKER.md) is the only status list. At submission: `AV-PLAN` is `in-review`, `AV-A0` is `queued` pending planning acceptance, and every other slice is `queued`.

## Baseline

Recorded on 2026-12-20 during planning. A0 re-verifies these facts.

| Item | Value |
|---|---|
| Remote | `git@github.com:Prism-Clinical/prism-graphql.git` |
| `origin/main` (branch base) | `6a7be52c51899d0399cdef2a0675f2d4e94e76ee`, "Merge pull request #67 … ppl-r9-episode-scope-trial" |
| This branch | `feat/ppl-authoring-validation-workstream`, created at that SHA in an isolated worktree, clean tree at creation |
| Composition branch | `origin/feat/ppl-composition-workstream` at `5d8840bf021b1672f384278597419a57dc3e837f` when planning began (all pinned references use this SHA); advanced by the concurrent Composition agent to `6f21e95d2e06528a1a1510694b23844de7b0d8dc` before submission (two commits: K1b PLAN reopened and repair 3 claimed for the approved D-K1b-2 split). No AV dependency changed state |
| Merge base, main ↔ Composition | `6a7be52` (Composition is strictly ahead of main) |
| Composition differences affecting the PPL baseline | None in `libs/pathway-language/src`, fixtures, programs, corpus or CI. K0 changed status wording in three files on main's tree (`evidence-query-to-predicate-contract.md`, `provider-assessment-loop/TRACKER.md`, `libs/pathway-language/README.md`), plus 85 new files under `composition/` |
| Planning documents only on Composition | All of `composition/`: PLAN, K1a protocol r3, K1b batch records, the K1c prompt. They are referenced here only by commit-pinned path ([DEPENDENCIES.md](DEPENDENCIES.md)), never by relative link |
| Existing branch or worktree named `feat/ppl-authoring-validation-workstream` | None before creation |
| Admin UI | Separate repository `Prism-Clinical/prism-admin-dashboard`, `origin/master` `bc6ba48779ae711cd423eeeecc24d8f807f0d58c` |

The main checkout `workspace/prism-graphql` was at `16a2ffd` (behind `origin/main`) and was not used or modified. The Composition worktree was read only through `git show` against refs.

## How to start

1. **Review this plan first** (independent reviewer):
   > Review docs/superpowers/records/pathway-language/authoring-validation as a planning package following REVIEW.md § 7. Record the verdict in reviews/AV-PLAN.md. Do not execute any slice.
2. **Dispatch the next slice** (executor), once the plan is accepted:
   > Execute the next eligible Authoring and Testing slice under docs/superpowers/records/pathway-language/authoring-validation/EXECUTE.md.
3. **Execute a named slice:**
   > Execute AV-A0 under docs/superpowers/records/pathway-language/authoring-validation/EXECUTE.md and prompts/AV-A0.md. Stop for independent review.
4. **Review the next submitted slice:**
   > Follow docs/superpowers/records/pathway-language/authoring-validation/REVIEW.md for the action named by check-pack.py --next.
5. **Repair:**
   > Follow EXECUTE.md § 7 for the changes-requested slice in docs/superpowers/records/pathway-language/authoring-validation/TRACKER.md.

`python3 check-pack.py --next` names the next action: a review, a repair, an owner decision, a human session, or a ready slice. When several slices are ready in parallel, it lists all of them. Corrective actions (DEMOTE, SUSPEND, after a reopening) are listed first.

## Files

| File | Authority |
|---|---|
| [SPEC.md](SPEC.md) | Requirements (`R-*`), independence model, evidence classes, non-goals, acceptance criteria |
| [ROADMAP.md](ROADMAP.md) | Phases, gates (`G-*`), parallelism, shared files, migration and readiness gates |
| [TRACKER.md](TRACKER.md) | **Sole** slice list, prerequisites, states and transition history |
| [DECISIONS.md](DECISIONS.md) | Owner direction (`OD-*`), decisions (`D-AV-*`) and which slice each one gates |
| [DEPENDENCIES.md](DEPENDENCIES.md) | External dependencies (`EXT-*`): Composition, K1c, engine, admin repository |
| [CASES.md](CASES.md) | Cross-slice acceptance cases (`AVC-*`), each with an owner slice and gate |
| [EXECUTE.md](EXECUTE.md) / [REVIEW.md](REVIEW.md) | Executor and reviewer protocols |
| [ARTIFACT-TEMPLATE.md](ARTIFACT-TEMPLATE.md) | Standard artifact structure |
| [prompts/](prompts/) | One standalone prompt per slice |
| [artifacts/README.md](artifacts/README.md), [reviews/README.md](reviews/README.md) | Artifact rules; append-only review index |
| [check-pack.py](check-pack.py) | Structural checker: full validation with fail-closed git scope (`--base`, `--upstream`), `--planning`, `--offline` (structural only; never satisfies a scope gate), `--self-test`, `--next` |

## Identifiers

Slices are `AV-A0` … `AV-D6`. The `AV-` prefix is used inside and outside this pack, so `AV-C3` can never be confused with PAL `C3` or Composition `K*` slices.

## Boundaries with related workstreams

- **Provider-assessment loop (PAL):** read-only. PAL C3 (independent human usability review) stays `awaiting-human-review`. This pack neither completes, supersedes nor accepts it. AV-D is a separate trial with a different question (can an author write and test a new plan independently).
- **Composition (K):** runs independently. AV does not extract patterns, classify capability or edit Composition files. AV consumes K1c's capability matrix at a single reconciliation checkpoint, AV-A6. Composition's K9 lists "authoring validation" as a candidate successor (K-110). AV-A6 records that this pack is that work, so K9 does not need to restart it.
- **Merge readiness:** completed history. Not modified.
- **Live deployment:** no prompt here authorizes building, restarting or deploying the live `pathway-service`, `gateway` or `admin-dashboard` processes.
