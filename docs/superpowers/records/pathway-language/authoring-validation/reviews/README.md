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
