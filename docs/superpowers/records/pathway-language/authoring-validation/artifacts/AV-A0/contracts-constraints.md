# AV-A0 contract extraction: constraints on native textual PPL syntax and testing workflow

Worktree: /home/claude/workspace/features/feat-ppl-authoring-validation-workstream/prism-graphql
HEAD at extraction: 14ebe59cb0b2cc0e03a51ee36e7aefc56dff102e (read-only; nothing modified).
Paths below are relative to the worktree root. Quotes are verbatim and truncated with "…".

## 0. Status of each source (matters for "accepted")

| Doc | Status line | Evidence |
|---|---|---|
| RFC | "Accepted as the project architecture on 2026-09-30 following owner review." | docs/superpowers/specs/2026-09-28-pathway-language-rfc.md:3 |
| Stage A spec | "Draft implementation specification. The architecture is accepted; this specification is not yet a completed Stage A exit" | docs/superpowers/specs/2026-09-30-pathway-language-stage-a-spec.md:3 |
| Stage A authority per RFC | "authoritative for detailed schemas … Its draft status is separate from this accepted architecture." | rfc.md:161 |
| Level-1 / Level-3 story specs | "Proposed language-definition and implementation decomposition" | level-1:5, level-3:5 |
| First-program contract | "Proposed implementation contract for the first compiler subset…"; §9 P1–P8 "user-approved 2026-10-05" | first-program-implementation-contract.md:3, :334 |
| Evidence-query contract | "Proposed design draft. **Not** accepted, not finalized syntax, not a schema" (M3 note: S1–S7 now implemented experimentally; "status remains Proposed") | evidence-query-to-predicate-contract.md:3, :5 |
| Need identity proposal | O1–O5 reviewed 2026-11-12; §1–4 implemented experimentally; "open items of section 5 and the interpretations in 7.4 are not accepted" | need-identity-proposal.md:3 |
| programs/README | "Proposed. These are proposed source syntax and hand-derived expectations" | programs/README.md:3 |
| conformance README | "Proposed, like the contract they test. They are not accepted, implemented or clinically approved" | conformance/explicit-assertion-v0/README.md:3 |

So the only "Accepted" document in the language stack is the RFC architecture; owner-approved decisions are P1–P8, D-R1-1..7, D-R7-1..4 (provisional) and D-R7-5(a).

## 1. Canonical source / textual syntax

- RFC:50 — "Use a typed, versioned JSON AST as the initial canonical source. … A textual syntax can be added as another projection of the same model."
- RFC:19 — "one canonical source model, one typed intermediate representation and one authoritative evaluator kernel. Graphical and future textual authoring share those semantics."
- Stage A §2.2, :47 — "Make a typed, versioned JSON AST the initial canonical source format. Expressions are structured trees, not executable strings."
- Stage A §2.2, :49 — "A textual syntax is a readable projection that parses into it; exact spelling is deferred to an authoring specification. Layout … cannot affect execution."
- Stage A §2.2, :47 — "Reject unknown executable properties rather than silently ignoring them."
- Stage A §2.2, :51 — "Authored references inside expressions are the only authoritative representation of an executable dependency." (P5)
- Stage A §2.2, :53–57 — `ctx.` reserved; "an unknown or unsupported context reference is a compile error." (P3)
- Stage A §10.1, :517 — "Parse and schema-validate canonical source; enforce size/depth limits."
- Stage A §12 table, :647 (row "Source and graph") — the "Declared but rejected or deferred" column lists "Textual parser, executable recursion, custom opcodes/callbacks; publication of unresolved holes". (Deferred for profile `ppl-core-v0`, not forbidden.)
- Stage A §12 table, :734 — "Minimal authoring surface | Review and change supported meaning without reading raw JSON | B-30: canonical graph/details projection…"
- First-program contract:14 — "PPL is one language, written as a typed JSON source model." (Proposed contract; describes the current subset.)
- First-program contract §6, :159 — "The compiler takes a parsed JSON value; text-level parsing, such as duplicate member names, is outside this subset"
- Level-3 L00.4.a, :197 — "Separate human authoring notation from canonical source; … explicitly defer textual parser and UI decisions not needed here."
- Level-3 L00.4.a, :203 and Level-2 :95 — out of scope: "full textual language, compiler IR or validator implementation."
- Level-1 A01, :203 — "Scope boundary: No textual editor, custom interpreter, solver or ingestion." (scope of the A01 slice only)
- Level-3 U01 heading :1653 — "Author and inspect a supported pathway without reading raw JSON"
  - U01.1.a :1659 — "produce readable graph and details showing indication, dependencies and action meaning." Acceptance :1671 — "displayed relationships round-trip to their source IDs; presentation layout changes no executable meaning; unsupported constructs are visible rather than silently dropped." Work :1667 targets PathwayCanvas/PropertiesPanel in prism-admin-dashboard. Out :1673 — "No assumption that old canvas data or edge meaning equals the new language."
  - U01.1.b :1679 — "produce selected/highlighted source element and readable diagnostic reason/severity." Acceptance :1691 — "Node, edge and field diagnostics each locate their source; stale/missing source mappings are explicitly indicated, not attached to another revision." Work :1687 — "extend beyond the canvas current node-only validationErrors shape; retain source revision identity."
