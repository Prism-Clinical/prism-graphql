# AV-A2a — Lexical and grammar specification

Read [EXECUTE.md](../EXECUTE.md) first. It is part of this prompt.

- **Slice:** AV-A2a
- **Kind:** specification
- **Requires:** AV-A1
- **External gates:** none
- **Decisions gating this slice:** none
- **Decisions settled here:** D-AV-02
- **Cases owned:** AVC-L11

## Objective

Specify native PPL's lexical structure and grammar for the capabilities the compiler accepts at `ppl-core-v0`, precisely enough to implement a parser without further design decisions. Propose it to the owner as D-AV-02.

## Prerequisites

AV-A1 accepted.

## Required reading

`artifacts/AV-A0.md`, `artifacts/AV-A1.md` and its examples; `libs/pathway-language/src/compile/compile.ts` and `types.ts` (every construct and position); SPEC R-SEM-3…R-SEM-8.

## Authorized inputs

Repository at the claim base; accepted A0/A1.

## Authorized outputs

`artifacts/AV-A2a.md`, `artifacts/AV-A2a/grammar.ebnf`, `artifacts/AV-A2a/examples/`, the D-AV-02 row and log entry in `DECISIONS.md` (status stays `open` or becomes `proposed`; never `approved`), tracker row.

## Exclusions

No parser code. No lowering rules (A2b). No syntax for capabilities the compiler rejects; list them as *reserved for future* only if a keyword must be reserved now. Nothing that depends on K1c findings; list such topics for A6.

## Applicable decisions

OD-1, OD-2, OD-6. Settles (proposes) D-AV-02.

## Required work

Specify, with an example and a counterexample for each:

1. Encoding (UTF-8, rejected BOM or not), line endings, maximum file size.
2. Tokens: identifiers (allowed characters, case sensitivity, how IDs with dots such as `q.pd` and the reserved `ctx.` prefix are handled), keywords and reserved words, string literals (quoting, escapes, multi-line quotes for citations), numeric literals (whether any exist at this profile; if none, say so), punctuation, comments.
3. Whitespace and layout: whether indentation is significant (a recommendation is that it is not), and a canonical formatting for examples.
4. File header: language version and capability profile declaration (R-SEM-7).
5. Declarations: package, source references, value sets, applicability, evidence query (subject, output, contract parts: retrieve, corrections, admissibility rules for episode/encounter/assertion kind, establishes/refutes, obligations, policy), provider assessment descriptor, predicate, finding (status, label, heading, urgency), recommendation (action, indication, prerequisites, exclusions, safety, review), holes in every position the compiler allows them.
6. Expressions: exactly those allowed in program positions (`ref`, `evidenceValue`, `all`, holes) and in contract positions; precedence and associativity if any operators exist; explicit ambiguity rules with rejected examples (R-SEM-6).
7. Identity: how declaration IDs and the package ID are written; uniqueness rules.
8. Versioning: what a future language version can change, and how old files are rejected or accepted.
9. A construct-to-production table covering every construct in `compile.ts` (with its line), and a list of constructs the compiler rejects, showing that none has a production.
10. Classify each language topic in SPEC § 2.2 as: syntax for implemented capability / approved but unimplemented / depends on K1c / unsupported.

Record D-AV-02 as `proposed` with a summary and a link to the grammar.

## Expected behavior

Two independent implementers would build parsers that accept and reject the same inputs.

## Positive controls

The A1 examples, rewritten to the final grammar, are each derivable from the EBNF. Show one full derivation.

## Negative controls

At least ten inputs that must be rejected, each with the rule that rejects it.

## Fault injection

Not applicable: specification slice.

## Regression

None.

## Acceptance cases

AVC-L11.

## Verification

`check-pack.py`; `git diff --check`; reviewer walks the construct table against `compile.ts`.

## Required evidence

Grammar, lexical rules, construct table, rejection list, topic classification, D-AV-02 proposal.

## Stop conditions

Stop with `awaiting-decision` if a choice is a product question the owner must make (for example, keyword spelling preferences), listing options. Do not wait for D-AV-02 approval to submit: submit as `in-review`; approval gates B1 acceptance, not A2a review.

## Handoff

Commit `docs: AV-A2a grammar specification`; row `in-review`; stop.
