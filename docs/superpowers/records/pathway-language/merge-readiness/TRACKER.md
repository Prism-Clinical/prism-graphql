# Merge-readiness tracker

Branch `docs/pathway-language-direction`, PR #64. Reviewed baseline `07c8dee`; merge base `16a2ffd` (= `origin/main` at M1).

**Sequencing (2026-12-13).** Language development is paused: R8a, which is marked ready at `07c8dee`, R8b, R9 and later slices of the [provider-assessment-loop](../provider-assessment-loop/TRACKER.md) work pack do not start until M5 completes or the owner lifts the pause. M1–M5 run strictly in order, with independent review between slices.

| Slice | Purpose | Prerequisites | Status |
|---|---|---|---|
| M1 | Repository boundaries, dependencies and artifact audit | — | changes-requested ([review](reviews/M1.md) at `d78cb19`; [artifact](artifacts/M1.md); base `07c8dee`) |
| M2 | Dedicated PPL continuous integration | M1 accepted | queued |
| M3 | Documentation and experimental baseline presentation | M1 accepted; may run after M2 | queued |
| M4 | Independent baseline verification | M2, M3 accepted | queued |
| M5 | Merge and staging verification | M4 accepted; owner decisions D-M1-1, D-M1-2, D-M1-4 recorded | queued |

Proposed and not queued: **MA, artifact reorganization**. It is post-merge and optional (M1 §8). It is required before merge only if the owner chooses D-M1-1(b); in that case a bounded pre-merge corpus slice executes that decision alone.

## Notes

M1 executed on 2026-12-13 at base `07c8dee` ([artifact](artifacts/M1.md)).
- Branch confirmed: 186 commits, 474 added files, +110,992 lines; no modified or deleted files; 42 implementation files with 9,464 lines; clean-clone suite 1,795/1,795 in 43 suites. `main` has not advanced.
- Production isolation: no consumer outside `libs/pathway-language`, and no root test, typecheck, build or image includes it. Merging into `main` does trigger the staging CD workflow.
- No BLOCKER. Three HIGH items must be handled before merge: PPL CI (M2), the corpus authorization decision (D-M1-1) and the merge method (D-M1-2; 105 branch-only commit hashes are cited as evidence).
- Owner decisions: D-M1-1..4.
- M1 is in-review; M2–M5 are queued. C3 remains awaiting-human-review.

2026-12-13 independent review: M1 changes-requested (corpus history, canonicalization dependency, historical transcript). M2–M5 remain queued. No owner decision taken.