- libs README:397 (capability matrix) — "Textual syntax, visual editor, serialized IR | Not supported | JSON source only. No stable IR, manifest, signing or persistence"
- libs README:1544 — "It takes an **already-parsed JSON value**. Text parsing and duplicate-member detection are outside this subset."

### Answer: does any accepted contract FORBID a textual syntax or require JSON as the author-facing format?

**No.** The accepted RFC explicitly permits it (RFC:50 "A textual syntax can be added as another projection of the same model"; RFC:19 "future textual authoring"). Stage A (draft, but authoritative for details per RFC:161) defines it as "a readable projection that parses into" the JSON AST with "exact spelling … deferred to an authoring specification" (Stage A:49), and only lists the textual parser as deferred/rejected for the initial profile `ppl-core-v0` (Stage A:647). JSON is required as the **canonical source** (RFC:50, Stage A:47), not as the author-facing format; Stage A:734 and level-3 U01 actually aim at authoring "without reading raw JSON". Constraints a textual syntax must therefore meet: it lowers to the same JSON AST (no second semantics, RFC:19), cannot carry executable meaning in layout (Stage A:49), keeps `ref` as the sole dependency form (Stage A:51/P5), keeps `ctx.` reserved (P3), must not silently drop unknown executable content (Stage A:47), and diagnostics must point at authored concepts (Stage A:589 "Diagnostics must refer to authored concepts, not only generated IR indices"). The only statements that read as "JSON only" are descriptive of the current experimental subset (first-program contract:14, :159; libs README:397, :1544) and a slice-scope boundary (level-1:203), none of them an architectural prohibition. Introducing a textual parser beyond `ppl-core-v0` would be a capability-profile change (Stage A:647; §12.1 versioning), which the AV owner decisions must cover.

## 2. Holes and preview (Stage A §2.3; FP §7)

- Stage A:63 — "A hole is well-formed draft syntax and participates in surrounding type checks; it is not a resolved clinical rule."
- Stage A:65 — "Publication rejects all unresolved holes. A hole never becomes a patient-data Need or a field a provider can fill"
- Stage A:67 — "In authored program source, a hole’s explanation (`explains`) is required, alongside its identity, expected type and location." (P6)
- Stage A:69–71 — "Normal compilation rejects every unresolved hole with `UNRESOLVED_AUTHORING_HOLE`. … Preview compilation accepts structurally valid, correctly typed holes"; "Structural errors fail both modes."
- FP §7, :172 — "`compilePreview` accepts structurally valid, correctly typed holes. Any structural diagnostic fails it"
- FP §7, :173 — "Kleene composition never removes a marker (`all(False, marked)` stays marked)."
- FP §7, :178 — "Markers are never patient uncertainty. Publication and clinical execution stay blocked whenever any hole exists."
- libs README:367 (matrix) — holes "Implemented for whole positions only … A hole inside an expression is a compile error (I1; R1 §2)".

## 3. Diagnostics (Stage A §10.4; FP §5 = P7)

- Stage A:563 — "Diagnostics include stable codes, source span or AST path, node/edge identifiers, violated contract, relevant dependency path, and a concrete repair explanation."
- Stage A:587 — "Machine comparisons use the code and location. Prose messages are explanatory only."
- Stage A:565–575 lists 11 Stage A example codes; :577–585 adds 7 first-subset codes.
- FP §5, :137 — "Each diagnostic has `code`, `location` (a JSON Pointer into the authored source, to the offending value), optional `hole` … and optional `message`."
- FP §5 table :139–151: 11 codes for authored first-program sources — SOURCE_INVALID, UNKNOWN_EXECUTABLE_PROPERTY, INVALID_DECLARATION_ID, UNDEFINED_REFERENCE, TYPE_MISMATCH, UNSUPPORTED_CONTEXT_REFERENCE, UNSUPPORTED_CONSTRUCT, CYCLIC_EXECUTION_DEPENDENCY, EXCLUSIVE_BRANCH_OVERLAP, UNSUPPORTED_PROOF_FRAGMENT, UNRESOLVED_AUTHORING_HOLE.
- FP §5, :153 — legacy EA-051a/b keep `code: null`; conformance README open item 2 (:214) "Compile diagnostic codes for cases 51a/51b are unspecified".
- Implication for textual syntax: diagnostic `location` is a JSON Pointer into the JSON source; a text surface needs a source map from text spans to those pointers (not specified anywhere; Stage A:563 allows "source span or AST path").

