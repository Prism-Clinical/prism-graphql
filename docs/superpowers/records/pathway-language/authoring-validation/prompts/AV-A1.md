# AV-A1 — Authoring principles and representative examples

Read [EXECUTE.md](../EXECUTE.md) first. It is part of this prompt.

- **Slice:** AV-A1
- **Kind:** specification
- **Requires:** AV-A0
- **External gates:** none
- **Decisions gating this slice:** none
- **Decisions settled here:** none
- **Cases owned:** AVC-P02

## Objective

State the design principles for native PPL as a language a physician writes, and give representative before/after examples (JSON today → candidate native text) for **existing** capabilities only. The text is illustrative candidate syntax, labelled non-final. The grammar is fixed in AV-A2a.

## Prerequisites

AV-A0 accepted.

## Required reading

[SPEC.md](../SPEC.md) §§ 2.2, 3; `artifacts/AV-A0.md`; `first-program-implementation-contract.md` § 9 (P1–P8); `programs/README.md` (its existing informal "source form" notation); `provider-assessment-loop/artifacts/R1.md` (Recommendation contract); the R6/R9 companion programs listed in AV-A0's inventory; Stage A spec §§ 2.2–2.3.

## Authorized inputs

The repository at the claim base; AV-A0's inventory.

## Authorized outputs

`artifacts/AV-A1.md`, `artifacts/AV-A1/examples/*.ppl.txt` with paired `*.json` counterparts (copies or minimal derivations of existing accepted programs), tracker row.

## Exclusions

No final grammar, reserved-word list or EBNF (A2a). No parser. No new capability: no time, choice, `any`/`not` in program positions, second record model, override or lifecycle syntax. No condition- or diagnosis-specific constructs. No clinical content beyond what existing programs already contain.

## Applicable decisions

OD-1, OD-2, OD-4, OD-6, OD-9. R-SEM-3, R-SEM-4 (no defaults through convenience).

## Required work

1. Principles, each with a rationale and one counterexample it rules out. At minimum: explicit over implicit; one way to write each construct; declarations named by stable IDs; every executable dependency is a written reference (P5); holes are visible and typed (P6); no clinical defaults; readable by a physician without JSON knowledge; diagnostics in author terms; version declared in-file; unsupported means rejected.
2. The author's mental model: program, applicability, evidence query (what counts as establishing/refuting evidence, from which sources, within which episode/encounter scope), predicate, finding, recommendation (indication, prerequisites, exclusions), provider assessment descriptor, source reference, hole.
3. Representative examples, at least: the schematic program; the GERD program with holes; one Recommendation program (R6 companion); one episode-scoped program (R9). Each as candidate native text beside its JSON. Mark every place the native form is a candidate choice.
4. A table of the existing constructs, with the example that shows each, so A2a can check coverage.
5. A list of author-facing questions the examples raise (for example: how a value set is written, how a citation quote is attached), each assigned to A2a or A2b.

## Expected behavior

A reader can see how each existing construct would look to an author and why. Nothing in the examples implies a capability the evaluator lacks.

## Positive controls

Every JSON counterpart compiles in the mode it is labelled for (normal or preview). Record the command and result.

## Negative controls

Include one example of a rejected authoring pattern for each principle (e.g. an omitted applicability), with the existing diagnostic its JSON form would get.

## Fault injection

Not applicable: specification slice.

## Regression

None. No code changes.

## Acceptance cases

AVC-P02.

## Verification

Compile each JSON counterpart with a short script run through `node` against the built library (show the script inline in the artifact). Run `check-pack.py` and `git diff --check`.

## Required evidence

Principles; mental-model glossary; examples with compile results; construct coverage table; open questions with owners.

## Stop conditions

Stop with `awaiting-decision` if an example cannot be written without a new semantic (record it as a gap for A6 instead of inventing syntax).

## Handoff

Commit `docs: AV-A1 authoring principles and examples`; row `in-review`; stop.
