# Decisions

## Authority

| Kind | Who decides | Examples |
|---|---|---|
| Owner | Product owner only. Recorded with date and the owner's words or an explicit approval reference | Author-facing syntax, product scope, access posture, trial participants, semantic amendments, deprecation |
| Reviewer | Independent reviewer, within accepted contracts | Whether a slice meets its prompt; engineering choices that change no accepted semantic |
| Executor | Routine choices inside the prompt | File layout inside authorized outputs, test structure |

An agent never approves an owner decision. Silence and elapsed time are never approval. A decision changes from `proposed` to `approved` only by a dated entry that cites the owner's approval.

**Status vocabulary:** `approved` · `proposed` · `open` · `rejected` · `superseded`.

**Gates column:** `start: <slices>` means the slice cannot become `ready` until the decision is `approved`. `accept: <slices>` means the slice may proceed but cannot be `accepted` until the decision is `approved`. `check-pack.py` enforces both.

## Owner direction (approved)

Approved by the owner on 2026-12-20 in the assignment that created this pack. Wording condensed; meaning unchanged.

| ID | Direction | Status | Authority | Settled by | Gates |
|---|---|---|---|---|---|
| OD-1 | PPL will become the native, human-authored care-plan language | approved | Owner | AV-PLAN | — |
| OD-2 | Clinical authors write care-plan rules in PPL syntax | approved | Owner | AV-PLAN | — |
| OD-3 | The current JSON program-authoring format is deprecated through a controlled migration | approved | Owner | AV-PLAN | — |
| OD-4 | An internal structured representation may remain a compiler implementation detail | approved | Owner | AV-PLAN | — |
| OD-5 | Synthetic test inputs, expected outcomes and results may keep structured formats; retiring JSON program authoring does not remove JSON from data interchange | approved | Owner | AV-PLAN | — |
| OD-6 | Accepted evaluation semantics are preserved unless a separately reviewed and approved amendment changes them | approved | Owner | AV-PLAN | — |
| OD-7 | Eventual direction: replace applicable parts of the production care-plan engine and syntax with PPL | approved | Owner | AV-PLAN | — |
| OD-8 | This workstream does not authorize production migration, service retirement or changes to production patient workflows | approved | Owner | AV-PLAN | — |
| OD-9 | The clinical author must be able to create, translate, test and evaluate a care plan independently, without an AI deciding what they meant | approved | Owner | AV-PLAN | — |
| OD-10 | A narrowly scoped testing interface is added to the existing application UI when implementation reaches that stage | approved | Owner | AV-PLAN | — |

OD-7 is direction, not authorization: no slice here acts on it.

## Workstream decisions

| ID | Decision | Status | Authority | Settled by | Gates |
|---|---|---|---|---|---|
| D-AV-01 | Lowering target and identity-bearing representation | proposed | Owner | AV-A2b | start: AV-B2, AV-B4a |
| D-AV-02 | Author-facing syntax, reserved words and language-version header | open | Owner | AV-A2a | accept: AV-B1a, AV-B1b, AV-B1c; start: AV-C1 |
| D-AV-03 | Case and expectation artifact formats and their separation | proposed | Owner | AV-A3 | start: AV-B5 |
| D-AV-04 | Execution boundary for the testing page | proposed | Owner | AV-A5a | start: AV-C2a |
| D-AV-05 | Access control and exposure of the testing page | open | Owner | AV-A5a | start: AV-C2b; accept: AV-C5 |
| D-AV-06 | Retention of submissions and reports | open | Owner | AV-A5b | accept: AV-C4 |
| D-AV-07 | Trial participants, second reviewer and unseen-plan selection | open | Owner | AV-D1 | start: AV-D2 |
| D-AV-08 | Comparison policy v1 | proposed | Owner | AV-A4 | start: AV-B7 |
| D-AV-09 | Criteria for deprecating, then retiring, JSON program authoring | proposed | Owner | AV-D6 | — |
| D-AV-10 | Author-facing language scope for the guide and trial after K1c reconciliation | open | Owner | AV-A6 | start: AV-C1; accept: AV-D1 |