## 4. P1–P8 (FP §9, :334–345, user-approved 2026-10-05)

- P1 — expression spelling `{"evidenceValue": …}`.
- P2 — `all` takes zero or more Decision operands; `all()` is True; Kleene; empty `all` explicitly authored, never a default.
- P3 — `ctx.` reserved; context refs only at listed positions (capability limit), else `UNSUPPORTED_CONTEXT_REFERENCE`.
- P4 — Finding is an explicit declaration kind; urgency only as typed hole.
- P5 — authored references are the only executable dependencies; edges derived; no second edge list.
- P6 — holes require `explains`; explanation has no executable meaning.
- P7 — stable named diagnostic codes; prose not compared.
- P8 — normal rejects holes (`UNRESOLVED_AUTHORING_HOLE`, still `wellFormed: true`); preview keeps markers; structural errors fail both.
- FP:347 — "`evidenceNeed` … That rule and the field are gone from this contract".

## 5. Evidence-query contract: episode-only, Needs, materiality

- §2.4 :530 — "Exactly one of two authored forms: the `eq` form above (same-encounter), or `{"anyInEpisode": true}` (episode-only…). There is no implicit default; an omitted rule is an invalid program". Same line: "two admissible assertions from different encounters … that disagree are `Conflicting`, with no recency or last-writer precedence (D-R7-4, R7)." "(Episode-only added in R8a, 2026-12-14; R7 D-R7-1(c), provisional.)"
- §2.5 :570 — episode rule is `eq(c.episode, ctx.episode)` only; :572 "There is no implicit default."
- §2.7 :630 — "`NotConsulted` (encounter rule, episode-only form, 2.4) is neutral".
- §6.1 :1144 — "A partly authored query never reports patient uncertainty for its undefined part. A hole never becomes a Need or a provider-facing field."
- §6.2 :1150 — Need key = "(query ID, contract digest, subject, episode binding, and the encounter binding iff … same-encounter)"; "An episode-only contract (2.4) has one Need per episode: its key has no encounter member at all, never a `null` or placeholder". "The cause is **not** part of the key."
- §6.2 :1156 — "Under an episode-only contract the context encounter is not read, so an unknown encounter never defers the Need".
- §6.2 :1167 — "**Implementation status.** Mostly not implemented. Two sub-slices of I7 exist experimentally".
- §6.2 :1169 — "The core emits Needs only where backward dependency tracing shows materiality".
- Group U :1563 — "U. Episode-only admissibility (2.4, 6.2) (R7 §5, implemented in R8a; D-R7-1..4 provisional)", twin query `q.demo-eo`.
- FP §8 :274 — "G1, program-level materiality. It is unspecified which requested outputs make a query’s Need material in a program" (also G2–G8 at :275–281, unspecified/not decided).

## 6. Need identity proposal (digest exclusions)

- need-identity-proposal.md:40 — "The digest covers a projection of the compiled contract. It never covers the whole package."
- :52 — admissible.encounter digested verbatim; "The episode-only form is digested as written, so it gets a different digest from its same-encounter twin".
- :56–61 Excluded: "package namespace, query ID, subject, episode, encounter, snapshot, records, coverage, failures, evaluation clock and `mode`"; "Non-executable: `cites`, `location`s, the frozen `contract.source` copy, package `state` and `nonclinical`, `references`, `holes`, `markers`, `inspectable`, labels and headings"; "other declarations, value sets the query does not pin, and `dependencyEdges`"; the disjointness obligation; "The `experimental` tag and compiler or runtime build identity".
- :131 — "Not part of the key: snapshot IDs, evaluation revisions, causes, contributing records, gap diagnostics and acquisition attempts."
- Implication: because `location`s and source copies are excluded and the digest is over the compiled contract, two surface spellings lowering to identical compiled contracts would share a digest. Not tested; inference only.

