# AV-A2b — Lowering, source-map and diagnostic specification

Read [EXECUTE.md](../EXECUTE.md) first. It is part of this prompt.

- **Slice:** AV-A2b
- **Kind:** specification
- **Requires:** AV-A2a
- **External gates:** none
- **Decisions gating this slice:** none
- **Decisions settled here:** D-AV-01
- **Cases owned:** AVC-L12

## Objective

Specify how a parsed native program lowers into the JSON source value the existing compiler accepts, how source spans are kept, how compiler diagnostics map back to spans, how normal and preview compilation are invoked, and which representation carries identity. Define the semantic-equivalence rule that B4 implements.

## Prerequisites

AV-A2a accepted by review. D-AV-02 need not be approved yet.

## Required reading

`artifacts/AV-A2a.md` and grammar; `artifacts/AV-A0.md`; `src/compile/compile.ts` (diagnostic locations), `src/identity.ts` (digest projection exclusions), `src/assessment.ts` (descriptor digest), `need-identity-proposal.md`; [DECISIONS.md § D-AV-01](../DECISIONS.md#d-av-01--lowering-target-and-identity-bearing-representation).

## Authorized inputs

Repository at the claim base; accepted A0/A2a.

## Authorized outputs

`artifacts/AV-A2b.md`, `artifacts/AV-A2b/` (worked lowerings), the D-AV-01 row and log entry in `DECISIONS.md` (never `approved`), tracker row.

## Exclusions

No code. No change to the compiler input format. No new diagnostic code in the compiler (native-only diagnostics such as lexical and parse errors get their own namespace).

## Applicable decisions

OD-4, OD-6; R-SEM-1, R-SEM-2, R-SEM-5, R-SEM-8. Settles (proposes) D-AV-01.

## Required work

1. Lowering table: every grammar production → the JSON it produces, including key order irrelevance (comparisons use RFC 8785).
2. Source map: the data structure from JSON Pointer to span (file, start and end line/column, 1-based, column counted in Unicode code points or UTF-16 units — choose and justify); how spans for synthesized nodes are assigned.
3. Diagnostic model for native compilation: native lexical/parse diagnostics (codes, span); compiler diagnostics re-located through the source map; the `unmapped` fallback (R-SEM-5); ordering rule; message versus compared fields.
4. Normal versus preview: how each is requested; that holes produce the existing results unchanged.
5. Identity: confirm or revise D-AV-01 with evidence (which digests include or exclude locations, IDs and package namespace); define the source fingerprint (SHA-256 of exact bytes) and where it is recorded.
6. Equivalence rule for B4: (a) canonical equality of lowered JSON with the historical source; (b) differential execution over existing scenarios and examples; (c) digest equality; (d) diagnostic equality on codes and pointers (spans differ by design). State what is compared and what is not, with reasons.
7. Worked lowering of both programs in `programs/`, showing the source map for at least ten pointers.

## Expected behavior

An implementer can write the lowering and diagnostic mapping without design choices. A reviewer can derive the B4 equivalence checks directly from item 6.

## Positive controls

Hand-lower the schematic program and show its JSON is canonically equal to `programs/schematic-demo-finding.ppl.json` (script or command recorded).

## Negative controls

Show that the GERD program's compiler diagnostics (three holes) map to the three hole spans in the native text.

## Fault injection

Not applicable: specification slice.

## Regression

None.

## Acceptance cases

AVC-L12.

## Verification

Canonical comparison command (e.g. a short `node` script using the library's `canonicalize` dependency); `check-pack.py`; `git diff --check`.

## Required evidence

Lowering table, source-map rule, diagnostic model, identity analysis, equivalence rule, worked lowerings.

## Stop conditions

Stop with `awaiting-decision` if a construct cannot lower to the existing JSON without changing semantics (record a gap; never extend the compiler here).

## Handoff

Commit `docs: AV-A2b lowering and diagnostic specification`; row `in-review`; stop.
