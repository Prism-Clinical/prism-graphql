# PPL foundation: text source, CQL logic, no JSON

Date: 2026-12-24. Status: **approved by the owner on 2026-12-24, including the six calls in section 13. Nothing here is built.** Revised the same day after an outside review and slice P0.1 (section 14). **Extended on 2026-12-30 by three approved designs (section 15), which win where they differ from this text.** Plan: [`2026-12-24-ppl-foundation`](../plans/2026-12-24-ppl-foundation/README.md).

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

- Medications, doses and repeating schedules. Numbers, units and dates were left out here too; since 2026-12-30 they are specified in the clinical vocabulary design (section 15).
- Different rules for different authors. The language is judged by what it can express and check, and it is equally strict whether a person or an agent wrote the program. How well an agent translates is a separate question, and it does count: it is measured against the primary objective, never by relaxing a check.
- The design of the translation agent and of the meaning check. Slice P0.9 tries both. If the trial passes, they need their own specification.
- Patient-record connections, storage, login and screens.
- The current live pathway engine and its JSON authoring format in `pathway-service` and `prism-admin-dashboard`. That is a separate system, and PPL does not use it.

**What would make this a failure**

- JSON survives under another name, such as an untyped tree passed between stages.
- Syntax that looks like CQL but behaves differently.
- Unknown becomes "no" anywhere.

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
  - `kind` is a closed list: `null`, `number`, `boolean`, `text` (text that is not allowed there: text where another kind was expected, or a value outside the closed list of choices that the record model gives the field), or `structure`. The list is the record model's, not the evidence rule's: `'Indeterminate'` is an allowed choice even where a rule neither establishes nor refutes on it.
  - A number is held exactly, as a whole number and a count of decimal places. It is never rounded (owner, 2026-12-31). Its `text` is that value as plain decimal text in one normal form: an optional `-`, digits, and a point with digits only when needed; no leading zeros, no trailing zeros after the point, no exponent, and zero is `0`. So 1, 1.0 and 1E0 are the same, and 0 and -0.0 are the same. This keeps today's rules (fixtures CAN-08 to CAN-10) for every number that 64-bit floating point holds exactly. Beyond that it is a deliberate change, which no fixture reaches: numbers that differ only past 64-bit precision are one value today and two here, and `1e400` and `1e-400` are no longer refused or turned into 0. Absent, `null` and a bad string stay three different things (CAN-04).
  - The ceiling is that of CQL's Decimal: in the normal form, at most 20 digits before the point and at most 8 after it, 28 in all (owner, 2026-12-31). A number past the ceiling is never a present value and is never rounded to fit. It is `Malformed` with kind `number`, the rest of the record is kept, and what reads it is Unknown(Invalid). Its `text` is exact as well, written as the digits without outer zeros, then `e` and an exponent unless the exponent is 0, as in `1e400` and `699999999999999999e-17`, so that it is never written out in full.
  - A present quantity also keeps the count of decimal places it was sent with, up to 8, for display only: a result sent as `7.0` is shown as `7.0` (owner, 2026-12-31). The count is in no identity, so `7.0` and `7.00` are one value. When two copies of one record differ only in it, the larger count is shown, so the outcome does not depend on which copy arrived first.
  - A structure's `text` is what arrived, in CQL's spelling and one normal form (owner, 2026-12-31: "keep what arrived and have provider settle"). Named members are `Tuple{…}`, with the names in code-point order, and an empty one is `Tuple{:}`. A list is `{…}`, in the order sent. There is no spacing. A string is in single quotes with the escapes of R-LANG-13, and a number is written as above. A name that is a plain word is written bare, and any other name in double quotes. The text is only compared and shown. No part of PPL reads inside it. A structure nested more than 32 levels deep cannot be kept, and the service passes a rejected item (R-REC-5).
- **R-REC-3** An unrecognized field of a **record** is kept as `Unrecognized(name, text)` and reported (R-FIX-3), but is **not** part of the record's identity, as today (CAN-05). Two copies that differ only there are one record. Its `text` uses the normal forms of R-REC-2. No kind is kept, because the field is only reported. Coverage, failure, rejected-item and retraction-gap statements keep today's rule: same ID with any different content stays separate.
- **R-REC-5** One builder is the only way to make a record. The caller must state every known field as present, absent or malformed, so nothing is left out by accident. A service that cannot convert a record must pass a rejected item instead of dropping it, which keeps the result unknown. A record needs a readable source, local ID and revision. If any is missing or malformed, no record can be built; the service passes a rejected item, and a case writes a `rejected` statement.
- **R-REC-4** These types replace `JsonValue`. No type meaning "any value" may take its place.

### 4.3 Identity

- **R-ID-1** Identities use SHA-256 over **deterministic CBOR** (RFC 8949, section 4.2.1). It is a published standard, is typed, and has one byte form for each value. *(Judgement. The alternative is hashing canonical PPL text, but a formatting change would then change identities.)*
- **R-ID-2** Only text, booleans, null, arrays and text-keyed maps are allowed. Numbers are rejected until PPL has numbers.
- **R-ID-3** Text must be valid Unicode. Lone surrogates are rejected, as today.
- **R-ID-4** Every digest scheme gets a new name (`…/1`). Old and new digests are never compared. No stored PPL data needs migrating, because no service uses the library.
- **R-ID-5** Two contracts that share an identity today must share one afterwards, and two that differ must still differ.
- **R-ID-6** Spacing, comments and declaration order never affect a contract identity. Nor does `rationale` text, on the library or any declaration. If the identity table (T9) shows that an identity includes a `rationale` today, R-ID-5 wins and the exception is listed here.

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