## 7. Provider-assessment loop (TRACKER is the "sole operational status list", TRACKER.md:3; README.md:38)

- C3 — TRACKER.md:30: "| C3 | … | C2 | awaiting-human-review | preparation review (provider-assessment-loop reviews/C3.md) at `c7687f3`: ready for a human session, independent dry run 14/14; no human participant yet |". artifacts/C3.md:3 — "Status: **awaiting-human-review.** … **No human participant has taken part; there are no human observations.** Not self-accepted." C3.md:101 — "**None.** No human participant has taken part." TRACKER:78 — "Owner sequencing amendment, 2026-12-09: C4 may proceed from C2 while C3 awaits a real participant. … C3 status is unchanged." C3 is NOT done.
- R1 — TRACKER:100 accepted ("D-R1-1..7 approved"). artifacts/R1.md:323 D-R1-1: "prerequisite and exclusion **groups** as arrays …; no partially authored group or expression (E14–E16); `any`/`not` not added as authored forms; a Recommendation is not referenceable". :324 D-R1-2 "One action kind, `Education`, with verbatim non-executable `text`"; text/cite edits keep declaration identity. :325 D-R1-3 required `safety` (hole or `nonclinical-no-safety-checks@0`, output "NoChecksDeclared, never Checked"). :326 D-R1-4 "`review: "clinician_required"`, the only value"; `finalization: "NotSupported"`. :327 D-R1-5 "no recommendation-level Needs (deferred)". :328 D-R1-6 preview marking per component. :329 D-R1-7 derived edge `r → applicability`.
- R7 — TRACKER:105 "R7 … accepted (re-review at `bfb0a61`; D-R7-1..4 provisional, D-R7-5(a) approved)"). artifacts/R7.md:3 "D-R7-1..4 remain owner-approved on 2026-12-11 as recommended, **provisionally**: to be revisited after practical testing". :81–84 decision table; :94 time-based re-asking "needs the deferred clock or temporal contract"; :98 D-R7-5 option (a) approved 2026-12-13.
- R8a — TRACKER:106 "accepted ([independent re-review] at `4882a7b`…)". R8b — TRACKER:107 "accepted ([review] at `9c44f63`…; merge `9723bfe`…)".
- R9 — TRACKER:108 "accepted at `b4c36fa` (F1–F3 resolved…)". artifacts/R9.md:101 "**Yes, within this trial's bounds.** Encounter scope is a property of one query's evidence contract." :105–111 remaining blockers incl. "no encounter ordering or time (F9)", "one template, one query per program (F10)", "no clinical validation". :115–125 verification: Jest 1939/1939, "fixture validation (181 fixtures, 156 cases)".
- Note: the artifact files' own status lines are stale relative to the tracker (R8a.md:3 "ready for re-review", R8b.md:3 "in review", R9.md:3 "in review", R1.md:3 "in-review"). Tracker governs.

## 8. libs/pathway-language/README.md — episode-only discrepancy (AVC-P01: list, do not resolve)

- :34 (Current status) — "**Implemented experimentally (R8a merged; R8b in review):** episode-only admissibility … in the compiler, S3, Need identity and Need (R8a), and through the provider-assessment loop (R8b)"
- :361 — matrix is "the authoritative implementation-status table."; :47 "The capability matrix is the single detailed status table."
- :377 (matrix row) — "Episode-only admissibility | **R8a merged**: language, S3, identity and Need. **R8b in review**: origin capture, B4 steps 1/6/12/12a, B5–B7 and the runner"
- :495 (Known limitations) — "**Admissibility:** each rule recognizes exactly one authored shape. Episode-only admissibility is accepted as a contract but not implemented."

**Verdict:** :34 and :377 agree with each other (implemented experimentally via R8a; R8b part "in review"). :495 **directly contradicts** both: it says episode-only is "not implemented", and "each rule recognizes exactly one authored shape" contradicts the two encounter forms in EQ §2.4 :530. Source corroborates :34/:377 — `anyInEpisode` appears in src/compile/compile.ts, src/compile/types.ts, src/s3/types.ts, src/identity.ts. Secondary staleness: ":34 / :377 'R8b in review'" vs TRACKER:107 "R8b … accepted". Also stale: "Part 2 Limitations" :2255 "The encounter and episode checks each recognize exactly one authored rule shape" (same class of staleness as :495). Last commit touching README: 9c44f63. Also historical: merge-readiness/artifacts/M5a/pr-description.md:128 "Episode-only admissibility (contract accepted; implementation paused at R8a/R8b)".

