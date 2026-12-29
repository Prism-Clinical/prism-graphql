# Reviews

Independent review records, one file per slice: `AV-<ID>.md`. The planning review is `AV-PLAN.md`. Protocol: [REVIEW.md](../REVIEW.md).

Each record starts with:

```text
Reviewer: <agent session or person; not the executor>
Reviewer kind: agent | human
Target: <40-character commit SHA>
Claim base: <SHA>
Verdict: accepted | changes-requested | awaiting-decision | awaiting-human-review
```

Re-reviews append a dated `## Re-review N` section that ends with its own `Verdict:` line. The **last** `Verdict:` line is the current verdict. Never delete or rewrite earlier findings.

## Index (append-only)

- (none yet; the planning package awaits review)

- 2026-12-20 [AV-PLAN](AV-PLAN.md) — changes-requested at cff77d5, F1–F5.

- 2026-12-20 [AV-PLAN re-review 1](AV-PLAN.md) — changes-requested at bcf6f67, R1 prediction revision timing.

- 2026-12-20 [AV-PLAN re-review 2](AV-PLAN.md) — accepted at 2996169. AV-A0 ready.

- 2026-12-20 [AV-A0](AV-A0.md) — changes-requested at 0146ae5, F1–F4.

- 2026-12-21 [AV-A0 re-review 1](AV-A0.md) — accepted at 5fab5a2. AV-A1, AV-A3 and AV-A5a ready.

- 2026-12-21 [AV-A1](AV-A1.md) — changes-requested at 48b25c7. F1 worked examples for two coverage rows.

- 2026-12-21 [AV-A3](AV-A3.md) — changes-requested at b03f4cb. F1 case separation and F2 independence evidence.

- 2026-12-21 [AV-A5a](AV-A5a.md) — accepted at 6281dcd. options analysis accepted, D-AV-04 and D-AV-05 remain proposed.

- 2026-12-21 [AV-A1 re-review 1](AV-A1.md) — accepted at bf3cb349. AV-A2a ready.

- 2026-12-21 [AV-A3 re-review 1](AV-A3.md) — changes-requested at 818bd238. R1 and R2 ordering evidence.

- 2026-12-21 [AV-A2a](AV-A2a.md) — changes-requested at a906dc27. F1 quoted keywords.

- 2026-12-21 [AV-A3 re-review 2](AV-A3.md) — changes-requested at 43f639a7. R3–R4 package identity.

- 2026-12-21 [AV-A2a re-review 1](AV-A2a.md) — accepted at dfc0e1a7.

- 2026-12-21 [AV-A3 re-review 3](AV-A3.md) — accepted at 7076728a.
- 2026-12-21 [AV-A2b](AV-A2b.md) — changes-requested at 6c3294dd. F1 diagnostic spans.
- 2026-12-21 [AV-A4](AV-A4.md) — changes-requested at 7fc0ac80. F1–F3 output fields, refused runs and scoring precedence.
- 2026-12-22 [AV-A2b re-review 1](AV-A2b.md) — accepted at 11e0d07c. F1 resolved.
- 2026-12-22 [AV-A4 re-review 1](AV-A4.md) — changes-requested at 66f0a625. R1 retry baseline and R2 attempt attribution.
- 2026-12-22 [AV-A4 re-review 2](AV-A4.md) — changes-requested at 8ad6ef33. R3–R6.
- 2026-12-22 [AV-A4 re-review 3](AV-A4.md) — changes-requested at 26a89664. R7–R9.
- 2026-12-22 [AV-A4 re-review 4](AV-A4.md) — changes-requested at 835a93a8. R10–R12.
- 2026-12-29 [AV-A4 owner pause (not a review)](AV-A4.md) — awaiting-decision at aaf669d3. Paused by the owner, D-AV-11; Repair 5 not reviewed.