The example is shortened; real records name every field they supply, and a real case also states its failures, retractions and rejected items (R-CASE-10).

- **R-CASE-1** An omitted field is `Absent`. A bad value is written on purpose, with its kind: `malformed null`, `malformed number '1.0'`, `malformed boolean 'true'`, `malformed text 'Maybe'`, `malformed structure '…'`. A value that is not allowed in its field and is written without `malformed` is an error, and so is `malformed` on a value that is allowed. Nothing is defaulted. The text of `malformed structure` is written in the normal form of R-REC-2, and any other spelling is an error. `malformed number` takes a number of any size.
- **R-CASE-2** A repeated field or clause is an error.
- **R-CASE-3** A case that expects a rule the program does not have is an error, not a pass.
- **R-CASE-4** Results the case does not mention are listed as "not checked".
- **R-CASE-5** Context, coverage, retraction, failure, rejected-item and assessment statements must be able to express every existing scenario.
- **R-CASE-6** Case files check final results. Tests of internal evidence steps, which most of the 181 conformance fixtures are, become typed TypeScript data next to the tests. Convert them with a one-time script and check the counts match. Fixtures that pin JSON bytes are replaced by identity tests (T9), and each replacement is listed.
- **R-CASE-7** Inside `Tuple { … }` a field name may be any word, including a PPL or CQL keyword. R-LANG-12 does not apply to field names.
- **R-CASE-8** The `program` line must name the library and version of the program the case runs against. A mismatch is an error, not a pass.
- **R-CASE-9** A field the record model does not have is written on purpose: `name: unrecognized '…'`. Without `unrecognized`, an unknown field name is an error.
- **R-CASE-10** A case states its failures, retractions and rejected items, or writes `failures none`, `retractions none` and `rejected none`. Leaving one out is an error.
- **R-CASE-12** R-LANG-7 and R-LANG-13 apply to case files exactly as to programs: the same size and nesting limits, the same rejected characters and the same escape rules. R-LANG-16 applies to case files too, with one exception: text that stands for what a chart holds may be empty or only spaces, as in `malformed text ''` and `unrecognized ''`, because real charts contain such text. A real chart may also hold an invisible character; the case writes it as an escape, as in any text. Names in a case file, such as the name of the case, follow the program rules.

The number R-CASE-11 is kept free for the open question of whether one file may hold both patients and expected results (section 14).

### 4.5 Edges

- **R-EDGE-1** Systems around PPL may use JSON by their own standards, such as GraphQL replies and FHIR. The service that receives such data converts it to typed records **before** calling PPL. The PPL library contains no JSON adapter. The service reads each number as text, with a reader that does not round, and passes that text (R-REC-2): a number that has been through a 64-bit reader is no longer the number that was sent.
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
  direction for
  strength none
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