Other requested README lines:
- :391 — "Temporal rules and recency | Not supported | No clock and no recency rule in this subset"
- :397 — "Textual syntax, visual editor, serialized IR | Not supported | JSON source only. No stable IR, manifest, signing or persistence"
- :494 — "**Language:** only the first compiler subset: `evidenceValue`, `all`, Predicates, Findings and one Education Recommendation kind. There is no `any` or `not` as an authored form, no Choice and no other action kinds."
- :497 — "**No clock:** no temporal rules or recency."
- :1544 — "It takes an **already-parsed JSON value**. Text parsing and duplicate-member detection are outside this subset."
- Headings: "## Current status" :23; "## Capability matrix" :359; "## Known limitations" :489; "## Limitations" (Part 2) :2248; "## Interpretations where the contract is silent" :2185; "## I1 compiler: interpretations where the contract is silent" :2226.
- Current-status "Not implemented" list :35–44 (Need lifecycle/obligations, program-level materiality, acquisition/conflict resolution, Recommendation-level Needs, temporal/recency, overrides, auth/persistence, clinical review/finalization, production integration); :45 C3 "awaiting a human participant".

## 9. Programs and conformance: status classification, examples format, counts

- programs/README.md:3 — "Proposed. These are proposed source syntax and hand-derived expectations". :5 GERD program "**not publishable and not clinically executable** while its holes remain." :7 "The schematic companion is nonclinical." :67 companion "is **not** an approved or proposed translation of GERD".
- Classification vocabulary actually used: "Proposed", "GERD-based" (source-cited: corpus line 85–86 with SHA-256, :49), "**Nonclinical** companion"/"schematic" (:16). The terms synthetic / illustrative / source-grounded / historical do **not** occur in programs/README.md or conformance README (grep: 0 hits for synthetic/illustrative/source-grounded; "historical" only as `HistoricalDefect` trace term at conformance README:160, :207). So no existing program-status taxonomy matching AV's four labels exists.
- Programs: 2 (`gerd-progressive-dysphagia.ppl.json`, `schematic-demo-finding.ppl.json`, :15–16); examples `PPL-01` … `PPL-08c` = 16 files (ls programs/examples).
- Examples format: each example references a base program plus `"patch"` (e.g. PPL-05a.json `"program": {"file": "../schematic-demo-finding.ppl.json", "patch": [{"op": "replace", …}]}`). check.py:58 — `"""RFC 6902 subset: `replace` only (all the examples need)."""`; all 12 patch ops across examples are `replace`. README :18 — check.py "is **not** a compiler or a language-conformance test"; :109 "Passing it does not mean a program compiles or that an expectation is correct".
- Conformance (explicit-assertion-v0): README:5 — "The expected outputs were written by hand from the contract … No evaluator produced them." Fixtures dir: 181 files = 169 `EA-*` + 12 `CAN-*`. index.json `cases` has 156 entries; `casesOutsideFixtures` 3 (156–158). README:199 — "the index maps every case 1–158 and 160"; but README:15 still says "Contract case number (1–144)" (stale, minor). README:209–215 open items: `d1` symbolic; 51a/51b codes null; CorrectRecord fulfillment deferred; §6.3 reevaluation sequence has no fixture; "Trace assertions are partial."

## 10. Constraints summary for an AV native textual syntax + testing workflow (derived, not decided)

1. Text must parse into the existing JSON AST; JSON stays canonical (RFC:50, Stage A:47–49).
2. No new semantics, no layout meaning, refs are the only dependencies, `ctx.` reserved, unknown executable content rejected (Stage A:47–57; P3, P5).
3. Holes need id/type/location/`explains`; normal vs preview modes (P6, P8).
4. Diagnostics compared by code+location (JSON Pointer) — text spans need mapping (FP §5; Stage A:563, :587).
5. Textual parser is deferred for profile `ppl-core-v0` (Stage A:647): adding one is a capability/profile decision, i.e. needs owner decision (consistent with AV D-AV-01 still proposed).
6. Authoring surface aim is "without reading raw JSON" with source round-trip and revision-safe diagnostics (Stage A:734; U01.1.a/b).
7. Test expectations today: hand-derived JSON examples with RFC 6902 `replace` patches over base programs; conformance fixtures hand-written; no clinical approval implied anywhere.
8. Must not claim: clock/recency, any/not, Choice, non-Education actions, program-level Needs, persistence, clinical approval, C3 human feedback.
