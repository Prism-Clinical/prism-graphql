# Reusable independent-review prompt

Review the requested slice, or the first `in-review` slice in tracker order. Read `SPEC.md`, the specific prompt, its artifact, prerequisite decisions and the actual diff at the target commit. Record that exact commit before reviewing; do not claim to review newer changes implicitly.

This is read-only for implementation code. You may write the review report and tracker updates. Do not fix code and self-approve it in the same pass.

Check:

1. Does the artifact satisfy its Given → produce promise without absorbing excluded work?
2. Are expected outcomes grounded independently, and do they distinguish clinical assumptions from implemented semantics?
3. Do identity, scope, trusted authority and source provenance remain bound to the same request/evaluation?
4. Are replay, conflicting evidence, unknown bindings and coverage handled exactly as agreed?
5. Can malformed input or an authoring hole become patient truth? Can a response directly set a Finding?
6. Are code and tests using the real entry point? Do fixtures assert exactly what the report claims? Are partial checks labelled partial?
7. Are required contract decisions accepted, rather than merely documented by the implementer?
8. Are consumer compatibility, immutability, error behavior and necessary negative cases covered?
9. Are broader milestones, clinical approval and human-review observations reported honestly?

Run focused checks appropriate to the diff; broaden only for a justified integration risk. For a defect, give severity, exact location, reproducible input, actual versus expected outcome and the violated contract. Separate blocking correctness findings from optional suggestions. No new feature is a defect unless an accepted requirement needs it.

Write `reviews/<ID>.md` containing target commit, inspected artifacts, checks run, findings, open decisions and verdict:
- `accepted`: engineering acceptance criteria met, no blocking findings or unsettled required decisions;
- `changes-requested`: actionable defects or acceptance gaps;
- `awaiting-decision`: new semantics require the owner;
- `awaiting-human-review`: actual human evidence is missing;
- `skipped`: B3a/B3b only, with evidence of existing capability.

Update the tracker consistently. Promote the next eligible slice to ready only if all gates are satisfied. Preserve review history by appending a dated re-review section with the new commit, not erasing earlier findings. Commit/push review records normally; no force-push. Report the next executable handoff, but do not execute it.

An agent may accept engineering work against accepted criteria. It cannot grant clinical approval or approve a new semantic policy on the owner's behalf. If reviewing the planning package itself, review all prompt/spec/tracker references and dependency coverage; record the planning verdict in reviews/PLAN.md and promote A0 only on acceptance; do not execute A0.
