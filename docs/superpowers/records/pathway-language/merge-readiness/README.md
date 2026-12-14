# PPL baseline merge readiness

**Purpose.** Prepare the existing experimental Prism Pathway Language (PPL) work on `docs/pathway-language-direction` (PR #64) for merging into `main` as one experimental, nonclinical baseline. Nothing here grants clinical approval or production readiness.

**Scope.** Five bounded slices (M5 split into M5a and M5b on 2026-12-14), executed one at a time with independent review between them ([TRACKER.md](TRACKER.md)):

| Slice | Purpose |
|---|---|
| M1 | Repository boundaries, dependencies and artifact audit |
| M2 | Dedicated PPL continuous integration |
| M3 | Documentation and experimental baseline presentation |
| M4 | Independent baseline verification |
| M5a | Final merge preflight (read-only verification, PR description, merge, staging and rollback plans) |
| M5b | Authorized merge and post-merge staging verification |

**Baseline.** Reviewed head `07c8dee` (R7 accepted, R8a marked ready). Merge base and then-current `origin/main`: `16a2ffd`. The branch adds 474 files (+110,992 lines) under `docs/superpowers/` and `libs/pathway-language/` only ([M1](artifacts/M1.md)).

**Outcome (2026-12-14).** PR #64 was merged into `main` as `bc087c2` ([M5b](artifacts/M5b.md), [accepted for engineering integration](reviews/M5b.md)). Language development resumes on fresh branches from `main`; the first is `feat/ppl-r8a-episode-scope`.

**Development pause (historical).** Language development (R8a, R8b, R9 and later) in the [provider-assessment-loop work pack](../provider-assessment-loop/TRACKER.md) was paused while M1–M5 ran. That work pack's records are not modified by this one. C3 remains awaiting-human-review there.

**Rules.**
- One slice at a time. Each slice writes `artifacts/<ID>.md`, sets the tracker to `in-review` and stops.
- No self-acceptance. Owner decisions are recorded explicitly, never inferred.
- Audits do not delete, move or regenerate tracked artifacts. Cleanup happens only in a slice that is explicitly approved for it.
- Commit and push normally; never amend or force-push.