### D-AV-01 — Lowering target and identity-bearing representation

**Question.** What does native PPL compile into, and which representation carries identity?

**Proposal.** The parser produces a source-aware syntax tree, which lowers to exactly the JSON source value the existing `compile()` accepts (RFC 2026-09-28 §50: textual syntax is "another projection of the same model"). The compiled package, Need keys, contract digests and assessment digests are then unchanged by construction, because they are computed from the compiled program and exclude locations ([code] `identity.ts:100-127`). The source text gets its own fingerprint (SHA-256 of bytes), which is recorded but never feeds those digests. Lowering also emits a source map from JSON Pointer to source span.

**Alternatives.** (a) A new intermediate representation with its own compiler: rejected, because it duplicates accepted semantics (R-SEM-2). (b) Make source text identity-bearing: rejected, because a whitespace or comment edit would then change Need identity.

**Consequences.** Semantic equivalence reduces to canonical equality of the lowered JSON, plus differential execution as a second check (B4). Authoring-only metadata (comments, formatting) cannot reach the evaluator. If a future capability needs a representation the JSON source cannot express, that is a separate amendment.

### D-AV-02 — Author-facing syntax

AV-A2a proposes a grammar. The owner approves the spelling, because it is the product surface for physicians. B1a–B1c may build on a reviewer-accepted A2a while this is still open (start is not blocked). They cannot be accepted until it is approved, so parser work is not wasted while waiting, and no unapproved syntax is accepted.

### D-AV-03 — Case and expectation formats

**Proposal.** Separate files: `cases.json` (executor input) and `expectations.json` (comparator input only), each with a declared format version. Case inputs reuse the existing `try:ppl` scenario fields, so no new evidence model is invented. A3 specifies both formats.

### D-AV-04 — Execution boundary

**Proposal (A5a evaluates).** A stateless, flag-gated GraphQL operation set in prism-graphql (compile, execute, compare) wrapping the library, consumed by a new admin-dashboard route. Alternatives: a dashboard server action importing a packaged library; a new small service. Browser execution is excluded because the library is Node-only ([code] `node:crypto` imports).

### D-AV-05 — Access control and exposure

The admin UI and gateway have no authentication (AD-1 in `docs/AUTHORIZATION_DEBT.md`), so any new operation is reachable wherever the gateway is. Options for A5a to present: local/dev-only (flag off in any deployed environment); deployed behind network restriction; blocked until real authentication exists. Live deployment is separately authorized in every option.

### D-AV-06 — Retention

Options: download-only (nothing stored server-side); a local file store on the dev host; database tables. The recommendation is to start download-only. Changing it later needs an approved decision.

### D-AV-07 — Trial participants

Who the physician author is; whether a second clinician reviews a sample of source→expectation mappings or supplies held-out cases; which care plan; who confirms it was not exposed. D1 prepares; the owner decides.

### D-AV-08 — Comparison policy v1

**Proposal.** Exact comparison by default; named scopes declared per expectation; no numeric tolerance; the five outcome classes of R-TEST-6. A4 specifies the policy.

### D-AV-09 — JSON authoring deprecation criteria

**Proposal** (decided at or after D6, never inside B or C):

1. *Deprecation* (new authoring in native only; JSON accepted with a warning) needs: G-EQUIV met (every accepted program has a native equivalent whose lowering is canonically equal); C1 guide accepted; D6 readiness accepted.
2. *Retirement of JSON authoring* (JSON no longer accepted as author input; still accepted as internal and historical fixture format) also needs: no remaining consumer of JSON authoring; all historical fixtures kept reproducible through the internal representation; owner approval.
3. The JSON compiler input stays as the internal representation regardless.

### D-AV-10 — Author-facing scope after K1c

A6 maps K1c's capability matrix onto the language. The owner approves which constructs are documented for authors and used in the trial, and which unsupported requirements are recorded as known gaps rather than built.

## Decision log

Append dated entries. Never edit an earlier one.

- 2026-12-20: OD-1…OD-10 recorded as approved owner direction. D-AV-01…10 recorded as `proposed` or `open`. None approved.
