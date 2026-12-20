# Roadmap

Prerequisites are authoritative in [TRACKER.md](TRACKER.md). This file explains the structure; it holds no second edge list.

## Architecture being built toward

```text
native .ppl source  ──►  lexer (B1a)  ──►  parser (B1b expressions, B1c declarations)
                                               │  source-aware syntax tree (spans)
                                               ▼
                                     lowering (B2)  ──►  existing JSON source value  +  source map
                                               │                (D-AV-01)
                                               ▼
                         existing compile() / compilePreview()   (unchanged)
                                               │  diagnostics: JSON Pointer ──► span via source map (B3)
                                               ▼
                   existing evaluator: experimentalExecuteFromRawRecords / …Preview / queryNeed
                                               │
cases ──► case validation (B5) ──► test executor (B6) ──► actual results (execution identity only)
                                                                     │
baseline prediction (stage 1, locked before PPL authorship) ──► binding (stage 2, B9) ──► comparator (B7) ──► report (B8)
source A ─────────────────────────────────────────────► submission provenance (B9) ─┘          │
                                                                                               ▼
                            native .ppl into the whole pipeline, spans and identity verified (B10) ──► UI (C2a–C4), guide (C1), trial (D)
```

Source, predictions and binding never enter the box above the comparator ([SPEC.md § 4.4](SPEC.md#44-evaluator-independence)).

## Phases

**A — Architecture and specifications.** A0 is the factual baseline. A1–A2b define the language for existing capabilities. A3–A4 define testing contracts. A5a–A5b define the UI boundary and experience. A6 reconciles with K1c.

**B — Language and testing implementation.** B1a–B3 build parser → lowering → diagnostics. B4a–B4b prove equivalence with accepted programs. B5–B9 build the testing pipeline on the existing evaluator with JSON input (B9: prediction commitment, binding, report assembly). B10 joins the two lanes: native programs through the whole testing pipeline.

**C — Author experience.** C1 is the guide. C2a–C4 build the contained page. C5 is end-to-end verification with seeded faults.

**D — Independent author validation.** D1 designs the trial. D2–D5 are human sessions. D6 assesses readiness.

## Subdivision of the proposed structure

| Proposed | Refined | Rationale |
|---|---|---|
| A2 | A2a grammar; A2b lowering, source map and diagnostics | Syntax is an owner decision (D-AV-02); lowering and identity is a separate one (D-AV-01). They are reviewed separately |
| A5 | A5a boundary and safeguards; A5b experience | The boundary and access posture are owner decisions about security; screen states are not |
| B1 | B1a lexer; B1b expressions; B1c declarations | Independently testable layers with distinct failure modes (tokens, precedence/ambiguity, declaration structure) |
| B4 | B4a harness; B4b translations and run | The harness must be shown to catch faults before it is trusted to certify translations |
| C2 | C2a backend boundary (prism-graphql); C2b page shell (admin repository) | Two repositories, two reviewers' contexts, different owner gates (D-AV-04 vs D-AV-05) |

Documentation slices (A0, A1, A3, A4, C1, D6) are not subdivided.

## Gates

| Gate | Meaning | Slices |
|---|---|---|
| G-SPEC | Baseline and contracts accepted for existing capabilities | AV-A0, AV-A1, AV-A2a, AV-A2b, AV-A3, AV-A4, AV-A5a, AV-A5b |
| G-K1C | Author-facing scope reconciled with Composition's capability matrix | AV-A6 |
| G-LANG | Native source compiles with source-located diagnostics | AV-B1a, AV-B1b, AV-B1c, AV-B2, AV-B3 |
| G-EQUIV | Native programs proven equivalent to accepted JSON programs | AV-B4a, AV-B4b |
| G-TEST | Deterministic independent test pipeline on the existing evaluator | AV-B5, AV-B6, AV-B7, AV-B8, AV-B9 |
| G-NATIVE | Native programs run through the whole testing pipeline with native identity and spans preserved | AV-B10 |
| G-AUTHOR | Published guide and reference | AV-C1 |
| G-UI | Contained testing page verified end to end | AV-C2a, AV-C2b, AV-C3, AV-C4, AV-C5 |
| G-TRIAL | Independent author-validation trial completed and assessed | AV-D1, AV-D2, AV-D3, AV-D4, AV-D5, AV-D6 |

## Parallel work

After AV-A0 is accepted, four lanes can run at once:

1. **Language:** A1 → A2a → (A2b ∥ B1a → B1b → B1c) → B2 → B3.
2. **Testing:** A3 → A4 → B5 → B6 → B7 → B8 → B9 (JSON input).
5. **Native convergence:** B10 once both B4b and B9 are accepted.
3. **Boundary:** A5a → A5b (A5b also needs A4).
4. **Equivalence:** B4a can start as soon as A2b is accepted and D-AV-01 approved, in parallel with B1–B3.

Lanes converge at B4b (needs B3) and at **B10** (needs B4b and B9). C2a and C1 require B10, so neither the UI nor the guide (and through them the trial) can bypass native integration. D1 can start once A4 is accepted, in parallel with all of B and C.

Both orders of the language and testing lanes are valid; `check-pack.py --self-test` runs each:

- **Schedule A (language first):** A1 → A2a → A2b → B1a → B1b → B1c → B2 → B3 → B4a → B4b; then A3 → A4 → B5 → B6 → B7 → B8 → B9; then B10; then (with A5a → A5b) C2a.
- **Schedule B (testing first, JSON input):** A3 → A4 → (A5a → A5b) → B5 → B6 → B7 → B8 → B9 on existing JSON programs; then the language lane through B4b; then B10; then C2a.

In both, B10 is offered only once both lanes are accepted, and C2a and the trial are never offered before B10.

## Convergence

| Convergence owner | Must precede | Why |
|---|---|---|
| AV-B10 | AV-C1, AV-C2a, AV-C5, AV-D2, AV-D3 | Native program input, native identity and spans must work through the testing pipeline before any author-facing surface or trial uses them (F5). `check-pack.py` checks each listed slice depends on the owner (E-CONVERGE) |

## Shared files and concurrency

| Path | Writers | Rule |
|---|---|---|
| `authoring-validation/TRACKER.md` | Every claim, submission and review | Change only your own row; append history; integrate concurrent edits by normal merge, never by overwriting another row |
| `authoring-validation/DECISIONS.md` | Slices raising decisions; the owner | Append-only log; change only the row of the decision being raised or recorded |
| `libs/pathway-language/src/native/` | B1a, B1b, B1c, B2, B3 | Sequential lane; one writer at a time by construction |
| `libs/pathway-language/src/testing/` | B5, B6, B7, B8, B9, then B10 | Sequential lane |
| `libs/pathway-language/src/__tests__/native/`, `…/__tests__/testing/` | Their lanes | As above |
| `libs/pathway-language/src/index.ts` | B2 (native compile export), B6 (test executor export), B7 (comparator export), B9 (submission export) | Each adds a clearly delimited export block; never edit another lane's block |
| `libs/pathway-language/package.json` | B6 (new runner script) | Script additions only; no dependency added without a decision |
| `libs/pathway-language/src/compile/**`, `src/execute/**`, `s1`–`s7` | **No one in this pack** | The evaluator is not modified (R-SEM-1, R-SEM-2) |
| `.github/workflows/**` | No one, unless a prompt explicitly authorizes it | — |
| `apps/pathway-service/**` | C2a only | Flag-gated additions only |
| `prism-admin-dashboard` (other repository) | C2b, C3, C4 | Sequential |

## Convergence with Composition

Composition produces the corpus evidence (K1b) and the capability matrix (K1c). AV consumes them in exactly two places: A6 (scope reconciliation, start gate on K1c) and D1 (unseen-plan check, acceptance gate on K1b.8). AV does not extract patterns or classify support. If Composition later designs new constructs (K2–K8), they reach authors only through an A2a amendment plus a reopened A6.

**Reconciliation checkpoint.** The author-facing language scope is not final until A6 is accepted and D-AV-10 approved. C1 cannot start before that, and D1 cannot be accepted before it.

## Migration and readiness gates

| Migration gate | Condition | Decided by |
|---|---|---|
| G-EQUIV | Every accepted JSON program in `programs/`, `libs/pathway-language/try/` and the PAL artifacts has a native translation whose lowering is canonically equal (RFC 8785) to the historical source, plus matching differential execution over its existing scenarios/examples | Reviewer (B4b) |
| G-DEPRECATE (future) | D-AV-09 step 1 conditions | Owner, at or after D6 |
| G-RETIRE (future) | D-AV-09 step 2 conditions | Owner |
| G-PROD (future) | A separately planned and approved production-integration workstream | Owner; outside this pack |

Historical evidence stays reproducible because the JSON compiler input is never removed: historical fixtures keep compiling and executing unchanged through it.
