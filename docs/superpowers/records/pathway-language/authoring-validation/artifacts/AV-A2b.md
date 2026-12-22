# AV-A2b — Lowering, source-map and diagnostic specification

Executor: Claude Opus 5.5 execution session, 2026-12-21, worktree features/feat-ppl-av-a1 (not the reviewer)
Status: in-review (Repair 1 submitted 2026-12-22 for review c6298cdc; see [Repair 1](#repair-1-2026-12-22))
Branch: feat/ppl-authoring-validation-workstream
Base commit: e5627e689b7c7fbca57fece2d603156027d18954
Claim commit: cf76f4acedc5f3e3c084b1ac5046265c22b097e4
Expectations commit: 649a46917f197372e442c5c9403536431e90955a (verifier-fault predictions: 6fe9875f50a5e8f8ec5c0f4bd1c2ebf27c40ee8d)

**This is a specification.** No PPL lexer, parser or lowering exists, and none was written. The lowered JSON in this slice was written by hand from the accepted native text (AV-A2a), committed, and only then compared with the historical JSON programs and run through the existing compiler. A hand-lowering compared with a historical program is **specification evidence**. Running an internal JSON counterpart through `compile()` is **compiler evidence** about that JSON. Neither shows that a native PPL compiler exists or behaves this way.

**Contents:** [Summary](#summary) · [Given → produced](#given--produced) · [Authority](#authority-and-decisions) · [1 Facts](#1-facts-verified-in-the-implementation) · [2 Lowering model](#2-lowering-model) · [3 Lowering table](#3-lowering-table-every-production) · [4 Normal and preview](#4-normal-and-preview-compilation) · [5 Source map](#5-source-positions-and-the-source-map) · [6 Diagnostics](#6-diagnostic-model) · [7 Identity](#7-identity-and-fingerprints) · [8 Equivalence for B4](#8-semantic-equivalence-contract-for-av-b4) · [9 Worked lowerings](#9-worked-lowerings-and-results) · [10 Evidence](#10-claims-acceptance-and-verification) · [Appendix](#appendix-verifier-sources)

## Summary

- **Target.** A native program lowers to exactly one JSON value of the form `compile()` already accepts (`compile.ts:713`). Normal and preview compilation are the existing `compile` / `compilePreview` on that value. Nothing new is added to the compiler input or the compiler.
- **Lowering is total and local.** Each of the 41 syntax productions has one row in section 3 (coverage checked mechanically against `grammar.ebnf`). Lowering adds only what the position fixes: declaration `kind`, hole `type`, the fixed JSON spellings of fixed phrases, and three structural values (`quote: {}` for a reference with no quoted lines, `nodes: []` for no declarations, the `{hole: …}` wrapper). It adds no clinical content and no default.
- **Order is kept.** Declarations lower into `nodes` in source order, references into `references` in source order, and every list keeps the author's order and duplicates. This matters: the compiled package and execution traces contain JSON Pointers such as `/nodes/2`, so declaration order is visible in them (IE10). Digests and Need keys are not affected by it.
- **Positions.** The AV-A2a §5.6 convention is confirmed without change: 1-based lines and Unicode scalar-value columns, tab = 1 column, BOM = no column, lines end at LF or CRLF, a span runs from its first to its last character (inclusive). Section 5.3 adds what §5.6 left open: the end-of-file point, encoding-error positions and the UTF-16 conversion for editors. No incompatibility with AV-B1a was found.
- **Source map.** One entry per JSON Pointer of the lowered value, each with a span and an origin (`authored`, `fixed` or `synthesized`). A compiler diagnostic whose pointer has no entry is reported at its enclosing declaration-level block and flagged `unmapped` (R-SEM-5).
- **Diagnostics.** Native lexical and parse diagnostics use their own `PPL-` codes. Compiler diagnostics keep their code, pointer and hole unchanged and gain a span. B4 compares code, pointer and hole, never messages or spans.
- **Identity.** No digest takes source text, layout or locations. But the **compiled package is not location-free**: it holds JSON Pointer locations and a verbatim copy of each contract. Rationale, source status, package state and `nonclinical` never reach the compiled package. Each identity's projection is in section 7.2.
- **Results (all as predicted, first run).** Schematic: hand-lowered value RFC 8785-equal to `programs/schematic-demo-finding.ppl.json`; compiled packages equal; Need key equal. GERD: equal source; the three `UNRESOLVED_AUTHORING_HOLE` diagnostics map to the three `undecided … end undecided` spans. 9/9 fragments, 7/7 boundaries, 19/19 identity effects, 5/5 compiler-side negative controls; 90/90 span entries, 3/3 diagnostic mappings, 3/3 fallbacks, 7/7 position variants, 2/2 span negative controls; coverage 41/41; verifier faults 7/7.
- **D-AV-01** stays `proposed`. The recommendation is the original proposal, corrected: the identity-bearing representation is the lowered JSON *including declaration order*, and the compiled package is identical for equal lowered JSON, not for equal meaning (section 7.6).

## Given → produced

| Given (authorized inputs) | Produced (authorized outputs) |
|---|---|
| Repository at `e5627e68`; accepted AV-A0, AV-A1, AV-A2a (with Repair 1 and its re-review) | `artifacts/AV-A2b.md` (this file) |
| `compile/compile.ts`, `compile/types.ts`, `identity.ts`, `assessment.ts`, `execute/execute.ts`; their tests; `need-identity-proposal.md` | `artifacts/AV-A2b/`: `schematic.lowered.json`, `gerd.lowered.json`, `fragments.json`, `expectations.json`, `expectations-faults.json` |
| `programs/` (both programs and PPL-01…08c); AV-A2a `grammar.ebnf` and the nine native examples; AV-A1 JSON counterparts | D-AV-01: appended decision-log entry (row unchanged, still `proposed`); AV-A2b tracker row and history |

Not produced, by exclusion: lexer, parser or lowering code; any change to the compiler, its input format or its diagnostic codes; any edit to AV-A2a or AV-B1a.

## Authority and decisions

- **Relied on:** OD-4 (an internal structured representation may remain), OD-6 (semantics preserved); R-SEM-1, R-SEM-2, R-SEM-5, R-SEM-8; AV-A2a (accepted grammar and positions §5.6); AV-A3 (accepted; its `ppl-av-program-bytes/1` source fingerprint).
- **Proposed here:** D-AV-01, revised recommendation (section 7.6), status `proposed`, gates unchanged (`start: AV-B2, AV-B4a`). Not approved.
- **Not settled here:** D-AV-02 (syntax) stays `proposed`; nothing in this slice depends on its spelling, only on the accepted grammar's structure.
- **No awaiting-decision stop was needed.** Every production lowers to JSON the compiler already accepts with the meaning the native construct has (sections 3 and 9). The things the compiler accepts that native text cannot write (AV-A2a §13, V-1 to V-9) are handled by the equivalence rule (section 8), not by new semantics.

## 1. Facts verified in the implementation

All line numbers are at the claim base and were read for this slice.

| # | Fact | Where |
|---|---|---|
| F1 | The compiler takes an already-parsed JSON value; top-level members are `ppl`, `package`, `applicability`, `nodes` (required) and `references`, `valueSets` (optional) | `compile.ts:5, 713` |
| F2 | Diagnostics are `{code, location, hole?, message}`; `location` is an RFC 6901 pointer built by `at()`, which escapes `~` as `~0` and `/` as `~1` | `types.ts:24-30`; `compile.ts:63-64` |
| F3 | Diagnostics are sorted by location, then code, then hole, by Unicode code point (`compareCodePoints`, not UTF-16 code units) | `compile.ts:990-991`; `s1/resolve.ts:50-58` |
| F4 | Normal compilation reports each hole as `UNRESOLVED_AUTHORING_HOLE` at the hole's pointer (the inner `hole` member) and only when there is no structural diagnostic | `compile.ts:1066-1080, 179, 997-999` |
| F5 | Preview returns `PreviewPackage` with `publication: 'Blocked'`, markers and inspectable attributes; structural failures are identical in both modes | `compile.ts:1090-1107, 997-999` |
| F6 | The compiled program keeps `packageId`, versions, `applicabilityId`, declarations, references, value sets, edges and holes. It drops `sourceStatus`, package `state`, `nonclinical` and every `rationale` (validated only) | `compile.ts:974-986, 717-731, 857` |
| F7 | Every compiled declaration, criterion, expression, group, hole and reference carries a `location` pointer; each contract keeps `source`, a frozen verbatim copy of the authored contract | `types.ts:33-38, 45-58, 66-67`; `compile.ts:496` |
| F8 | Compiled declarations are in topological order with ties by ID; references are sorted by ID; edges by reader then read | `compile.ts:961-973, 982` |
| F9 | Execution traces name their source by the same pointers (`${d.location}/expr`, `/status`, `/contract`, `/indication`, …) | `execute/execute.ts:202-314, 361-468` |
| F10 | Absent `cites` and `cites: []` give the same compiled `[]`; absent `references`/`valueSets` and `[]`/`{}` give the same compiled program | `compile.ts:144-145, 738, 790-792` |
| F11 | A hole's type is checked against its position; the type is supplied by the position | `compile.ts:162-181, 861, 880, 318, 638, 652, 929` |
| F12 | A Recommendation's binding to the applicability is a synthesized dependency edge located at its `indication` pointer | `compile.ts:909-915` |
| F13 | Contract digest projection: scheme, language and profile versions, declaration kind/subject/output, policy, record type, **sorted** sources, value set `{id, deduplicated sorted expansion, sorted covered systems}`, correction authority, episode and encounter rules, **sorted** assertion kinds, both criteria. Excludes package ID, query ID, cites, locations, `source`, other declarations | `identity.ts:94-129` |
| F14 | Need key: `{query: {package, id}, contractDigest, subject, episode, encounter}`; `encounter` is absent for an episode-only contract; a contract with any hole gives `noContractIdentity` | `identity.ts:36-56, 199-219` |
| F15 | Descriptor digest projection: scheme, prompt, answer type, answers; never the location or owning query | `assessment.ts:303-306` |
| F16 | The assessment is validated against the contract's value set (exactly one code) and admissibility (ClinicianDocumented), and refused for a whole-contract hole; a criterion-holed contract is checked normally | `compile.ts:572-584, 884-889` |

## 2. Lowering model

### 2.1 What lowering is

`lower(tree) → { value, sourceMap }`. `tree` is the derivation of a text that passed phases E, V, L, G and N of AV-A2a §6.1. `value` is a JSON value (plain objects, arrays, strings, finite numbers, booleans; no `null`, no `undefined`). It is handed to `compile` or `compilePreview` **in process**, never serialized and re-parsed by the compiler path. Lowering never fails: every rejection is either before it (E–N) or after it (the compiler).

### 2.2 General rules (apply to every row of section 3)

1. **Ownership.** Each JSON member is produced by exactly one production occurrence (its *owner*). A declaration owns its `id`, `kind`, `cites` and `rationale`; a hole owns its `id`, `type`, `explains` and `cites`; an action owns its `cites` (AV-A2a §10).
2. **Values from tokens.**
   - `NAME` → the string spelled exactly (no case folding, no normalization).
   - `STRING` → its value: the characters between the quotes, with `\"` → `"`, `\\` → `\`, `\n` → U+000A, `\t` → U+0009, `\u{H…}` → that scalar value. Nothing is trimmed or normalized (AV-A2a §5.3).
   - `text` → the exact concatenation of its STRING values; `+` inserts nothing.
   - `INTEGER` → a JSON number with that decimal value where a number is required (`lines`); its exact token spelling where a string key is required (`quote`). Both are exact: at most 15 digits (L9).
3. **Fixed phrases and fixed names** lower to the one JSON value the compiler accepts at that position (row by row in section 3). Their origin is `fixed`: written by the author, with one legal value.
4. **Synthesized values** are only: a declaration's `kind` (from its opening words), a hole's `type` (from its position, F11), the `{hole: …}` wrapper, `kind: "EvidenceReference"` on a reference, the inner structure of a fixed phrase (for example `field: ["c", "episode"]`), `quote: {}` for a reference with no `quote line`, and `nodes: []` for a program with no declaration. Each is the only value the compiler accepts there; none is a clinical default.
5. **Optional clauses.** An optional clause that is absent produces **no member**. An optional clause is never lowered to an empty value. Specifically: no `cites` clause → no `cites` member; no `rationale` → no `rationale`; no `heading`/`urgency` → no member; no `nonclinical` → no member (never `false`); no `source status` → no `sourceStatus`; no reference → no `references` member; no value set → no `valueSets` member; no `provider assessment` → no `assessment`.
6. **Explicitly empty is written, and lowers to empty.** `none` (groups) → `[]`; `always` → `{"all": []}`; `assertion kind is none` → `{"in": []}`; `no codes` → `"expansion": []`; `no code systems` → `"coveredSystems": []`.
7. **Order.** Every list keeps source order: declarations (`nodes`), references, value-set codes and covered systems, sources, assertion kinds, `all` operands, group members, citations. JSON object member order carries no meaning (comparisons use RFC 8785, and the compiler sorts everything it emits by pointer or ID, F3, F8).
8. **Duplicates** are kept exactly as written, and the compiler decides (duplicate sources: `SOURCE_INVALID`; duplicate citations, kinds or codes: accepted, F13 deduplicates for the digest). The two duplicates JSON cannot carry (value-set IDs and quote line numbers, which become object keys) are refused natively before lowering (N2, N3).
9. **Identifiers are preserved byte-for-byte** (package, declaration, reference, value-set and hole IDs). Lowering never renames, prefixes or deduplicates.

## 3. Lowering table: every production

Notation: `⟦x⟧` is the lowering of `x`; `‹N›` the value of NAME token `N`; `«s»` the value of a STRING or text; `#i` the 0-based position among siblings. "Span" names the source-map span of the produced pointer(s) (section 5.6). "Diag." lists compiler diagnostics reachable from native text at those pointers. Every row: identifiers preserved (rule 9), order kept (rule 7), no default (rules 5–6).

<!-- lowering-table:start -->
| ID | Production | Required source | Produces (pointer → value) | Optional / empty / omitted | Ordering, duplicates | Synthesized | Span | Diag. |
|---|---|---|---|---|---|---|---|---|
| L01 | `program` | header, package, program scope; references, value sets, declarations optional | `""` → `{ppl, package, references?, valueSets?, applicability, nodes}` | `references` only if ≥ 1 reference; `valueSets` only if ≥ 1 value set; `nodes` always (`[]` if none) | `nodes[#i]` = i-th declaration; `references[#i]` = i-th reference | `nodes: []` when no declaration | whole program: first to last token; `/nodes`, `/references`, `/valueSets`: first to last member (owner span when empty) | none at `""` from native text |
| L02 | `header` | `language ppl-1`, `capabilities ppl-core-v0` | `/ppl` → `{languageVersion: "ppl-1", capabilityProfileVersion: "ppl-core-v0", sourceStatus?}` | — | — | — | `/ppl`: `language` … end of source-status (or `ppl-core-v0`); each version: its fixed-name token | none (V rules reject other versions before lowering) |
| L03 | `source-status` | `source status` text | `/ppl/sourceStatus` → `«text»` | absent → no member | — | — | the text | none |
| L04 | `package` | `package` NAME, `state` STRING | `/package` → `{id: ‹NAME›, state: «STRING», nonclinical?}` | `state ""` lowers to `""` (accepted, any string) | — | — | block; `id`: NAME; `state`: STRING | none (NAME is never blank) |
| L05 | `nonclinical` | `yes` or `no` | `/package/nonclinical` → `true` / `false` | absent → no member (not `false`) | — | — | the `yes`/`no` token | none |
| L06 | `reference` | NAME, `file` STRING, `sha256` STRING, `lines` INT `to` INT | `/references/#i` → `{id, kind: "EvidenceReference", file, sha256, lines: [n1, n2], quote: {…}}` | no `quote line` → `quote: {}` (the member is required, F1) | source order | `kind`; `quote: {}` | block; `kind`: the word `reference`; `lines`: `INT to INT`; `lines/0`, `lines/1`: each INTEGER | `SOURCE_INVALID` at `/file` (blank), `/sha256` (not 64 lower hex), `/lines` (reversed); `INVALID_DECLARATION_ID` at `/id` (duplicate, `ctx.`) |
| L07 | `quoted-line` | `quote line` INTEGER text | `/references/#i/quote/‹INT›` → `«text»` (key = INTEGER spelling) | — | key order irrelevant; a repeated line number is N3, before lowering | — | the whole clause (it produces key and value) | `SOURCE_INVALID` at `/references/#i/quote` (line outside the range) |
| L08 | `value-set` | NAME, covered-systems, codes | `/valueSets/‹NAME›` → `{expansion, coveredSystems}` | — | a repeated value-set NAME is N2, before lowering | — | the whole block (it produces key and value) | `SOURCE_INVALID` at `/valueSets/‹NAME›` (code in an uncovered system, blank code or system) |
| L09 | `covered-systems` | `no code systems` or `code systems` string-list | `/valueSets/‹N›/coveredSystems` → `[]` or `[«s», …]` | `no code systems` → `[]` | source order, duplicates kept | — | the string-list (the phrase for `[]`) | via L08 |
| L10 | `codes` | `no codes` or `codes` code (`,` code)* | `/valueSets/‹N›/expansion` → `[]` or `[⟦code⟧, …]` | `no codes` → `[]` | source order, duplicates kept | — | first to last code (the phrase for `[]`) | via L08 |
| L11 | `code` | STRING `from` STRING | `/expansion/#i` → `{system: «second», code: «first»}` | — | — | — | the clause; `code`: first STRING; `system`: second STRING | via L08 |
| L12 | `program-scope` | NAME, `holds when` condition or hole | `/applicability` → `{id: ‹NAME›, kind: "Predicate", expr: ⟦condition⟧ or ⟦hole⟧, cites?, rationale?}` | cites, rationale optional (rule 5) | — | `kind` | block; `kind`: `program scope`; `expr`: the condition or hole | `INVALID_DECLARATION_ID` at `/id`; via L32, L35 |
| L13 | `declaration` | one of four forms | no value of its own: selects L14, L21, L22 or L25 and places the result at `/nodes/#i` | — | `#i` = position among declarations | — | the chosen block | — |
| L14 | `evidence-query` | NAME, `subject patient`, `result yes, no or unresolved`, contract (+ assessment) or `contract` hole | `/nodes/#i` → `{id, kind: "EvidenceQuery", subject: "patient", output: "Evidence<Boolean>", contract: ⟦contract⟧ or ⟦hole⟧, assessment?, cites?, rationale?}` | assessment only after an explicit contract (G29) | — | `kind` | block; `kind`: `evidence query`; `subject`/`output`: their phrases; `contract`: the contract or hole | `INVALID_DECLARATION_ID` at `/id`; via L15, L20 |
| L15 | `contract` | the nine clauses in order | `/contract` → `{retrieve: {type: "demo-model/DemoAssessment@0.1", sources: ⟦string-list⟧, valueSet: ‹NAME›}, corrections: {authority: "demo-policy/same-source-amend@1"}, admissible: ⟦admission⟧, policy: "explicit-assertion-v0", establishes: ⟦criterion⟧, refutes: ⟦criterion⟧, obligations: [{disjoint: ["establishes", "refutes"]}]}` | either criterion may be a hole (then the compiled kind is `explicit-assertion-v0-incomplete`) | sources in order, duplicates kept | `retrieve` grouping; `corrections` object; `obligations` structure | `records` … `overlap`; `retrieve`: `records` … value-set NAME; `type`, `authority`, `policy`: their fixed-name tokens; `valueSet`: NAME; `obligations` and all below: the overlap phrase | `SOURCE_INVALID` at `/retrieve/sources` (blank or repeated); `UNDEFINED_REFERENCE` at `/retrieve/valueSet`; `EXCLUSIVE_BRANCH_OVERLAP` at `/obligations/0` |
| L16 | `admission` | episode phrase, encounter-rule, `assertion kind is` (`none` or kinds), `end admit` | `/admissible` → `{episode: {eq: [{field: ["c", "episode"]}, {ref: "ctx.episode"}]}, encounter: ⟦encounter-rule⟧, assertionKind: {in: [...]}}` | `is none` → `{in: []}` | kinds in order, duplicates kept | the `eq`/`field`/`ref` structure | `admit` … `end admit`; `episode` and below: its phrase; `assertionKind`: the clause; `in`: the kind list (the word `none` for `[]`) | none reachable (all three rules always written) |
| L17 | `encounter-rule` | one of two phrases | `/admissible/encounter` → `{eq: [{field: ["c", "encounter"]}, {ref: "ctx.encounter"}]}` or `{anyInEpisode: true}` | — | — | the whole value | the phrase | none |
| L18 | `kind` | `ClinicianDocumented` or `PatientReport` | `/assertionKind/in/#i` → that string | — | — | — | the token | none |
| L19 | `criterion` | `assertion is` X or hole | `{eq: [{field: ["c", "assertion"]}, {enum: "AssertionValue.X"}]}` or ⟦hole⟧ (type `Decision`) | — | — | `field`, the `AssertionValue.` prefix | the criterion; `eq/0` and below: `assertion is`; `eq/1/enum`: the X token | via L35; overlap via L15 |
| L20 | `assessment` | `prompt` text, three fixed lines, `end provider assessment` | `/nodes/#i/assessment` → `{prompt: «text», answerType: "ReportedAssertion", answers: {affirmed: {enum: "AssertionValue.Affirmed"}, denied: {enum: "AssertionValue.Denied"}}}` | absent → no member | — | `answers` structure | block; `prompt`: the text; `answerType`: its token; `answers/affirmed`, `answers/denied` and below: their lines | `SOURCE_INVALID` at `/assessment/prompt` (blank); `UNSUPPORTED_CONSTRUCT` at `/assessment` (value set without exactly one code, ClinicianDocumented not admitted) |
| L21 | `predicate` | NAME, `holds when` evidence-condition | `/nodes/#i` → `{id, kind: "Predicate", expr: ⟦evidence-condition⟧, cites?, rationale?}` | — | — | `kind` | block; `kind`: `predicate`; `expr`: the condition | via L34 |
| L22 | `finding` | NAME, `status when` condition, `label` text | `/nodes/#i` → `{id, kind: "Finding", status, label, heading?, urgency?, cites?, rationale?}` | heading, urgency optional (rule 5) | — | `kind` | block; `label`: text | via L32 |
| L23 | `heading` | `heading` text | `/heading` → `«text»` | absent → no member (compiled `heading: null`) | — | — | the text | none |
| L24 | `urgency` | `urgency` hole | `/urgency` → ⟦hole⟧ (type `UrgencyRequirement`) | absent → no member | — | — | the hole | via L35 |
| L25 | `recommendation` | NAME, action, indication, prerequisites, exclusions, safety, `review clinician_required` | `/nodes/#i` → `{id, kind: "Recommendation", action, indication, prerequisites, exclusions, safety, review: "clinician_required", cites?, rationale?}` | every member required | — | `kind` | block; `review`: its token | via L26–L31 |
| L26 | `action` | `action Education`, `text` text, `end action` | `/action` → `{kind: "Education", text: «text», cites?}` | action cites optional | — | — | `action` … `end action`; `kind`: `Education`; `text`: the text | `SOURCE_INVALID` at `/action/text` (blank) |
| L27 | `action-cites` | `action cites` name-list | `/action/cites` → `[‹N›, …]` | absent → no member | order and duplicates kept | — | the name-list; `/cites/#i`: each NAME | `UNDEFINED_REFERENCE` at `/action/cites/#i` |
| L28 | `indication` | `indicated in program scope when` condition or hole | `/indication` → ⟦condition⟧ or ⟦hole⟧ (type `Decision`) | — | — | — (the compiler adds the applicability edge at this pointer, F12) | the condition or hole | via L32, L35 |
| L29 | `prerequisites` | `none`, `every one of` condition-list, or hole | `/prerequisites` → `[]`, `[⟦c⟧, …]` or ⟦hole⟧ (type `Decision`) | `none` → `[]` | members in order | — | `none`, the list, or the hole | via L32, L35 |
| L30 | `exclusions` | `none`, `any one of` condition-list, or hole | `/exclusions` → as L29 | `none` → `[]` | members in order | — | as L29 | via L32, L35 |
| L31 | `safety` | `policy nonclinical-no-safety-checks@0` or hole | `/safety` → `{policy: "nonclinical-no-safety-checks@0"}` or ⟦hole⟧ (type `SafetyRequirement`) | — | — | `{policy}` object | `policy …` clause; `policy` member: its token; or the hole | via L35 |
| L32 | `condition` | NAME, `always`, or `all(` list `)` | `{ref: ‹N›}`, `{all: []}`, or `{all: [⟦c⟧, …]}` | `always` is the only empty conjunction | operands in order; nesting kept (`all(x)` ≠ `x`) | — | NAME token; `always`; `all(` … `)`; `/ref` and `/all`: same as the expression | `UNDEFINED_REFERENCE`, `UNSUPPORTED_CONTEXT_REFERENCE`, `UNSUPPORTED_CONSTRUCT` (Finding/Recommendation named) at `/ref`; `TYPE_MISMATCH` at the operand (a query named); `CYCLIC_EXECUTION_DEPENDENCY` at `/ref` |
| L33 | `condition-list` | condition (`,` condition)* | the array of ⟦condition⟧ in order | at least one (empty is `none`) | order, duplicates kept | — | first to last condition | via L32 |
| L34 | `evidence-condition` | as L32, plus `evidence value of` NAME | as L32, plus `{evidenceValue: {ref: ‹N›}}` | — | as L32 | — | as L32; `evidence value of N`; `/evidenceValue` and `/evidenceValue/ref`: the NAME | as L32; `TYPE_MISMATCH` at `/evidenceValue` (not a query) |
| L35 | `hole` | `undecided` NAME, `explains` text, `end undecided` | `{hole: {id: ‹N›, type: T(position), explains: «text», cites?}}`; T = `Decision` (scope, criterion, indication, groups), `EvidenceSelectionContract<Boolean>` (contract), `UrgencyRequirement`, `SafetyRequirement` | undecided cites optional | — | wrapper and `type` | `undecided` … `end undecided` for the wrapper, `/hole` and `/hole/type`; `/hole/id`: NAME; `/hole/explains`: the text | `UNRESOLVED_AUTHORING_HOLE` at `/hole` (normal); `INVALID_DECLARATION_ID` at `/hole/id` (repeated); `SOURCE_INVALID` at `/hole/explains` (blank) |
| L36 | `undecided-cites` | `undecided cites` name-list | `/hole/cites` → `[‹N›, …]` | absent → no member | order, duplicates kept | — | the name-list | `UNDEFINED_REFERENCE` at `/hole/cites/#i` |
| L37 | `cites` | `cites` name-list | the owner's `/cites` → `[‹N›, …]` | absent → no member | order, duplicates kept | — | the name-list; `#i`: each NAME | `UNDEFINED_REFERENCE` at `/cites/#i` |
| L38 | `rationale` | `rationale` text | the owner's `/rationale` → `«text»` | absent → no member | — | — | the text | none (the compiler only checks it is a string) |
| L39 | `name-list` | NAME (`,` NAME)* | array of names | non-empty | order, duplicates kept | — | first to last NAME | via owner |
| L40 | `string-list` | STRING (`,` STRING)* | array of string values | non-empty | order, duplicates kept | — | first to last STRING; `#i`: each STRING | via owner |
| L41 | `text` | STRING (`+` STRING)* | one string, the exact concatenation | — | parts in order | — | first STRING to last STRING (comments and line breaks between parts included) | via owner |
<!-- lowering-table:end -->

**Lexical classes** (no production of their own in SYNTAX): `NAME`, `INTEGER`, `STRING`, `ESCAPE`, `HEX`, `VISIBLE` produce values only as rule 2.2.2 says. `WHITESPACE`, `COMMENT` and `PUNCTUATION` produce nothing and never reach the lowered value (they move spans only). Reserved words and fixed names produce only through the rows that contain them.

**The explicit topics the prompt lists, by row:** header and version L02–L03; package and declaration identity L04, L06, L12, L14, L21, L22, L25, L35; program applicability L12; evidence queries and admissibility L14–L19; both encounter-scope forms L17 (and FR2, FR3); assertion criteria L19; provider assessments L20; value sets and references L06–L11, L15 (`valueSet`), L27, L36, L37; predicates and Findings L21–L24, L32–L34; Education Recommendations L25–L31; prerequisites and exclusions L29–L30; safety policy L31; authoring holes L35 (all seven positions); normal and preview section 4.

## 4. Normal and preview compilation

- **The mode is not in the file.** The caller asks for `normal` or `preview` (AV-A2a §16). Lowering is the same in both modes and does not look at the mode.
- **Native entry points (B2)** call the existing functions unchanged: `normal → compile(value)`, `preview → compilePreview(value)`. They return the existing result object unchanged, plus, beside it, `sourceMap`, `sourceFingerprint` and the re-located diagnostics (section 6). Nothing is added inside the result or the package.
- **Holes produce the existing results unchanged.** Normal: `CompileFailure`, `wellFormed: true`, one `UNRESOLVED_AUTHORING_HOLE` per hole at the hole pointer (F4; observed CP3). Preview: `PreviewPackage`, `publication: 'Blocked'`, markers (F5; observed CP4). A holed program is never reported compiled, publishable or passing (R-SEM-8).
- **The two contract forms stay distinct.** A criterion hole lowers to `establishes`/`refutes` = `{hole}` inside an explicit contract; preview accepts an assessment on it (BD6), and the query has no contract identity (BD1). A whole-contract hole lowers to `contract: {hole}`; it cannot be written with an assessment (G29) and the JSON equivalent is refused in both modes (BD7).
- **Native phases precede the compiler.** If E, V, L, G or N fails, neither `compile` nor `compilePreview` is called, in either mode, and the result is a native failure (section 6.2).

## 5. Source positions and the source map

### 5.1 Source file identity

- A native compilation reads **one file** (AV-A2a §3). Its identity is its **fingerprint**: `{"scheme": "ppl-av-program-bytes/1", "sha256": <hex>}`, SHA-256 of the exact bytes as read, BOM and line endings included (AV-A3 §2, `ppl-av-program-bytes/1`). Example A: `d48573d3b22cb54dfd25f608748fbca0e2280a611909859c9c52491827a421d4`; example B: `23881ad8aca4279d64858816c71e45fcef12d5545769ea39874ad4134851ce90` (`sha256sum`, section 10.4).
- Every span also carries `file`, the **display name** the caller supplied (for example the path relative to the repository root). The name is for people; the fingerprint is the identity. Two spans with equal names but different fingerprints belong to different sources.

### 5.2 Positions (confirms AV-A2a §5.6)

> **Repair 1 (2026-12-22, review c6298cdc F1).** P1–P6 stand for **tokens and authored-construct spans**. For **diagnostics**, P4's "never on whitespace or a comment", P7 and P8 are superseded by [Repair 1 § R1.2–R1.4](#repair-1-2026-12-22): a diagnostic location is a character span, a point (insertion, end of file or invalid bytes) or file-level, told apart by an explicit `kind`, never by start = end. The UTF-16 conversion below is replaced by R1.4 (offset-based, lone CR as editors see it). The text below is kept as submitted.

| Rule | Statement |
|---|---|
| P1 | The file is decoded from UTF-8 (E2). One leading U+FEFF is removed before positions are counted; it occupies no line and no column. |
| P2 | Lines are numbered from 1. A line ends at LF (U+000A) or at CRLF (U+000D U+000A); the terminator belongs to no column. No other character ends a line (U+2028, U+0085, VT, FF and a lone CR are characters, and are rejected by L1–L3 where they appear). |
| P3 | Columns are numbered from 1, counting **Unicode scalar values** from the line start. A tab is one column. A supplementary character (above U+FFFF) is one column. |
| P4 | A **span** is `{file, start: {line, column}, end: {line, column}}`, from the first character of its first token to the **last character of its last token, inclusive**. A span never starts or ends on whitespace, a comment or a line terminator. |
| P5 | A span may cross lines (a block, a `text` joined with `+`). Everything between its start and end, including comments and line breaks, is inside it. |
| P6 | A STRING token's span runs from its opening quote to its closing quote, whatever escapes it contains. Positions inside a string's *value* are never mapped; a diagnostic about a value points at the token(s) that spell it. |
| P7 | **End of file** (for a grammar error that needs one more token): the point just after the last character, as `{start: X, end: X, point: true}`, where X is the line and column the next character would have. This is the only zero-width form. |
| P8 | **Encoding and size errors** (E1, E2): E1 is reported at the point 1:1 (`point: true`); E2 at the position the first invalid byte would occupy as a character (one column wide), computed over the valid text before it. |

**Why scalar values, not UTF-16 units.** Scalar values are what UTF-8 text decodes to, and are the same in every language and editor that decodes text properly. UTF-16 units are a property of one in-memory representation (JavaScript, the Monaco editor) and count one character as two for 2,048 × 512 code points. Spans are stored once, in scalar values, and converted for display:

- `utf16Column(line, c) = 1 + Σ (scalar > U+FFFF ? 2 : 1)` over the line's first `c − 1` scalars;
- an inclusive end column `c` in UTF-16 is `utf16Column(line, c) + (scalar c > U+FFFF ? 1 : 0)`;
- an exclusive end (LSP, Monaco `endColumn`) is the inclusive end + 1, in either unit.

Worked: W4 puts U+1F600 into the label of example A. The span is `57:9-57:72` in scalar values; its inclusive UTF-16 end column is 73 (observed, section 9.5).

**Compatibility with AV-B1a.** P1–P6 are exactly AV-A2a §5.6 ("lines from 1, LF or CRLF, scalar-value columns, tab one, BOM no column, first character to last"). P7 and P8 are additions for positions §5.6 did not cover; they change no token span. **No incompatibility to flag.** Two points for B1a's reviewer to confirm against B1a's implementation (not edited here): that a lone CR is *not* treated as a line end when computing the position of the L2 diagnostic, and that the inclusive end is the last character of the token (not one past it).

### 5.3 The source map

```text
SourceMap = {
  format: "ppl-av-source-map/1",
  file:   { name: string, fingerprint: { scheme: "ppl-av-program-bytes/1", sha256: string } },
  entries: { [pointer: string]: { span: Span, origin: "authored" | "fixed" | "synthesized", production: string } }
}
```

- **Total.** There is exactly one entry for every JSON Pointer of the lowered value: the root `""`, every object member and every array element, at every depth. Pointers are spelled as the compiler spells them (`at()`, F2): `demo-vs/item-x@1` becomes `/valueSets/demo-vs~1item-x@1`. Object keys have no pointer of their own; a keyed member (`/valueSets/<id>`, `/references/i/quote/<line>`) maps to the whole production that produced both key and value (L07, L08).
- **Production** names the owning production (`L01`…`L41`), so a printer can say "in the evidence query" without parsing pointers.
- **Not serialized into anything that carries identity.** The map sits beside the compile result, never inside the package or any digest input.

### 5.4 Which span an entry gets

1. **Value from tokens** (`authored`, or `fixed` for a fixed name): the tokens that spell the value, first to last. Example: `/nodes/0/contract/retrieve/valueSet` → `demo-vs/item-x@1` at 33:24–33:39, not the whole `concept in value set …` clause.
2. **Value fixed by a phrase without a value token** (`fixed`): the phrase. Example: `/nodes/0/subject` → `subject patient` 29:3–29:17; `/applicability/expr` (`{all: []}`) → `always` 22:14–22:19.
3. **Containers** (objects, arrays) produced by a production occurrence: that occurrence's span. Example: `/nodes/0` → 28:1–49:18 (`evidence query` … `end evidence query`); `/nodes/0/contract/admissible` → `admit` … `end admit`.
4. **Synthesized members and inner structure** (`synthesized`): the smallest production occurrence that implies them. Examples: `/nodes/0/kind` → the opening words `evidence query`; `/nodes/0/contract/admissible/episode/eq/1/ref` (`"ctx.episode"`) → the phrase `same episode as this evaluation`; `/applicability/expr/hole/type` → the hole `undecided … end undecided`; `/nodes/0/contract/obligations/0/disjoint/1` → the overlap phrase.
5. **Several pointers, one construct.** All pointers produced by one construct get the same span (for example a hole's wrapper and its inner `hole` object; every pointer below an admission phrase). That is intended: a diagnostic on any of them points at the construct.
6. **Empty synthesized containers** (`quote: {}`, `nodes: []`): their owner's span (the reference block, the program).

### 5.5 Missing members, parents and containers

- **A missing member** has no pointer; the compiler reports it at its container (`members()`, `compile.ts:135-139`). Lowering never omits a required member, so from native text such a diagnostic is unreachable. If one occurs, it maps through the container's entry like any other.
- **A diagnostic on a parent or container** maps to the container's span (rule 5.4.3), never to one child.
- **One pointer, several meanings.** `/nodes/i/indication` is both the authored indication and the location of the compiler's synthesized applicability edge (F12). It maps to the authored indication; the edge is explained in the printer's message, not by a second span.

### 5.6 Diagnostics and other pointers that use the map

The compiler's diagnostics (`location`), the compiled package's `location` members, dependency-edge `locations`, preview marker owners and execution-trace `source` members (F9) are all pointers into the lowered value, so all map through the same table. B3 and B10 use one lookup for all of them.

### 5.7 Unmapped fallback (R-SEM-5, AVC-L10)

If a pointer has no entry (a defect: a map entry deleted, or a compiler pointer outside the lowered value), the diagnostic is **kept** and reported:

- `mapped: false`;
- `span` = the span of the **nearest enclosing declaration-level block**: the longest prefix of the pointer among `/ppl`, `/package`, `/references/<i>`, `/valueSets/<id>`, `/applicability`, `/nodes/<i>` that has an entry; if none, the whole program span (the entry for `""`, or, if even that is missing, the span of the file's first to last token);
- `nearestMappedAncestor` = the longest proper prefix that has an entry (information for the printer and for debugging; it is not the reported span).

This follows R-SEM-5's wording ("nearest enclosing declaration span"). AV-B3's prompt says "nearest ancestor pointer fallback"; both are carried, and the reported span follows the requirement. Worked (observed, section 9.4): `/nodes/2/urgency/hole/cites` → span 47:1–57:11 (the finding), ancestor `/nodes/2/urgency/hole`; `/package/version` → 10:1–12:11; `/nodes/7` → the program 1:1–57:11, ancestor `/nodes`.

### 5.8 Worked source maps

`expectations.json` → `spans` holds 54 entries for the schematic program and 36 for GERD, each with the predicted span and the exact source text at it (or the first and last line of a multi-line span). All 90 were derived by hand and then checked (section 9.4). A selection:

| Program | Pointer | Span | Source |
|---|---|---|---|
| A | `/ppl/languageVersion` | 1:10–1:14 | `ppl-1` |
| A | `/package/nonclinical` | 13:15–13:17 | `yes` |
| A | `/valueSets/demo-vs~1item-x@1/expansion/0/system` | 18:32–18:40 | `"demo-cs"` |
| A | `/applicability/expr` | 22:14–22:19 | `always` |
| A | `/applicability/rationale` | 24:5–25:52 | two joined STRINGs |
| A | `/nodes/0/kind` | 28:1–28:14 | `evidence query` (synthesized) |
| A | `/nodes/0/contract/retrieve/sources/1` | 32:17–32:20 | `"s2"` |
| A | `/nodes/0/contract/admissible/episode/eq/1/ref` | 36:5–36:35 | `same episode as this evaluation` (fixed) |
| A | `/nodes/0/contract/establishes/eq/1/enum` | 41:33–41:40 | `Affirmed` |
| A | `/nodes/0/contract/obligations/0/disjoint/1` | 43:3–43:42 | `establishes and refutes must not overlap` |
| A | `/nodes/1/expr/evidenceValue/ref` | 52:32–52:37 | `q.demo` |
| A | `/nodes/2/status/all/1/ref` | 56:34–56:39 | `p.demo` |
| B | `/references/0/quote/86` | 19:3–19:78 | `quote line 86 "• Progressive …"` (U+2022 is one column, three bytes) |
| B | `/references/0/lines/1` | 17:15–17:16 | `86` |
| B | `/applicability/expr/hole` | 23:14–27:15 | `undecided H-SCOPE` … `end undecided` |
| B | `/nodes/0/contract/hole/id` | 33:22–33:31 | `H-EVIDENCE` |
| B | `/nodes/2/urgency/hole/explains` | 53:7–54:71 | two joined STRINGs |
| B | `/nodes/2/heading` | 50:11–50:57 | `"ALARM SYMPTOMS REQUIRING IMMEDIATE EVALUATION"` |

Position variants (all observed as predicted): a BOM changes no span (W1, W1b); CRLF changes no span (W2, W2b); one tab replacing two spaces moves the label to 57:8–57:69 (W3); U+1F600 plus a space makes the label 57:9–57:72, UTF-16 end 73 (W4); writing `"s2"` as `"\u{73}2"` makes the token 32:17–32:25 while the lowered value stays `"s2"` (W5).

## 6. Diagnostic model

### 6.1 Two namespaces

| | Native | Compiler |
|---|---|---|
| Phases | E, V, L, G, N (AV-A2a §6.1) | C: the existing compiler on the lowered value |
| Codes | `PPL-E1`…`PPL-E3`, `PPL-V1`…`PPL-V4`, `PPL-L1`…`PPL-L9`, `PPL-G`, `PPL-N1`…`PPL-N3` (the AV-A2a rule IDs, prefixed) | the existing 11 codes, unchanged (`types.ts:11-22`) |
| Record | `{source: "native", code, phase, rule, production?, span, message}`; `production` is the blamed production of AV-A2a §6.3 for `PPL-G` | `{source: "compiler", code, location, hole?, span, mapped, nearestMappedAncestor?, message}`; `code`, `location`, `hole`, `message` copied unchanged |
| When | only if the text fails before lowering | only if every native phase passed |

No native code collides with a compiler code (prefix `PPL-`, hyphenated), and no compiler code is added or renamed (prompt exclusion). Native and compiler diagnostics never appear in one result: the compiler runs only after every native phase passes.

### 6.2 Native diagnostics

> **Repair 1 (2026-12-22).** The native record carries `location` (R1.3) in place of `span`; the "Spans:" sentence below is superseded by the code-by-code table of R1.3. Compiler diagnostics keep `span` (always a character span, from the source map).

Per AV-A2a §6.1, acceptance is decided by the **first failing phase**, and only its **first** diagnostic (scan order, L8 after tokenizing) is normative. Implementations may report more from the same phase; those are labelled non-normative and are not compared (B4, B1 conformance). Spans: token spans for L and V; the blamed token's span (or the end-of-file point, P7) for G; the offending construct (the 17th `all(`, the second value-set NAME, the repeated line number) for N; P8 for E.

### 6.3 Compiler diagnostics re-located

For each compiler diagnostic: look up `location` in the map; if found, `span` = the entry's span and `mapped: true`; otherwise apply section 5.7. The `code`, `location`, `hole` and `message` are copied unchanged. Codes reachable from native text, with the span they get:

| Code | Reachable natively? | Typical pointer → span |
|---|---|---|
| `SOURCE_INVALID` | yes: blank file, sources, prompt, action text, hole explanation; repeated sources; bad digest; reversed lines; quote outside range; code in uncovered system | the value's token(s); for value sets, the block |
| `UNKNOWN_EXECUTABLE_PROPERTY` | no: lowering emits only known members | — |
| `INVALID_DECLARATION_ID` | yes: repeated or `ctx.` declaration/reference ID; repeated hole ID | each `…/id` → its NAME; one diagnostic per occurrence |
| `UNDEFINED_REFERENCE` | yes: unknown name in a condition, citation or value-set pin | the NAME |
| `TYPE_MISMATCH` | yes: a query named where a Decision is needed; `evidence value of` a non-query. Not: hole types (F11, AV-A2a V-6) | the operand or `evidence value of …` |
| `UNSUPPORTED_CONTEXT_REFERENCE` | yes: a condition naming `ctx.…` | the NAME |
| `UNSUPPORTED_CONSTRUCT` | yes: a Finding or Recommendation named in a condition; assessment constraints (F16). Not: the forms AV-A2a §12 has no production for | the NAME; the assessment block |
| `CYCLIC_EXECUTION_DEPENDENCY` | yes | the NAME at the first cycle reference |
| `EXCLUSIVE_BRANCH_OVERLAP` | yes (`establishes when assertion is X`, `refutes when assertion is X`) | the overlap phrase (the obligation's pointer) |
| `UNSUPPORTED_PROOF_FRAGMENT` | no: unreachable in the compiler itself (`compile.ts:475`) | — |
| `UNRESOLVED_AUTHORING_HOLE` | yes, normal mode | the hole, `undecided` … `end undecided` |

### 6.4 Several diagnostics, ordering and compared fields

- **One location, several diagnostics:** each is kept as its own record, in the compiler's order (code, then hole). **One problem, several locations** (a repeated ID): one record per location, each with its own span.
- **Compared order (B4, B3 tests):** the compiler's order, unchanged (`location`, `code`, `hole`, F3).
- **Presentation order (printer, UI):** by span start (line, column), then span end, then the compiler order. Unmapped diagnostics sort by their fallback span. This order is total and deterministic, and is only for display.
- **Compared fields:** `code`, `location`, `hole` and, for native diagnostics, `code`, `rule`, `production`, `span`. Spans of compiler diagnostics are verified **separately** against the native text (they differ from any JSON source by design). `message` is prose and is never compared (`types.ts:24`).

## 7. Identity and fingerprints

### 7.1 Representations and who owns which identity

| Representation | Owner of | Computed from |
|---|---|---|
| Native source bytes | the **source fingerprint** (`ppl-av-program-bytes/1`) | the exact bytes |
| Lowered JSON value | the input to everything below; the **identity-bearing source** (D-AV-01) | the derivation tree (token values and order only) |
| Compiled package (`CompiledPackage` / `PreviewPackage`) | package ID, declaration IDs, structure, locations; authenticity is process-local object identity (`compile.ts:93-100`) | the lowered value |
| Contract digest `ppl-query-contract-digest/0` | one complete query's contract content | the compiled declaration and value set (F13) |
| Descriptor digest `ppl-assessment-descriptor-digest/0` | one assessment's question | the compiled descriptor (F15) |
| Need key | which question is unresolved, for whom, where | compiled package ID + query ID + contract digest + runtime bindings (F14) |
| Recommendation declaration identity | `{package ID, recommendation ID}`; never a patient action, proposal or approval (`types.ts:193-194`) | the compiled package |
| Execution and assessment identities | request IDs, response record IDs, payload, snapshot content digests (AV-A0 R1.4 rows 3–9) | runtime inputs, Need key and descriptor digest; **no** program text or location |

### 7.2 Inclusion and exclusion (grounded in the code)

✓ included, ✗ excluded, — not applicable.

| Element | Source fingerprint | Lowered JSON | Compiled package | Contract digest | Descriptor digest | Need key |
|---|---|---|---|---|---|---|
| Whitespace, comments, indentation, line endings, BOM | ✓ | ✗ | ✗ | ✗ | ✗ | ✗ |
| Native line/column positions | ✓ (bytes) | ✗ | ✗ | ✗ | ✗ | ✗ |
| String escape spelling (`\u{73}` vs `s`) | ✓ | ✗ (same value) | ✗ | ✗ | ✗ | ✗ |
| JSON Pointer locations (declaration order) | — | ✓ (array order) | ✓ (`location` members, F7) | ✗ | ✗ | ✗ |
| Language and profile versions | ✓ | ✓ | ✓ | ✓ | ✗ | via digest |
| `sourceStatus`, package `state`, `nonclinical`, every `rationale` | ✓ | ✓ | **✗** (F6) | ✗ | ✗ | ✗ |
| Package ID | ✓ | ✓ | ✓ | **✗** | ✗ | **✓** (`query.package`) |
| Query ID | ✓ | ✓ | ✓ | **✗** | ✗ | **✓** (`query.id`) |
| Value-set ID | ✓ | ✓ | ✓ | **✓** (`valueSet.id`) | ✗ | via digest |
| Codes, covered systems | ✓ | ✓ (order, duplicates) | ✓ (order, duplicates) | ✓ (deduplicated, sorted) | ✗ | via digest |
| Sources, assertion kinds | ✓ | ✓ (order) | ✓ (order) | ✓ (sorted set) | ✗ | via digest |
| Criteria, encounter and episode rules | ✓ | ✓ | ✓ | ✓ | ✗ | via digest; encounter rule also decides 4 vs 5 members |
| Citations | ✓ | ✓ | ✓ | ✗ | ✗ | ✗ |
| Labels, headings, action text | ✓ | ✓ | ✓ | ✗ | ✗ | ✗ |
| Assessment prompt | ✓ | ✓ | ✓ | ✗ | ✓ | ✗ |
| Frozen contract `source` copy | — | — | ✓ | ✗ | ✗ | ✗ |
| Hole IDs and explanations | ✓ | ✓ | ✓ | — (a holed contract has no digest) | ✗ | `noContractIdentity` lists hole IDs |

### 7.3 Predicted and observed effects of changes

L = lowered JSON equal; Pkg = compiled package equal; D = contract digest equal; K = Need key equal; Desc = descriptor digest equal. **Native-only rows are specification** (no native compiler exists); **JSON rows were observed** on the historical JSON, each exactly as predicted (IE01–IE19, section 9.3).

| Change | Fingerprint | L | Pkg | D | K | Desc | Evidence |
|---|---|---|---|---|---|---|---|
| Whitespace, indentation, line breaks | changes | = | = | = | = | = | spec: rule 2.2.2 (values from tokens); AV-A2a P01–P03 (same tokens) |
| Comments | changes | = | = | = | = | = | spec: COMMENT produces nothing (section 3) |
| Source locations (lines inserted above) | changes | = | = | = | = | = | spec; spans move, pointers do not |
| String escaping | changes | = | = | = | = | = | spec; W5 shows the span change |
| `rationale`, `source status`, `state`, `nonclinical` | changes | ≠ | **=** | = | = | = | IE01–IE04, IE19 |
| Display text (finding label) | changes | ≠ | ≠ | = | = | — | IE05 |
| Action text | changes | ≠ | ≠ | = | = | = | IE18 |
| Question wording (prompt) | changes | ≠ | ≠ | = | = | **≠** | IE17 |
| Package ID | changes | ≠ | ≠ | = | **≠** | — | IE06 |
| Query ID | changes | ≠ | ≠ | = | **≠** | — | IE07 |
| Clinical criterion | changes | ≠ | ≠ | ≠ | ≠ | — | IE08 |
| Encounter scope | changes | ≠ | ≠ | ≠ | ≠ (5 → 4 members) | — | IE09; BD4, BD5 |
| Declaration order | changes | ≠ | **≠** (locations) | = | = | — | IE10 |
| Sources order / assertion kinds order | changes | ≠ | ≠ | = | = | — | IE11, IE12 |
| `all` operand order | changes | ≠ | ≠ | = | = | — | IE13 |
| Value-set ID | changes | ≠ | ≠ | ≠ | ≠ | — | IE15 |
| A code written twice | changes | ≠ | ≠ | = | = | — | IE16 |
| Empty `cites: []` versus absent (JSON only) | n/a | ≠ raw, = under N1 | = | = | = | — | IE14 |

**Not every digest follows the same projection.** The contract digest sees the value-set ID but not the package or query ID; the Need key sees the package and query ID through `query` and everything else through the digest; the descriptor digest sees only the question; the compiled package sees everything structural, including pointer locations, but not prose that only validates (rationale, status, state, `nonclinical`).

### 7.4 The source fingerprint

- **Definition:** `{"scheme": "ppl-av-program-bytes/1", "sha256": SHA-256(exact bytes)}` (AV-A3 §2). BOM, line endings and trailing newline are part of it; nothing is normalized.
- **Recorded in:** (1) the native compile result, beside the compiler's result (B2); (2) the source map header (section 5.3); (3) the AV-A3 binding's `program.fingerprint` (AV-A3 §3.4, `ppl-av-binding/1`) and, through it, every report that names its program (B9, B10).
- **Never recorded in:** the lowered value, the compiled package, any digest projection or Need key. A comment or whitespace edit changes the fingerprint and nothing else (section 7.3).

### 7.5 What is not an identity

The source map, spans, messages, the display file name and native diagnostic wording carry no identity. Two compilations of byte-identical text produce identical maps, so a map is a function of the fingerprint.

### 7.6 D-AV-01 proposal (status `proposed`; not approved)

**Question.** What does native PPL compile into, and which representation carries identity?

**Recommendation (revised from the planning text).**

1. The parser's tree lowers to **exactly the JSON source value `compile()` accepts today**, by the rules of section 3, in process. There is no new intermediate representation.
2. The **identity-bearing source representation is the lowered JSON value, including its array order**. Equal lowered values give equal compiled packages, digests and Need keys by construction, because every one of them is a function of the compiler's output (F6–F14).
3. The planning text said the identities "exclude locations". That is true of the contract digest, the descriptor digest and the Need key (F13–F15), but **not of the compiled package**: it holds JSON Pointer locations and a verbatim contract copy (F7). Locations are pointers into the lowered value, never native lines or columns, so formatting never reaches them; **declaration order does** (IE10). Reordering declarations is therefore a change to the lowered program (equivalent in meaning, different in package bytes and trace pointers). This is recorded, not changed.
4. The **source text gets its own fingerprint** (section 7.4), recorded beside the result and in bindings, never fed into any digest.
5. **Equivalence** with historical JSON is RFC 8785 equality of lowered values, under one listed normalization (N1, section 8), plus the checks of section 8.

**Alternatives.**

| Option | For | Against | Verdict |
|---|---|---|---|
| (a) New IR with its own compiler | freedom to design | duplicates accepted semantics (R-SEM-2); a second evaluator path | rejected |
| (b) Source text identity-bearing | one obvious identity | a comment or whitespace edit would change Need identity and every request binding (section 7.3) | rejected |
| (c) Lower declarations in a canonical order (e.g. sorted by ID) so that reordering is invisible | package bytes independent of declaration order | breaks pointer equality with every historical program written in another order (equivalence D would fail by construction); invents a convention the compiler does not have | not recommended; possible later as a separate, reviewed change |
| (d) Emit `references: []`, `cites: []` so that JSON-only spellings have an exact native image | exact equality without normalization | introduces values the author did not write (rule 2.2.5); a second way to say "no citation" | rejected in favour of N1, which is proven harmless per program by check C |
| (e) Store the compiled package as the identity-bearing artifact | one object to fingerprint | packages are not serializable or reloadable today; authenticity is process-local (`compile.ts:93-100`, AV-A0 G03) | not available |

**Trade-off of the recommendation.** It reuses everything accepted and keeps identities stable under formatting. The cost is that equal meaning is not equal package bytes: declaration order and list order are visible in the package (IE10–IE13). B4 must therefore compare lowered values (A) and digests (C), not only executions.

## 8. Semantic-equivalence contract for AV-B4

Inputs: a historical JSON program `H` (and its examples and scenarios); a native program `N`; `lower(N) = V` with source map `M`. Every comparison runs both sides through the **same** existing compiler and evaluator. **Expected values are never produced by the lowering implementation under test**: `H` is the historical file, and hand-lowered values (like this slice's) are committed before the implementation runs.

### A. Canonical equality of lowered source

- `RFC8785(N1(V)) == RFC8785(N1(H))` with the library's `canonicalize` 2.1.0 (the dependency the compiler uses, `s1/payload.ts:3-7`).
- **N1 is the only normalization**, applied to both sides: absent `references` ≡ `[]`; absent `valueSets` ≡ `{}`; absent `cites` on a declaration, action or hole ≡ `[]`. Each is proven harmless in the code (F10), and **check C must also pass** for every program that uses it, so it cannot hide a difference.
- **Not normalized, ever:** array order, duplicates, string values (no trimming, case or Unicode normalization), numbers, `nonclinical` (absent ≠ `false`), empty groups versus holes versus missing members, hole types, rationale and all other prose.
- On failure, report the first differing pointer in RFC 8785 member order (the verifier's `firstDiff`).
- **Legitimate differences:** none after N1. JSON-only spellings outside N1 (AV-A2a §13: reversed or repeated obligations V-3, IDs that are not NAMEs V-1) have **no native image**; such a program is reported as "not natively expressible", not made equal.

### B. Differential execution

- For every example and scenario of `H` (B4b: the PPL examples, `try/` scenarios and the AV-A1/R-artifact fixtures AV-A0 lists), apply the same inputs (for patch-based examples, apply the patch to `V` as to `H`; the patch pointers are valid on `V` exactly when A holds) and run the same entry points.
- **Compare the whole result** after RFC 8785: outputs, evidence, causes, decisions, Findings, Recommendations, markers, provenance and trace `source` pointers. **Compared fields:** all. **Not compared:** none; if A holds, traces are equal including pointers (F9). If A fails only by N1, traces are still equal (N1 values compile identically, F10).
- B is a second line of defence: it cannot replace A, because programs equal on every scenario may differ elsewhere (IE01–IE04 are equal in every execution yet different sources; NC5).

### C. Identity values and digests

- Normal and preview: the full compile result, RFC 8785 (package, including locations, markers and inspectable; or diagnostics and edges).
- For every EvidenceQuery: `needIdentity` under fixed bindings (both encounter known and unknown) → equal results (key, `noContractIdentity` or `unresolvedBindings`); contract digest equal when complete.
- For every assessment: descriptor digest equal.
- For every Recommendation: `{packageId, id}` equal.
- The source fingerprint is **not** compared between `N` and `H` (different files by design); it is compared between runs of the same `N`.

### D. Diagnostics

- For mutated and holed programs (B4b's predicted-change cases, the GERD holes, AVC-L02's per-code cases): normal and preview diagnostics equal as the ordered list of `(code, location, hole)`.
- Spans are checked **separately** against `N`'s text, by excerpt (the method of section 9.4): each diagnostic's span must start and end at the predicted characters. Spans are never compared with `H` (it has none).
- `message` is not compared.

**Forbidden in B4:** comparing against a value generated by the lowering being tested; adding a normalization not listed here; dropping a field from a comparison; treating "compiles" or "executes" as equivalence; comparing digests alone (IE10–IE13 show package differences with equal digests).

## 9. Worked lowerings and results

### 9.1 The two programs (CQ1, CQ2; CP1–CP5)

| | Schematic | GERD |
|---|---|---|
| Native source | [`AV-A2a/examples/A-schematic-finding.ppl`](AV-A2a/examples/A-schematic-finding.ppl), 58 lines, 2,009 bytes, `d48573d3…a421d4` | [`AV-A2a/examples/B-gerd-dysphagia-holes.ppl`](AV-A2a/examples/B-gerd-dysphagia-holes.ppl), 57 lines, 2,081 bytes, `23881ad8…851ce90` |
| Hand-lowered value | [`AV-A2b/schematic.lowered.json`](AV-A2b/schematic.lowered.json) | [`AV-A2b/gerd.lowered.json`](AV-A2b/gerd.lowered.json) |
| Historical JSON | `programs/schematic-demo-finding.ppl.json` | `programs/gerd-progressive-dysphagia.ppl.json` |
| A: RFC 8785, no normalization | **equal** (CQ1) | **equal** (CQ2) |
| C: normal | `Compiled`; package equal (CP1) | `CompileFailure`, `wellFormed: true`, three holes; whole result equal (CP3) |
| C: preview | `PreviewPackage`, no markers; package equal (CP2) | `PreviewPackage`; order applicability, q.pd, p.alarm, f.alarm; 5 markers; package equal (CP4) |
| C: Need key | `q.demo`: five members; equal (CP5) | `q.pd`: `noContractIdentity [H-EVIDENCE]` (BD3) |

The native sources are the accepted AV-A2a examples, used unchanged; their counterpart comments (`# JSON counterpart: …`) lower to nothing. The hand-lowered files were written by applying section 3 to the native text, with member order following section 3 rather than the historical files; RFC 8785 makes that irrelevant.

### 9.2 Fragments and boundaries (CQ3, BD1–BD7)

| ID | Native example and construct (exact text in `fragments.json`) | Lowers to (pointer in counterpart) | Result |
|---|---|---|---|
| FR1 | G, contract whose `establishes` is a hole | `/nodes/1/contract` | equal |
| FR2 | D, `any encounter in that episode` | `{anyInEpisode: true}` | equal |
| FR3 | C, `same encounter as this evaluation` | the `eq` form | equal |
| FR4 | C, assessment, prompt joined from four STRINGs | `/nodes/0/assessment` | equal |
| FR5 | C, recommendation with action citation, `none` groups, safety policy | `/nodes/2` | equal |
| FR6 | C, quote line joined from two STRINGs | `/references/0/quote/107` | equal |
| FR7 | E, indication hole whose explanation contains `\"` | `/nodes/0/indication` | equal |
| FR8 | E, safety hole | `/nodes/0/safety` | equal |
| FR9 | F, non-empty groups, `always` indication | `/nodes/5` | equal |

| ID | Boundary | Observed (as predicted) |
|---|---|---|
| BD1 | G preview: criterion-holed `q.alt` | kind `explicit-assertion-v0-incomplete`, holes `[H-ALT-EST]`; `noContractIdentity [H-ALT-EST]`; `q.demo` five-member key |
| BD2 | G normal | one `UNRESOLVED_AUTHORING_HOLE` at `/nodes/1/contract/establishes/hole` |
| BD3 | GERD preview: whole-contract hole | kind `hole`; `noContractIdentity [H-EVIDENCE]` |
| BD4 | C (same encounter) | five members, `encounter: "N1"` |
| BD5 | D (episode only) | four members, no `encounter`; digest differs from C's |
| BD6 | G + FR4 on `q.alt` | preview accepts it with the assessment; normal reports only the hole |
| BD7 | GERD + FR4 on `q.pd` | `UNSUPPORTED_CONSTRUCT` at `/nodes/0/assessment`, both modes, `wellFormed: false` |

### 9.3 Identity effects (IE01–IE19)

19/19 as predicted (table in section 7.3; exact patches in `expectations.json`).

### 9.4 Source maps, GERD diagnostics and fallback

- 90/90 span entries: the text at each predicted span equals the predicted text.
- The three GERD diagnostics, from the compiler run on the historical program, re-located through the GERD map:

| Compiler diagnostic | Span | Native text at the span |
|---|---|---|
| `UNRESOLVED_AUTHORING_HOLE` `/applicability/expr/hole` `H-SCOPE` | 23:14–27:15 | `undecided H-SCOPE` … `end undecided` (program scope) |
| `UNRESOLVED_AUTHORING_HOLE` `/nodes/0/contract/hole` `H-EVIDENCE` | 33:12–38:15 | `undecided H-EVIDENCE` … `end undecided` (q.pd contract) |
| `UNRESOLVED_AUTHORING_HOLE` `/nodes/2/urgency/hole` `H-URGENCY` | 51:11–55:15 | `undecided H-URGENCY` … `end undecided` (f.alarm urgency) |

  All `mapped: true`; presentation order equals compiler order here.
- Fallback: 3/3 (section 5.7). Position variants: 7/7 (section 5.8).

### 9.5 Negative controls

| ID | Control | Observed |
|---|---|---|
| NC1 | every schematic span shifted one column | 40/40 single-line excerpt checks fail |
| NC2 | H-SCOPE and H-URGENCY spans swapped | both fail the excerpt check |
| NC3 | sources reversed | not equal; first difference `/nodes/0/contract/retrieve/sources/0` |
| NC4 | trailing space in the label | not equal; first difference `/nodes/2/label` |
| NC5 | `nonclinical` dropped | source not equal; compiled package **equal**: package equality cannot replace check A |
| NC6 | missing `prerequisites` under N1 | still not equal; the compiler gives `SOURCE_INVALID` at `/nodes/2` |
| NC7 | urgency hole typed `Decision` | not equal at `/nodes/2/urgency/hole/type`; `TYPE_MISMATCH` at `/nodes/2/urgency/hole` |

### 9.6 Verifier faults (VF1–VF7)

Predicted in `expectations-faults.json` (commit `6fe9875f`) before they ran; each applied to a temporary copy, each edit asserted to occur exactly once.

| Fault | Predicted failing checks | Observed |
|---|---|---|
| VF1 schematic lowering with `Indeterminate` | CQ1, CP1, CP2, CP5, NC3, NC4, NC5 | as predicted |
| VF2 GERD lowering without `p.alarm` cites | CQ2, CP4, NC7 (CP3 still passes: a refusal has no cites) | as predicted |
| VF3 one predicted span end off by one | `SM-S /package/id` | as predicted |
| VF4 N1 widened to fill a missing group | NC6 | as predicted |
| VF5 BOM counted as a column | `PV W1b` | as predicted |
| VF6 CR of CRLF kept on the line | `PV W2b` | as predicted |
| VF7 fallback reports the ancestor's span | `FB /nodes/2/urgency/hole/cites` | as predicted |

The unmodified control run passes every check with no error output.

## 10. Claims, acceptance and verification

### 10.1 Claims by evidence class

| Claim | Evidence class | Label | Evidence |
|---|---|---|---|
| The lowering table covers every grammar production exactly once | E1 (specification completeness) | [proposed] | COV check against `grammar.ebnf` (41/41) |
| The hand-lowered schematic and GERD values equal the historical programs | E3-adjacent: specification evidence, not a compiler | [proposed] | CQ1, CQ2; VF1, VF2 |
| The historical JSON and the hand-lowered JSON compile to equal results; holes give the existing results | E2 (compiler on JSON) | [code] | CP1–CP5, BD1–BD7 |
| Digest projections and the change table | E2 for JSON rows; specification for native-only rows | [code] / [proposed] | IE01–IE19; section 7.2 citations |
| The source maps place each pointer at the predicted native text | E1 (specification of positions), checked against bytes | [proposed] | 90/90; NC1, NC2; VF3, VF5, VF6 |
| A native PPL compiler implements this | — | [unknown] | **Not shown.** None exists |
| Clinical meaning, author usability | E5, E7 | [unknown] | Not addressed |

### 10.2 Acceptance accounting

| Case / requirement | Expected | Evidence | Status |
|---|---|---|---|
| AVC-L12: lowering total over the grammar | every production lowered | section 3; COV 41/41 (fails on a missing or duplicate row) | pass |
| AVC-L12: every lowered pointer maps to a span | total map, assignment rules, fallback | sections 5.3–5.7; 90/90 worked entries; fallback 3/3; NC1, NC2, VF3, VF7 | pass for the rule and the worked entries; totality over *all* pointers of a program is a B2 obligation (no lowering exists to enumerate them) |
| AVC-L12: identity rule | which representation feeds which digest | sections 7.1–7.4; IE01–IE19; D-AV-01 entry | pass |
| AVC-L12: worked lowering of both programs | both, with ≥ 10 pointers each | section 9.1; 54 and 36 entries | pass |
| Required work 1 (lowering table, RFC 8785) | — | sections 2–3, 8.A | pass |
| Required work 2 (source map, column unit) | — | section 5 | pass |
| Required work 3 (diagnostic model) | — | section 6 | pass |
| Required work 4 (normal vs preview) | — | section 4; CP3, CP4, BD1–BD7 | pass |
| Required work 5 (identity, fingerprint) | — | section 7 | pass |
| Required work 6 (equivalence for B4) | — | section 8 | pass |
| Required work 7 (worked lowerings) | — | section 9 | pass |
| Positive control (schematic canonical equality) | equal | CQ1 | pass |
| Negative control (GERD's three diagnostics on the three hole spans) | three spans | section 9.4; NC2 | pass |
| D-AV-01 | `proposed`, with alternatives | section 7.6; DECISIONS.md log | pass; not approved |

### 10.3 Controls and faults

| Control or fault | Expected | Observed | Reverted and re-passed? |
|---|---|---|---|
| verify (CQ, CP, BD, IE, NC3–NC7) | 47 checks as predicted | 47/47, first run | — |
| spans (SM, DG, FB, PV, NC1, NC2, COV) | as predicted | 90 + 4 + 3 + 7 + 2 + 1 = 107 checks pass | — |
| VF1–VF7 | predicted checks fail, others pass | 7/7 | each on a temporary copy; the control run passes |

Prediction discrepancies: none. Harness corrections made before any outcome was printed: the patch helper's existence check split an escaped pointer (`~1`) wrongly, and was rewritten before the first run; the output format gained a ` | ` separator so the fault runner can read check IDs (no check's logic changed). One verifier-fault harness correction: VF3's edit string also occurred in the W1 position variant, so the once-only guard stopped the run before VF3 executed; the edit was anchored on the entry's leading `{ ` and the run repeated (no VF3 outcome had been observed). The verifier-fault predictions for VF1, VF2 and VF5 were corrected **before** `6fe9875f` was committed, by reasoning about which checks read the faulted file; the first draft listed CP3 for VF2 and W1 for VF5, which would have been wrong.

### 10.4 Verification

Run on 2026-12-21 in the isolated worktree, Node v20.20.0, Python 3.12.3, `libs/pathway-language/dist` rebuilt with `npm run build --prefix libs/pathway-language` (nothing tracked changed). From the repository root:

```bash
D=docs/superpowers/records/pathway-language/authoring-validation/artifacts
T=$(mktemp -d)
python3 - "$D/AV-A2b.md" "$T" <<'PY'
import re, sys
s = open(sys.argv[1], encoding='utf-8').read()
blocks = re.findall(r'^```\w+ av-a2b-(\S+)\n(.*?)^```$', s, re.S | re.M)
assert sorted(n for n, _ in blocks) == ['faults.py', 'spans.py', 'verify.cjs'], blocks
for name, body in blocks:
    assert body.strip(), name
    open(f'{sys.argv[2]}/{name}', 'w', encoding='utf-8').write(body)
PY
node "$T/verify.cjs" . "$T/gerd-diags.json"        # 47 checks
python3 "$T/spans.py" . "$T/gerd-diags.json"       # 107 checks
TMPDIR="$T" python3 "$T/faults.py" . "$T"          # control + VF1-VF7
sha256sum "$D"/AV-A2a/examples/A-schematic-finding.ppl "$D"/AV-A2a/examples/B-gerd-dysphagia-holes.ppl
```

| Command | Result |
|---|---|
| `node verify.cjs` | `verify: 47 passed, 0 failed` |
| `python3 spans.py` | `spans: 107 passed, 0 failed` |
| `python3 faults.py` | control 154 checks passed; VF1–VF7 PASS; `faults: all as predicted` |
| `sha256sum` | A `d48573d3…a421d4`, B `23881ad8…851ce90` (full values in section 5.1) |
| `check-pack.py`, `check-pack.py --base e5627e68…`, `git diff --check`, `.github/scripts/ppl-whitespace.sh` | recorded in the submission commit |

Not run: Node 22/24 (only Node 20 is installed); the full `libs/pathway-language` test suite (no library code changed; not required by the prompt).

### 10.5 Limitations

- **No implementation.** Everything here is a rule plus hand-derived instances. A real lowering, source map and printer (B2, B3) may expose cases the table words imprecisely; the worked entries cover 90 pointers of two programs, not every pointer of every program.
- **One author.** The lowering table, the hand-lowered values and the verifiers are by the same executor. The comparisons are against historical files written before this slice, which limits, but does not remove, common-mode error.
- **Not every N1 use was exercised.** IE14 shows `cites: []`; absent versus empty `references`/`valueSets` rests on F10 by reading.
- **Native-only effects** (whitespace, comments, escapes, positions) are argued from the lowering rule and AV-A2a's token-level checks; they cannot be observed without a parser.
- **`file` path base** of references stays as AV-A2a left it: the string is kept exactly; no base directory is defined.

### 10.6 Specific judgments for the independent reviewer

1. **Inclusive end columns** (kept from AV-A2a §5.6) with a separate `point` form for end of file, versus exclusive ends throughout. Inclusive keeps B1a unchanged; exclusive is what LSP and Monaco use.
2. **Unmapped fallback** reports the enclosing *declaration-level* span (R-SEM-5) and carries the nearest ancestor separately; AV-B3's prompt says "nearest ancestor". Is reporting both right?
3. **N1** is the only normalization. Is it acceptable to equate absent and empty `cites`/`references`/`valueSets`, given F10 and the check-C safeguard?
4. **Declaration order is part of the lowered program** (IE10). Should B4b's "independent declaration order" invariance edits (AVC-S03) expect *equal digests and Need keys but different packages*, as this specification implies, rather than full equality?
5. **Synthesized members' spans** (rule 5.4.4): `kind` maps to the opening words, a hole's `type` to the whole hole. Would the position phrase (`holds when`, `urgency`) be more useful for `type`?
6. **`origin` values** (`authored`, `fixed`, `synthesized`): are three enough, or should a fixed phrase's inner structure be distinguished from the phrase itself?

### 10.7 Implications for AV-B1a and later slices

- **AV-B1a:** no change needed. Confirm the two points of section 5.2 (lone CR is not a line end; inclusive last character). P7 and P8 are for B1c/B3 when they report positions B1a's tokens do not cover.
- **AV-B2:** implement section 3 exactly, emit an entry for every pointer (5.3), keep source order, never emit an optional member for an absent clause. Its acceptance should include CQ1/CQ2 against these hand-lowered files.
- **AV-B3:** section 6; use the map for diagnostics, edges, markers and trace sources alike (5.6); test the fallback by deleting entries (AVC-L10).
- **AV-B4a/b:** section 8, including N1 only and "not natively expressible" for V-1/V-3 programs; B4b's invariance expectations per judgment 4.
- **AV-B10:** the source fingerprint and map are per file; report both.

### 10.8 Remaining work and handoff

- **Open decisions:** D-AV-01 `proposed` (section 7.6), not approved; it gates the start of AV-B2 and AV-B4a. D-AV-02 `proposed`, unchanged.
- **Next action:** independent review of AV-A2b (`check-pack.py --next`). This slice starts no successor.

## Appendix: verifier sources

These are verification scripts for this specification, not a lexer, parser or lowering. They read the committed hand-lowered JSON, run the existing compiler on JSON, and read characters at predicted positions.

```javascript av-a2b-verify.cjs
// AV-A2b compiler-evidence verifier. Usage: node verify.cjs <repo root> [diagnostics-out.json]
// Compares the hand-lowered JSON with the historical programs (RFC 8785), runs the existing compiler,
// Need identity and descriptor digest, and checks every prediction in AV-A2b/expectations.json.
// It lowers nothing: it reads JSON that was written by hand before it existed.
'use strict';
const fs = require('fs');
const path = require('path');
const root = path.resolve(process.argv[2] || '.');
const lib = path.join(root, 'libs/pathway-language');
const canon = require(path.join(lib, 'node_modules/canonicalize'));
const ppl = require(path.join(lib, 'dist/index.js'));
const { descriptorDigest } = require(path.join(lib, 'dist/assessment.js'));
const PACK = path.join(root, 'docs/superpowers/records/pathway-language/authoring-validation');
const dirs = { L: path.join(PACK, 'artifacts/AV-A2b'), P: path.join(root, 'docs/superpowers/records/pathway-language/programs'), A1: path.join(PACK, 'artifacts/AV-A1/examples') };
const load = (p) => JSON.parse(fs.readFileSync(p.replace(/^(L|P|A1)\//, (_, d) => dirs[d] + '/'), 'utf8'));
const E = load('L/expectations.json');
const B = E.bindings;
const C = (v) => canon(v);
const eq = (a, b) => C(a) === C(b);
const clone = (v) => JSON.parse(JSON.stringify(v));
let pass = 0, fail = 0;
const check = (id, ok, detail) => { ok ? pass++ : fail++; console.log(`${ok ? 'PASS' : 'FAIL'} ${id}${detail ? ' | ' + detail : ''}`); };

// ---- RFC 6901 pointers and a minimal RFC 6902 patch (replace, add, remove, move)
const unesc = (s) => s.replace(/~1/g, '/').replace(/~0/g, '~');
const parts = (p) => (p === '' ? [] : p.slice(1).split('/').map(unesc));
const get = (doc, p) => parts(p).reduce((o, k) => (o === undefined || o === null ? undefined : Array.isArray(o) ? o[k === '-' ? o.length : Number(k)] : Object.prototype.hasOwnProperty.call(o, k) ? o[k] : undefined), doc);
function patch(doc, ops) {
  const d = clone(doc);
  for (const op of ops) {
    const ps = parts(op.path);
    const parentOf = (q) => parts(q).slice(0, -1).reduce((o, k) => (Array.isArray(o) ? o[Number(k)] : o[k]), d);
    const last = (q) => parts(q).slice(-1)[0];
    const put = (q, v, insert) => { const par = parentOf(q), k = last(q); if (Array.isArray(par)) { if (k === '-') par.push(v); else if (insert) par.splice(Number(k), 0, v); else par[Number(k)] = v; } else par[k] = v; };
    const del = (q) => { const par = parentOf(q), k = last(q); if (Array.isArray(par)) par.splice(Number(k), 1); else delete par[k]; };
    const target = op.op === 'move' ? parts(op.from) : op.op === 'add' ? ps.slice(0, -1) : ps;
    if (target.reduce((o, k) => (o === undefined || o === null ? undefined : Array.isArray(o) ? o[Number(k)] : o[k]), d) === undefined) throw new Error(`patch target missing: ${JSON.stringify(op)}`);
    if (op.op === 'replace') put(op.path, clone(op.value), false);
    else if (op.op === 'add') put(op.path, clone(op.value), true);
    else if (op.op === 'remove') del(op.path);
    else if (op.op === 'move') { const v = get(d, op.from); del(op.from); put(op.path, v, true); }
    else throw new Error(`unsupported op ${op.op}`);
  }
  return d;
}
// First difference, in RFC 8785 member order (sorted by UTF-16 code units), arrays by index.
function firstDiff(a, b, p = '') {
  if (C(a) === C(b)) return null;
  const objA = a !== null && typeof a === 'object', objB = b !== null && typeof b === 'object';
  if (!objA || !objB || Array.isArray(a) !== Array.isArray(b)) return p;
  if (Array.isArray(a)) { for (let i = 0; i < Math.max(a.length, b.length); i++) { const r = firstDiff(a[i], b[i], `${p}/${i}`); if (r !== null) return r; } return p; }
  const keys = [...new Set([...Object.keys(a), ...Object.keys(b)])].sort();
  for (const k of keys) { const r = firstDiff(a[k], b[k], `${p}/${k.replace(/~/g, '~0').replace(/\//g, '~1')}`); if (r !== null) return r; }
  return p;
}
// N1: the only normalization. Absent references == [], absent valueSets == {}, absent cites == [] on declarations, actions and holes.
function n1(src) {
  const d = clone(src);
  if (!('references' in d)) d.references = [];
  if (!('valueSets' in d)) d.valueSets = {};
  const hole = (h) => { if (h && typeof h === 'object' && h.hole && typeof h.hole === 'object' && !('cites' in h.hole)) h.hole.cites = []; };
  for (const decl of [d.applicability, ...(d.nodes || [])]) {
    if (!decl || typeof decl !== 'object') continue;
    if (!('cites' in decl)) decl.cites = [];
    if (decl.action && !('cites' in decl.action)) decl.action.cites = [];
    for (const k of ['expr', 'contract', 'urgency', 'indication', 'prerequisites', 'exclusions', 'safety']) hole(decl[k]);
    if (decl.contract) { hole(decl.contract.establishes); hole(decl.contract.refutes); }
  }
  return d;
}
const compile = (s) => ppl.experimentalCompile(s);
const preview = (s) => ppl.experimentalCompilePreview(s);
const need = (pkg, query) => ppl.experimentalNeedIdentity({ package: pkg, query, subject: B.subject, contextEpisode: B.contextEpisode, contextEncounter: B.contextEncounter });
const triples = (ds) => ds.map((d) => (d.hole === undefined ? { code: d.code, location: d.location } : { code: d.code, location: d.location, hole: d.hole }));
const decl = (pkg, id) => pkg.declarations.find((x) => x.id === id);
const keyMembers = (r) => (r.key ? Object.keys(r.key).sort() : null);
const fail1 = (n) => { throw new Error(n); };
const desc = (pkg, id) => descriptorDigest(decl(pkg, id).assessment, fail1);

const S = load('L/schematic.lowered.json'), SH = load('P/schematic-demo-finding.ppl.json');
const G = load('L/gerd.lowered.json'), GH = load('P/gerd-progressive-dysphagia.ppl.json');

// ---- CQ: canonical equality, no normalization
check('CQ1', eq(S, SH), firstDiff(S, SH) === null ? '' : `first difference at ${firstDiff(S, SH)}`);
check('CQ2', eq(G, GH), firstDiff(G, GH) === null ? '' : `first difference at ${firstDiff(G, GH)}`);
for (const f of load('L/fragments.json').fragments) {
  const v = get(load('A1/' + f.counterpart), f.pointer);
  check(`CQ3 ${f.id}`, v !== undefined && eq(f.value, v), v === undefined ? `no value at ${f.pointer}` : firstDiff(f.value, v) === null ? `${f.counterpart}${f.pointer}` : `first difference at ${firstDiff(f.value, v)}`);
}

// ---- CP: compile results of the lowered values against the historical ones
{
  const a = compile(S), b = compile(SH);
  check('CP1', a.outcome === 'Compiled' && a.diagnostics.length === 0 && eq(a.package, b.package), `${a.outcome}; package equal ${eq(a.package, b.package)}`);
  const pa = preview(S), pb = preview(SH);
  check('CP2', pa.outcome === 'PreviewPackage' && pa.package.markers.length === 0 && eq(pa.package, pb.package), `${pa.outcome}; markers ${C(pa.package.markers)}; package equal ${eq(pa.package, pb.package)}`);
  const exp = E.compile.find((x) => x.id === 'CP5').expect;
  const na = need(a.package, 'q.demo'), nb = need(b.package, 'q.demo');
  check('CP5', C(keyMembers(na)) === C(exp.keyMembers) && eq(na.key.query, exp.query) && eq(na, nb), `members ${C(keyMembers(na))}; equal to historical ${eq(na, nb)}`);
}
{
  const a = compile(G), b = compile(GH);
  const exp = E.compile.find((x) => x.id === 'CP3').expect;
  check('CP3', a.outcome === exp.outcome && a.wellFormed === true && eq(triples(a.diagnostics), exp.diagnostics) && eq(a, b), `${C(triples(a.diagnostics))}; whole result equal ${eq(a, b)}`);
  if (process.argv[3]) fs.writeFileSync(process.argv[3], JSON.stringify(b.diagnostics, null, 2));
  const pa = preview(G), pb = preview(GH);
  const e4 = E.compile.find((x) => x.id === 'CP4').expect;
  check('CP4', pa.outcome === 'PreviewPackage' && eq(pa.package.declarations.map((x) => x.id), e4.declarationOrder) && eq(pa.package.markers, e4.markers) && eq(pa.package, pb.package), `order ${C(pa.package.declarations.map((x) => x.id))}; package equal ${eq(pa.package, pb.package)}`);
}

// ---- BD: boundaries on the AV-A1 counterparts and the GERD program
const FR = Object.fromEntries(load('L/fragments.json').fragments.map((f) => [f.id, f.value]));
{
  const g = load('A1/G-schematic-criterion-hole.json');
  const p = preview(g).package;
  const qa = decl(p, 'q.alt');
  const n = need(p, 'q.alt');
  check('BD1', qa.contract.kind === 'explicit-assertion-v0-incomplete' && eq(qa.contract.disjointness.holes, ['H-ALT-EST']) && eq(n, { noContractIdentity: { holes: ['H-ALT-EST'] } }) && C(keyMembers(need(p, 'q.demo'))) === C(['contractDigest', 'encounter', 'episode', 'query', 'subject']), `${qa.contract.kind}; ${C(n)}; q.demo ${C(keyMembers(need(p, 'q.demo')))}`);
  const r = compile(g);
  check('BD2', r.outcome === 'CompileFailure' && r.wellFormed === true && eq(triples(r.diagnostics), E.boundaries[1].expect.diagnostics), C(triples(r.diagnostics)));
  const g6 = patch(g, [{ op: 'add', path: '/nodes/1/assessment', value: FR.FR4 }]);
  const p6 = preview(g6), n6 = compile(g6);
  check('BD6', p6.outcome === 'PreviewPackage' && decl(p6.package, 'q.alt').assessment?.prompt === FR.FR4.prompt && n6.outcome === 'CompileFailure' && n6.wellFormed === true && eq(triples(n6.diagnostics), E.boundaries[5].expect.normal.diagnostics), `preview ${p6.outcome}; normal ${C(triples(n6.diagnostics))}`);
}
{
  const p = preview(GH).package;
  const n = need(p, 'q.pd');
  check('BD3', decl(p, 'q.pd').contract.kind === 'hole' && eq(n, { noContractIdentity: { holes: ['H-EVIDENCE'] } }), C(n));
  const g7 = patch(GH, [{ op: 'add', path: '/nodes/0/assessment', value: FR.FR4 }]);
  const a = preview(g7), b = compile(g7);
  const want = [{ code: 'UNSUPPORTED_CONSTRUCT', location: '/nodes/0/assessment' }];
  check('BD7', a.outcome === 'CompileFailure' && a.wellFormed === false && eq(triples(a.diagnostics), want) && b.outcome === 'CompileFailure' && b.wellFormed === false && eq(triples(b.diagnostics), want), `preview ${C(triples(a.diagnostics))}; normal ${C(triples(b.diagnostics))}`);
}
{
  const c = compile(load('A1/C-gerd-education.json')), d = compile(load('A1/D-gerd-education-episode-scope.json'));
  const nc = need(c.package, 'q.gerd.clinician-reported'), nd = need(d.package, 'q.gerd.clinician-reported');
  check('BD4', c.outcome === 'Compiled' && C(keyMembers(nc)) === C(['contractDigest', 'encounter', 'episode', 'query', 'subject']) && nc.key.encounter === 'N1', C(keyMembers(nc)));
  check('BD5', d.outcome === 'Compiled' && C(keyMembers(nd)) === C(['contractDigest', 'episode', 'query', 'subject']) && !eq(nc.key.contractDigest, nd.key.contractDigest), `${C(keyMembers(nd))}; digests differ ${!eq(nc.key.contractDigest, nd.key.contractDigest)}`);
}

// ---- IE: identity effects
const bases = { schematic: { src: SH, query: 'q.demo' }, C: { src: load('A1/C-gerd-education.json'), query: 'q.gerd.clinician-reported' } };
for (const v of E.identityEffects.variants) {
  const base = bases[v.base];
  const edited = patch(base.src, v.patch);
  const q2 = v.query || base.query;
  const r0 = compile(base.src), r1 = compile(edited);
  if (r1.outcome !== 'Compiled') { check(v.id, false, `edited variant did not compile: ${C(triples(r1.diagnostics))}`); continue; }
  const k0 = need(r0.package, base.query), k1 = need(r1.package, q2);
  const got = { L: eq(base.src, edited), Pkg: eq(r0.package, r1.package), D: eq(k0.key.contractDigest, k1.key.contractDigest), K: eq(k0, k1) };
  if ('LN' in v) got.LN = eq(n1(base.src), n1(edited));
  if ('Desc' in v) got.Desc = eq(desc(r0.package, base.query), desc(r1.package, q2));
  const want = Object.fromEntries(Object.keys(got).map((k) => [k, v[k]]));
  let ok = eq(got, want);
  if (v.keyMembers) ok = ok && C(keyMembers(k1)) === C(v.keyMembers);
  check(v.id, ok, `${v.edit}: ${C(got)}${v.keyMembers ? ' members ' + C(keyMembers(k1)) : ''}`);
}

// ---- NC: negative controls that must show a difference
{
  const s3 = patch(S, [{ op: 'replace', path: '/nodes/0/contract/retrieve/sources', value: ['s2', 's1'] }]);
  check('NC3', !eq(s3, SH) && firstDiff(s3, SH) === '/nodes/0/contract/retrieve/sources/0', `equal ${eq(s3, SH)}; first difference ${firstDiff(s3, SH)}`);
  const s4 = patch(S, [{ op: 'replace', path: '/nodes/2/label', value: S.nodes[2].label + ' ' }]);
  check('NC4', !eq(s4, SH) && firstDiff(s4, SH) === '/nodes/2/label', `equal ${eq(s4, SH)}; first difference ${firstDiff(s4, SH)}`);
  const s5 = patch(S, [{ op: 'remove', path: '/package/nonclinical' }]);
  check('NC5', !eq(s5, SH) && eq(compile(s5).package, compile(SH).package), `source equal ${eq(s5, SH)}; compiled package equal ${eq(compile(s5).package, compile(SH).package)}`);
  const c = load('A1/C-gerd-education.json');
  const f6 = clone(FR.FR5); delete f6.prerequisites;
  const c6 = patch(c, [{ op: 'remove', path: '/nodes/2/prerequisites' }]);
  const r6 = compile(c6);
  check('NC6', !eq(n1({ nodes: [f6] }).nodes[0], n1({ nodes: [c.nodes[2]] }).nodes[0]) && r6.outcome === 'CompileFailure' && eq(triples(r6.diagnostics), [{ code: 'SOURCE_INVALID', location: '/nodes/2' }]), `N1-equal ${eq(n1({ nodes: [f6] }).nodes[0], n1({ nodes: [c.nodes[2]] }).nodes[0])}; ${C(triples(r6.diagnostics))}`);
  const g7 = patch(G, [{ op: 'replace', path: '/nodes/2/urgency/hole/type', value: 'Decision' }]);
  const r7 = compile(g7);
  check('NC7', firstDiff(g7, GH) === '/nodes/2/urgency/hole/type' && r7.wellFormed === false && eq(triples(r7.diagnostics), [{ code: 'TYPE_MISMATCH', location: '/nodes/2/urgency/hole' }]), `first difference ${firstDiff(g7, GH)}; ${C(triples(r7.diagnostics))}`);
}
console.log(`verify: ${pass} passed, ${fail} failed`);
process.exit(fail === 0 ? 0 : 1);
```

```python av-a2b-spans.py
# AV-A2b span and coverage verifier. Usage: python3 spans.py <repo root> <compiler diagnostics JSON>
# Checks the hand-derived source maps of expectations.json against the native example bytes using the
# AV-A2b position convention, the GERD diagnostic re-location, the unmapped fallback, the position
# variants, NC1/NC2, and that the lowering table covers every grammar production exactly once.
# It is not a lexer: it only reads characters at the predicted positions.
import json, os, re, sys

root = os.path.abspath(sys.argv[1])
pack = os.path.join(root, 'docs/superpowers/records/pathway-language/authoring-validation')
art = os.path.join(pack, 'artifacts')
E = json.load(open(os.path.join(art, 'AV-A2b/expectations.json'), encoding='utf-8'))
diags = json.load(open(sys.argv[2], encoding='utf-8'))
results = []

def check(i, ok, detail=''):
    results.append(ok)
    print(('PASS ' if ok else 'FAIL ') + i + (' | ' + detail if detail else ''))

def path_of(f):
    return os.path.join(art, 'AV-A2a/examples', f[2:]) if f.startswith('N/') else f

# ---- the position convention (section 5.2): decode UTF-8, drop one leading BOM, lines end at LF or CRLF
def lines_of(b):
    s = b.decode('utf-8')
    if s.startswith('\ufeff'):
        s = s[1:]
    return [l[:-1] if l.endswith('\r') else l for l in s.split('\n')]

def parse(span):
    a, b = span.split('-')
    (l1, c1), (l2, c2) = (map(int, a.split(':')), map(int, b.split(':')))
    return l1, c1, l2, c2

def excerpt(lines, span):
    l1, c1, l2, c2 = parse(span)
    if l1 == l2:
        return {'text': lines[l1 - 1][c1 - 1:c2]}
    return {'first': lines[l1 - 1][c1 - 1:], 'last': lines[l2 - 1][:c2]}

def span_ok(lines, e, span=None):
    got = excerpt(lines, span or e['span'])
    want = {k: e[k] for k in ('text', 'first', 'last') if k in e}
    return got == want, got

def run_map(name, m, tag):
    lines = lines_of(open(path_of(m['file']), 'rb').read())
    for e in m['entries']:
        ok, got = span_ok(lines, e)
        check(f'{tag} {e["pointer"] or "(root)"}', ok, '' if ok else json.dumps(got, ensure_ascii=False))
    return lines

S = E['spans']
slines = run_map('schematic', S['schematic'], 'SM-S')
glines = run_map('gerd', S['gerd'], 'SM-G')
gmap = {e['pointer']: e['span'] for e in S['gerd']['entries']}

# ---- GERD diagnostics: compiler pointers re-located through the map, ordered by span start then compiler order
def start(span):
    l1, c1, _, _ = parse(span)
    return (l1, c1)
mapped = [{'code': d['code'], 'location': d['location'], 'hole': d.get('hole'), 'span': gmap.get(d['location']), 'mapped': d['location'] in gmap, 'i': i} for i, d in enumerate(diags)]
mapped.sort(key=lambda x: (start(x['span']), x['i']))
got = [{k: v for k, v in x.items() if k != 'i'} for x in mapped]
check('DG gerd diagnostics', got == S['gerdDiagnostics']['expect'], json.dumps(got))
for x in got:
    l1, c1, _, _ = parse(x['span'])
    check(f'DG excerpt {x["hole"]}', glines[l1 - 1][c1 - 1:].startswith('undecided ' + x['hole']))

# ---- unmapped fallback (section 5.7): resolve against the lowered value; enclosing declaration-level block
G = json.load(open(os.path.join(art, 'AV-A2b/gerd.lowered.json'), encoding='utf-8'))
def unesc(s): return s.replace('~1', '/').replace('~0', '~')
def resolves(p):
    o = G
    for k in ([] if p == '' else [unesc(x) for x in p[1:].split('/')]):
        if isinstance(o, list):
            if not k.isdigit() or int(k) >= len(o): return False
            o = o[int(k)]
        elif isinstance(o, dict):
            if k not in o: return False
            o = o[k]
        else:
            return False
    return True
BLOCK = re.compile(r'^(/ppl|/package|/references/\d+|/valueSets/[^/]+|/applicability|/nodes/\d+)')
last = max(i for i, l in enumerate(glines) if l.strip())
root_span = f'1:1-{last + 1}:{len(glines[last].rstrip())}'
for x in S['fallback']['expect']:
    p = x['location']
    ups = [p[:m.start()] for m in re.finditer('/', p)][::-1]
    anc = next(a for a in ups if resolves(a))
    m = BLOCK.match(p)
    block = m.group(1) if m and resolves(m.group(1)) else ''
    got = {'location': p, 'mapped': resolves(p), 'nearestMappedAncestor': anc, 'span': gmap.get(block, root_span) if block else root_span}
    check(f'FB {p}', got == x, json.dumps(got))

# ---- position variants of example A
A = open(path_of(S['schematic']['file']), 'rb').read()
def variant(i):
    if i.startswith('W1'): return b'\xef\xbb\xbf' + A
    if i.startswith('W2'): return A.replace(b'\n', b'\r\n')
    ls = A.split(b'\n')
    if i == 'W3':
        assert ls[56].startswith(b'  label '); ls[56] = b'\t' + ls[56][2:]
    elif i == 'W4':
        assert ls[56].startswith(b'  label "'); ls[56] = b'  label "' + '\U0001F600 '.encode() + ls[56][9:]
    elif i == 'W5':
        assert ls[31].count(b'"s2"') == 1; ls[31] = ls[31].replace(b'"s2"', b'"\\u{73}2"')
    return b'\n'.join(ls)
for x in S['positionVariants']['expect']:
    v = variant(x['id'])
    ok, got = span_ok(lines_of(v), x)
    if 'utf16End' in x:
        l1, c1, l2, c2 = parse(x['span'])
        u = len(lines_of(v)[l2 - 1][:c2].encode('utf-16-le')) // 2
        ok = ok and u == x['utf16End']
        got['utf16End'] = u
    check(f'PV {x["id"]}', ok and v != A, '' if ok else json.dumps(got, ensure_ascii=False))

# ---- NC1: every column shifted +1 must break every single-line check; NC2: swapped hole spans must fail
def shift(span):
    l1, c1, l2, c2 = parse(span)
    return f'{l1}:{c1 + 1}-{l2}:{c2 + 1}'
singles = [e for e in S['schematic']['entries'] if 'text' in e]
broken = sum(not span_ok(slines, e, shift(e['span']))[0] for e in singles)
check('NC1', broken == len(singles), f'{broken}/{len(singles)} single-line checks fail after the shift')
sw = [dict(x) for x in S['gerdDiagnostics']['expect']]
sw[0]['span'], sw[2]['span'] = sw[2]['span'], sw[0]['span']
bad = sum(not glines[parse(x['span'])[0] - 1][parse(x['span'])[1] - 1:].startswith('undecided ' + x['hole']) for x in sw)
check('NC2', bad == 2, f'{bad} swapped entries fail the excerpt check')

# ---- coverage: one lowering-table row per SYNTAX production of grammar.ebnf
g = open(os.path.join(art, 'AV-A2a/grammar.ebnf'), encoding='utf-8').read().split('===== SYNTAX =====')[1]
prods = re.findall(r'^([a-z][a-z-]*)\s+::=', g, re.M)
doc = open(os.path.join(art, 'AV-A2b.md'), encoding='utf-8').read()
table = doc.split('<!-- lowering-table:start -->')[1].split('<!-- lowering-table:end -->')[0]
rows = re.findall(r'^\| L\d+ \| `([a-z-]+)` \|', table, re.M)
dups = sorted({r for r in rows if rows.count(r) > 1})
check('COV', len(prods) == E['coverage']['productions'] and sorted(rows) == sorted(prods) and not dups,
      f'grammar {len(prods)}, table rows {len(rows)}, missing {sorted(set(prods) - set(rows))}, extra {sorted(set(rows) - set(prods))}, duplicated {dups}')

print(f'spans: {sum(results)} passed, {len(results) - sum(results)} failed')
sys.exit(0 if all(results) else 1)
```

```python av-a2b-faults.py
# AV-A2b verifier faults. Usage: python3 faults.py <repo root> <dir holding verify.cjs and spans.py>
# Builds a temporary root per run (copies of the pack and programs, libs linked read-only), applies one
# fault from AV-A2b/expectations-faults.json, and requires exactly the predicted checks to fail.
import json, os, re, shutil, subprocess, sys, tempfile

root, sdir = os.path.abspath(sys.argv[1]), os.path.abspath(sys.argv[2])
REL = 'docs/superpowers/records/pathway-language'
F = json.load(open(os.path.join(root, REL, 'authoring-validation/artifacts/AV-A2b/expectations-faults.json'), encoding='utf-8'))

def once(text, old, new):
    assert text.count(old) == 1, f'fault target occurs {text.count(old)} times: {old!r}'
    return text.replace(old, new)

EDITS = {
    'VF1': ('AV-A2b/schematic.lowered.json', '"enum": "AssertionValue.Affirmed"', '"enum": "AssertionValue.Indeterminate"'),
    'VF2': ('AV-A2b/gerd.lowered.json', '"expr": { "evidenceValue": { "ref": "q.pd" } },\n      "cites": ["src.gerd.l85-86"]', '"expr": { "evidenceValue": { "ref": "q.pd" } }'),
    'VF3': ('AV-A2b/expectations.json', '{ "pointer": "/package/id", "span": "11:9-11:30"', '{ "pointer": "/package/id", "span": "11:9-11:29"'),
    'VF4': ('verify.cjs', "    if (decl.action && !('cites' in decl.action)) decl.action.cites = [];\n", "    if (decl.action && !('cites' in decl.action)) decl.action.cites = [];\n    if (decl.kind === 'Recommendation' && !('prerequisites' in decl)) decl.prerequisites = [];\n"),
    'VF5': ('spans.py', "    if s.startswith('\\ufeff'):\n        s = s[1:]\n", ''),
    'VF6': ('spans.py', "    return [l[:-1] if l.endswith('\\r') else l for l in s.split('\\n')]", "    return s.split('\\n')"),
    'VF7': ('spans.py', "'span': gmap.get(block, root_span) if block else root_span", "'span': gmap.get(anc, root_span)"),
}

def run(fault):
    t = tempfile.mkdtemp(prefix='av-a2b-fault-')
    shutil.copytree(os.path.join(root, REL), os.path.join(t, REL))
    os.makedirs(os.path.join(t, 'libs'))
    os.symlink(os.path.join(root, 'libs/pathway-language'), os.path.join(t, 'libs/pathway-language'))
    for s in ('verify.cjs', 'spans.py'):
        shutil.copy(os.path.join(sdir, s), os.path.join(t, s))
    if fault:
        target, old, new = EDITS[fault]
        p = os.path.join(t, target if target in ('verify.cjs', 'spans.py') else os.path.join(REL, 'authoring-validation/artifacts', target))
        text = open(p, encoding='utf-8').read()
        open(p, 'w', encoding='utf-8').write(once(text, old, new))
    diag = os.path.join(t, 'diags.json')
    v = subprocess.run(['node', os.path.join(t, 'verify.cjs'), t, diag], capture_output=True, text=True)
    s = subprocess.run([sys.executable, os.path.join(t, 'spans.py'), t, diag], capture_output=True, text=True)
    out = v.stdout + s.stdout
    fails = sorted(m.group(1) for m in re.finditer(r'^FAIL (.+?)(?: \| .*)?$', out, re.M))
    errors = (v.stderr + s.stderr).strip()
    return fails, errors, out

ok_all = True
fails, errors, out = run(None)
passes = len(re.findall(r'^PASS ', out, re.M))
print(f'control (no fault): {passes} checks passed, failures {fails}, errors {"none" if not errors else errors[:200]}')
ok_all &= not fails and not errors
for f in F['faults']:
    fails, errors, out = run(f['id'])
    got, want = fails, sorted(f['fails'])
    ok = got == want and not errors
    ok_all &= ok
    print(f'{"PASS" if ok else "FAIL"} {f["id"]} ({f["edit"]}): failing {got}{"" if not errors else " ERRORS " + errors[:300]}')
print('faults: ' + ('all as predicted' if ok_all else 'NOT as predicted'))
sys.exit(0 if ok_all else 1)
```

## Repair 1 (2026-12-22)

Review: `c6298cdc` ([reviews/AV-A2b.md](../reviews/AV-A2b.md)), F1 blocking: diagnostic spans undefined for errors without tokens. Reviewed submission `6c3294dd`.

| | SHA |
|---|---|
| Pre-claim (claim base, clean worktree, equal to the remote head) | `c6298cdcc375ed0f89cce85ab3a5668227cd8b32` |
| Claim | `63f6225c6eb3b599c09600dd13f1dc9b18758810` |
| Expectations (locations, contexts, OLD list, fault predictions) | `5834edb374c2081035629fc00e7607894346d941` (pushed with merge `925eb49e`, which brought in AV-A4's concurrent claim) |
| Submission | the commit that carries this section |
| AV-B1a lexer read (read-only, never edited) | `58e36610a2709e104740e7b289a9b0afde6fb727`: `lexer.ts` sha256 `997732ee…3748`, `span.ts` sha256 `75699a68…1573` (full values in the expectations file) |

Only F1 is repaired. Everything else in this artifact (lowering table, source map, identity projections, normal and preview, authoring holes, the R-SEM-5 fallback, the equivalence contract, D-AV-01) is unchanged, and the original verifiers were rerun unchanged (R1.8).

### R1.0 Reproduction (before any change)

The AV-B1a `lexer.ts` and `span.ts` at `58e36610` were copied out of git objects and compiled with the worktree's `tsc` 5.9.3 into a scratch folder (Node v20.20.0); nothing in AV-B1a's worktree or branch was used or changed.

| Input | Actual `lexNative` diagnostic | Submitted rule applied | Problem |
|---|---|---|---|
| `language ppl-1` LF `capabilities ppl-core-v0` LF `#` space U+200B | `L3` start 3:3, end 3:3, no other field | §6.2 "token spans for L"; P4 "never on a comment" | there is no token; the one valid location (the U+200B, inside a comment) is forbidden by P4 |
| `language ppl-1` LF | `V3` start 2:1, end 2:1 | §6.2 token span; P7 EOF is "the only zero-width form" | no token, and line 2 is empty: the +1 exclusive conversion gives (1,0)–(1,1), a character that does not exist |
| 131,073 spaces | `E1` start 1:1, end 1:1 | P8 `point: true` | the raw `Span` has no `point` field; converted with +1 it highlights the first space as if it were the error |

Same raw shape (start = end) for one real character (first row) and for two locations with no character: the representation cannot be told apart from the raw span alone. Reproduced after the repair: R1.7 rows C01–C03, and `RAW C01`–`RAW C03` against the same compiled lexer.

### R1.1 Rules before and after

| Topic | Submitted (§5.2, §6.2) | Repair 1 |
|---|---|---|
| Scope of P4 (first to last character, never on whitespace or a comment) | every span | tokens and authored-construct spans only (R1.2) |
| Diagnostic location | a token span, the EOF point or P8 | one of three kinds, by an explicit `kind` (R1.3) |
| Zero-width | EOF only, `point: true` | `point` with `reason` `insertion`, `eof` or `invalid-bytes` |
| File-level | E1 as a point at 1:1 | `kind: "file"`, no position |
| E2 | "one column wide" at the first invalid byte | zero-width point before the first invalid byte, `invalid-bytes` |
| Missing or empty header line | token span (none exists) | point: `eof` at the end of the file, `insertion` before later lines |
| Raw lexer span → native | not stated | code-by-code table, using the decoded document (R1.3) |
| Editor range | inclusive end + 1 in UTF-16 per line | offset-based, editor line breaks (LF, CRLF, lone CR), UTF-16, exclusive end; points and file-level stay zero-width (R1.4) |

### R1.2 Coordinates

- **Document.** The bytes decode as UTF-8 (E2). One leading U+FEFF is dropped and occupies no position. For a file failing E2 the document is the **valid prefix**: every byte before the first invalid sequence.
- **Origin and units.** Lines from 1; columns from 1, counted in Unicode scalar values from the line start (tab = 1, a supplementary character = 1). A native line ends at LF; the CR of CRLF belongs to no line and no column; any other CR (a lone CR) is a character of its line (AV-A2a §5.6, P2).
- **Character position** `l:c`: an existing scalar, `1 ≤ c ≤ length(line l)`. **Boundary position**: `1 ≤ c ≤ length(line l) + 1` on an existing line; it names the gap before character `c` (or after the last character).
- **End of file** `EOF = (number of lines, length(last line) + 1)`, where the number of lines is the number of LFs + 1. A file ending in LF has an empty last line, so `language ppl-1` LF has EOF 2:1, and `language ppl-1` (no LF) has EOF 1:15.
- **Which rule applies where.**

| Located thing | Form | Rule |
|---|---|---|
| Token (B1a `Token.span`) | character span, inclusive | first to last character of the token; never empty (§5.2 P4–P6, unchanged) |
| Authored construct (source-map entry, compiler diagnostic span, §5.7 fallback) | character span, inclusive | first character of its first token to last character of its last token; never starts or ends on whitespace or a comment (§5.2 P4–P5, §5.4, unchanged) |
| Native diagnostic | `Location` (R1.3) | may be inside a comment, a string, whitespace or a malformed token; may be a point or file-level |

### R1.3 Native diagnostic locations

```text
Location =
  { kind: "chars", file, start: {line, column}, end: {line, column} }  // inclusive; start and end are existing characters, start ≤ end
| { kind: "point", file, at: {line, column}, reason: "insertion" | "eof" | "invalid-bytes" }  // a boundary position; covers nothing
| { kind: "file",  file }                                                // the whole file; no position
```

The five forms the review asks to distinguish:

| Form | Representation | Example |
|---|---|---|
| One actual character | `chars`, start = end, and that position is a character | C01 (U+200B), C06 (`x`), C12 (a lone CR) |
| Several characters | `chars`, start < end | C08 (`capabilities`), C20 (`"a😀`) |
| Zero-width insertion point | `point`, `reason: "insertion"`, never at EOF | C07 (empty line 2 before more lines) |
| End-of-file point | `point`, `reason: "eof"`, `at` = EOF | C02, C04, C05, G1, G2 |
| No valid decoded character | `point`, `reason: "invalid-bytes"`, `at` = EOF of the valid prefix | C25–C28 |
| File-level | `file` | C03 (E1) |

`kind` is always present and decides the form. Start = end alone never does: C05 (empty file) and C06 (`x`) have the identical raw span 1:1–1:1 and different native kinds.

**Raw lexer report → native location.** The input is the AV-B1a `LexDiagnostic` (`code`, inclusive `span`, no point flag) plus the decoded document. The raw span is copied unchanged wherever it covers characters; nothing is re-lexed.

| Raw code | Native location |
|---|---|
| `E1` | `{kind: "file"}`. The raw 1:1 is not a position: nothing is decoded. |
| `E2` | `point` at the raw start, `invalid-bytes`. The raw start is the boundary after the last valid character (B1a counts lines by LF and scalar columns over the valid prefix, BOM excluded), i.e. EOF of the valid prefix. No character is highlighted; the invalid bytes have no column. |
| `V1`, `V3` | if line `raw.start.line` exists and is non-empty: `chars`, the raw span (the whole line, terminator excluded). Otherwise a point: at the raw start if the line exists (it is then empty and the raw start is its column 1), at EOF if it does not exist (raw line 2 when line 1 has no LF, C04); reason `eof` if that position is EOF, else `insertion`. |
| `V2`, `V4` | `chars`, the raw span (the version or profile word). |
| `L1`, `L2`, `L3`, `L7` | `chars`, the raw span: the one character (L2: the CR; L7: the first character of the token or `#` that lacks its separator). It may lie in a comment (C01, C14, C22), a string (C15) or where whitespace belongs (C11–C13). |
| `L4`, `L5`, `L6` | `chars`, the raw span: the characters of the malformed escape or the unclosed string, ending at the last character that exists (C17: a backslash at end of file; C18: line end). |
| `L8`, `L9` | `chars`, the token. |
| `PPL-G` (B1c) | `chars`, the blamed token; at end of input, `point` at EOF, `eof` (G1, G2). |
| `PPL-N1`…`N3` | `chars`, the offending construct (§6.2). |

Native diagnostic record (§6.1 amended): `{source: "native", code, phase, rule, production?, location, message}`. Compared fields: `code`, `rule`, `production`, `location` (all of it, including `kind` and `reason`).

**Presentation order (§6.4 amended):** file-level first; otherwise by the location's position (`start` or `at`), a point before a character span at the same position, then compiler order. Only the first native diagnostic is normative (§6.2), so this matters only for non-normative extras and for mixing with compiler diagnostics in a printer.

**Unchanged:** compiler diagnostics keep `span` (a construct span, always characters) and `mapped`; the unmapped fallback still reports the **enclosing declaration-level block** with `nearestMappedAncestor` carried separately (§5.7, R-SEM-5; AV-B3 must keep the distinction).

### R1.4 Editor conversion

Target: LSP `Range` (0-based line, UTF-16 `character`, exclusive end). Monaco: add 1 to every line and column of the LSP range.

1. Convert a native position to an absolute scalar offset in the document: `offset(l:c) = start(l) + c − 1`, where `start(l)` is the scalar index after the `(l−1)`-th LF.
2. Convert an offset to an editor position by walking the document with the **editor's** line breaks: LF, CRLF (one break) and a lone CR all end a line; every other scalar adds 1 UTF-16 unit, or 2 above U+FFFF.
3. `chars`: start = editor(offset(start)); end = editor(offset(end) + 1). `point`: start = end = editor(offset(at)). `file`: (0,0)–(0,0) with `fileLevel: true`, which a printer shows as a file banner, not as a highlight.

Consequences: a range never covers anything the native location does not (`X` checks compare the UTF-16 text inside the editor range with the native characters); a point never widens; an EOF point is always a valid editor position (C02: (1,0) on the empty last line; C04: (0,14) at the end of line 1); a supplementary character is 2 units wide and shifts what follows (C13, C14, C15, C20, C26); a lone CR is a native character but an editor line break, so the L2 range runs from the end of one editor line to the start of the next and covers exactly the CR (C12), and a position after a lone CR is on the next editor line (C27). The submitted rule `inclusive end + 1` per line fails exactly in those last cases and on every point (`OLD` check).

**Malformed encoding.** Editors show invalid bytes in their own way (typically U+FFFD per byte or per sequence). The E2 point is before the first invalid byte, where every editor's text still equals the valid prefix, so the position is the same in every editor; nothing after it is addressed. The byte offset of the first invalid sequence is derivable from the bytes and is not part of the location.

### R1.5 The twelve situations of the repair prompt

| # | Situation | Rule | Cases |
|---|---|---|---|
| 1 | Valid token and expression spans | character spans, §5.2 P4–P6 and §5.4 (unchanged) | 90 source-map entries (§5.8), G3 |
| 2 | Invalid character inside a comment | `chars`, one character in the comment | C01, C14, C22 |
| 3 | Invalid character inside whitespace | `chars`, the character where whitespace belongs (L1), or the lone CR (L2) | C11, C12, C13 |
| 4 | Malformed token that never becomes a token | `chars` over its existing characters, quote first | C17, C18, C20 |
| 5 | Invalid and incomplete escapes | `chars` from the backslash, ending at the last existing character | C16–C19 |
| 6 | Missing and empty header lines | `chars` for a non-empty wrong line; `point` (`eof` / `insertion`) for an empty or absent one | C02, C04, C05, C06, C07, C08 |
| 7 | Missing separator, missing required syntax | L7 `chars` at the first character lacking separation; parser: blamed token or EOF point | C21, C22, G1–G3 |
| 8 | Unexpected EOF | `point` at EOF, `eof` | G1, G2 (and C02, C04, C05) |
| 9 | Encoding errors, invalid bytes | `point`, `invalid-bytes` | C25–C28 |
| 10 | File-level errors, E1 | `file` | C03 |
| 11 | Supplementary characters | one column natively, two UTF-16 units in editors | C13, C14, C15, C20, C26 |
| 12 | Line and file boundaries | EOF with and without final LF, first byte, last byte, after a lone CR, BOM | C02, C04, C05, C17, C20, C26, C27, C28, G1, G2 |

### R1.6 Integration with AV-B1a and downstream owners

AV-B1a is not changed. Its §3 convention ("◆ point" for E1, E2, empty or absent header lines and L7) is a raw inclusive span with start = end; this repair says what each means natively. All 28 raw spans of R1.7 were predicted from `lexer.ts` and observed exactly (`RAW`, 31/31 including three no-diagnostic parser cases).

| Topic | Expected behaviour (confirmed on the lexer at `58e36610`) |
|---|---|
| Lone CR and L2 | not a line end natively: no line increment; L2 is a one-character `chars` span on the CR (C12); in an editor it is the line break (R1.4). A lone CR in line 1 makes that line fail V1 with a span that includes the CR; E2 after a lone CR counts the CR as a column (C27). |
| First missing separator, L7 | one character, the first character of the token or `#` after the previous token without whitespace (C21, C22). B1a's "point" there is a character, not a zero-width point. |
| Non-ASCII header whitespace (NBSP) | header whitespace is space and tab only. NBSP between keyword and version: the keyword is not followed by whitespace, V1 on the whole line (C09). NBSP after the version: part of the word, V2 on the word (C10). |
| Missing header lines, file-level | empty or absent line → point (C02, C04, C05, C07); E1 → file (C03). |

Requirements on later slices (they cannot be met by the raw lexer report alone; none needs a B1a change):

| ID | Requirement | Owner |
|---|---|---|
| IR1 | Build native locations by the R1.3 table, with the decoded document at hand: V1/V3 need the line's length to choose `chars` or `point` (C05 and C06 have identical raw spans). Never infer the kind from start = end. | AV-B3 (combines lexical, parse and compiler diagnostics) |
| IR2 | A raw V3 on a line the file does not have (line 1 without LF) becomes the EOF point (C04). This is the one place the native position differs from the raw one. | AV-B3 |
| IR3 | The parser reports end of input as such (not a made-up token span), so it maps to the `eof` point. | AV-B1c |
| IR4 | Editor ranges by R1.4 (editor line breaks, UTF-16, zero-width points, `fileLevel`). | AV-B3 printer, AV-B10 and the UI slices that show diagnostics |
| IR5 | Re-run `RAW` against the AV-B1a head that is finally accepted (B1a Repair 1 is in progress on its branch; its prompt does not change spans). | AV-B1a re-review or AV-B3 |

No new decision is needed: the location model is this slice's own required work 3 (diagnostic model), and it changes no accepted or rejected text, no rule code and no raw lexer behaviour. D-AV-01 stays `proposed`; D-AV-02 is untouched.

### R1.7 Raw, native and editor locations

All 31 cases are in [`AV-A2b/expectations-r1-locations.json`](AV-A2b/expectations-r1-locations.json) with exact bytes; `H` = `language ppl-1` LF `capabilities ppl-core-v0` LF. Raw spans of C01–C28 are AV-B1a's output; G1–G3 are what the parser (AV-B1c) is required to report (the lexer gives no diagnostic for them, checked). Context = where the location starts (`none`: no character there).

| Case | Situation | Raw (B1a) | Native location | Editor (LSP, 0-based, UTF-16, end exclusive) | Context |
|---|---|---|---|---|---|
| C01 | reviewer example: literal U+200B in a comment (L3) | L3 3:3–3:3 | chars 3:3–3:3 | (2,2)–(2,3) | comment |
| C02 | reviewer example: only the language line and LF (V3, line 2 empty and last) | V3 2:1–2:1 | point 2:1 (eof) | (1,0)–(1,0) | none |
| C03 | reviewer example: 131073 bytes (E1) | E1 1:1–1:1 | file | (0,0)–(0,0) fileLevel | none |
| C04 | language line without LF: raw names line 2, which does not exist (V3) | V3 2:1–2:1 | point 1:15 (eof) | (0,14)–(0,14) | none |
| C05 | empty file (V1) | V1 1:1–1:1 | point 1:1 (eof) | (0,0)–(0,0) | none |
| C06 | line 1 is one character: same raw span as C05, one actual character (V1) | V1 1:1–1:1 | chars 1:1–1:1 | (0,0)–(0,1) | token |
| C07 | line 2 empty, more lines follow (V3 insertion point) | V3 2:1–2:1 | point 2:1 (insertion) | (1,0)–(1,0) | none |
| C08 | line 2 is the keyword alone (V3, whole line) | V3 2:1–2:12 | chars 2:1–2:12 | (1,0)–(1,12) | token |
| C09 | NBSP between keyword and version (V1, whole line) | V1 1:1–1:14 | chars 1:1–1:14 | (0,0)–(0,14) | token |
| C10 | NBSP after the version is part of the word (V2) | V2 1:10–1:15 | chars 1:10–1:15 | (0,9)–(0,15) | token |
| C11 | NBSP where whitespace belongs (L1) | L1 3:8–3:8 | chars 3:8–3:8 | (2,7)–(2,8) | between-tokens |
| C12 | lone CR between tokens (L2); editors break the line there | L2 3:8–3:8 | chars 3:8–3:8 | (2,7)–(3,0) | between-tokens |
| C13 | U+1F600 outside strings (L1), supplementary | L1 3:7–3:7 | chars 3:7–3:7 | (2,6)–(2,8) | between-tokens |
| C14 | U+E0001 after U+1F600 in a comment (L3), both supplementary | L3 3:4–3:4 | chars 3:4–3:4 | (2,4)–(2,6) | comment |
| C15 | U+200B after U+1F600 in a string (L3) | L3 3:9–3:9 | chars 3:9–3:9 | (2,9)–(2,10) | string |
| C16 | unknown escape \q (L4) | L4 3:8–3:9 | chars 3:8–3:9 | (2,7)–(2,9) | string |
| C17 | backslash as the last byte of the file (L4) | L4 3:8–3:8 | chars 3:8–3:8 | (2,7)–(2,8) | string |
| C18 | incomplete \u{12 at line end (L5) | L5 3:8–3:12 | chars 3:8–3:12 | (2,7)–(2,12) | string |
| C19 | \u{110000} above U+10FFFF (L5) | L5 3:8–3:17 | chars 3:8–3:17 | (2,7)–(2,17) | string |
| C20 | string unclosed at end of file, ends with U+1F600 (L6) | L6 3:7–3:9 | chars 3:7–3:9 | (2,6)–(2,10) | string |
| C21 | first missing separator: NAME glued to a STRING (L7) | L7 3:10–3:10 | chars 3:10–3:10 | (2,9)–(2,10) | token |
| C22 | missing separator before # (L7) | L7 3:2–3:2 | chars 3:2–3:2 | (2,1)–(2,2) | comment |
| C23 | 16-digit integer (L9) | L9 3:7–3:22 | chars 3:7–3:22 | (2,6)–(2,22) | token |
| C24 | reserved word as a name (L8) | L8 3:11–3:16 | chars 3:11–3:16 | (2,10)–(2,16) | token |
| C25 | byte FF after "label " (E2) | E2 3:7–3:7 | point 3:7 (invalid-bytes) | (2,6)–(2,6) | none |
| C26 | BOM, U+1F600, then overlong C0 80 (E2) | E2 3:4–3:4 | point 3:4 (invalid-bytes) | (2,4)–(2,4) | none |
| C27 | byte FF after a lone CR (E2); editors break the line at the CR | E2 1:16–1:16 | point 1:16 (invalid-bytes) | (1,0)–(1,0) | none |
| C28 | byte FF as the first byte (E2) | E2 1:1–1:1 | point 1:1 (invalid-bytes) | (0,0)–(0,0) | none |
| G1 | parser: EOF where `state` is required (B1c report, not the lexer) | parser: end of input | point 4:1 (eof) | (3,0)–(3,0) | none |
| G2 | parser: EOF without final LF | parser: end of input | point 3:10 (eof) | (2,9)–(2,9) | none |
| G3 | parser: blamed token where `state` is required | parser: blamed token 3:11–3:11 | chars 3:11–3:11 | (2,10)–(2,11) | token |

**The reviewer's three examples, before and after.**

| Example | Raw | Submitted rule → editor | Repair 1 native → editor |
|---|---|---|---|
| C01 header, `# ` U+200B | L3 3:3–3:3 | not allowed (P4: in a comment); +1 gives (2,2)–(2,3) | `chars` 3:3–3:3 → (2,2)–(2,3): the U+200B itself |
| C02 `language ppl-1` LF | V3 2:1–2:1 | (1,0)–(1,1): a character on an empty line, **invented** | `point` 2:1 `eof` → (1,0)–(1,0) |
| C03 131,073 bytes | E1 1:1–1:1 | (0,0)–(0,1): the first space, shown as if it were the error | `file` → (0,0)–(0,0) `fileLevel` |

`OLD` (computed): the submitted conversion covers a non-existent character in C02, C04, C05, C07 and C25–C28, as predicted; Repair 1 covers none (`X` 31/31).

### R1.8 Verification

Run 2026-12-22 in the isolated worktree `features/feat-ppl-av-a1` (branch head merged with the concurrent AV-A4 claim), Node v20.20.0, Python 3.12.3, `libs/pathway-language/dist` as built for the original submission (nothing tracked changed). From the repository root:

```bash
D=docs/superpowers/records/pathway-language/authoring-validation/artifacts
T=$(mktemp -d)
python3 - "$D/AV-A2b.md" "$T" <<'PY'
import re, sys
s = open(sys.argv[1], encoding='utf-8').read()
blocks = re.findall(r'^```\w+ a2b-r1-(\S+)\n(.*?)^```$', s, re.S | re.M)
assert sorted(n for n, _ in blocks) == ['location-faults.py', 'locations.cjs'], blocks
for name, body in blocks:
    assert body.strip(), name
    open(f'{sys.argv[2]}/{name}', 'w', encoding='utf-8').write(body)
PY
node "$T/locations.cjs" .                      # 94 checks (N, R, X per case, OLD)
TMPDIR="$T" python3 "$T/location-faults.py" . "$T"      # control + LF1-LF9
# with the AV-B1a lexer at 58e36610 (RAW checks; compiled outside this branch):
L=$(mktemp -d); git show 58e36610:libs/pathway-language/src/native/lexer.ts > "$L/lexer.ts"
git show 58e36610:libs/pathway-language/src/native/span.ts > "$L/span.ts"
libs/pathway-language/node_modules/.bin/tsc --outDir "$L/out" --module commonjs --target es2022 --strict "$L/lexer.ts" "$L/span.ts"
node "$T/locations.cjs" . "$L/out/lexer.js"    # 125 checks
```

The original commands of §10.4 were run unchanged (their extraction still finds exactly the three `av-a2b-` blocks; the Repair 1 blocks are named `a2b-r1-`).

| Command | Result |
|---|---|
| `node locations.cjs .` | `locations: 94 passed, 0 failed` |
| `node locations.cjs . lexer.js` (AV-B1a at `58e36610`) | `locations: 125 passed, 0 failed` (RAW 31/31) |
| `python3 location-faults.py` (all) | control 94 checks passed; LF1–LF9 PASS; `location faults: all as predicted` |
| `python3 location-faults.py . DIR LFn`, each fault alone, then the control | each LFn PASS alone; control passes after every one (the fault is applied to a temporary copy; the verifier itself is never edited) |
| §10.4 `node verify.cjs` | `verify: 47 passed, 0 failed` (CQ, CP, BD, IE, NC3–NC7: historical comparisons) |
| §10.4 `python3 spans.py` | `spans: 107 passed, 0 failed` (90 span entries, GERD diagnostics and 3 hole excerpts, fallback 3/3, position variants 7/7, NC1, NC2, COV 41/41) |
| §10.4 `python3 faults.py` | control 154 checks passed; VF1–VF7 PASS; `faults: all as predicted` |
| `sha256sum` of examples A and B | unchanged (§5.1) |
| `check-pack.py`, `check-pack.py --base c6298cdc…`, `git diff --check`, `.github/scripts/ppl-whitespace.sh` | recorded in the submission commit |

**Fault results (LF1–LF9), predicted at `5834edb3` and observed exactly on the first run:**

| Fault | Edit (on a temporary copy of `locations.cjs`) | Predicted = observed failing checks |
|---|---|---|
| LF1 | one-character span returned as an insertion point | `N`, `R` of the 11 one-character cases C01, C06, C11–C15, C17, C21, C22, G3 (22) |
| LF2 | point returned as a one-character span | `N`, `R`, `X` of the 10 point cases C02, C04, C05, C07, C25–C28, G1, G2 (30) |
| LF3 | editor end at the last character, not after it | `R`, `X` of the 20 character-span cases (40) |
| LF4 | token-only lookup drops a diagnostic outside a token or string | `N`, `R`, `X` of C01, C11–C14, C22 (18) |
| LF5 | empty or missing header line placed at the end of the previous line | `N`, `R` of C02, C07 (4); C04 unaffected (its line 2 does not exist, both rules give EOF 1:15) |
| LF6 | every scalar counted as one UTF-16 unit | `R` of C13, C14, C15, C20, C26; `X` of C13, C14, C15, C20 (9); C26 is a point, so no text is covered |
| LF7 | L4 and L5 reported file-level (no location) | `N`, `R`, `X` of C16–C19 (12) |
| LF8 | editor range of an EOF point one character wide | `R`, `X` of C02, C04, C05, G1, G2 (10) |
| LF9 | E2 as a one-character span (malformed offset treated as a decoded character) | `N`, `R`, `X` of C25–C28 (12) |

Prediction discrepancies: none. Harness corrections: none.

Not run: Node 22 and 24 (only Node 20 is installed); the `libs/pathway-language` test suite (no library code changed).

### R1.9 Acceptance accounting for F1

| Review or prompt item | Evidence | Status |
|---|---|---|
| Restrict token-endpoint rules to the relevant constructs | R1.2 table; §5.2 note | pass |
| Spans for malformed tokens, comments, missing/empty lines, escapes, EOF, encoding errors | R1.3 table; R1.5 items 2–9; C01–C28, G1–G2 | pass |
| Point representation; no start = end inference | R1.3 `kind`/`reason`; C05 vs C06; LF1, LF2 | pass |
| Editor conversion; supplementary characters; malformed encoding | R1.4; C13–C15, C20, C26; LF3, LF6, LF8, LF9 | pass |
| Raw lexer codes/spans → native diagnostics | R1.3 table; RAW 31/31 against `58e36610` | pass |
| Reviewer's examples reproduced exactly (L3 3:3, V3 2:1, E1 1:1) with raw, native and editor | R1.0, R1.7 C01–C03 | pass |
| Highlighting never invents a character | `X` 31/31; `OLD` shows the submitted rule did (8 cases) | pass |
| Integration: lone CR/L2, L7, NBSP V1/V2, missing header and file-level | R1.6; C09, C10, C12, C21, C22, C27 | pass |
| Requirements the lexer cannot meet, with owners | IR1–IR5 | pass; not implemented here |
| R-SEM-5 fallback distinction kept | §5.7 unchanged; `FB` 3/3, VF7 | pass |
| Existing behaviour preserved (identity, normal and preview, holes, lowering, semantic diagnostics) | verify 47/47, spans 107/107, VF1–VF7 | pass |
| Nine required fault detections | LF1–LF9 (mapping in R1.8) | pass |
| Lexer not changed | no AV-B1a path touched (R1.10) | pass |

### R1.10 Changed files

`artifacts/AV-A2b.md` (status line, two dated notes at §5.2 and §6.2, this section; earlier text unchanged), `artifacts/AV-A2b/expectations-r1-locations.json` (new), `TRACKER.md` (AV-A2b row and two history lines only). No change to AV-A4, AV-B1a, accepted artifacts, reviews, DECISIONS.md, engine code, fixtures, corpus, UI or CI.

### R1.11 Limitations and handoff

- The mapper and editor conversion in `locations.cjs` are a **reference for the rules**, not AV-B3's implementation; G1–G3 stand for parser reports that do not exist yet.
- Raw spans were observed on the reviewed lexer `58e36610` only; IR5 asks for a rerun on the accepted head.
- One author: the cases, rules and verifier are by the same executor; `X` and `RAW` are independent of the mapper (JavaScript's own UTF-16 indices and editor line splitting; the real lexer), which limits common-mode error.
- **Open decisions:** D-AV-01 `proposed` (unchanged, not approved); D-AV-02 `proposed`. **Next:** independent re-review of AV-A2b. No successor started.

### Appendix R1: verifier sources

```javascript a2b-r1-locations.cjs
// AV-A2b Repair 1 location verifier. Usage: node locations.cjs <repo root> [compiled AV-B1a lexer.js]
// Reference implementation of the Repair 1 rules (section R1.3-R1.5): raw lexer report -> native
// location -> editor range. It is not a lexer or parser. With a lexer path it also runs lexNative on
// every case and requires the predicted raw span (RAW checks). Expected values come from
// AV-A2b/expectations-r1-locations.json, committed before this script existed.
'use strict';
const fs = require('fs');
const path = require('path');
const root = path.resolve(process.argv[2] || '.');
const E = JSON.parse(fs.readFileSync(path.join(root, 'docs/superpowers/records/pathway-language/authoring-validation/artifacts/AV-A2b/expectations-r1-locations.json'), 'utf8'));
const lexer = process.argv[3] ? require(path.resolve(process.argv[3])) : null;
let pass = 0, fail = 0;
const check = (id, ok, detail) => { ok ? pass++ : fail++; console.log(`${ok ? 'PASS' : 'FAIL'} ${id}${detail ? ' | ' + detail : ''}`); };
const J = (v) => JSON.stringify(v);
const LF = 0x0a, CR = 0x0d;

// ---- source bytes and the decoded document (R1.2): valid UTF-8 prefix, one leading BOM dropped,
// native lines end at LF; the CR of CRLF belongs to no line; any other CR is a character.
function bytesOf(src) {
  if ('text' in src) return Buffer.from(src.text, 'utf8');
  if ('hex' in src) return Buffer.from(src.hex, 'hex');
  return Buffer.alloc(src.fill[1], src.fill[0]);
}
function documentOf(bytes) {
  const s = new TextDecoder('utf-8').decode(bytes); // drops one leading BOM; invalid bytes -> U+FFFD
  const bad = s.indexOf('\ufffd'); // cases contain no literal U+FFFD (asserted below)
  const text = bad < 0 ? s : s.slice(0, bad);
  const cps = Array.from(text, (c) => c.codePointAt(0));
  const lines = [[]], starts = [0];
  for (let k = 0; k < cps.length; k++) {
    if (cps[k] === LF) { lines.push([]); starts.push(k + 1); continue; }
    if (cps[k] === CR && cps[k + 1] === LF) continue;
    lines[lines.length - 1].push(cps[k]);
  }
  const eof = { line: lines.length, column: lines[lines.length - 1].length + 1 };
  return { text, cps, lines, starts, eof, valid: bad < 0 };
}
const same = (a, b) => a.line === b.line && a.column === b.column;
const P = (lc) => ({ line: lc[0], column: lc[1] });

// ---- R1.3: native locations
const chars = (file, start, end) => ({ kind: 'chars', file, start, end });
const point = (file, at, reason) => ({ kind: 'point', file, at, reason });
const fileLevel = (file) => ({ kind: 'file', file });
function toNative(raw, doc) {
  const f = raw.file;
  switch (raw.code) {
    case 'E1': return fileLevel(f);
    case 'E2': return point(f, raw.start, 'invalid-bytes');
    case 'V1': case 'V3': {
      const L = raw.start.line;
      if (L <= doc.lines.length && doc.lines[L - 1].length > 0) return chars(f, raw.start, raw.end);
      const at = L > doc.lines.length ? doc.eof : raw.start;
      return point(f, at, same(at, doc.eof) ? 'eof' : 'insertion');
    }
    case 'G': return raw.eof ? point(f, doc.eof, 'eof') : chars(f, raw.start, raw.end);
    default: return chars(f, raw.start, raw.end); // V2, V4, L1-L9, N1-N3
  }
}

// ---- R1.4: editor ranges (0-based lines, UTF-16 characters, exclusive end; editors break lines at LF, CRLF, lone CR)
const offset = (doc, p) => doc.starts[p.line - 1] + p.column - 1;
function toEditor(doc, off) {
  let line = 0, character = 0;
  for (let k = 0; k < off; k++) {
    const c = doc.cps[k];
    if (c === LF) { line++; character = 0; }
    else if (c === CR) { if (doc.cps[k + 1] !== LF) { line++; character = 0; } }
    else character += c !== undefined && c > 0xffff ? 2 : 1;
  }
  return { line, character };
}
function editorRange(doc, loc) {
  if (!loc) return null;
  if (loc.kind === 'file') return { start: { line: 0, character: 0 }, end: { line: 0, character: 0 }, fileLevel: true };
  if (loc.kind === 'point') {
    const s = toEditor(doc, offset(doc, loc.at));
    const end = { ...s };
    return { start: s, end };
  }
  return { start: toEditor(doc, offset(doc, loc.start)), end: toEditor(doc, offset(doc, loc.end) + 1) };
}
const flat = (r) => (r ? [r.start.line, r.start.character, r.end.line, r.end.character] : null);

// ---- independent checks (X): the location only covers characters that exist
function classAt(doc, p) {
  const ln = doc.lines[p.line - 1];
  if (!ln || p.column < 1 || p.column > ln.length) return 'none';
  let state = 'out', cls = 'none';
  for (let k = 0; k < p.column; k++) {
    const c = String.fromCodePoint(ln[k]);
    if (state === 'comment') cls = 'comment';
    else if (state === 'string') { cls = 'string'; if (c === '\\') { if (k + 1 < p.column) { k++; } } else if (c === '"') state = 'out'; }
    else if (c === '#') { state = 'comment'; cls = 'comment'; }
    else if (c === '"') { state = 'string'; cls = 'string'; }
    else cls = /[A-Za-z0-9(),+._\/@-]/.test(c) ? 'token' : 'between-tokens';
  }
  return cls;
}
const isChar = (doc, p) => p.line >= 1 && p.line <= doc.lines.length && p.column >= 1 && p.column <= doc.lines[p.line - 1].length;
function invariant(doc, loc, ed, want) {
  if (!loc || !ed) return 'no location';
  const at = loc.kind === 'chars' ? loc.start : loc.kind === 'point' ? loc.at : null;
  if (loc.kind === 'chars' && !(isChar(doc, loc.start) && isChar(doc, loc.end) && offset(doc, loc.start) <= offset(doc, loc.end))) return 'span endpoint is not an existing character';
  if (loc.kind === 'point') {
    const ln = doc.lines[loc.at.line - 1];
    if (!ln || loc.at.column < 1 || loc.at.column > ln.length + 1) return 'point outside the document';
    if (loc.reason === 'eof' && !same(loc.at, doc.eof)) return 'eof point is not the end of the file';
    if (loc.reason === 'invalid-bytes' && (doc.valid || !same(loc.at, doc.eof))) return 'invalid-bytes point is not the end of the valid prefix';
    if (loc.reason === 'insertion' && same(loc.at, doc.eof)) return 'insertion point at end of file must be eof';
  }
  // editor side, with JavaScript's own UTF-16 indices and the editor line breaks
  const eLines = [], eStarts = [];
  const re = /\r\n|\r|\n/g; let from = 0, m;
  while ((m = re.exec(doc.text))) { eLines.push(doc.text.slice(from, m.index)); eStarts.push(from); from = m.index + m[0].length; }
  eLines.push(doc.text.slice(from)); eStarts.push(from);
  for (const q of [ed.start, ed.end]) if (q.line >= eLines.length || q.character > eLines[q.line].length) return `editor position ${J(q)} outside the document`;
  const slice = doc.text.slice(eStarts[ed.start.line] + ed.start.character, eStarts[ed.end.line] + ed.end.character);
  const want16 = loc.kind === 'chars' ? String.fromCodePoint(...doc.cps.slice(offset(doc, loc.start), offset(doc, loc.end) + 1)) : '';
  if (slice !== want16) return `editor range covers ${J(slice)}, native covers ${J(want16)}`;
  const cls = at ? classAt(doc, at) : 'none';
  if (cls !== want) return `context ${cls}, expected ${want}`;
  return null;
}

// ---- run every case
const strip = (l) => (l ? (l.kind === 'chars' ? { kind: l.kind, start: [l.start.line, l.start.column], end: [l.end.line, l.end.column] } : l.kind === 'point' ? { kind: l.kind, at: [l.at.line, l.at.column], reason: l.reason } : { kind: l.kind }) : null);
for (const c of E.cases) {
  const bytes = bytesOf(c.src);
  if ('text' in c.src && c.src.text.includes('\ufffd')) throw new Error(`${c.id}: literal U+FFFD not supported`);
  const doc = documentOf(bytes);
  const raw = c.raw.code === 'G'
    ? { code: 'G', file: 'f', eof: !!c.raw.eof, start: c.raw.start && P(c.raw.start), end: c.raw.end && P(c.raw.end) }
    : { code: c.raw.code, file: 'f', start: P(c.raw.start), end: P(c.raw.end) };
  if (lexer) {
    const got = lexer.lexNative(bytes, 'f').diagnostics.map((d) => ({ code: d.code, start: [d.span.start.line, d.span.start.column], end: [d.span.end.line, d.span.end.column], file: d.span.file }));
    const want = c.raw.code === 'G' ? [] : [{ code: c.raw.code, start: c.raw.start, end: c.raw.end, file: 'f' }];
    check(`RAW ${c.id}`, J(got) === J(want), J(got));
  }
  let loc, ed;
  try { loc = toNative(raw, doc); ed = editorRange(doc, loc); } catch (e) { loc = undefined; ed = undefined; console.log(`ERROR ${c.id} ${e.message}`); }
  const nat = strip(loc);
  check(`N ${c.id}`, J(nat) === J(c.native) && (!loc || loc.file === 'f'), J(nat));
  const want = { r: c.editor, fileLevel: !!c.fileLevel };
  const got = { r: flat(ed), fileLevel: !!(ed && ed.fileLevel) };
  check(`R ${c.id}`, J(got) === J(want), J(got));
  const why = invariant(doc, loc, ed, c.context);
  check(`X ${c.id}`, why === null, why || '');
}

// ---- OLD: the submitted rule (raw inclusive end + 1, no kind) highlights a character that does not exist
const invented = E.cases.filter((c) => c.raw.code !== 'G' && !isChar(documentOf(bytesOf(c.src)), P(c.raw.end))).map((c) => c.id);
check('OLD', J(invented) === J(E.old.inventsCharacter), J(invented));
console.log(`locations: ${pass} passed, ${fail} failed`);
process.exit(fail === 0 ? 0 : 1);
```

```python a2b-r1-location-faults.py
# AV-A2b Repair 1 location faults. Usage: python3 location-faults.py <repo root> <dir holding locations.cjs> [fault ID ...]
# Each fault edits a temporary copy of locations.cjs (the edit must occur exactly once), runs it without
# a lexer, and requires exactly the failing checks predicted in AV-A2b/expectations-r1-locations.json.
import json, os, re, shutil, subprocess, sys, tempfile

root, sdir = os.path.abspath(sys.argv[1]), os.path.abspath(sys.argv[2])
only = sys.argv[3:]
E = json.load(open(os.path.join(root, 'docs/superpowers/records/pathway-language/authoring-validation/artifacts/AV-A2b/expectations-r1-locations.json'), encoding='utf-8'))

EDITS = {
    'LF1': ("const chars = (file, start, end) => ({ kind: 'chars', file, start, end });",
            "const chars = (file, start, end) => (same(start, end) ? point(file, start, 'insertion') : { kind: 'chars', file, start, end });"),
    'LF2': ("const point = (file, at, reason) => ({ kind: 'point', file, at, reason });",
            "const point = (file, at, reason) => ({ kind: 'chars', file, start: at, end: at });"),
    'LF3': ("end: toEditor(doc, offset(doc, loc.end) + 1) };", "end: toEditor(doc, offset(doc, loc.end)) };"),
    'LF4': ("    default: return chars(f, raw.start, raw.end); // V2",
            "    default: if (!['token', 'string'].includes(classAt(doc, raw.start))) return null; return chars(f, raw.start, raw.end); // V2"),
    'LF5': ("const at = L > doc.lines.length ? doc.eof : raw.start;",
            "const at = L > 1 ? { line: L - 1, column: doc.lines[L - 2].length + 1 } : raw.start;"),
    'LF6': ("else character += c !== undefined && c > 0xffff ? 2 : 1;", "else character += 1;"),
    'LF7': ("  switch (raw.code) {\n", "  if (raw.code === 'L4' || raw.code === 'L5') return fileLevel(f);\n  switch (raw.code) {\n"),
    'LF8': ("    const end = { ...s };\n", "    const end = { ...s };\n    if (loc.reason === 'eof') end.character += 1;\n"),
    'LF9': ("case 'E2': return point(f, raw.start, 'invalid-bytes');", "case 'E2': return chars(f, raw.start, raw.start);"),
}
assert sorted(EDITS) == sorted(f['id'] for f in E['faults']), 'fault table and expectations differ'

def run(fault):
    t = tempfile.mkdtemp(prefix='av-a2b-r1-fault-')
    src = open(os.path.join(sdir, 'locations.cjs'), encoding='utf-8').read()
    if fault:
        old, new = EDITS[fault]
        assert src.count(old) == 1, f'{fault}: edit target occurs {src.count(old)} times'
        out = src.replace(old, new)
        assert out != src
        src = out
    p = os.path.join(t, 'locations.cjs')
    open(p, 'w', encoding='utf-8').write(src)
    r = subprocess.run(['node', p, root], capture_output=True, text=True)
    fails = sorted(m.group(1) for m in re.finditer(r'^FAIL (.+?)(?: \| .*)?$', r.stdout, re.M))
    errors = (r.stderr + ''.join(l + '\n' for l in r.stdout.splitlines() if l.startswith('ERROR'))).strip()
    passes = len(re.findall(r'^PASS ', r.stdout, re.M))
    return fails, errors, passes, r.returncode

ok_all = True
if not only:
    fails, errors, passes, rc = run(None)
    ok = not fails and not errors and rc == 0 and passes == E['control']['checksWithoutLexer']
    ok_all &= ok
    print(f'{"PASS" if ok else "FAIL"} control (no fault): {passes} checks passed, failures {fails}, errors {errors[:200] or "none"}')
for f in E['faults']:
    if only and f['id'] not in only:
        continue
    fails, errors, passes, rc = run(f['id'])
    ok = fails == sorted(f['fails']) and not errors and rc == 1
    ok_all &= ok
    extra, missing = sorted(set(fails) - set(f['fails'])), sorted(set(f['fails']) - set(fails))
    print(f'{"PASS" if ok else "FAIL"} {f["id"]} ({f["edit"]}): {len(fails)} failing (predicted {f["count"]}); unexpected {extra}; missing {missing}{"; ERRORS " + errors[:300] if errors else ""}')
print('location faults: ' + ('all as predicted' if ok_all else 'NOT as predicted'))
sys.exit(0 if ok_all else 1)
```
