# PLAN repair — review response

**Review addressed:** [PLAN.md](../reviews/PLAN.md), target `3631619`, received in `1c1528c`.
**Status:** Amendments ready for independent re-review. This report does not supersede the review verdict or accept new semantics. No slice was executed; no implementation, corpus or clinical program changed.

| Finding | Amendment | Remaining gate |
|---|---|---|
| P1-1 | SPEC names current coverage/source blockers; A0 reproduces all three probes; A2 makes definitive outcomes conditional; A3 registers distinct coverage and response-source decisions | Owner decisions before dependent contracts/code; probes are reviewer-reported until A0 reproduces them |
| P1-2 | A1 names each runnable companion/provisional artifact or preview-only boundary; A2 cannot generate a request from the clinical holed program | Owner acceptance of any provisional engineering contract; preview alone cannot meet loop milestone |
| P2-3 | Reading list adds §9.1, §14 rows and C-01; A3 accounts for wrong-type/expired input, unchanged keys, exhaustion and review invalidation; B2b classifies attestation/observation/correction | Explicit deferred destinations; authorized precedence is not claimed by this increment |
| P2-4 | Refusal/ unable-to-assess workflow handling is deferred to F05.2.b, not treated as false, missing or malformed | Later workflow implementation; these are unexercised cases |
| P2-5 | B1 prepares walkthrough; independent B2b reviewer records both examples, rejection and uncertainty before B3a | Engineering review plus owner semantic decisions; C3 still requires actual human observations |
| P3-6 | B2a owns response identity validation; B2b owns evidence effects of its outcomes | No duplicate replay policy |
| P3-7 | Tracker gains return transitions and an explicit plan re-review gate; A0 moved to queued | Independent reviewer accepts amended plan, then promotes A0 |
| P3-8 | SPEC links Stage A §14 by its actual heading | Local target/anchor verified |

The workflow choice for the early paper walkthrough is an independent engineering review, not a new clinical or language policy. Coverage, source and response-action semantics remain unresolved and are not selected by this repair.

## Verification

- Local Markdown file links checked; Stage A §14 target heading checked.
- All 19 prompt dependencies match the tracker and remain acyclic.
- Program and fixture validators, and `git diff --check`, run for this documentation repair.
- No runtime suite or engine probes rerun: no runtime behavior changed. A0 owns reproduction of the review probes.

## Next handoff

Use REVIEW.md to re-review the plan amendments at the repair commit. Append a dated re-review to reviews/PLAN.md; retain the original findings and verdict history. Do not execute A0 as part of review.
