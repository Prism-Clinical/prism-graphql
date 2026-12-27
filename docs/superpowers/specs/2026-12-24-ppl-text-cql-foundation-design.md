# PPL foundation: text source, CQL logic, no JSON

Date: 2026-12-24. Status: **approved by the owner on 2026-12-24, including the six calls in section 13. Nothing here is built.** Revised the same day after an outside review and slice P0.1 (section 14). Plan: [`2026-12-24-ppl-foundation`](../plans/2026-12-24-ppl-foundation/README.md).

Labels: **Verified** (run, or read in the code at `main` `6a7be52c`), **Judgement** (a design call the owner can change). All examples are synthetic and are not clinical advice.

## 1. Summary

PPL (Prism Pathway Language) will be a text language with one compiler and one engine.

1. **JSON is removed.** Not only from rule files, but also from the compiler input, the compiled form, identities, patient-record inputs, results, test cases and tools.
2. **CQL supplies the medical logic.** Conditions, codes and value sets use a limited set of CQL with the same spelling and meaning.
3. **Datalog supplies the rule structure.** Named rules, one definition each, no loops, no dependence on order, and a traceable reason for every result.
4. **A small Prism layer supplies what neither has.** Reasons for unknown, undecided items, evidence rules, provider questions and recommendations.
5. **Known weaknesses are fixed.** Section 8 gives a rule for each.

JSON removal comes first. The behavior fixes follow, on the new foundation.

### Why

The owner wants a foundation that does not let weaknesses slip in. Today the file reader silently keeps the last of two repeated fields, so a safety exclusion can vanish, and errors have no line numbers (Verified). The cost of changing is low now: `main` has 15 PPL program files, all examples or trials, and no service imports the library (Verified).

A format change alone is not enough. A rule that can never apply is accepted today in JSON, and CQL accepts it too (Verified). Sections 7 and 8 matter as much as the syntax.

## 2. Scope

**Primary objective** (owner, 2026-12-26)

> A clinical author can write a care plan in English, have an agent translate it into executable PPL, independently verify that the translation preserves the intended clinical meaning, and evaluate its behavior against known patient scenarios.

This measures the language, the compiler, the translation agent and the testing environment together. This specification covers the language and the compiler. The goals below serve the objective and do not replace it. The trial tries the translation, the meaning check and the patient run once, on one care plan section (slice P0.9). No clinical author takes part in it.

**Goals**

- No JSON in any part of PPL that section 4 lists.
- Every problem in a source file is reported with a line, a column and the rule's name.
- Anything that looks like CQL means what it means in CQL.
- Unknown always keeps its reasons, and undecided always blocks publication.
- Existing programs give the same results after conversion, except where section 8 changes a rule on purpose.

**Not in this specification**

- Medications, doses, numbers, units, dates and repeating schedules. Section 6.3 reserves their CQL spelling so they can be added without changing the design.
- Different rules for different authors. The language is judged by what it can express and check, and it is equally strict whether a person or an agent wrote the program. How well an agent translates is a separate question, and it does count: it is measured against the primary objective, never by relaxing a check.
- The design of the translation agent and of the meaning check. Slice P0.9 tries both. If the trial passes, they need their own specification.
- Patient-record connections, storage, login and screens.
- The current live pathway engine and its JSON authoring format in `pathway-service` and `prism-admin-dashboard`. That is a separate system, and PPL does not use it.

**What would make this a failure**

- JSON survives under another name, such as an untyped tree passed between stages.
- Syntax that looks like CQL but behaves differently.
- Unknown becomes "no" anywhere.
- Two ways of writing PPL are kept for long.

## 3. Approaches considered

| Approach | Trade-off | Verdict |
|---|---|---|
| Keep JSON, with a stricter reader | Smallest change. Rules stay hard to read, and JSON remains the foundation | Rejected by the owner |
| Finish the custom text syntax (D-AV-02 proposal) | Designed and reviewed, but reinvents spelling CQL already defines | Replaced by this specification |
| Adopt full CQL and its engine | Least to build. An empty chart becomes "no", and reasons for unknown are lost (Verified) | Rejected; the RFC also rejects two engines (line 148) |
| **CQL subset + Datalog structure + small Prism layer, on PPL's engine** | We own a grammar and must stay faithful to CQL | **Chosen** |

## 4. Removing JSON

### 4.1 Where it is today

30 of the library's 42 source files use JSON types or functions, 24 test files name `.json` files, and `try/` holds 21 JSON files (Verified). "Any part" therefore means all of these:

