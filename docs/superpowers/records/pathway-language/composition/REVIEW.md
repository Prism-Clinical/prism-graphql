# Composition independent-review protocol

The owner instruction can be as short as:

> Review the current Composition slice under REVIEW.md.

"Current" means: the planning package if its tracker row is `in-review`; otherwise the first `in-review` slice in [tracker](TRACKER.md) order. Planning review and slice execution review are separate activities: a planning reviewer does not execute K0, and a slice reviewer does not review the planning package implicitly.

## 1. Independence

- The reviewer must not be the executor of the reviewed work (a different task/session with no shared working state). The reviewer reads the repository, not the executor's chat.
- Read-only for everything except `reviews/<ID>.md`, the tracker row and dated tracker entry, and DECISIONS rows that record a reviewer verdict. Do not fix the work and accept it in the same pass.
- An agent may accept engineering work against criteria that were already accepted. It cannot grant owner, clinical or human approval, approve new semantics, select a care-plan section on the owner's behalf, or authorize a synthetic assumption.

## 2. Target commit

Fetch. Record the exact target commit (`git rev-parse` of the pushed head you review) and the slice's recorded base SHA before reading the diff. Review `git diff <base>..<target>` plus the files it depends on. Do not claim to review commits newer than the target; if the branch moved during review, say so and either restart on the new head or review the recorded target only.

## 3. What to check

1. **Scope.** The diff touches only files the slice prompt authorizes ([EXECUTE.md §6](EXECUTE.md#6-allowed-and-prohibited-changes)). Run `git diff --stat <base>..<target>` and inspect every path outside `composition/`. Any change under `libs/pathway-language/src/`, fixtures, `programs/`, the corpus, earlier work-pack artifacts/reviews (beyond K0's authorized append-only entries), or C3 is blocking unless the prompt explicitly allows it.
2. **Contract and source grounding.** Every attributed requirement cites a pinned source (file + SHA-256 matching [corpus/manifest.json](../corpus/manifest.json)) with an exact line range, and the quoted text is present at those lines. Every expected value cites the accepted contract section, decision or earlier accepted artifact it is derived from. Check at least every citation in a random sample of 10 (or all, if fewer), plus every citation underlying a finding or an owner-gate request.
3. **Provenance classes.** Explicit source statement, reasonable but unconfirmed interpretation, unstated clinical condition, authoring assumption and implementation limitation are kept distinct ([SPEC §6](SPEC.md#6-source-grounding-and-provenance)). No interpretation is presented as source text; no authoring hole is silently completed.
4. **Expected-value derivation.** Predictions were committed before the run they predict (check commit order with `git log --format='%h %s' -- <files>`). Expected values were derived independently of the library under test. A prediction edited after execution is blocking.
5. **Independent reproduction.** For executing slices (K0 baseline, K4–K7), rebuild from the target commit in a clean checkout and rerun the slice's harness. Results must match the committed results byte-for-byte or the artifact must explain the nondeterministic field. For documentation slices, rerun `check-pack.py` and any slice-specific checker.
6. **Negative and mutation testing.** For each harness or checker the slice introduces, inject at least one fault per claimed guarantee in a disposable copy (wrong exit code, missing field vs falsy value, stale build, changed protected input, stale or invalid deviation entry, missing mandatory case) and confirm the intended behavioral assertion catches it — independently of any protected-file guard (SPEC [§8.2](SPEC.md#82-fault-testing)). Confirm the slice's positive controls pass.
7. **Classification.** Every finding uses an approved classification ([SPEC §8.4](SPEC.md#84-finding-classifications)); limitations are not reported as defects or vice versa; trial completeness and capability success are reported separately.
8. **Boundaries.** No status of I7, F04, F05, F06, clinical review, C3 or delivery is promoted; no clinical approval is claimed; nothing in [SPEC §10](SPEC.md#10-scope-and-roadmap-governance) is crossed.
9. **Case accounting.** Every [CASES.md](CASES.md) row whose primary owner is the slice is accounted for, and the accounting matches the evidence.
10. **Previous findings.** On re-review, check each earlier finding: resolved (with evidence), partially resolved or unresolved. Check that the repair did not change predictions or protected inputs.

## 4. Findings

Each finding gives: severity (`blocking` or `optional`), exact location, reproducible input or command, actual versus expected, and the violated criterion, contract or source. A missing feature is not a defect unless an accepted requirement needs it. A clean review does not prove the absence of defects; say what was not checked.

Blocking: violates an acceptance criterion, a SPEC boundary, prediction-first ordering, source grounding, or makes a reported result untrustworthy. Optional: wording, presentation or an improvement not required by an accepted criterion.

## 5. Verdicts

Write `reviews/<ID>.md` (or `reviews/PLAN.md` for the planning package) with: target commit, base, inspected files, checks run with results, findings, open decisions and one verdict:

- `accepted` — engineering acceptance criteria met; no blocking finding; no required decision pending.
- `changes-requested` — actionable blocking findings; the executor repairs under [EXECUTE.md §9](EXECUTE.md#9-repair-mode).
- `awaiting-decision` — the work is otherwise acceptable but a required owner decision (named by its DECISIONS ID) is pending. The reviewer records the exact question; it does not answer it.
- `awaiting-human-review` — acceptance requires actual human observations that do not exist. No Composition slice plans one; use only if a slice unexpectedly depends on human evidence.
- `skipped` — conditional slices only (K7, and K5/K6 under their prompt's skip criteria), with recorded evidence that the skip criteria hold. An executor cannot skip its own slice.

## 6. History and tracker

- Never erase an earlier review. A re-review appends a dated section with the new target commit and the status of each earlier finding.
- Update the slice's tracker row and append a dated tracker entry with the verdict and review link. Update [reviews/README.md](reviews/README.md) with one line.
- Promotion: on `accepted` or `skipped`, promote each dependent queued slice to `ready` only if all its prerequisites are now accepted/skipped and all its owner gates have linked decisions. Otherwise leave it `queued` and name what is missing.
- Invalidation: if the review shows that an already accepted prerequisite is wrong, record a dated entry, return each dependent `ready` slice to `queued` with the reason, and request a repair of the prerequisite via a dated `changes-requested` entry for it. Preserve its earlier acceptance record.
- Commit and push the review normally (`docs: review Kn …`). Report the next handoff; do not execute it.

## 7. Planning-package review

When the planning package is `in-review`, check in addition: requirement coverage against the owner assignment, every prompt's *Requires* line against the tracker, dependency satisfiability and acyclicity, every case has one primary owner, every conditional slice has execution and skip criteria, every owner gate names an actual decision, every deferred item has a destination, the K3/K4 prediction ordering is executable, the K7 runner limitation is explicit, no status is promoted, and `check-pack.py` (including its `--self-test`) passes. Record the verdict in `reviews/PLAN.md`. On acceptance, promote K0 to `ready`; do not execute it.
