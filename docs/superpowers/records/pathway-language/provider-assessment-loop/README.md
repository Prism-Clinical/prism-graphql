# Provider-assessment loop work pack

Start with the [next-step specification](SPEC.md). Use the [tracker](TRACKER.md) to find the next ready slice and the individual prompts it links. There are 19 small slices; B3a/B3b are conditional and may need no new implementation.

## Recommended operating model

Keep the prompts, decisions, artifacts and reviews in this repository. Use two task roles: executor and independent reviewer. Give each a short instruction referencing this work pack; they retrieve the current context themselves. A new executor task per slice keeps scope bounded; an existing reviewer task can review successive slices if it rereads the current contract and exact commit.

No scheduler, external integration or new task was created by this work pack. You can run it manually using the short instructions below. If later desired, a coordinator task can read the tracker and dispatch executor/reviewer tasks with explicit authorization. It must still stop for new semantic decisions and human review; automatic review is not clinical sign-off.

### First: review this plan

> Review docs/superpowers/records/pathway-language/provider-assessment-loop as a planning package using REVIEW.md. Check requirement coverage, dependencies, prompt boundaries and consistency with current contracts. Record the planning review in reviews/PLAN.md. Do not execute any slice or change implementation code.

### Execute a named slice

> Execute slice A0 in docs/superpowers/records/pathway-language/provider-assessment-loop, following EXECUTE.md and prompts/A0.md. Complete only that slice, commit/push its artifacts, and stop for independent review.

Replace A0 with any ready ID. The specific prompt is already in the repository.

### Execute the next ready slice

> Read docs/superpowers/records/pathway-language/provider-assessment-loop/TRACKER.md and follow EXECUTE.md for the next eligible slice. Do not skip dependencies or self-approve work. If only review or decisions remain, report that handoff instead of starting another slice.

### Review the next completed slice

> Follow docs/superpowers/records/pathway-language/provider-assessment-loop/REVIEW.md for the next in-review slice. Review the actual target commit, record findings and update the tracker. Do not implement fixes or execute the successor.

### Repair review findings

> Follow EXECUTE.md repair mode for the changes-requested slice in docs/superpowers/records/pathway-language/provider-assessment-loop/TRACKER.md. Reproduce and fix only its actionable findings; return it to in-review.

This replaces repeated prompt drafting and pasting. The only recurring user input should be choosing to continue, answering genuinely new semantic questions and supplying human/clinical review where required.

## Artifacts and authority

- `SPEC.md`: purpose, invariants, full decomposition and milestone boundaries.
- `TRACKER.md`: sole slice-status list and prerequisites.
- `prompts/<ID>.md`: one outcome, acceptance criteria and stop point per slice.
- `EXECUTE.md` and `REVIEW.md`: shared handoff protocols.
- `ARTIFACT-TEMPLATE.md`: compact evidence and decision record.
- `artifacts/`: executor outputs, created as slices run.
- `reviews/`: independent review reports, with target commit IDs.

Do not maintain a second status table in a chat. New source semantics are not accepted merely because an agent finishes a document. Existing explicit owner decisions persist; do not repeatedly request them.

## Start state

The amended plan was accepted on re-review at `8ece0af` ([review](reviews/PLAN.md)). See TRACKER.md for current slice state; plan acceptance does not accept unresolved language semantics. It does not modify I7, Stage A, F04/F05, corpus content or clinical-review statuses.