| Part | Today | Replacement |
|---|---|---|
| Program source | `*.ppl.json` | `*.ppl` text (section 5) |
| Compiler input | Any parsed JSON object | `compile(sourceText, fileName)`. No entry point accepts an object |
| Compiled program | Frozen copy of the JSON source | Typed declarations with source positions |
| Error locations | JSON Pointer, such as `/nodes/8/exclusions/0` | File, line, column, end and rule name |
| Patient records in the engine | `JsonValue` | Typed records (4.2) |
| Identities, digests and equality | SHA-256 of canonical JSON (RFC 8785); 22 call sites | SHA-256 of a typed encoding (4.3) |
| Scenarios and expected results | `*.json` | `*.pplcase` text (4.4) |
| Conformance fixtures | 181 JSON files under `docs/`, read by the tests | Typed TypeScript test data in the library (4.4) |
| Assessment requests, answers and registry | JSON files | Typed values; `*.pplcase` statements in tools and tests |
| Printed results | Text, or `--json` | Text; `--json` is replaced by `--full` |
| Quoting text in messages | `JSON.stringify` | One small `quote()` function |
| Dependency | `canonicalize` | Removed |

### 4.2 Typed records

- **R-REC-1** The engine accepts only typed values: record, retraction, coverage statement, failure, rejected item and context.
- **R-REC-2** Every record field is one of `Present(value)`, `Absent` or `Malformed(kind, text)`. Bad data must still reach the engine, because it has to produce Unknown(Invalid) or Unknown(Missing), never "yes" or "no".
  - `kind` is a closed list: `null`, `number`, `boolean`, `text` (text where another kind was expected), or `structure`.
  - A number's `text` is its exact decimal value in one normal form, so 1, 1.0 and 1E0 are the same, and 0 and -0.0 are the same. This keeps today's rules (fixtures CAN-08 to CAN-10). Absent, `null` and a bad string stay three different things (CAN-04).
- **R-REC-3** An unrecognized field of a **record** is kept as `Unrecognized(name, text)` and reported (R-FIX-3), but is **not** part of the record's identity, as today (CAN-05). Two copies that differ only there are one record. Coverage, failure, rejected-item and retraction-gap statements keep today's rule: same ID with any different content stays separate.
- **R-REC-5** One builder is the only way to make a record. The caller must state every known field as present, absent or malformed, so nothing is left out by accident. A service that cannot convert a record must pass a rejected item instead of dropping it, which keeps the result unknown.
- **R-REC-4** These types replace `JsonValue`. No type meaning "any value" may take its place.

### 4.3 Identity

- **R-ID-1** Identities use SHA-256 over **deterministic CBOR** (RFC 8949, section 4.2.1). It is a published standard, is typed, and has one byte form for each value. *(Judgement. The alternative is hashing canonical PPL text, but a formatting change would then change identities.)*
- **R-ID-2** Only text, booleans, null, arrays and text-keyed maps are allowed. Numbers are rejected until PPL has numbers.
- **R-ID-3** Text must be valid Unicode. Lone surrogates are rejected, as today.
- **R-ID-4** Every digest scheme gets a new name (`…/1`). Old and new digests are never compared. No stored PPL data needs migrating, because no service uses the library.
- **R-ID-5** Two contracts that share an identity today must share one afterwards, and two that differ must still differ.
- **R-ID-6** Spacing, comments and declaration order never affect a contract identity.

### 4.4 Case files

One text format covers patients and expected results. It uses the same lexer as PPL, and CQL's `Tuple { … }` spelling for records.

```
case "Alarm status conflicts"
  program GerdAdvice version '0.1.0'
  subject 'p1' episode 'e1' encounter 'n1'
  snapshot 'snap-1'
  record Tuple { source: 's1', localId: 'r1', revision: '1', assertion: 'Affirmed' }
  record Tuple { source: 's1', localId: 'r2', revision: '1', assertion: 'Denied' }
  expect evidence "Alarm symptom" Unknown because Conflicting
  expect recommendation "Smaller meals" Unresolved
```

The example is shortened; real records name every field they supply.

- **R-CASE-1** An omitted field is `Absent`. `malformed '…'` writes a bad value on purpose. Nothing is defaulted.
- **R-CASE-2** A repeated field or clause is an error.
- **R-CASE-3** A case that expects a rule the program does not have is an error, not a pass.
- **R-CASE-4** Results the case does not mention are listed as "not checked".
- **R-CASE-5** Context, coverage, retraction, failure, rejected-item and assessment statements must be able to express every existing scenario.
- **R-CASE-6** Case files check final results. Tests of internal evidence steps, which most of the 181 conformance fixtures are, become typed TypeScript data next to the tests. Convert them with a one-time script and check the counts match. Fixtures that pin JSON bytes are replaced by identity tests (T9), and each replacement is listed.

### 4.5 Edges

- **R-EDGE-1** Systems around PPL may use JSON by their own standards, such as GraphQL replies and FHIR. The service that receives such data converts it to typed records **before** calling PPL. The PPL library contains no JSON adapter.
- **R-EDGE-2** If PPL programs are stored later, the source text is stored as text, not in a JSON column.
- **R-EDGE-3** `package.json`, its lock file and `tsconfig*.json` stay. The JavaScript tools require them, and they are not part of PPL.
- **R-EDGE-4** Historical JSON in `docs/` records stays as history. The library and its tests must not read it.

### 4.6 Keeping it out