- **R-LANG-1** Every Prism statement starts with a word CQL does not use to start a statement, so a reader can tell the two apart. A clause inside a Prism statement may reuse a CQL word. `concept` at the start of a statement is CQL's concept definition and is rejected by R-CQL-2.
- **R-LANG-2** A PPL file is not a CQL file, and no CQL conformance is claimed. Each `define` expression that contains no `undecided` item must be valid CQL.
- **R-LANG-3** The author does not write an approval state. Every source file is a draft; approval is recorded outside it. This removes today's `package.state` field, which accepts any text, such as "Drfat".
- **R-LANG-4** Each clause appears at most once, and a repeat is an error naming both lines. Every clause is required unless this specification calls it optional. `none` says "deliberately empty".
- **R-LANG-5** This is the full list of optional clauses: `nonclinical`; a `rationale` on the library or any declaration; `cites`; `quote`; `ask`; `version` on `codesystem` and `valueset`; `heading` and `urgency` on a finding; `use` on `evidence`, which is an error under policy version `'0'`; `current within`, `counts from` and `not within` on `evidence`. (Section 15 names the documents that add more, for other statements.) `quote line N '…'` may repeat, once for each line. `settles` is not optional: under policy version `'0'` it is an error, and under version `'1'` every `ask` must have it. Every other clause is required, including `version` on `library`.
- **R-LANG-6** `admit` always states three things: which episode, which encounter and which kinds of record count. Leaving one out is a missing clause (R-LANG-4), in every statement that has `admit`. There is no default, because a default would decide which records count without telling the author. `episode same, encounter any` writes today's episode-only rule. `admit episode any` admits records from every episode, and `admit episode earlier` those from before the current one (TIME section 4, 2026-12-30). Both are written with `encounter any`.
- **R-LANG-8** Applicability has a name. Recommendations are bound to it automatically, as today. Findings are not, so they must name it in their condition, as today.
- **R-LANG-9** Conversion removes only these JSON fields: `package.state` (R-LANG-3), `sourceStatus` (its text moves to the library's `rationale`), an action's own citations where they equal the recommendation's, and fields with one fixed value (`subject`, `output`, `answerType`, `ppl.capabilityProfileVersion`, and `contract.obligations`, which is always the one `disjoint` pair). `ppl.languageVersion` becomes the `ppl` line. `nonclinical: false` becomes leaving the word out. A one-item `all` becomes the item itself (T1). Conversion adds one thing JSON lacks: the library `version`. A converted program gets `'0'` unless its history gives a better one. The library version is not part of a contract identity (R-ID-5). A recommendation has one citation list. A JSON program whose action cites something else cannot be converted and is reported; none exists today. Any other field that has no text form is a defect in this specification and must be raised, not dropped.
- **R-LANG-10** Evidence is read with `.value` only inside a `define`, as today. Elsewhere, name the `define`. The error message says so.
- **R-LANG-11** Order is free after the `ppl` and `library` lines, both for declarations and for clauses inside one. Commas separate items in a list. `none` writes an empty list, including `kind none`. `rationale` may follow any declaration, and `cites` any except a citation. `version` is optional on `valueset`, as in CQL. On `codesystem` it can be written, as in CQL, but is refused until a later specification allows it (below). `nonclinical` and the library's `rationale` come directly after the `library` line, in that order, before any declaration. Any other `rationale` or `cites` belongs to the declaration it directly follows. An expansion with no codes is written `codes none`. `codes { }` is an error that suggests it. Until a later specification says how a code system version takes part in matching, `codesystem … version` parses and is then rejected with "not available yet", whether or not anything uses that code system. An ID written with a separate `version` must not contain `@`. With no version, the ID is used as written. A library's name is its parts joined by dots, however it is quoted: `library a.b.c`, `library "a.b".c` and `library "a.b.c"` give one name. Nothing can refer to another library yet; if `include` is ever added, look at this again.
- **R-LANG-16** **Nothing empty.** Every name and every text in a program has at least one visible character. Text that holds only spaces, or only escaped invisible characters, counts as empty. This covers every quoted name and every string, such as a question, a label, a `rationale`, an ID, a unit and a `not a rule` reason. To say that something is deliberately absent, use `none` where the clause allows it, or leave out an optional clause. Case files have an exception (R-CASE-12).
- **R-LANG-17** **Nothing listed twice.** No list may name the same thing twice; the error is at the second one. This covers every list, such as `sources`, `kind`, `answers`, `settles`, `cites`, `codes`, `overrides`, the names in `only one`, the causes after `false when`, the pairs after `only when`, and conditions in `requires` and `excluded when` that are only a name. Two spellings of one name or text, such as an escaped and a plain letter, are the same. A repeat that shows only after names are looked up, such as one code written through two names for one code system, is an error too, found by the compiler. An `and` or `or` chain is a condition, not a list.
- **R-LANG-12** CQL keywords, such as `implies` and `context`, cannot be unquoted names. The CQL keywords are those of the pinned grammar (6.4), and no other list. PPL's own words cannot either. Quoted names are free.
- **R-LANG-13** An escape that produces invalid Unicode is an error at the escape. This is stricter than today's compiler, which accepts such IDs. No existing program uses one. An escape that CQL does not define, such as `\q`, is also an error at the escape.
- **R-LANG-14** The number after `ppl` must be one this compiler supports; otherwise `UNSUPPORTED_LANGUAGE_VERSION`, and nothing else is read. Line numbers are whole numbers of 1 or more, and `lines A to B` needs A ≤ B. Only `.value` may follow a name (R-CQL-3). `cites` on a citation is an error (R-LANG-11).
- **R-LANG-15** A string or quoted name may not contain a raw line break. In text, write `\n`; a name cannot have a line break at all (R-LANG-7). A line that ends inside one gives one error at the opening quote, and reading continues on the next line. This rejects something CQL accepts, which R-CQL-2 allows.
- **R-LANG-7** Source is UTF-8, at most 131,072 bytes, with nesting at most 64 deep. A character that a reader cannot see, or cannot tell from an ordinary space, is an error at its exact place.
  - **Refused by kind, not by a list of examples:** control characters; format characters, which include the zero-width and direction-changing ones; every space other than the ordinary one; line and paragraph separators; and any other character that Unicode says is normally not shown ("default ignorable"). In Unicode terms: the categories Cc, Cf, Zs, Zl and Zp, and the property `Default_Ignorable_Code_Point`. U+2800, a blank that Unicode classes as a symbol, is refused with them.
  - **Allowed:** the ordinary space; line ends and tabs between words, but no tab inside a name or text; and one byte-order mark at the very start of the file.
  - **Written as an escape,** such as `\u200B`, `\u00A0`, `\n` or `\t`: allowed in text, because a reader can see the escape in the source. Refused in a name, because two names could then look the same wherever they are shown.
  - **Not covered:** different letters that look alike, such as Latin and Cyrillic "a", and one accented letter stored in two ways, such as "é" as one character or as "e" with a combining mark.

### 5.3 Undecided items

```
undecided "Second-trimester rule": Boolean
  explains 'The source allows it in one line and restricts it in another.'
  cites "UTI 178", "UTI 199"

define "May use in second trimester": undecided "Second-trimester rule"
```

An item can also stand for a whole evidence rule: `evidence "Alarm symptom": undecided "Alarm evidence rule"`. Such evidence takes no `ask`. A question needs a written evidence rule, as today.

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
| `if`, `case`, `xor`, `implies`, functions, `include`, `parameter`, `context`, `using`, `concept` and `code` definitions | Leave out | No current need |
| Quantities, units, dates, intervals, `Count` | Reserve | See 6.3 |

### 6.3 Reserved for later

When PPL adds numbers, units, dates, ranges or counting, it must start from CQL's spelling and semantics. Until then they are rejected as "reserved". Two known points need a decision at that time: comparing 5 mg with 3 cm gives unknown without an error, and queries drop duplicates by default (both Verified).

### 6.4 What we reuse

- **The grammar.** Copy the needed rules from `grammar/cql.g4` in `cqframework/clinical_quality_language` (Apache 2.0) at one pinned commit that matches 1.5.3. Name its source, tag and commit in the grammar file, include the Apache 2.0 licence text beside it, keep any notice the file itself carries, and record what was removed or added. The trial reports that `cql.g4` carries no notice of its own. Generate the parser with ANTLR. *(Judgement; the trial confirms it.)*
- **The official compiler and engine as test references only.** They are development dependencies and never decide a PPL result. The JavaScript compiler is in beta.

### 6.5 Old and new error codes

| Today | New |
|---|---|
| `UNDEFINED_REFERENCE`, `TYPE_MISMATCH`, `CYCLIC_EXECUTION_DEPENDENCY`, `EXCLUSIVE_BRANCH_OVERLAP` | Unchanged |
| `UNRESOLVED_AUTHORING_HOLE` | `UNDECIDED_ITEM` |
| `INVALID_DECLARATION_ID` | `DUPLICATE_NAME`; for a badly formed name, `SYNTAX_ERROR`. For the reserved `ctx.` prefix: none. Text has no context references, so a quoted name may begin with `ctx.` |
| `SOURCE_INVALID` | `MISSING_CLAUSE`, `REPEATED_CLAUSE` or `SYNTAX_ERROR`, whichever fits. For a `ppl` number this compiler does not support, the new code `UNSUPPORTED_LANGUAGE_VERSION` (R-LANG-14) |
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
- If a gap exists, or a current cause is not listed in `settles`, the question is not asked. The result says what must be corrected instead. Records that disagree are the exception: R-FIX-4 puts every disagreement to the provider, whatever `settles` lists (owner, 2026-12-29). How that exception meets a gap or another cause on the same evidence is open (R-FIX-4, point d).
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
| `UNUSED_DECLARATION` | Warning | No recommendation or finding depends on it. This covers every kind of declaration, including `codesystem`, `valueset`, `expansion` and `citation` |
| `ANALYSIS_LIMIT` | Warning | More than 20 evidence items feed one result, so it was not checked |

**Method.** Try every true/false combination of the evidence items feeding a result. Unknown need not be tried: with `and`, `or` and `not`, filling in an unknown never undoes a settled result, so anything reachable with unknowns is reachable without them. Evidence items with the same contract identity count as one. An undecided item may go either way, so it never causes a false error. An error message names the clauses that conflict.

Stage A section 6.5 treats contradictions as reviewable messages. Making the first two rows errors is stricter. *(Judgement)*

### R-FIX-3 Evidence set aside without a trace

**Today:** some records are left out of the printed result, an unauthorized amendment appears nowhere in the query result, and unrecognized record fields are ignored.

**Rule:** for each evidence item, every supplied record appears exactly once: **used**, **contributed to unknown** (for example, conflicting or malformed), or **set aside** with a reason. Set-aside reasons include: wrong episode or encounter, kind not admitted, source not declared, code not in the value set, amended, retracted, unauthorized amendment, indeterminate, settled by an answer, not the latest, not the first (DIS R-DIS-6), too early, before the event, not from before this episode (TIME section 9.1). Unrecognized fields are listed with their record. The default printed output shows this.

### R-FIX-4 Records that disagree

**Today:** an alarm symptom recorded as both Denied and Indeterminate counts as absent, so the recommendation is proposed. Affirmed with Indeterminate counts as present. Affirmed with Denied is already Unknown(Conflicting).

**Rule** *(decided by the owner on 2026-12-27; it replaces the first version, which made only Denied with Indeterminate unknown)*

- PPL never picks a winner between a patient's records by a rule of its own. No record wins for being newer, and no answer wins for being the cautious one. A care plan may say, at the item, that a later record replaces an earlier one (below).
- Records disagree when the admitted current records for one evidence item do not all fall in the same class: establishes, refutes, or neither. The disagreement has exactly one kind from a closed list, so the compiler, the engine and tools can test for it by name:

| Kind | The records include |
|---|---|
| `established-refuted` | One that establishes and one that refutes |
| `established-indeterminate` | One that establishes and one that does neither, and none that refutes |
| `refuted-indeterminate` | One that refutes and one that does neither, and none that establishes |

- **Default.** Evidence whose records disagree is Unknown(Conflicting) and carries the kind. Nothing that needs it is decided, and it is raised to the provider who is running the care plan for that patient. The result lists every record involved with its class, source and date, earliest first; a record with no usable date is listed last and marked.
- **"Raised to the provider"** means this *(decided by the owner on 2026-12-29)*: the disagreement is put to the provider as a decision, and only the provider can settle it. A notice alone is not enough. The owner's words: "when records disagree, the provider is the only one who can make the call to settle the conflict. We aren't just providing a notice, we are letting them decide and then the rest of the care plan can make a recommendation after they have resolved it." And: "the disagreement/conflict should be resolved no matter what, but it may or may not reflect a difference in what is recommended in the care plan. Those two things are not dependent."
  - For every evidence item whose definitely admitted records disagree, the engine asks the provider a disagreement question. (A record that only might be admitted: open point f.) It carries the evidence name, the kind and the record list above.
  - This is the default for every care plan, converted ones included. It needs no `conflicting` word in `settles`, and it is asked whether or not the evidence has an `ask`.
  - It is asked whether or not the evidence matters to this patient's result. This is a stated exception to R-FIX-5 and R-FIX-6, for disagreements only. Resolving the disagreement and what the care plan recommends are independent.
  - Until the provider answers, the evidence stays Unknown(Conflicting) and nothing that needs it is decided. The answer settles the listed records as in R-FIX-1: they stop counting, and stay visible as "settled by provider answer". The care plan then evaluates as usual.
  - A result that does not depend on the evidence is the same before and after the answer.
  - The answer holds as R-FIX-1 says: for the listed records only. A record not on the list, including a changed version of one that is, still counts. If it disagrees with a record that still counts, that is a new disagreement and a new question. If it disagrees only with the provider's answer, the evidence is Unknown(Conflicting) again (R-FIX-1); whether a question is then asked is open point h.
  - PPL still never picks a winner, and the question never says which record is right.
- **Not settled by that decision (open: owner).** Until each is decided, nothing here presumes an answer.
  - (a) What the provider may answer: only "established" or "refuted", or also "cannot tell", and what happens then.
  - (b) What the question says, and who it is addressed to, when the evidence has no `ask`. And when it has an `ask` that does not list `conflicting`: whether the disagreement question uses the author's question text and answers.
  - (c) What `conflicting` in `settles` now means, since a disagreement is always asked. The word stays valid until this is decided.
  - (d) When the same evidence also has another cause, such as a missing or unreadable record, or a gap: whether the disagreement question is still asked, and whether its answer settles only the disagreement. Whether an answer may settle an `invalid` record stays open as well (section 13, call 3). Two cases join this point with `use latest` (DIS section 10.1): an undated record together with a disagreement, and a settled record with no date.
  - (e) Whether the answer should also end at some point that R-FIX-1 does not give, such as the end of the encounter.
  - (f) Whether the same holds for the other ways evidence becomes Unknown(Conflicting): versions of one record that conflict (R-FIX-1 table), and a record that only *might* be admitted (the "possible disagreement" below). Until decided, the default question covers only definitely admitted records.
  - (g) *Decided by the owner on 2026-12-29: yes.* How records that disagree are handled belongs to the care plan, and is written at the item it concerns. PPL has no built-in list of cases: nothing in the language or the engine says which disagreements are real for all care plans. The only behavior that is the same everywhere is the default for a care plan that says nothing, which is to ask the provider. The owner's words: "these rules should be specific to the care plan and what is written into the care plan, not specific rules that apply to all care plans. We need to create a flexible language that does not depend on hard coded cases and instead determines the specific action needed within the given node of a care plan." How a care plan writes this was designed and approved by the owner on 2026-12-30 (DIS, plan card P6.7a).
  - (h) When a later record disagrees with the provider's answer, and not with another record: this is none of the three kinds. This includes, under `use latest`, a record dated after the answer. Whether a question is asked again, and what it carries.
- The kind does not depend on which class a rule calls "established". A rule for "no G6PD deficiency" and a rule for "G6PD deficiency" over the same records are both unknown.
- A record that *might* be admitted, for example because its encounter is unknown, counts as a possible disagreement: the result is unknown and that record's own causes are added.
- Records outside the evidence item's episode or encounter are not admitted, so they never disagree with records inside it.
- **The care plan may say otherwise, one evidence item at a time.** It already chooses which assertions establish and which refute. Since 2026-12-30 it may also write `use agreed`, `use latest`, `use first`, or `use latest only when <class> follows <class>, …` on an `evidence` item. The rules are R-DIS-1 to R-DIS-14 of DIS, approved by the owner on 2026-12-30. Leaving `use` out means `use agreed`, which is the default above. No clause names a class as the winner without a date deciding it, and records that still disagree always go to the provider. Under `admit episode earlier`, records of different episodes do not disagree (TIME R-HIST-4).
- The compiler never refuses a care plan for not saying how disagreement is handled. A care plan that disagrees with itself is a different matter and is an error (R-FIX-2).
- `settles conflicting` covers all three kinds. `settles indeterminate` covers only evidence whose records all do neither. *(Judgement)* Since 2026-12-29 a disagreement is asked without the word; what the word then adds is open point (c) above.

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

**Rule:** ask only if the evidence matters, as defined in R-FIX-5, to a recommendation or finding for this patient. The one exception is a disagreement question (R-FIX-4): it is asked whether or not the evidence matters (owner, 2026-12-29).

### R-FIX-7 Citations that are never checked

**Today:** the compiler does not open cited files.

**Rule:** `compile` takes the cited documents as text, supplied by the caller, and checks the SHA-256, the line range and that each quote appears on its stated line, inside that range. A mismatch is an error. A document that was not supplied gives `CITATION_NOT_CHECKED`, which blocks publication. A finding whose `label` or `heading` does not appear in the lines it quotes gives a warning. Repository checks do this today for the programs under `docs/`. A recommendation with no citation gives a warning. A citation's `file` is the name under which the caller supplies the document; it is never read as a path. Line numbers written inside `explains` or `rationale` prose are not checked; a reference that must be checked belongs in `cites`. The check shows that the text exists, not that it supports the rule.

### R-FIX-8 Repeated fields and unclear errors

Repeats are rejected by R-LANG-4 and R-DL-1. Every diagnostic has a stable code, severity, position, rule name and plain message, and a second position where two lines conflict. After a syntax error, the parser continues at the next statement, so one run reports as many real errors as possible. When a statement ends too early, the error is placed at the end of that statement, not at the start of the next, and the next statement is read normally. Bad source never throws.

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

Steps 1–5 must not change the result of any program that compiles today. They do add forms the engine did not accept: `or`, `not`, an undecided item inside a condition or as a whole `define`, and one undecided item used in several places. No JSON result exists to compare these with. They also refuse a few things that today's compiler accepts, listed in section 14 under 2026-12-31. Step 6 changes results on purpose. Keeping them apart shows whether a changed result came from the conversion or from a fix. R-FIX-8 is delivered by steps 1 and 2, and R-FIX-9 by step 7.

During steps 2–4, a temporary comparison tool may read the old JSON. Step 5 deletes it.

## 10. Acceptance tests

| ID | Test | Requirement |
|---|---|---|
| T1 | Converted programs and cases match their JSON results, comparing outcomes, diagnostic codes (6.5), outputs, causes, supporting records and undecided markers. Traces, positions and the fields listed in R-LANG-9 are not compared. A one-item `all` has no text form and becomes the item itself. Contract digests are compared directly until step 4 | Steps 2, 3 |
| T2 | `and`, `or`, `not` match an official CQL engine on all combinations of true, false and unknown, nested two deep | R-CQL-4 |
| T3 | Each rejected or reserved CQL feature gives its named error and position | R-CQL-2 |
| T4 | A repeated clause, field and name are each rejected, naming both lines. So are a missing part of `admit`, an empty name or text, and something listed twice, each at its place. A case file with an empty chart text is accepted | R-LANG-4, R-LANG-6, R-LANG-16, R-LANG-17, R-DL-1, R-CASE-2, R-CASE-12 |
| T5 | Three errors in three statements give three positioned diagnostics in one run | R-FIX-8 |
| T6 | Random and truncated input never throws or hangs | R-FIX-8 |
| T7 | 300 shuffles of declarations and records give identical results | R-DL-4 |
| T8 | Every malformed record field gives Unknown, never yes or no | R-REC-2 |
| T9 | Contracts that share or differ in identity today still do | R-ID-5 |
| T10 | Provider answers settle each listed cause; a later disagreeing or changed record reopens the conflict; a gap or unlisted cause raises no question, except a disagreement (T13); changing `settles` changes the contract identity | R-FIX-1 |
| T11 | Each example under R-FIX-2 "Today" gives its code; an undecided item gives no false error; 21 evidence items give `ANALYSIS_LIMIT` | R-FIX-2 |
| T12 | For each evidence item, used + contributed-to-unknown + set-aside records equals supplied records, in every case | R-FIX-3 |
| T13 | Each kind of disagreement gives Unknown(Conflicting) with that kind, whichever class the rule calls established; a possible disagreeing record does too; records outside the episode or encounter never disagree; the records are listed earliest first; a care plan that says nothing about disagreement still compiles. Every disagreement between definitely admitted records is put to the provider as a question (a possible disagreeing record: open point f): for each kind, with and without an `ask`, with and without `conflicting` in `settles`, and where the evidence does not matter to the patient's result. Until the answer, results that need the evidence are not decided; after it they evaluate as usual; a result that does not depend on the evidence is the same before and after. With `use latest`, `use first` and the limited form: every row of the tables in DIS sections 4, 5 and 6 | R-FIX-4, DIS R-DIS-1 to R-DIS-10 |
| T14 | Each row of the R-FIX-5 table; publication stays blocked in all of them | R-FIX-5, R-UND-2 |
| T15 | No question is raised when no answer could change a result, except a disagreement question (T13); one is raised when it could, including for `A or not A` with A unknown. The path rule is compared with trying every combination on random formulas | R-FIX-6 |
| T16 | Wrong hash, wrong lines, wrong quote and a missing document each give their diagnostic | R-FIX-7 |
| T17 | The JSON guard fails when a JSON use is planted, and passes on the final tree | R-GUARD-1 |
| T18 | One character of each refused kind is rejected in a name and in text, at its exact place; written as an escape, it is rejected in a name and accepted in text | R-LANG-7 |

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
2. Records that disagree make the evidence unknown and go to the provider, unless the care plan says otherwise for that item (R-FIX-4, point g). PPL never picks a winner itself (R-FIX-4). Decided by the owner on 2026-12-27; the first version covered only Denied with Indeterminate. Decided further on 2026-12-29: "go to the provider" means the provider is asked to decide, always, and whether or not the evidence matters to what is recommended. A notice alone is not enough.
3. A provider answer can settle a conflict, but only for the records it was asked about. For causes other than a disagreement, it does so only if the rule allows it; a disagreement is always put to the provider (call 2). It never makes up for an incomplete or failed source (R-FIX-1). **Open question from the review:** may an answer also settle `invalid` records? Today an added answer already resolves missing, inadmissible and indeterminate evidence, but not conflicting or invalid (Verified). Each rule must list what it settles, so nothing but a disagreement is settled by default.
4. An undecided item no longer shows as the result for patients it cannot affect. It still blocks publication (R-FIX-5).
5. Identities move to deterministic CBOR (R-ID-1).
6. JSON stays only in the outside systems and JavaScript tool files listed in 4.5.

R-FIX-1 and R-FIX-4 change how evidence is judged. A clinician should confirm both before any clinical use.

## 14. Changes after review

Made on 2026-12-24, after an outside review ([record](../records/pathway-language/gap-analysis/foundation-review-2026-12-24.md)) and slice P0.1. The approved direction and the six calls are unchanged. The owner confirmed all nine changes on 2026-12-29, in these words: "yes confirm the nine changes, but we should test out the four that haven't been tested." Four of the nine were not exercised by the trial: the "matters" rule (R-FIX-5), what the `settles` words cover (R-FIX-1), the one record builder (R-REC-5), and the table of error codes (6.5). The owner wants them tested. How and when, in their own slices as planned or in an early trial slice, is open: owner.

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

Added on 2026-12-29 by the coordinator, after the owner accepted the trial report. None is clinical. Each comes from a finding in the trial's proposed corrections (`proposed-spec-corrections.md` on branch `docs/ppl-spec-trial-findings`), in Appendix B of the trial report, or in its Appendix C. They are in two groups. The first states what the spec already implied. The second makes choices: each could have gone another way, and each changes what a builder builds. The owner has not yet confirmed group (a). On 2026-12-29 the owner decided rows 1 and 2 of group (b) differently from what was first written here, and confirmed rows 3 to 15.

**(a) Clarifications**

| Change | Finding |
|---|---|
| A choice outside the record model's list is malformed `text` (R-REC-2) | B5; today's engine does this (Verified, `src/s5/criteria.ts:38-45`) |
| Text of an unrecognized field uses the same normal forms and keeps no kind (R-REC-3) | B6 |
| `rationale` never affects an identity, unless T9 shows it does today (R-ID-6) | A19 |
| A malformed value in a case is written with its kind (R-CASE-1) | B2 |
| A field name inside `Tuple { … }` may be a keyword (R-CASE-7) | A8, D2 |
| Source and escape rules apply to case files (R-CASE-12) | D6 |
| A clause may reuse a CQL word; `concept` and `code` definitions are left out (R-LANG-1, 6.2) | A7 |
| One list of optional clauses (R-LANG-5) | A2 |
| The full list of fixed-value fields conversion removes; a differing action citation is reported (R-LANG-9) | A22, D3, A23 |
| The CQL keywords are those of the pinned grammar (R-LANG-12) | E9 |
| No `@` in an ID written with a separate `version` (R-LANG-11) | A25 |
| Line numbers are whole, 1 or more, and in order; only `.value` follows a name; no `cites` on a citation (R-LANG-14) | A13 |
| Undecided evidence takes no `ask` (5.3) | D3 |
| Licence text beside the grammar (6.4) | A6 |
| `UNUSED_DECLARATION` covers code declarations (R-FIX-2) | A27, D4 |
| `file` is a name, and prose line numbers are not checked (R-FIX-7) | E3, E6 |
| Where an early-ending statement's error is placed (R-FIX-8) | A14 |
| The full list of new forms in steps 1–5 (section 9) | A21 |

**(b) Design choices, decided or confirmed by the owner on 2026-12-29**

| # | Choice | Finding | Impact | Owner |
|---|---|---|---|---|
| 1 | "Raised to the provider" means the provider is asked to decide. Every disagreement is a question the provider can answer, by default, with or without an `ask` and with or without `conflicting` in `settles`. Their answer settles it, and the care plan then evaluates as usual (R-FIX-4, T13). First written here as a notice, with a question only if the care plan listed `conflicting`; the owner rejected that | Trial report Appendix C, row P6.8 | Every disagreement reaches the provider as something they can resolve. Eight points stay open (R-FIX-4, a to h) | Decided 2026-12-29 |
| 2 | The disagreement question is asked whether or not the evidence matters to the patient's result: an exception to R-FIX-5 and R-FIX-6. Resolving it and what the care plan recommends are independent (R-FIX-4, R-FIX-6, T15) | Same | The provider may be asked about a disagreement that changes no recommendation | Decided 2026-12-29 |
| 3 | No raw line break in a string or quoted name (R-LANG-15) | A15 | Refuses text CQL accepts. Until a rule for splitting long strings exists (E2), a long quote must be one line | Confirmed 2026-12-29 |
| 4 | `failures none`, `retractions none` and `rejected none` are required (R-CASE-10) | B8 | Every case is three lines longer; a forgotten failure is an error, not a silent "none" | Confirmed 2026-12-29 |
| 5 | An unknown field must be written `unrecognized` (R-CASE-9) | B6 | A misspelled field name becomes an error. The plan card tested the opposite | Confirmed 2026-12-29 |
| 6 | A record with an unreadable key cannot be built; the service passes a rejected item (R-REC-5) | B7 | Today such a record is a gap with origin S1, kind `UnidentifiedOccurrence` and no dimensions (`src/s1/resolve.ts:174-175`, `src/s6/gaps.ts:422-426`). A rejected item is a different fact, so output facts will differ, and plan card P3.8's stop-and-report guard is expected to fire | Confirmed 2026-12-29 |
| 7 | A converted program gets library version `'0'` "unless its history gives a better one" (R-LANG-9) | A17 | "Better" is not defined, so two converters could choose differently | Confirmed 2026-12-29 |
| 8 | A case's `program` line must match the program's library and version (R-CASE-8) | A17 | Every case must be edited when a program's version changes | Confirmed 2026-12-29 |
| 9 | An empty expansion is `codes none` only; `codes { }` is an error (R-LANG-11) | A11 | The trial grammar's spelling is refused | Confirmed 2026-12-29 |
| 10 | `codesystem … version` is always refused for now, even if nothing uses it (R-LANG-11) | A18, D4 | A program that names a code system version cannot compile until a later specification | Confirmed 2026-12-29 |
| 11 | `nonclinical` and the library's `rationale` have a fixed place (R-LANG-11) | A10 | An exception to "order is free" | Confirmed 2026-12-29 |
| 12 | A wrong `ppl` number stops everything, with the new code `UNSUPPORTED_LANGUAGE_VERSION` (R-LANG-14, 6.5) | A13 | No other error in that file is reported in the same run | Confirmed 2026-12-29 |
| 13 | `"X".other` gives `TYPE_MISMATCH` (plan card P2.2) and `"A".value = true` gives `CQL_NOT_SUPPORTED` (plan card P1.6). The spec names neither code | A13, E9 | Two codes chosen by the planner | Confirmed 2026-12-29 |
| 14 | An escape CQL does not define, such as `'\q'`, is an error (R-LANG-13) | A26 | Not yet checked against official CQL (E10) | Confirmed 2026-12-29 |
| 15 | A quoted name may begin with `ctx.` (6.5) | A28 | Today's compiler reserves that prefix | Confirmed 2026-12-29 |

Decided by the owner on 2026-12-31 and written into R-REC-2, R-CASE-1 and R-EDGE-1 ([record](../records/pathway-language/foundation/record-storage-options.md)): long and out-of-range numbers (B1, D1) are held exactly, up to CQL's ceiling, with the reported decimal places kept for display; an unreadable list or object (B4) is kept as what arrived, in one normal form. The owner's words: "We should emphasize precise numbers here", "yes keep what arrived and have provider settle", and "yes to both" for the ceiling and the reported decimal places.

Not applied, because each is the owner's choice or a new design: one case file for patients and expected results (C6, R-CASE-11); section 11 (C1 to C4, C7, C5, D7) and R-EDGE-4 (C8); CQL's two-word tokens such as `or after` (D5, waits for the official-CQL answer); how a long string is split (E2); a warning for two evidence rules that differ only in direction (E5); a warning for a finding that does not depend on applicability (E13); a rule on question wording (E12); the address of CQL 1.5.3 (E9); the per-item disagreement syntax (R-FIX-4).

Added on 2026-12-31, after the phase 1 review. The owner approved the rules below that day ("yes to all recommendations here"). They come from a review of the parser, not from a care plan, and none is clinical.

| Rule | Before | Now stricter than today's JSON compiler? |
|---|---|---|
| `admit` always states episode, encounter and kind (R-LANG-6) | R-LANG-4 did not say whether "every clause is required" covers the parts of `admit`. One approved example, the allergy one, left out the encounter; it is corrected | No. It refuses a missing part as well |
| No empty name or text (R-LANG-16), except chart text in case files (R-CASE-12) | No rule | Yes, for a label, a heading and a `rationale` |
| Nothing listed twice (R-LANG-17) | A rule for some lists only | Yes. It merges a repeated `kind` silently |
| Invisible characters refused by kind, and in names also as escapes (R-LANG-7) | Direction-changing characters only | Yes |
| No `current within` on an `event` (VOCAB R-TIME-5, R-EVT-1) | The approved documents disagreed. TIME R-EARLY-5, which refused it on some events, is no longer needed | Does not apply: JSON programs have no events |

A JSON program that breaks one of these rules cannot be converted as it stands; it is reported, not changed silently. None of the 18 JSON programs found in the library and the plan documents has a repeated list entry or a blank text, and none of the 16 program files on this branch has a character that R-LANG-7 refuses (Verified 2026-12-31).

## 15. Extended on 2026-12-30

The owner approved three designs on 2026-12-30 ("yes approved"), and two more later that day: DIS ("yes to all needs you questions") and TIME ("yes to all decisions", and yes to its sixth). They extend this specification. The text above is not rewritten line by line; the builder of a slice reads the design its card names.

| Design | Adds or changes here |
|---|---|
| [Language and engine improvements](2026-12-30-ppl-language-improvements-design.md) | Its section 10 lists every rule it touches: R-LANG-4 and 5, R-FIX-2 (the method, including the sentence on filling in unknowns), R-FIX-4 (new kinds of disagreement), R-FIX-5, R-FIX-6 and 6.5 |
| [Clinical vocabulary](2026-12-27-ppl-clinical-vocabulary-design.md) | Its section 8.1 lists every rule it touches. It replaces section 6.3 for quantities, intervals, comparisons and dates, and adds rows to the ledger in 6.2 |
| [Care-plan shape](2026-12-30-ppl-care-plan-shape-design.md), cut down by section 7 of the first design | Its section 11 lists every rule it touches. `restate`, `all of`, `any of`, plan events and `again when` are not in the first version |
| DIS: [records that disagree](../records/pathway-language/foundation/disagreement-handling.md) | Its section 10.1 lists every rule it touches. Its changes to R-LANG-5, R-FIX-3, R-FIX-4 and T13 are written in above |
| TIME: [time addendum](2026-12-30-ppl-time-addendum-design.md) | Its section 9.1 lists every rule it touches, here and in the clinical vocabulary. Its due-date part (section 5) may come back to the owner after the Epic sandbox check |

Until a slice gives a new form its effect, the compiler refuses it with `NOT_AVAILABLE_YET`. The example in 5.1 gained `direction for` and `strength none`, so line numbers after 196 are two higher than in documents written earlier.
