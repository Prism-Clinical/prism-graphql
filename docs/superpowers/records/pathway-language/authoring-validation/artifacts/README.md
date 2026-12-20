# Artifacts

- One record per slice: `AV-<ID>.md`, using [the template](../ARTIFACT-TEMPLATE.md). Supporting files go under `AV-<ID>/` (for example `AV-A2a/grammar.ebnf`, `AV-B4b/predictions.json`).
- The first lines must include `Executor:` and `Base commit:`. `check-pack.py` compares `Executor:` with the review's `Reviewer:`.
- Expectations, predictions and fault matrices are committed **before** the execution that tests them. The artifact cites that commit.
- Every number reported (test counts, case counts, fingerprints) must be reproducible by the command shown next to it.
- Claims carry an evidence class (SPEC § 5) and a label. A dry run by an agent is labelled `agent dry run` and is never evidence of author usability (E5).
- Never edit another slice's artifact. Repairs append a dated `## Repair N` section to the slice's own artifact.
- Human-session records (D2–D5) contain no patient data, and identify participants only as the owner approves in D-AV-07.

Current artifacts: [AV-PLAN](AV-PLAN.md).