- **R-GUARD-1** A check in the test suite fails if library source, tests or `try/` contain a `.json` data file, `JSON.parse`, `JSON.stringify`, `JsonValue`, `canonicalize` or a JSON import.
- **R-GUARD-2** The comparison with official CQL tools (R-CQL-4) lives in its own development package outside the library, because those tools may use JSON internally. The library never imports it. The owner kept this on 2026-12-27 as the one standing exception to "no JSON": JSON is allowed only inside an outside tool that PPL is compared against, never in anything PPL reads, writes or stores.

## 5. The language

### 5.1 One program

```
ppl 2
library GerdAdvice version '0.1.0'
nonclinical

codesystem "Demo": 'demo-cs'
valueset "Reported GERD codes": 'trial-vs/gerd-reported' version '0'
valueset "Alarm codes": 'trial-vs/gerd-alarm' version '0'

expansion "Reported GERD codes" covers "Demo" codes { 'gerd-reported' from "Demo" }
expansion "Alarm codes" covers "Demo" codes { 'dysphagia' from "Demo" }

citation "GERD 104-110"
  file 'gerd.md' sha256 '<64 hex characters>' lines 104 to 110
  quote line 104 'Eat smaller, more frequent meals'

evidence "Reported GERD"
  policy 'explicit-assertion' version '1'
  records 'demo-model/DemoAssessment' version '0.1'
  sources 's1', 's2'
  concept in "Reported GERD codes"
  corrections 'demo-policy/same-source-amend' version '1'
  admit episode same, encounter same, kind 'ClinicianDocumented'
  established when assertion = 'Affirmed'
  refuted when assertion = 'Denied'

evidence "Alarm symptom"
  policy 'explicit-assertion' version '1'
  records 'demo-model/DemoAssessment' version '0.1'
  sources 's1', 's2', 's-assess'
  concept in "Alarm codes"
  corrections 'demo-policy/same-source-amend' version '1'
  admit episode same, encounter same, kind 'ClinicianDocumented', 'PatientReport'
  established when assertion = 'Affirmed'
  refuted when assertion = 'Denied'
  ask clinician 'Is an alarm symptom present?'
    answers 'Affirmed', 'Denied'
    settles missing, conflicting, invalid

applicability "In scope": true

define "Has reported GERD": "Reported GERD".value
define "Has alarm symptom": "Alarm symptom".value

recommendation "Smaller meals"
  action education 'Eat smaller, more frequent meals'
  indicated when "Has reported GERD"
  requires none
  excluded when "Has alarm symptom"
  safety 'nonclinical-no-safety-checks' version '0'
  review clinician
  cites "GERD 104-110"
```

### 5.2 Which part is whose

| Part | Origin |
|---|---|
| `library`, `codesystem`, `valueset`, `define`, quoted names, comments, expressions | CQL |
| One definition per name, dependencies, evaluation order, explanations | Datalog's ideas |
| `ppl`, `nonclinical`, `expansion`, `citation`, `evidence`, `applicability`, `undecided`, `finding`, `recommendation`, `case` | Prism |

