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
| D-AV-02 | Author-facing syntax, reserved words and language-version header | proposed | Owner | AV-A2a | accept: AV-B1a; start: AV-B1b, AV-B1c, AV-C1 |
| D-AV-03 | Case, prediction and binding formats | proposed | Owner | AV-A3 | start: AV-B5 |
| D-AV-04 | Execution boundary for the testing page | proposed | Owner | AV-A5a | start: AV-C2a |
| D-AV-05 | Access control and exposure of the testing page | proposed | Owner | AV-A5a | start: AV-C2b; accept: AV-C5 |
| D-AV-06 | Retention of submissions and reports | open | Owner | AV-A5b | accept: AV-C4 |
| D-AV-07 | Trial participants, second reviewer and unseen-plan selection | open | Owner | AV-D1 | start: AV-D2 |
| D-AV-08 | Comparison policy v1 | proposed | Owner | AV-A4 | start: AV-B7 |
| D-AV-09 | Criteria for deprecating, then retiring, JSON program authoring | proposed | Owner | AV-D6 | — |
| D-AV-10 | Author-facing language scope for the guide and trial after K1c reconciliation | open | Owner | AV-A6 | start: AV-C1; accept: AV-D1 |
| D-AV-11 | Lift the owner's pause on AV-A4 | open | Owner | AV-A4 | — |

### D-AV-01 — Lowering target and identity-bearing representation

**Question.** What does native PPL compile into, and which representation carries identity?

**Proposal.** The parser produces a source-aware syntax tree, which lowers to exactly the JSON source value the existing `compile()` accepts (RFC 2026-09-28 §50: textual syntax is "another projection of the same model"). The compiled package, Need keys, contract digests and assessment digests are then unchanged by construction, because they are computed from the compiled program and exclude locations ([code] `identity.ts:100-127`). The source text gets its own fingerprint (SHA-256 of bytes), which is recorded but never feeds those digests. Lowering also emits a source map from JSON Pointer to source span.

**Alternatives.** (a) A new intermediate representation with its own compiler: rejected, because it duplicates accepted semantics (R-SEM-2). (b) Make source text identity-bearing: rejected, because a whitespace or comment edit would then change Need identity.

**Consequences.** Semantic equivalence reduces to canonical equality of the lowered JSON, plus differential execution as a second check (B4). Authoring-only metadata (comments, formatting) cannot reach the evaluator. If a future capability needs a representation the JSON source cannot express, that is a separate amendment.

### D-AV-02 — Author-facing syntax

AV-A2a proposes a grammar. The owner approves the spelling, because it is the product surface for physicians.

*Repair 1 (O1) supersedes the earlier "B1a–B1c may build on a reviewer-accepted A2a while this is still open".* Only **B1a** (lexer and source positions) may proceed provisionally while D-AV-02 is open: tokenization and span tracking are engineering that does not settle syntax. Its artifact declares `Provisional on: D-AV-02`, and it cannot be accepted until D-AV-02 is approved (gate `accept`). **B1b, B1c and C1** depend on the grammar and do not start until D-AV-02 is approved (gate `start`); B1b also needs B1a accepted, which itself needs the approval. This reconciles with EXECUTE § 4.2: no grammar-dependent work proceeds on an unapproved proposal. Nothing here approves D-AV-02.