- **R-LANG-1** Every Prism statement starts with a word CQL does not use to start a statement, so a reader can tell the two apart.
- **R-LANG-2** A PPL file is not a CQL file, and no CQL conformance is claimed. Each `define` expression that contains no `undecided` item must be valid CQL.
- **R-LANG-3** The author does not write an approval state. Every source file is a draft; approval is recorded outside it. This removes today's `package.state` field, which accepts any text, such as "Drfat".
- **R-LANG-4** Each clause appears at most once, and a repeat is an error naming both lines. Every clause is required unless this specification calls it optional. `none` says "deliberately empty".
- **R-LANG-5** Optional clauses are `nonclinical`, `ask`, `cites`, `quote`, and a free-text `rationale` on the library or any declaration. `quote line N '…'` may repeat, once for each line.
- **R-LANG-6** `admit encounter any` writes today's episode-only rule.
- **R-LANG-8** Applicability has a name. Recommendations are bound to it automatically, as today. Findings are not, so they must name it in their condition, as today.
- **R-LANG-9** Conversion removes only these JSON fields: `package.state` (R-LANG-3), `sourceStatus` (its text moves to the library's `rationale`), an action's own citations where they equal the recommendation's, and fields with one fixed value (`subject`, `output`, `answerType`). Any other field that has no text form is a defect in this specification and must be raised, not dropped.
- **R-LANG-10** Evidence is read with `.value` only inside a `define`, as today. Elsewhere, name the `define`. The error message says so.
- **R-LANG-11** Order is free after the `ppl` and `library` lines, both for declarations and for clauses inside one. Commas separate items in a list. `none` writes an empty list, including `kind none`. `rationale` may follow any declaration, and `cites` any except a citation. `version` is optional on `codesystem` and `valueset`, as in CQL.
- **R-LANG-12** CQL keywords, such as `implies` and `context`, cannot be unquoted names. PPL's own words cannot either. Quoted names are free.
- **R-LANG-13** An escape that produces invalid Unicode is an error at the escape. This is stricter than today's compiler, which accepts such IDs. No existing program uses one.
- **R-LANG-7** Source is UTF-8, at most 131,072 bytes, with nesting at most 64 deep. Invisible direction-changing characters are rejected.

### 5.3 Undecided items

```
undecided "Second-trimester rule": Boolean
  explains 'The source allows it in one line and restricts it in another.'
  cites "UTI 178", "UTI 199"

define "May use in second trimester": undecided "Second-trimester rule"
```

An item can also stand for a whole evidence rule: `evidence "Alarm symptom": undecided "Alarm evidence rule"`.

- **R-UND-5** The types are `Boolean` (a condition, or one evidence criterion), `Conditions` (a whole `requires` or `excluded when` list), `Evidence`, `Urgency` and `Safety`. These cover every undecided position the compiler accepts today.
- **R-UND-7** A whole list is written `requires undecided list "X"` or `excluded when undecided list "X"`. Without `list`, it is one undecided condition. The reader never needs to look up the type.
- **R-UND-8** One item may be used in several places. It is one decision, reported once.
- **R-UND-9** `urgency` can only be written as undecided for now, because the engine supports nothing else.
- **R-UND-6** Evidence with any undecided clause is undecided as a whole and gives no patient value, as today.
- **R-UND-1** An undecided item can stand anywhere a typed value or clause is allowed, including inside a larger condition. Its type must fit the position.
- **R-UND-2** Any undecided item blocks publication, even if no patient is affected.
- **R-UND-3** It is never patient uncertainty, and it never asks for patient data.
- **R-UND-4** The word `undecided` in a condition is not valid CQL (Verified), so it cannot be mistaken for CQL.

### 5.4 Findings

`finding "Name": <condition>` with a required `label '…'` and optional `heading`, `urgency` and `cites` reports a condition as a result. It keeps today's meaning.

## 6. What comes from CQL

Baseline: CQL 1.5.3, as the RFC already pins.

### 6.1 Rules

- **R-CQL-1** Adopted syntax keeps CQL's spelling, precedence, types and result for every input.
- **R-CQL-2** A CQL feature outside the subset is rejected with "not supported in PPL" and the reason. It is never given a different meaning.
- **R-CQL-3** `"Name".value` is the only way to read evidence in a condition. To CQL, evidence is a tuple with a Boolean `value`. The engine carries the causes of unknown alongside it, and authors cannot discard them. A `define` must be Boolean: one that names evidence without `.value` is refused with `TYPE_MISMATCH`, as today's compiler does, although official CQL accepts it.
- **R-CQL-4** Tests compare PPL with an official CQL implementation on true, false and unknown for every adopted operator.

### 6.2 Ledger for this version

| CQL feature | Decision | Reason |
|---|---|---|
| `library`, `codesystem`, `valueset`, quoted names, comments | Adopt | Same need |
| `define` | Adopt | Named rule |
| `and`, `or`, `not`, parentheses, `true`, `false` | Adopt | Same three-valued results PPL needs |
| `=` | Adopt only between a record's choice field and one of its listed values | Other comparisons have no supported type yet |
| `exists` | Reject | Turns an empty chart into "no" |
| `is null`, `is true`, `is false`, `Coalesce`, `IfNull`-style defaults | Reject | Turn unknown into an answer. `is true` gave false for unknown (Verified) |
| `null` | Reject | Unknown must have a reason |
| Retrieve `[Type: "Codes"]` and queries | Reject | Return a list, which cannot tell "not recorded" from "recorded as no". `evidence` replaces them |
| Tags in comments | No meaning | A comment must never change behavior |
| `if`, `case`, `xor`, `implies`, functions, `include`, `parameter`, `context`, `using` | Leave out | No current need |
| Quantities, units, dates, intervals, `Count` | Reserve | See 6.3 |

### 6.3 Reserved for later

When PPL adds numbers, units, dates, ranges or counting, it must start from CQL's spelling and semantics. Until then they are rejected as "reserved". Two known points need a decision at that time: comparing 5 mg with 3 cm gives unknown without an error, and queries drop duplicates by default (both Verified).

### 6.4 What we reuse

- **The grammar.** Copy the needed rules from `grammar/cql.g4` in `cqframework/clinical_quality_language` (Apache 2.0) at one pinned commit that matches 1.5.3. Keep the licence notice and record what was removed or added. Generate the parser with ANTLR. *(Judgement; the trial confirms it.)*
- **The official compiler and engine as test references only.** They are development dependencies and never decide a PPL result. The JavaScript compiler is in beta.

### 6.5 Old and new error codes

| Today | New |
|---|---|
| `UNDEFINED_REFERENCE`, `TYPE_MISMATCH`, `CYCLIC_EXECUTION_DEPENDENCY`, `EXCLUSIVE_BRANCH_OVERLAP` | Unchanged |
| `UNRESOLVED_AUTHORING_HOLE` | `UNDECIDED_ITEM` |
| `INVALID_DECLARATION_ID` | `DUPLICATE_NAME`; for a badly formed name, `SYNTAX_ERROR` |
| `SOURCE_INVALID` | `MISSING_CLAUSE`, `REPEATED_CLAUSE` or `SYNTAX_ERROR`, whichever fits |
| `UNKNOWN_EXECUTABLE_PROPERTY`, `UNSUPPORTED_CONSTRUCT` | `CQL_NOT_SUPPORTED` or `CQL_RESERVED` for CQL features, otherwise `SYNTAX_ERROR` or `TYPE_MISMATCH` |
| `UNSUPPORTED_CONTEXT_REFERENCE`, `UNSUPPORTED_PROOF_FRAGMENT` | None. Text has no way to write these mistakes |

## 7. What comes from Datalog

- **R-DL-1** Each name has exactly one definition in one namespace, and every reference must resolve.
- **R-DL-2** The compiler works out dependencies from references. Authors never write an edge list or an order.
- **R-DL-3** Loops are rejected, and the error lists the full loop.
- **R-DL-4** Reordering declarations or records never changes a result.
- **R-DL-5** Absence is never "no". `not` works only on a condition's value, and "not unknown" is unknown. This is the deliberate departure from Datalog.
- **R-DL-6** Every result has an explanation that can be followed back: result → rules → evidence → records and citations.
- **R-DL-7** The compiler analyzes the rule graph before any patient is seen (R-FIX-2).

Datalog's `:-` syntax, recursion and engines are not used.

**Combining unknowns.** `and` is false if any part is false; otherwise unknown if any part is unknown; otherwise true. `or` is the mirror image. An unknown result carries the reasons from every unknown part. `not` keeps the reasons. The explanation keeps every part, including those that did not decide the result.

## 8. Fixing the known weaknesses

These are gaps in behavior that already exists. Each was reproduced on `main` (Verified) unless marked.

### R-FIX-1 Provider answers that change nothing

**Today:** an answer is accepted, but a conflict or invalid record stays unresolved.

**Rule**

- `ask … settles …` names which causes an answer may settle: `missing`, `conflicting`, `invalid`, `inadmissible`, `indeterminate`. At least one is required.

| Word | What it covers |
|---|---|
| `missing` | No record matches, and coverage is complete |
| `conflicting` | Records disagree, or versions of one record do |
| `invalid` | A matching record has a missing or unreadable field |
| `inadmissible` | Records exist, but from another episode or encounter, or of a kind not admitted |
| `indeterminate` | A record neither establishes nor refutes. The engine reports this as InsufficientEvidence with reason `NonInformativeSeen` |

InsufficientEvidence caused by coverage is a gap, not `indeterminate`.

- The engine lists the records the question is about, by key, revision and digest, when it asks. The answer carries that list. Those records stop counting toward the value and stay visible as "settled by provider answer".
- A record that is not on the list, including a changed version of one that is, still counts. If it disagrees with the answer, the result is Unknown(Conflicting) again.
- An answer settles only records, or their complete absence. It never settles a **gap**: incomplete coverage, a failed source or a rejected item. This matches the rule kept at the end of this section.
- If a gap exists, or a current cause is not listed in `settles`, the question is not asked. The result says what must be corrected instead.
- `settles` is part of the evidence contract's identity, so an answer given under one rule cannot be used under another.

**Needs a new policy.** The current policy, `explicit-assertion-v0`, forbids giving any source precedence (evidence contract section 4 and its list of unsupported features). R-FIX-1 and R-FIX-4 therefore define `explicit-assertion` version `1`. Every `evidence` statement names its policy. Steps 1–5 use version `0`, which rejects `settles`; step 6 adds version `1`, converts the active programs and removes version `0`. This follows Stage A lines 225 and 485, which allow provider precedence only through the query's own contract.

### R-FIX-2 Rules that can never work

**Today:** these compile with no message: the same condition as indication and exclusion, or as requirement and exclusion; an exclusion that is always true; no admitted assertion kind; an empty value set; opposite conditions; unused evidence.

**Rule:** the compiler reports

| Code | Severity | When |
|---|---|---|
| `RECOMMENDATION_NEVER_PROPOSED` | Error | No combination of evidence answers allows it |
| `EVIDENCE_NEVER_MATCHES` | Error | Its value set or admitted kinds are empty |
| `CONDITION_CONSTANT` | Warning | A `define` with evidence in it is always true or always false |
| `CLAUSE_NO_EFFECT` | Warning | Removing one listed condition never changes the outcome |
| `UNUSED_DECLARATION` | Warning | No recommendation or finding depends on it |
| `ANALYSIS_LIMIT` | Warning | More than 20 evidence items feed one result, so it was not checked |

**Method.** Try every true/false combination of the evidence items feeding a result. Unknown need not be tried: with `and`, `or` and `not`, filling in an unknown never undoes a settled result, so anything reachable with unknowns is reachable without them. Evidence items with the same contract identity count as one. An undecided item may go either way, so it never causes a false error. An error message names the clauses that conflict.

Stage A section 6.5 treats contradictions as reviewable messages. Making the first two rows errors is stricter. *(Judgement)*

### R-FIX-3 Evidence set aside without a trace

**Today:** some records are left out of the printed result, an unauthorized amendment appears nowhere in the query result, and unrecognized record fields are ignored.

**Rule:** for each evidence item, every supplied record appears exactly once: **used**, **contributed to unknown** (for example, conflicting or malformed), or **set aside** with a reason. Set-aside reasons include: wrong episode or encounter, kind not admitted, source not declared, code not in the value set, amended, retracted, unauthorized amendment, indeterminate, settled by an answer. Unrecognized fields are listed with their record. The default printed output shows this.

### R-FIX-4 Records that disagree

**Today:** an alarm symptom recorded as both Denied and Indeterminate counts as absent, so the recommendation is proposed. Affirmed with Indeterminate counts as present. Affirmed with Denied is already Unknown(Conflicting).

**Rule** *(decided by the owner on 2026-12-27; it replaces the first version, which made only Denied with Indeterminate unknown)*

- PPL never picks a winner between a patient's records by a rule of its own. No record wins for being newer, and no answer wins for being the cautious one.
- Records disagree when the admitted current records for one evidence item do not all fall in the same class: establishes, refutes, or neither. The disagreement has exactly one kind from a closed list, so the compiler, the engine and tools can test for it by name:

| Kind | The records include |
|---|---|
| `established-refuted` | One that establishes and one that refutes |
| `established-indeterminate` | One that establishes and one that does neither, and none that refutes |
| `refuted-indeterminate` | One that refutes and one that does neither, and none that establishes |

- **Default.** Evidence whose records disagree is Unknown(Conflicting) and carries the kind. Nothing that needs it is decided, and it is raised to the provider who is running the care plan for that patient. The result lists every record involved with its class, source and date, earliest first; a record with no usable date is listed last and marked.
- The kind does not depend on which class a rule calls "established". A rule for "no G6PD deficiency" and a rule for "G6PD deficiency" over the same records are both unknown.
- A record that *might* be admitted, for example because its encounter is unknown, counts as a possible disagreement: the result is unknown and that record's own causes are added.
- Records outside the evidence item's episode or encounter are not admitted, so they never disagree with records inside it. A finding from an earlier pregnancy does not conflict with one from this pregnancy when the care plan asks about this one.
- **The care plan may say otherwise, one evidence item at a time.** It already chooses which assertions establish and which refute. A way to say how a named kind is handled for one item, such as "a later record replaces an earlier indeterminate one", is not designed yet. Until it is, only the default exists.
- The compiler never refuses a care plan for not saying how disagreement is handled. A care plan that disagrees with itself is a different matter and is an error (R-FIX-2).
- `settles conflicting` covers all three kinds. `settles indeterminate` covers only evidence whose records all do neither. *(Judgement)*

*(Judgement: this sends more cases to the provider than today, including Affirmed with Indeterminate, which today is a plain yes.)*

### R-FIX-5 Undecided items that show for every patient

**Today:** `false and undecided` is undecided, so an item shows as undecided even for a patient it cannot apply to. This follows the current contract (line 173).

**Rule:** an undecided item affects a patient's result only if it **matters** (defined below).

| What matters for this patient | Result |
|---|---|
| Nothing | The normal result, listing the item as "undecided, no effect for this patient" |
| Unknown evidence only | Unresolved, with its causes |
| An undecided item only | Undecided, naming the item |
| Both | Undecided, naming the item and listing the unknown causes |

R-UND-2 is unchanged, so publication stays blocked in every row.

**"Matters".** An item is *open* if it is unknown or undecided. A condition is open if its result is not settled yet.

- An open item matters to a condition if there is a path from the item up to that condition on which every condition is open. So X does not matter in `false and X`, and does in `true and X`.
- For a recommendation, take the first row that fits:

| State | What matters |
|---|---|
| Indication is false | Nothing |
| An exclusion is true | Open items in the indication |
| Otherwise | Open items in the indication, requirements and exclusions |

- An undecided safety policy matters unless the recommendation is already not applicable or withheld. Undecided urgency affects only the urgency, as today.

This never misses an item that could change the result. In 20,000 random formulas it missed none, and in 721 it listed an extra item (Verified). An extra question is the safer error. It needs no limit on the number of items.

### R-FIX-6 Questions that cannot matter

**Today:** a question is raised even when the recommendation already does not apply.

**Rule:** ask only if the evidence matters, as defined in R-FIX-5, to a recommendation or finding for this patient.

### R-FIX-7 Citations that are never checked

**Today:** the compiler does not open cited files.

**Rule:** `compile` takes the cited documents as text, supplied by the caller, and checks the SHA-256, the line range and that each quote appears on its stated line, inside that range. A mismatch is an error. A document that was not supplied gives `CITATION_NOT_CHECKED`, which blocks publication. A finding whose `label` or `heading` does not appear in the lines it quotes gives a warning. Repository checks do this today for the programs under `docs/`. A recommendation with no citation gives a warning. The check shows that the text exists, not that it supports the rule.

### R-FIX-8 Repeated fields and unclear errors

Repeats are rejected by R-LANG-4 and R-DL-1. Every diagnostic has a stable code, severity, position, rule name and plain message, and a second position where two lines conflict. After a syntax error, the parser continues at the next statement, so one run reports as many real errors as possible. Bad source never throws.

### R-FIX-9 Documentation error

`libs/pathway-language/README.md:495` says episode-only admissibility is not implemented. It is. Correct it.

### Kept on purpose

An Affirmed record with incomplete coverage stays Unknown(InsufficientEvidence), as the current evidence contract requires.

## 9. Order of work

Each step ends with all checks passing. No step runs both formats longer than needed.

| Step | Work | Done when |
|---|---|---|
| 0. Trial | Throwaway. Write the GERD and UTI drafts in this syntax and convert them to today's compiler input. Have an agent translate the UTI section, and check its meaning independently | Results match today's; a list shows what CQL supplied and what did not fit; the agent's translation is scored on 16 patients. **Owner decides whether to continue** |
| 1. Parser | Grammar, typed source tree, positions, error recovery | All section 5 examples parse; malformed input tests pass |
| 2. Compiler | `compile(text)` produces the typed program; convert the active programs | Every converted program gives the same outcomes as its JSON version |
| 3. Records and cases | Typed records, `.pplcase`, convert 21 `try/` files, 181 conformance fixtures and the program examples. Probably the largest step | Every existing case has a converted version with the same expected result, except the listed replacements (R-CASE-6) |
| 4. Identity | CBOR encoding, new scheme names | R-ID-5 and R-ID-6 tests pass |
| 5. Remove JSON | Delete the old entry points, files, options and dependency; add R-GUARD-1 | The guard passes with no exceptions beyond 4.5 |
| 6. Behavior fixes | R-FIX-1 to R-FIX-7, one at a time | Each fix's tests pass, and only results that fix intends to change have changed |
| 7. Documents | Update the README, RFC, contract and plan (section 11) | No current document calls JSON the source |

Steps 1–5 must not change the result of any program that compiles today. They do add forms the engine did not accept: `or`, `not`, and undecided items inside a condition. Step 6 changes it on purpose. Keeping them apart shows whether a changed result came from the conversion or from a fix. R-FIX-8 is delivered by steps 1 and 2, and R-FIX-9 by step 7.

During steps 2–4, a temporary comparison tool may read the old JSON. Step 5 deletes it.

## 10. Acceptance tests

| ID | Test | Requirement |
|---|---|---|
| T1 | Converted programs and cases match their JSON results, comparing outcomes, diagnostic codes (6.5), outputs, causes, supporting records and undecided markers. Traces, positions and the fields listed in R-LANG-9 are not compared. A one-item `all` has no text form and becomes the item itself. Contract digests are compared directly until step 4 | Steps 2, 3 |
| T2 | `and`, `or`, `not` match an official CQL engine on all combinations of true, false and unknown, nested two deep | R-CQL-4 |
| T3 | Each rejected or reserved CQL feature gives its named error and position | R-CQL-2 |
| T4 | A repeated clause, field and name are each rejected, naming both lines | R-LANG-4, R-DL-1, R-CASE-2 |
| T5 | Three errors in three statements give three positioned diagnostics in one run | R-FIX-8 |
| T6 | Random and truncated input never throws or hangs | R-FIX-8 |
| T7 | 300 shuffles of declarations and records give identical results | R-DL-4 |
| T8 | Every malformed record field gives Unknown, never yes or no | R-REC-2 |
| T9 | Contracts that share or differ in identity today still do | R-ID-5 |
| T10 | Provider answers settle each listed cause; a later disagreeing or changed record reopens the conflict; a gap or unlisted cause raises no question; changing `settles` changes the contract identity | R-FIX-1 |
| T11 | Each example under R-FIX-2 "Today" gives its code; an undecided item gives no false error; 21 evidence items give `ANALYSIS_LIMIT` | R-FIX-2 |
| T12 | For each evidence item, used + contributed-to-unknown + set-aside records equals supplied records, in every case | R-FIX-3 |
| T13 | Each kind of disagreement gives Unknown(Conflicting) with that kind, whichever class the rule calls established; a possible disagreeing record does too; records outside the episode or encounter never disagree; the records are listed earliest first; a care plan that says nothing about disagreement still compiles | R-FIX-4 |
| T14 | Each row of the R-FIX-5 table; publication stays blocked in all of them | R-FIX-5, R-UND-2 |
| T15 | No question is raised when no answer could change a result; one is raised when it could, including for `A or not A` with A unknown. The path rule is compared with trying every combination on random formulas | R-FIX-6 |
| T16 | Wrong hash, wrong lines, wrong quote and a missing document each give their diagnostic | R-FIX-7 |
| T17 | The JSON guard fails when a JSON use is planted, and passes on the final tree | R-GUARD-1 |

For each fix, also undo the fix and confirm its test fails.

## 11. Effect on existing decisions and plans

If approved, this specification replaces:

| Existing | Change |
|---|---|
| RFC line 50, JSON as the initial canonical source | Text is the only source. The RFC anticipated text only as another view of the same model |
| First-program contract line 14 ("written as a typed JSON source model"), and line 173 on undecided items | Replaced by sections 5 and R-FIX-5 |
| Evidence contract section 4, `explicit-assertion-v0`: no precedence, and Denied with Indeterminate is "no" | Policy version `1` replaces it in step 6 (R-FIX-1, R-FIX-4) |
| First-program contract lines 175–176, undecided evidence | Unchanged (R-UND-6) |
| D-AV-01 (proposed): convert text to the JSON compiler input | Rejected |
| D-AV-02 (proposed): custom syntax | Replaced by section 5 |
| D-AV-03 (proposed): case formats | Physical formats replaced by 4.4; the rules that keep expected results independent stay |
| AV-A2a, AV-A2b (accepted) | Kept as history; error-handling and equivalence ideas can be reused |
| AV-B1a to AV-B4b | Re-planned to steps 0–2. The unmerged lexer is reused only if the trial shows it fits |
| AV-A4 (in review), AV-B5 to AV-B10 | Check for JSON assumptions before starting |
| Composition study | Its research records are not architecture and are unaffected |

I read the slice lists and decisions, not every slice in full. Step 7 must search all plan documents for remaining JSON assumptions.

## 12. Risks

| Risk | Response |
|---|---|
| PPL drifts from CQL | R-CQL-4 tests; pinned grammar |
| The combined grammar is awkward | The trial comes first and can stop the work |
| Conversion hides a behavior change | Steps 1–5 change no behavior; T1 compares every case |
| New errors reject useful drafts | Errors only for rules proven unable to work; everything else is a warning |
| "Never proposed" checks are read as clinical checking | Messages say the check covers logic, not medicine |

## 13. Calls for the owner to check

Approving this document approves these unless you change them:

1. Contradictory recommendations are errors, not warnings (R-FIX-2).
2. Records that disagree make the evidence unknown and go to the provider, unless the care plan says otherwise for that item. PPL never picks a winner itself (R-FIX-4). Decided by the owner on 2026-12-27; the first version covered only Denied with Indeterminate.
3. A provider answer can settle a conflict, but only for the records it was asked about, and only if the rule allows it. It never makes up for an incomplete or failed source (R-FIX-1). **Open question from the review:** may an answer also settle `invalid` records? Today an added answer already resolves missing, inadmissible and indeterminate evidence, but not conflicting or invalid (Verified). Each rule must list what it settles, so nothing is settled by default.
4. An undecided item no longer shows as the result for patients it cannot affect. It still blocks publication (R-FIX-5).
5. Identities move to deterministic CBOR (R-ID-1).
6. JSON stays only in the outside systems and JavaScript tool files listed in 4.5.

R-FIX-1 and R-FIX-4 change how evidence is judged. A clinician should confirm both before any clinical use.

## 14. Changes after review

Made on 2026-12-24, after an outside review ([record](../records/pathway-language/gap-analysis/foundation-review-2026-12-24.md)) and slice P0.1. The approved direction and the six calls are unchanged. The owner has not yet confirmed these changes.

| Change | Why |
|---|---|
| Unrecognized record fields leave the record's identity (R-REC-3) | The first version contradicted today's behavior (Verified) |
| Malformed values have a kind and one normal form (R-REC-2) | Plain text would have split values that are one today |
| One record builder; no silent dropping (R-REC-5) | Bad data must not vanish before it reaches PPL |
| Where `.value` may appear, free order, lists, optional versions, keywords, escapes (R-LANG-10 to 13) | Two builders could have chosen differently |
| Undecided lists, repeated use, urgency (R-UND-7 to 9) | One phrase had two meanings |
| Table of old and new error codes (6.5) | Conversion needed it |
| New rule for what "matters" (R-FIX-5) | The first version asked nothing for `(A or B) or (not A or not B)`, so the result stayed stuck |
| What `settles` words cover (R-FIX-1) | InsufficientEvidence has two different sources |
| What "same results" compares (T1) | Traces differ where text is simpler |

Decided by the owner on 2026-12-27, after the reviews of trial slices P0.3 to P0.5, and so already confirmed: R-FIX-4 is rewritten as "Records that disagree", with T13 and call 2 in section 13 to match; R-CQL-3 says a `define` must be Boolean. The temporary converter stays, and plan card P2.9 now requires a whole-program comparison. The syntax for a care plan to handle one kind of disagreement differently is still to be designed.

Added on 2026-12-27, at the owner's request and separate from the changes above: the primary objective and the new scope wording in section 2, and slice P0.9 in the trial. The example in 5.3 now cites line 199 instead of 200, which was a mistake.