**Proposal (AV-A2a, `proposed`).** The grammar [`artifacts/AV-A2a/grammar.ebnf`](artifacts/AV-A2a/grammar.ebnf) and its rules in [artifacts/AV-A2a.md](artifacts/AV-A2a.md#1-owner-summary-d-av-02):
- **Header and format.** Two header lines, `language ppl-1` and `capabilities ppl-core-v0`; an unknown or missing version is refused before parsing. UTF-8, at most 131,072 bytes.
- **Blocks and layout.** Every block closes with `end` plus its opening words. Indentation and line breaks carry no meaning.
- **Citations.** The owner's word is part of a citation clause (`cites`, `action cites`, `undecided cites`).
- **No implicit defaults.**
  - every single-value line is written;
  - `always` replaces `all()`;
  - groups are `every one of` / `any one of` / `none` / `undecided`;
  - a hole's type is fixed by its position.
- **Words and values.** 94 reserved words, all used by the grammar. Declared names are bare; external values are quoted. Comments start with `#`.

Open for the owner: keyword spelling (including `program scope` for the applicability block), the implicit hole type, the size and nesting limits, and the fixed clause order. **Not approved.**

### D-AV-03 — Case, prediction and binding formats

**Open for the owner: physical formats only.** File names, serialization, schema language, and whether ordering evidence is a git commit or an append-only lock record.

**Fixed by SPEC, not options** (Repair 1, F1): the logical guarantees of [SPEC.md §§ 4.4, 6.7–6.9](SPEC.md#67-prediction-commitment-stage-1). Predictions are committed before the program exists and contain nothing program-derived; a binding, made before execution, ties source, predictions, cases, program and configuration by fingerprint with deterministic mappings only; neither reaches the executor; revisions are typed and linked.

**Proposal.** Separate files: `cases.json` (executor input), `predictions.json` (stage-1 commitment) and `binding.json` (stage 2), each with a declared format version. Case inputs reuse the existing `try:ppl` scenario fields, so no new evidence model is invented. A3 specifies the formats.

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

### D-AV-11 — Owner pause on AV-A4

The owner paused AV-A4 on 2026-12-27 and confirmed the pause on 2026-12-29. While this decision is `open`, AV-A4 is `awaiting-decision`: nobody reviews, repairs, continues or accepts it. Only the owner lifts the pause, by a dated entry in the log below. The foundation plan says to decide again after its slice P3.5 and to re-plan AV-A4 against the text format (`8ec163521936752eafb27eb4dec79cf7788534ca:docs/superpowers/plans/2026-12-24-ppl-foundation/README.md`). When the pause is lifted, the entry says how the work resumes: back to review of Repair 5 as submitted (`awaiting-decision → in-review`), or back to the executor for the re-plan (`awaiting-decision → in-progress`). "Settled by AV-A4" in the table means only that the question belongs to that slice; an agent never approves it. This is separate from D-AV-08, which stays `proposed`.

## Decision log

Append dated entries. Never edit an earlier one.

- 2026-12-20: OD-1…OD-10 recorded as approved owner direction. D-AV-01…10 recorded as `proposed` or `open`. None approved.
- 2026-12-20: Planning Repair 1 (review da8ada12). D-AV-02 gates changed to `accept: AV-B1a; start: AV-B1b, AV-B1c, AV-C1` (O1); D-AV-03 renamed "Case, prediction and binding formats" with logical guarantees fixed in SPEC (F1). No status changed; nothing approved.
- 2026-12-21: AV-A5a evaluated D-AV-04 and D-AV-05 ([artifact § 9](artifacts/AV-A5a.md#9-decision-proposals)). Both are `proposed`; neither is approved. Each can be approved, changed or rejected without the other.
  - **D-AV-04 (stays `proposed`; new proposal text, for the owner).** Server actions in the existing admin dashboard, using a version-pinned package of `libs/pathway-language` built from one recorded commit, execute each program in a separate short-lived process that receives only the program, the synthetic cases and the execution configuration. pathway-service, the gateway and the database are not involved. This replaces the GraphQL operations in the earlier D-AV-04 text above as the recommendation; those remain a recorded alternative (option A), with a separate service (C) and a CLI plus static viewer (D). Known gap: no hard network block and an incomplete memory limit for the executor.
  - **D-AV-05 (`open` → `proposed`).** For the initial author trial: local only, on one prepared non-live machine, bound to loopback, off by default, under conditions P1–P7 of artifact § 6.2. Alternatives: a verified network restriction on a non-live host; waiting for verified application authentication. Any wider access needs a new owner decision and, separately, deployment authorization.
  - Gates are unchanged: D-AV-04 `start: AV-C2a`; D-AV-05 `start: AV-C2b`, `accept: AV-C5`.
- 2026-12-21: AV-A3 evaluated D-AV-03 ([artifact § 12](artifacts/AV-A3.md#12-owner-decision-d-av-03-proposed)). It stays `proposed`; not approved. Recommendation, physical formats only: separate versioned JSON files (source manifest, cases, predictions, binding, configuration, and separate revision, history and disclosure records), structure in JSON Schema, git commits as the primary evidence of order, and a history file as a readable index. Alternatives: one combined file split on import; spreadsheet, CSV or YAML; Markdown worksheet; a history file without git. The logical guarantees stay fixed by SPEC. Gate unchanged: `start: AV-B5`.
- 2026-12-21: AV-A2a proposed D-AV-02 (`open` → `proposed`; [artifact § 1](artifacts/AV-A2a.md#1-owner-summary-d-av-02)). The recommended syntax is the grammar in `artifacts/AV-A2a/grammar.ebnf`, with explicit block ends, owner-named citation clauses and no implicit defaults. The owner's open questions are listed in artifact § 1.5. Gates unchanged: `accept: AV-B1a`; `start: AV-B1b, AV-B1c, AV-C1`. Not approved.
- 2026-12-21: AV-A2b evaluated D-AV-01 ([artifact § 7.6](artifacts/AV-A2b.md#76-d-av-01-proposal-status-proposed-not-approved)). It stays `proposed`; not approved. Recommendation: native PPL lowers in process to exactly the JSON source value `compile()` accepts today (no new IR); the identity-bearing representation is that lowered value *including array order*; the source text gets its own SHA-256 fingerprint (`ppl-av-program-bytes/1`) recorded beside the result, in the source map and in AV-A3 bindings, never in a digest. Correction to the planning text: contract digest, descriptor digest and Need key exclude locations, but the compiled package does not (it holds JSON Pointer locations and a frozen contract copy), so declaration order changes the package while leaving digests and Need keys equal. Alternatives: (a) new IR, (b) source text identity-bearing, (c) canonical declaration order, (d) emit empty `cites`/`references` instead of normalization N1, (e) compiled package as the stored identity; (a), (b), (d) rejected, (c) not recommended, (e) not available. Gates unchanged: `start: AV-B2, AV-B4a`.
- 2026-12-21: AV-A4 proposed D-AV-08 ([artifact § 13](artifacts/AV-A4.md#13-d-av-08-proposal-comparison-policy-v1-status-proposed)). It stays `proposed`; not approved. Recommendation: `ppl-av-comparison-policy/1` as specified in AV-A4 § 7 — exact comparison by default, AV-A3's named scopes, six declared set-valued arrays, no tolerance, folding or normalization, verdict precedence ranks 1–7, untested NO-EXPECTATION blocks `passed`, `generated-from-actual` always invalid, measures as integer pairs with explicit per-item statuses, measure 1 fixed at the literal first execution. Alternatives D8-A…G in the artifact. Gate unchanged: `start: AV-B7`. Open owner questions: AV-A3 O1 (post-lock, pre-authoring prediction change) and measure 1 after a first execution that failed outside the author's control.
- 2026-12-22: AV-A4 Repair 1 recorded two owner rulings on D-AV-08's open questions ([artifact § Repair 1](artifacts/AV-A4.md#repair-1)). Scope is exactly these two questions. D-AV-08 itself stays `proposed`; not approved. Gate unchanged: `start: AV-B7`.
  - **Q1 (AV-A3 O1).** A prediction changed after the lock and before program authoring begins is a category B revision. The original locked prediction, the original baseline denominator and the original score are preserved. The revision is recorded separately with its chronology (`after-lock-before-authorship`). A revised prediction is never promoted to the original baseline.
  - **Q2.** When the first execution fails for reasons outside the author's control, the affected measure is not-evaluated. The failed execution and its evidence are preserved. A documented retry with identical execution inputs is permitted as a separate attempt, distinguished from the original. It never improves or replaces the recorded original result. Engine defects, infrastructure failures and host limits are not attributed to the author. Implementation: AV-A4 § R5.
  - Q1 needs a SPEC §6.10 amendment (category B row). Its exact text is in AV-A4 § R6 and is routed to the reviewer or owner for AV-PLAN reopening (EXECUTE §7.1 state G). SPEC.md is unchanged.
- 2026-12-29: Owner retired AV-B1a (owner's words: "ok yes retire it"; "yes mark it as retired in the tracker"). Meaning: branch `feat/ppl-av-b1a` stays unmerged and is kept for reference; nobody merges, repairs or builds on it. Reason: the PPL text foundation replaces the author-facing syntax that D-AV-02 proposes, so the approval AV-B1a waited on is not expected (`8ec163521936752eafb27eb4dec79cf7788534ca:docs/superpowers/plans/2026-12-24-ppl-foundation/README.md`, section "Paused work in the other PPL plans"; reasons in `docs/superpowers/records/pathway-language/foundation/effect-on-other-plans.md` at the same commit). Recorded in [TRACKER.md](TRACKER.md#current-work) as `ready → queued` behind the new start gate EXT-FOUNDATION ([DEPENDENCIES.md](DEPENDENCIES.md)). No decision status changed here: D-AV-02 stays `proposed` with its gates unchanged, and whether to mark it `superseded` is left to the owner. Nothing approved.
- 2026-12-29: Owner pause on AV-A4 recorded as D-AV-11 (`open`). The owner paused AV-A4 on 2026-12-27 until the foundation trial report. On 2026-12-29, asked "Keep AV-A4 paused?", the owner said "yep keep that paused", and then "yes please" to marking it paused in this tracker. Paused, not retired: the work is kept and may resume, re-planned against the text format (`8ec163521936752eafb27eb4dec79cf7788534ca:docs/superpowers/plans/2026-12-24-ppl-foundation/README.md`, section "Paused work in the other PPL plans": "Still paused: owner, 2026-12-29. Re-plan it against text after P3.5"; reasons in `docs/superpowers/records/pathway-language/foundation/effect-on-other-plans.md` at the same commit). [TRACKER.md](TRACKER.md#current-work): AV-A4 `in-review → awaiting-decision`. Where the work stood: Repair 5 (re-review 4 findings R10–R12, O1; candidate 04483487aebb47c345fed4caa4527755c78fd862) was submitted at aaf669d3aa7d8d337b98dbe02af13c3a3549373f and was waiting for independent re-review 5, which has not been done. D-AV-08 stays `proposed`. Nothing approved.
