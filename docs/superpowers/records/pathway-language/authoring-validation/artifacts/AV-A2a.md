# AV-A2a — Lexical and grammar specification

Executor: Claude Opus 5.5 execution session, 2026-12-21, worktree features/feat-ppl-av-a1 (not the reviewer)
Status: in-review
Branch: feat/ppl-authoring-validation-workstream
Base commit: 681aa3f2ada2cecdd4739458c1c789831faadd3a
Claim commit: b97eae7cc4cdc974f4801f83cad014166ef65a13
Expectations commit: d6b5718033938e98cd23bc2b8e5624c7c4e032d0

**This is a proposal (D-AV-02, `proposed`, not approved).** No PPL parser exists. No native text in this slice has been compiled, executed or read by a person. A grammar checker written for this slice (section 14) tested derivability from the EBNF. It is not a parser, produces no diagnostics or spans, and lowers nothing. The JSON counterparts of the examples were compiled; that shows the JSON is a supported program, not that the text means the same.

**Contents:** [Summary](#summary) · [Given → produced](#given--produced) · [Authority](#authority-and-decisions) · [1 Owner summary](#1-owner-summary-d-av-02) · [2 Decisions](#2-major-syntax-decisions) · [3 Encoding](#3-files-and-encoding-e-rules) · [4 Version](#4-version-header-and-future-versions-v-rules) · [5 Tokens](#5-tokens-l-rules) · [6 Grammar and phases](#6-grammar-phases-and-normative-constraints) · [7 Layout and ownership](#7-layout-grouping-and-ownership) · [8 Declarations](#8-declarations) · [9 Expressions](#9-expressions-and-positions) · [10 Identity](#10-identity-and-ownership) · [11 AVC-L11 inventory](#11-construct-to-production-inventory-avc-l11-direction-1) · [12 Unsupported](#12-unsupported-constructs-have-no-production-avc-l11-direction-2) · [13 Value-level limits](#13-what-the-compiler-accepts-that-native-text-cannot-write) · [14 Examples and checks](#14-examples-derivations-and-checks) · [15 Negative inputs](#15-negative-and-contrasting-inputs) · [16 SPEC § 2.2](#16-spec--22-topic-classification) · [17 Evidence](#17-claims-acceptance-and-verification) · [Appendix](#appendix-checker-sources)

## Summary

- **Grammar:** [`AV-A2a/grammar.ebnf`](AV-A2a/grammar.ebnf). It has 41 syntax productions, all defined and reachable, with no LL(1) conflict. It uses 94 reserved words and 14 fixed names. A program reads top to bottom: header, package, references, value sets, program scope, then evidence queries, predicates, findings and recommendations in any order.
- **Layout:** indentation and line breaks carry no meaning. Every block that can hold lines closes with `end` plus its opening words (`end finding`, `end undecided`, `end action`). The words in front of a citation name its owner: `cites` (declaration), `action cites` (action), `undecided cites` (hole). Moving a citation to another owner is a grammar error, not a silent change (G15–G18, fault F07).
- **Explicitness:** nothing is defaulted. `always` replaces `all()`, so deleting the last operand is an error rather than an unconditional rule (G03). `none` and `undecided` are the only two ways to finish a group. Every single-value line is still written.
- **Examples:** all nine AV-A1 examples are rewritten in [`AV-A2a/examples/`](AV-A2a/examples/). All 9 are derivable. Their citation owners, authored values and expression shapes match the JSON counterparts. A full derivation of H is in [`H-derivation.txt`](AV-A2a/examples/H-derivation.txt).
- **Checks:** predictions were committed before any check ran, at `d6b5718`. Results: 20/20 accepted variants accepted; 76/76 invalid inputs rejected in the predicted phase by the predicted rule (E 2, V 7, L 13, G 37, N 3, C 14); 64/64 compiler predictions held. A grammar fault and a prediction fault were both caught (13/13 and 1/1). No discrepancy arose between prediction and observation.
- **AVC-L11:** each of 58 compiler-accepted constructs maps to exactly one production (section 11). Each of the 26 unsupported constructs the compiler names has no production (section 12). Nine value-level differences are listed in section 13: things the compiler accepts that native text cannot write.
- **Open for the owner:** keyword spelling, the opening words `program scope`, writing hole types implicitly, the 128 KiB and 16-level limits, and whether the declarations-only `ctx.` rule is acceptable (section 1.5).

## Given → produced

| Given (authorized inputs) | Produced (authorized outputs) |
|---|---|
| Repository at `681aa3f2`; accepted AV-A0, AV-A1 (examples and Repair 1); `compile.ts`, `compile/types.ts` | `artifacts/AV-A2a.md` (this file) |
| SPEC R-SEM-3…8, OD-1, OD-2, OD-6 | `artifacts/AV-A2a/grammar.ebnf` |
| AV-A1 JSON counterparts (compiled, unchanged) | `artifacts/AV-A2a/examples/`: nine `*.ppl`, `expectations.json`, `H-derivation.txt` |
| | D-AV-02 row and log entry in `DECISIONS.md` (`open` → `proposed`); AV-A2a tracker row and history |

Not produced, by exclusion: parser code, lowering rules (A2b), source maps, diagnostic implementation, syntax for anything the compiler rejects.

## Authority and decisions

- **Relied on:** OD-1, OD-2 (native PPL is the author format), OD-6 (semantics preserved); R-SEM-3, 4, 6, 7, 8; the AV-A1 principles (accepted) as design inputs.
- **Proposed here:** D-AV-02 → `proposed` (section 1). Gates are unchanged: `accept: AV-B1a`; `start: AV-B1b, AV-B1c, AV-C1`. Not approved.
- **No new semantics.** Every construct lowers to one JSON shape the compiler already accepts (section 11). The only rules outside the compiler (E, V, L, N) reject text before compilation. None of them accepts anything the compiler rejects.
- **No separate decision was required to finish.** Spelling questions are collected under D-AV-02 rather than raised separately (section 1.5), as the prompt's stop condition allows: they need the owner's choice, not a different design.

## 1. Owner summary (D-AV-02)

### 1.1 What writing a care plan in PPL looks like

A PPL file is plain text that reads from top to bottom:

1. Two version lines.
2. The package.
3. The source passages being cited.
4. The value sets.
5. The **program scope**: for whom the whole plan applies.
6. The rules, in any order:
   - **evidence queries**: what in the record counts as yes, no or unresolved;
   - **predicates**: decisions built from query answers;
   - **findings**: what the plan reports;
   - **recommendations**: what the plan proposes for clinician review.

Each rule is a block that starts with its kind and name and ends with `end` and its kind. Inside a block, each line starts with a fixed phrase that says what it is. A question the author has not settled is written `undecided`, with a name and an explanation.

### 1.2 One representative section (from example C)

```text
evidence query q.gerd.clinician-reported
  subject patient
  result yes, no or unresolved
  records demo-model/DemoAssessment@0.1
  sources "s1", "s2", "s-assess"
  concept in value set trial-vs/r6-gerd-clinician-reported@0
  corrections by demo-policy/same-source-amend@1
  admit records only when
    same episode as this evaluation
    same encounter as this evaluation
    assertion kind is one of ClinicianDocumented
  end admit
  policy explicit-assertion-v0
  establishes when assertion is Affirmed
  refutes when assertion is Denied
  establishes and refutes must not overlap
  ...
end evidence query

predicate p.gerd.clinician-reported
  holds when evidence value of q.gerd.clinician-reported
end predicate

recommendation r.gerd.small-frequent-meals
  action Education
    text "Eat smaller, more frequent meals (4-6 small meals vs 3 large meals)"
    action cites src.gerd.l104-110
  end action
  indicated in program scope when p.gerd.clinician-reported
  prerequisites none
  exclusions none
  safety policy nonclinical-no-safety-checks@0
  review clinician_required
  cites src.gerd.l104-110
end recommendation
```

### 1.3 Major choices (details and contrasts in section 2)

| Choice | Recommendation | Main alternative considered |
|---|---|---|
| Grouping | Visible block ends (`end <kind>`); indentation ignored | Significant indentation (Python-like); braces |
| Citation ownership | The owner's word is part of the clause: `cites`, `action cites`, `undecided cites` | One word `cites`, with ownership by position or indentation (AV-A1) |
| Clause order | One fixed order per block, every clause on its own line by convention | Any order |
| Conditions | `all(a, b)`, `always`, `evidence value of q` | Infix `a and b`; `all()` for "always" |
| Groups | `prerequisites every one of …` / `exclusions any one of …` / `none` / `undecided` | A bare list, or `[]` |
| Fixed values | Every single-value line written: `subject patient`, `policy explicit-assertion-v0` … | Omitting lines that have one legal value today |
| Hole type | Not written; fixed by the position (`contract undecided H`) | Written: `undecided H : EvidenceSelectionContract<Boolean>` |
| Strings and names | A name you declared is bare (`q.demo`); a value from outside the file is quoted (`"s1"`, `"demo-cs"`) | Everything bare, or everything quoted |
| Long text | `"part one " + "part two"`, joined exactly | Triple-quoted blocks; joining strings that are merely adjacent |
| Comments | `#` to end of line | `--` (word processors change it to a dash) |

### 1.4 Tradeoffs for clinical authors

- **Longer text, fewer silent mistakes.** Fixed lines and `end` lines add length (example C: 117 lines; its JSON counterpart, formatted with two-space indentation, is 207). In exchange, a forgotten, misplaced or duplicated line is reported, never reinterpreted. The checks show this: G01, G16, G17, G19, G20, G24, G33.
- **Words instead of punctuation.** Nesting needs only parentheses and commas. There is no precedence to learn.
- **Some words are reserved.** A name may not be exactly one of the 94 words (`policy`, `none` …). Dotted names such as `p.policy` are unaffected. A reserved word used where a name must follow is a lexical error (L03).
- **External values must be quoted.** Codes, code systems, sources, files and digests are quoted. A colon in a code system URI therefore needs no escaping.

### 1.5 Decisions that need the owner

1. **Spelling** of every keyword and phrase. The whole phrase table is in the grammar. In particular, `program scope` replaces `applicability` as the block word. It frees `applicability` as a name, which every existing program uses (section 2, D3). Also `result yes, no or unresolved`, `same episode as this evaluation` and `indicated in program scope when`.
2. **Hole type implicit** (section 2, D8). The position fixes it today (`compile.ts:174-176` rejects any other type). If a future position accepts two types, a new language version must add an explicit form.
3. **Limits:** 131,072 bytes per file (AV-A5a's proposed 128 KiB program limit) and 16 nested `all` groups. AV-A5a proposed a JSON depth of 64; 16 groups stay within it, at about 38 levels.
4. **Optional clause order** is not offered. If the owner prefers any order, the grammar must enforce "at most once" and "required" separately (more semantic rules, same accepted programs).
5. **Column unit for spans.** Proposed here as Unicode scalar values (section 5.6), so that B1a can start. A2b owns the final choice (its required work 2).

### 1.6 Consequences for parser implementation

- **Tokens and parsing.** A single-pass lexer with one rule of look-behind (L8) suffices. The grammar is LL(1) at the word level, checked mechanically with 0 conflicts. A recursive-descent parser needs one token of look-ahead and no backtracking.
- **Errors.** The phases are fixed: E, V, L, G, N, then C. Only the first failing phase decides acceptance. The production to blame is defined (section 6.3), so two implementations reject the same inputs and can name the same rule.
- **Lowering.** Lowering is total and local: each production maps to one JSON member (section 11). Lowering adds only hole `type` (from the position) and the fixed JSON spellings. It adds no clinical content.

## 2. Major syntax decisions

Each decision has a positive example and a contrasting input. "Expected" IDs refer to `expectations.json` and section 15.

| # | Decision | Positive | Contrasting input and outcome |
|---|---|---|---|
| D1 | **Indentation and line breaks are insignificant.** Grouping comes from visible words and parentheses | P01–P03: F, H and I with all indentation removed, or all whitespace collapsed to single spaces, give the same tokens | Significant indentation was rejected: in AV-A1's I, moving `cites` two spaces left changed its owner and still compiled. Here moving it across `end undecided` is G16 |
| D2 | **Blocks close with `end` + their opening words** | `end evidence query`, `end undecided` | G19 `end predicate` closing a finding; G20 a finding never closed |
| D3 | **`program scope` names the applicability block** | `program scope applicability` (the existing ID kept) | AV-A1 wrote `applicability applicability`, where one word served as both keyword and name. Reserving `applicability` would break every existing program |
| D4 | **The owner's word is part of a citation clause** | `cites` (declaration), `action cites`, `undecided cites` | G15 `cites` inside a hole; G18 `cites` inside an action; G16 hole citation outside the hole; G17 citation between declarations |
| D5 | **One fixed clause order per block, each clause at most once** | Examples A–I | G32 `exclusions` in a finding; G33 `label` twice; G01 `exclusions` missing |
| D6 | **`always`, not `all()`** | `holds when always` | G03 `all()`: deleting the last operand of a group cannot turn it into "always" |
| D7 | **Groups say how members combine; empty and unfinished are separate words** | `prerequisites every one of p.alt`, `exclusions any one of p.demo`, `none`, `undecided` | G02 `prerequisites` with nothing after it; G26 `prerequisites any one of`; G12 a hole as one member; G01 omitted |
| D8 | **Hole type implied by position** | `contract undecided H-EVIDENCE` | G35 `undecided H-SCOPE contract`: writing a type is not a form |
| D9 | **Declared names bare, external values quoted** | `concept in value set demo-vs/item-x@1`; `sources "s1", "s2"` | L01 `p.démo`; L13 `85-86` where integers are required |
| D10 | **Single-value lines are written** | `subject patient`, `records demo-model/DemoAssessment@0.1` | G24: leaving out the encounter rule is not "any encounter"; G31 another record model |
| D11 | **No operators except grouping** | `all(applicability, p.demo)` | G05 `applicability and p.demo`; G06 `any(...)`; G07 `not p.demo` |
| D12 | **Joined text is exact** | P15: `"Schematic finding: "+"demonstration item affirmed"` then `+ " (nonclinical)"` | Two strings that are merely adjacent are not joined: `"a" "b"` is a second STRING where a clause must start, a G error. In `sources "s1" "s2"` a missing comma therefore cannot silently produce `"s1s2"` |
| D13 | **Nothing invisible inside a string or comment** | `\u{200B}` written as an escape | L07 a raw zero-width space; L06 typographic quotes as delimiters |
| D14 | **Header first, exactly** | Lines 1–2: `language ppl-1`, `capabilities ppl-core-v0` | V05 a comment before the header; V02 `ppl-2` |

**Significant versus insignificant indentation (prompt item C).** The prompt recommended insignificant indentation, and this proposal follows it, for three reasons:

- **Readability.** Readability is equal: canonical formatting indents the same way.
- **Citation ownership.** AV-A1's I showed that with significant indentation, two spaces decided the owner. Here the owner is a word (D4), and indentation can be lost without changing meaning (P03).
- **Nesting and reliable parsing.** Parenthesised `all(...)` needs no layout rule. Copying from a document or email does not change meaning (tabs, lost indentation, rewrapped lines).

The cost is that an author can misindent freely. Formatting tools (section 7.3) fix the view, never the meaning.

## 3. Files and encoding (E rules)

| Rule | Requirement | Positive | Rejected |
|---|---|---|---|
| E1 | At most 131,072 bytes, counted on the raw file including any byte-order mark, before decoding | P07 exactly 131,072 | E01 131,073 |
| E2 | Valid UTF-8 (RFC 3629): no overlong forms, no encoded surrogates, nothing above U+10FFFF | All examples | E02 byte `FF` |
| E3 | One leading U+FEFF (byte-order mark) is skipped and is not content. A second one is a character before the header (V1) | P05 | E03 |

- **Line endings** are LF or CRLF, mixed freely (P04). A lone CR is rejected (L2, L11).
- **A file is one program.** There is no include, import or second program in one file.
- **End of file** ends the last token. A final line break is optional (P06). Only whitespace and comments may follow the last `end`, otherwise the grammar fails (`program`, G17).
- **No Unicode normalization.** Bytes are decoded, never normalized (no NFC), so quoted text keeps the exact code points that feed digests.
- **The source fingerprint** is SHA-256 of the exact bytes, BOM included (SPEC § 6.1). Its recording is A2b's.

## 4. Version header and future versions (V rules)

The header is read **before** the rest of the file is tokenized, using only these four rules. A future version can therefore change anything after line 2.

| Rule | Requirement | Rejected |
|---|---|---|
| V1 | Line 1, after an optional BOM, is `language`, then spaces or tabs, then a version word (no whitespace), then optional spaces or tabs | V01 missing; V05 comment before; V06 `Language` |
| V2 | The version word is `ppl-1` | V02 `ppl-2` |
| V3 | Line 2 is `capabilities`, spaces or tabs, a profile word, optional spaces or tabs | V03 missing |
| V4 | The profile word is `ppl-core-v0` | V04 `ppl-core-v1` |

- **The two lines are also ordinary tokens** of the `header` production, so they lower to `ppl.languageVersion` and `ppl.capabilityProfileVersion` (`compile.ts:718-720`).
- **Optional source status.** `source status "…"` may follow and lowers to `ppl.sourceStatus` (`compile.ts:721`).
- **Future compatibility.** A reader accepts exactly the versions it implements. It never guesses, falls back or parses "as much as it can". A new language version may change tokens, words or productions. A new capability profile may add productions, fixed names or values only in places this grammar marks as fixed names. It may not change the meaning of an accepted `ppl-1`/`ppl-core-v0` file: such a file is either still accepted with the same meaning, or rejected by V2 or V4 with the version named. Whether old files are migrated or kept is a future decision. This grammar only guarantees that they are never silently reinterpreted.

## 5. Tokens (L rules)

### 5.1 Token classes

| Token | Definition (grammar `LEXICAL`) | Examples | Notes |
|---|---|---|---|
| NAME | `[A-Za-z][A-Za-z0-9]*([._/@-][A-Za-z0-9]+)*` | `q.demo`, `H-SCOPE`, `src.gerd.l85-86`, `demo-vs/item-x@1` | ASCII only. Starts with a letter. Separators `. _ - / @` are single and are followed by a letter or digit. Case-sensitive: `All` and `all` are different |
| reserved word | A NAME spelled as one of the 94 words in section 5.4 | `holds`, `none` | Never a NAME (L8, or a G error) |
| fixed name | A NAME with an exact spelling required at one position | `Affirmed`, `demo-model/DemoAssessment@0.1` | Not reserved: elsewhere it is an ordinary NAME |
| INTEGER | `[1-9][0-9]*`, at most 15 digits (L9) | `85` | Only line numbers. No sign, decimal or leading zero |
| STRING | `"` … `"` on one line | `"s1"` | Characters limited to VISIBLE (L3); escapes in section 5.3 |
| punctuation | `(` `)` `,` `+` | | |
| comment | `#` to end of line | `# reviewed 2026-12-21` | Only after whitespace or at line start (L7). Not a token. Never lowered |
| whitespace | space, tab, LF, CRLF | | Separates tokens. Carries no meaning |

### 5.2 Lexical rules

The first violation, scanning left to right, is reported. L8 is checked after the whole file has tokenized.

| Rule | Requirement | Rejected example |
|---|---|---|
| L1 | Outside strings and comments, only token characters and whitespace may appear | L01 `p.démo`; L02 `p.demo.`; L06 `“…”`; L12 `085`; L13 `85-86` |
| L2 | CR only as part of CRLF | L11 |
| L3 | In a STRING or comment, characters outside VISIBLE (controls, U+00A0, U+00AD, U+061C, U+1680, U+180E, U+2000–U+200F, U+2028–U+202F, U+205F–U+206F, U+3000, U+FEFF, U+FFF9–U+FFFF, U+E0000–U+E007F) must be written as escapes. Tab is allowed in comments only | L07 raw U+200B |
| L4 | Only the escapes `\"` `\\` `\n` `\t` `\u{H…}` exist | L04 `\q` |
| L5 | `\u{…}` has 1–6 hex digits, a value ≤ U+10FFFF, not U+D800–U+DFFF | L08 `\u{D800}` |
| L6 | A string closes on its own line | L05 |
| L7 | Two tokens that are neither punctuation need whitespace or a comment between them. A comment needs whitespace or a line start before its `#` | L10 `label"x"`; L09 `q.demo#2` |
| L8 | A reserved word directly after a name-introducing phrase is "reserved word used as a name". The phrases are `package`, `reference`, `value set`, `program scope`, `evidence query`, `predicate`, `finding`, `recommendation`, `undecided`, `evidence value of`, unless preceded by `end`. `program scope` preceded by `in` and `undecided` followed by `cites` are excluded. Elsewhere a misplaced reserved word is a G error | L03 `predicate policy` |
| L9 | An INTEGER has at most 15 digits (below 2⁵³, so JSON keeps it exact) | — |

**Names that look like keywords.** `p.all`, `all.none`, `Always` and `Finding` are ordinary names (P13). Keyword-like text inside a string is only text (P14). A `ctx.` prefix is lexically an ordinary name; its restrictions are the compiler's (section 10).

### 5.3 String values

- **Value.** A STRING's value is the characters between the quotes with escapes replaced. Nothing is trimmed, folded or normalized.
- **Text.** A `text` (`STRING ("+" STRING)*`) is the exact concatenation. No space is inserted (P15).
- **Where text and strings are used.** `text` is used for prose that is shown or digested: labels, headings, explanations, rationale, prompt, action text, quoted lines, source status. A single STRING is used for exact external values: state, file, sha256, sources, code systems, codes.
- **Multi-line citation text.** Each quoted source line is its own clause, `quote line N "…"`, and a long quoted line may be split with `+`. A line break inside a value is written `\n`.
- **Known non-uniqueness.** `\u{41}` and `A` have the same value. Canonical formatting writes characters raw whenever L3 allows (section 7.3).

### 5.4 Reserved words (94)

`action admit affirmed all always and answer any as assertion assessment by capabilities cites code codes concept contains contract corrections covers denied encounter end episode establishes evaluation every evidence exclusions explains file finding from heading holds in indicated is kind label language line lines means must no nonclinical none not of one only or overlap package patient policy predicate prerequisites program prompt provider query quote rationale recommendation records reference refutes result review safety same scope set sha256 source sources state status subject systems text that this to type undecided unresolved urgency value when yes`

They are exactly the lower-case words of the syntax grammar; the checker derives the list from `grammar.ebnf`. Nothing is reserved "for the future": a word reaches this list only by being used. `and`, `or`, `not` and `any` are reserved because fixed phrases use them. This also prevents a predicate being named after a connective that `ppl-core-v0` does not offer.

### 5.5 Fixed names (14)

`ppl-1`, `ppl-core-v0`, `demo-model/DemoAssessment@0.1`, `demo-policy/same-source-amend@1`, `explicit-assertion-v0`, `ClinicianDocumented`, `PatientReport`, `Affirmed`, `Denied`, `Indeterminate`, `ReportedAssertion`, `Education`, `clinician_required`, `nonclinical-no-safety-checks@0`.

### 5.6 Positions (for B1a; A2b may revise)

Lines are numbered from 1. A line ends at LF or CRLF. Columns are numbered from 1 in Unicode scalar values from the line start, with a tab counting as one column. A BOM occupies no column. A token's span runs from its first character to its last. A2b's required work 2 owns the final column unit (scalar values versus UTF-16 units). This proposal lets B1a start without guessing.

## 6. Grammar, phases and normative constraints

### 6.1 Phases

| Phase | What | Rules | Who owns it later |
|---|---|---|---|
| E | Encoding and size | E1–E3 | B1a |
| V | Version header | V1–V4 | B1a / B1c (AVC-L08) |
| L | Tokens | L1–L9 | B1a (AVC-L07) |
| G | Grammar, `grammar.ebnf` SYNTAX | Section 6.3 | B1b, B1c |
| N | Native structure (below) | N1–N3 | B1c |
| C | The existing compiler, on the lowered JSON | Its 11 diagnostic codes | B2, B3 |

**Acceptance is defined by the first failing phase.** A text is a native program if it passes E, V, L, G and N. It is then a *compiled* or *preview* program only if C accepts its lowering. Two parsers are equivalent if they accept the same texts. When they reject a text, they report the same phase and the same first rule or blamed production. Further diagnostics are allowed, but not normative.

### 6.2 Constraints that EBNF does not express

| ID | Constraint | Phase | Why not in EBNF |
|---|---|---|---|
| N1 | At most 16 `all(` groups open at once | N | Counting depth |
| N2 | Value-set IDs are distinct | N | Lowering puts them in a JSON object, whose duplicate keys a JSON reader collapses silently. The compiler can never see the duplicate |
| N3 | `quote line` numbers within one reference are distinct | N | Same: `quote` is a JSON object |
| C-ref | A name in a condition denotes a declared predicate or the program scope. `evidence value of` names an evidence query. `cites` names a reference. `concept in value set` names a value set | C | Needs declaration kinds (`compile.ts:201-227, 229-241, 144-160, 391-393`) |
| C-id | Declaration and reference IDs are unique together and do not start with `ctx.`. Hole IDs are unique among holes | C | Context-sensitive (`compile.ts:804-826, 942-944`) |
| C-cycle | No dependency cycle | C | `compile.ts:946-957` |
| C-overlap | `establishes` and `refutes` values differ | C | `compile.ts:478-480` |
| C-assess | The query's value set has exactly one code, and `ClinicianDocumented` is admitted | C | `compile.ts:572-584` |
| C-values | Sources are distinct. Line ranges run forwards, and quoted lines lie within them. The digest is 64 lowercase hex digits. Each code's system is covered. Hole explanations, prompt and action text are not blank | C | Value checks (`compile.ts:382-393, 834-841, 170-172, 523-527, 607-612`; `s2/identify.ts:28-40`) |

The C rows are **not** native rules. They are listed so that a parser does not duplicate them (B1c exclusion) and an author knows they exist. AVC-L06 (B3) tests them through the source map.

### 6.3 Which production a grammar error blames

The input is read left to right with the LL(1) table of `grammar.ebnf`. An optional or repeated part that cannot start with the next token is skipped. The first symbol that must match and cannot is blamed:

- a named nonterminal blames itself;
- a word, punctuation or token class blames the named production that contains it.

Examples:

- G01: a missing exclusions line blames `exclusions`.
- G03: `all()` blames `condition-list`.
- G33: a second `label` blames `finding`.

This rule was stated in the expectations commit before any check ran. All 37 G predictions held.

**Ambiguity (R-SEM-6).** The grammar is LL(1) (0 conflicts, checked mechanically). Every accepted text therefore has exactly one derivation, and no text needs a "best guess". The forms a reader might find ambiguous are excluded rather than resolved: infix connectives (G05), `all` without commas (G08), unclosed groups (G09), a group member that is a hole (G12), a citation without its owner's word (G15, G18).

## 7. Layout, grouping and ownership

### 7.1 Boundaries

| Boundary | How it is written |
|---|---|
| File header | Lines 1–2 (V rules) |
| Declaration | Opening words + name … `end` + opening words |
| Nested block | `action` … `end action`; `admit records only when` … `end admit`; `provider assessment` … `end provider assessment`; `undecided NAME` … `end undecided` |
| Nested group | `all(` … `)`, members separated by `,` (no trailing comma, G04) |
| Clause | Starts with its fixed phrase. Ends where the next clause's phrase, or the block's `end`, begins |
| Continuation | Any whitespace, including line breaks, between any two tokens. Long text continues with `+` |
| Empty group | `none` (groups), `always` (condition), `is none` (assertion kinds), `no codes`, `no code systems`. Never an empty bracket |
| Comment | `#` after whitespace or at a line start, anywhere after line 2. Comments are not part of the program and are not kept in the program tree |

### 7.2 Stress tests from AV-A1: H and I

**H (nested all, a predicate reading a predicate).** The nesting is carried by parentheses. Removing all indentation gives the same tokens (P02). Flattening the inner group changes the derivation and is caught (F08). The full derivation is in [`H-derivation.txt`](AV-A2a/examples/H-derivation.txt): `p.demo` is an `evidence-condition ::= NAME` (a reference to another predicate), and `evidence value of q.alt` is the inner group's only operand.

**I (a citation owned by a hole).** AV-A1 example I, lines 22–25 at `681aa3f2` (the "illustrative" text): only indentation said that `cites src.gerd.l85-86` belonged to the hole. Here:

```text
program scope applicability
  holds when undecided H-SCOPE
    explains
      "Population and encounter scope in which this alarm applies (interpretation draft A1, "
      + "A2; Q14). Not decided."
    undecided cites src.gerd.l85-86
  end undecided
end program scope
```

The citation can belong to the hole only: `undecided cites` is legal only before `end undecided`. Writing it after `end undecided` is G16. Writing plain `cites` inside the hole is G15. Removing all indentation changes nothing (P03). The derivation places it under `hole` → `undecided-cites`. The citation-owner check compares owners with the JSON counterpart's pointers: I has 4 citations, all with the same owners. Moving the line (F07) is caught.

**Condition ownership.** Each condition position has its own phrase: `holds when`, `status when`, `indicated in program scope when`, `prerequisites`, `exclusions`. A condition line moved into another kind of declaration is a G error (G32). Moved into another declaration of the same kind, it duplicates that declaration's clause (G33).

### 7.3 Canonical formatting (not meaning)

- Two-space indentation per block level.
- One clause per line.
- One blank line between declarations.
- Header lines first.
- `#` comments only on lines of their own, directly after line 2 (examples), or above a declaration.
- Lists on one line when the line fits in 100 columns.
- Text longer than 100 columns: the clause phrase alone on its line, then the parts one level deeper, each continuation starting with `+ `, split after a space so each part fits in 88 columns.
- `all(` groups with a nested group are written one operand per line (example H).
- Characters are written raw wherever L3 allows.

The nine examples follow this format.

## 8. Declarations

Every clause, in grammar order. "Req." marks a required clause; anything else is optional. Lines are `compile.ts` at the base.

| Block | Clauses (in order) | Lowers to (compile.ts) |
|---|---|---|
| `package NAME` | `state STRING` req.; `nonclinical yes|no` | `/package` id, state, nonclinical (724-732) |
| `reference NAME` | `file STRING`, `sha256 STRING`, `lines INT to INT` req.; `quote line INT text`* | `/references/i` (790-803, 828-845) |
| `value set NAME` | `covers (no code systems | code systems STRING, …)` req.; `contains (no codes | codes STRING from STRING, …)` req. | `/valueSets/<id>` (734-757) |
| `program scope NAME` | `holds when (condition | hole)` req.; `cites`; `rationale` | `/applicability` (767-775, 858-863 with hole type Decision at 861) |
| `evidence query NAME` | `subject patient`, `result yes, no or unresolved` req.; then either the complete contract (`records`, `sources`, `concept in value set`, `corrections by`, `admit…end admit`, `policy`, `establishes when`, `refutes when`, `establishes and refutes must not overlap`, all req.) optionally followed by `provider assessment…end provider assessment`, or `contract hole`; then `cites`, `rationale` | `/nodes/i` EvidenceQuery (864-895); contract (352-504); hole (878-882); assessment (515-565, 884-889) |
| `predicate NAME` | `holds when evidence-condition` req.; `cites`; `rationale` | Predicate (858-863) |
| `finding NAME` | `status when condition` req.; `label text` req.; `heading text`; `urgency hole`; `cites`; `rationale` | Finding (919-940) |
| `recommendation NAME` | `action Education … end action`, `indicated in program scope when (condition | hole)`, `prerequisites …`, `exclusions …`, `safety (policy nonclinical-no-safety-checks@0 | hole)`, `review clinician_required` all req.; `cites`; `rationale` | Recommendation (896-918); action (596-616); groups (622-643); safety (645-661) |
| `undecided NAME` (hole) | `explains text` req.; `undecided cites` | `{hole:{id, type, explains, cites}}` (162-181) |

**Authoring holes, every position the compiler allows** (`compile.ts:262` lists them):

| Position | Native | Compiler hole type | Evidence |
|---|---|---|---|
| Program scope condition | `holds when undecided …` | Decision (861) | B, I |
| Whole query contract | `contract undecided …` | EvidenceSelectionContract&lt;Boolean&gt; (878-882) | B |
| One criterion | `establishes when undecided …` / `refutes when undecided …` | Decision (317-320) | G |
| Finding urgency | `urgency undecided …` | UrgencyRequirement (923-932) | B |
| Recommendation indication | `indicated in program scope when undecided …` | Decision (901) | E |
| Prerequisites, exclusions | `prerequisites undecided …` | Decision (636-640) | E |
| Safety | `safety undecided …` | SafetyRequirement (650-654) | E |

There are no other hole positions. That includes provider assessments, which have no holes (B1-P3, `compile.ts:511-513`), and any position inside a condition (G11–G13; `compile.ts:259-263`).

## 9. Expressions and positions

```text
condition          ::= NAME | 'always' | 'all' '(' condition ( ',' condition )* ')'
evidence-condition ::= NAME | 'always' | 'evidence value of' NAME
                     | 'all' '(' evidence-condition ( ',' evidence-condition )* ')'
```

| Position | Allowed | Compiler position (compile.ts) |
|---|---|---|
| `holds when` in a predicate | `evidence-condition` | `allowEvidenceValue: true, holeType: null` (861) |
| `holds when` in program scope | `condition` or hole | `holeType: 'Decision', allowEvidenceValue: false` (861) |
| `status when` | `condition` | `holeType: null, allowEvidenceValue: false` (933) |
| `indicated in program scope when` | `condition` or hole | `holeType: 'Decision'` (901) |
| Group members | `condition`, each | `holeType: null, allowEvidenceValue: false` (627) |
| Contract criteria | `assertion is Affirmed|Denied|Indeterminate` or hole | criterion() (304-350) |
| Contract admission | Three fixed lines | 412-445 |

- **Program and contract expressions stay separate.** Contract positions have their own fixed phrases (`assertion is …`, `same episode as this evaluation`). They cannot hold a `condition`, and a condition cannot hold them. They lower to the compiler's contract forms `eq(c.assertion, AssertionValue.X)`, `eq(c.episode, ctx.episode)`, `eq(c.encounter, ctx.encounter)`, `{anyInEpisode: true}` and `{in: [...]}`. Those forms (`eq`, `field`, `enum`, `in`) are never authorable in a program position (U04–U07).
- **Precedence and associativity:** none. There is no infix operator. `all` is prefix with explicit parentheses, and nesting is kept exactly as written: `all(x)` is not `x` (P10, O7), and a nested group is not flattened.
- **Type rules left to the compiler:** a NAME in a condition must denote a Decision (predicate or program scope); `evidence value of` must name a query (C05).

## 10. Identity and ownership

- **Package identity:** `package NAME`. Its namespace is separate from declarations. The compiler does not restrict `ctx.` here (K17).
- **Declaration identity:** the NAME after the opening words of `program scope`, `evidence query`, `predicate`, `finding`, `recommendation` and `reference`. These six share one namespace. Uniqueness is C-id (`compile.ts:804-826`, C04). A name starting `ctx.` is refused by the compiler (C03). Declaration order carries no meaning; the compiler orders topologically (`compile.ts:964-973`).
- **Hole identity:** the NAME after `undecided`. Holes have their own namespace, distinct only among holes (`compile.ts:942-944`). A hole may share a declaration's name, and its name may start with `ctx.`: the compiler accepts both (K16). This is recorded, not changed.
- **Value-set identity:** the NAME after `value set`, distinct per N2.
- **Reference spelling:** a reference is the exact name. No case folding and no prefix matching.
- **Ownership by containment:**
  - a hole belongs to its clause;
  - `undecided cites` belongs to its hole;
  - `action cites` to its action;
  - `cites` to the enclosing declaration;
  - the contract and the provider assessment to their evidence query (`compile.ts:884-889`).

  A provider assessment can only be written inside its query, and only after a complete contract (G29). That makes the compiler's ownership rule structural.
- **Not in declaration syntax:** patient-level actions, approval, proposal and execution identities, and Need keys. Need keys are derived from the package and query IDs plus the contract digest (`identity.ts:100-127`, O6).

## 11. Construct-to-production inventory (AVC-L11, direction 1)

Every construct `compile.ts` accepts, its source location at the base, its native position, the one production that writes it, an example (`file:line` in `AV-A2a/examples/`), its restriction and the phase that enforces each part. 58 rows. "One production" means no second production lowers to the same JSON member. Value spellings are discussed in section 13.

| # | Construct | compile.ts | Position | Production | Example | Restriction / rejection | Phase |
|---|---|---|---|---|---|---|---|
| 1 | Language version | 719 | header | `header` `'language' 'ppl-1'` | A:1 | V1, V2 | V |
| 2 | Capability profile | 720 | header | `header` `'capabilities' 'ppl-core-v0'` | A:2 | V3, V4 | V |
| 3 | Source status | 721 | header | `source-status` | A:5 | text | G |
| 4 | Package ID | 728 | package | `package` NAME | A:11 | non-blank (always, for a NAME) | G |
| 5 | Package state | 729 | package | `package` `'state' STRING` | A:12 | any string (K18) | G |
| 6 | Package nonclinical | 730 | package | `nonclinical` | A:13 | yes/no; optional | G |
| 7 | Reference ID | 804-826 | reference | `reference` NAME | B:14 | C-id | G, C |
| 8 | Reference file | 834 | reference | `'file' STRING` | B:15 | non-blank | C |
| 9 | Reference sha256 | 835 | reference | `'sha256' STRING` | B:16 | 64 lower hex | C |
| 10 | Reference lines | 836-837 | reference | `'lines' INTEGER 'to' INTEGER` | B:17 | 1 ≤ first ≤ last | L9, C |
| 11 | Reference quote | 838-841 | reference | `quoted-line` | B:18 | N3; within range | N, C |
| 12 | Value-set ID | 738-756 | top level | `value-set` NAME | A:16 | N2 | N |
| 13 | Covered systems | 746-747 | value set | `covered-systems` | A:17 | may be empty (K09) | G |
| 14 | Expansion codes | 746-747 | value set | `codes`, `code` | A:18 | system covered (`s2/identify.ts:36-38`) | C |
| 15 | Applicability declaration | 767-775 | top level, exactly one | `program-scope` | A:21 | G30 if missing | G |
| 16 | Applicability expression | 861 | program scope | `program-scope` `'holds when' (condition | hole)` | A:22 | no `evidence value of` (G10 analog) | G |
| 17 | Declaration list | 776-789 | after program scope | `declaration*` | A:28–58 | may be empty (K19) | G |
| 18 | EvidenceQuery ID | 864 | declaration | `evidence-query` NAME | A:28 | C-id | G, C |
| 19 | subject | 867-871 | query | `'subject patient'` | A:29 | fixed (U24) | G |
| 20 | output | 867-871 | query | `'result yes' ',' 'no or unresolved'` | A:30 | fixed (U23) | G |
| 21 | Record type | 383-385 | contract | `contract` `'records' 'demo-model/DemoAssessment@0.1'` | A:31 | fixed (G31, U17) | G |
| 22 | Sources | 386-389 | contract | `'sources' string-list` | A:32 | non-empty, distinct (K14, C11) | G, C |
| 23 | Value-set pin | 390-393 | contract | `'concept in value set' NAME` | A:33 | declared (C13) | C |
| 24 | Correction authority | 396-406 | contract | `'corrections by' 'demo-policy/same-source-amend@1'` | A:34 | fixed (U18) | G |
| 25 | Admissibility block | 412-421 | contract | `admission` | A:35 | all three rules required (421) | G |
| 26 | Episode rule | 422-425 | admission | `'same episode as this evaluation'` | A:36 | fixed (U20) | G |
| 27 | Encounter rule, same encounter | 426-429 | admission | `encounter-rule` first alternative | A:37 | — | G |
| 28 | Encounter rule, any in episode | 426-429 | admission | `encounter-rule` second alternative | D:66 | omission is not this (G24) | G |
| 29 | Assertion kinds | 430-443 | admission | `'assertion kind is' ('none' | 'one of' kind…)` | A:38 | values (G36); may be empty (K08) or repeat (K10) | G |
| 30 | Policy | 407-410 | contract | `'policy' 'explicit-assertion-v0'` | A:40 | fixed (U16) | G |
| 31 | Establishes criterion | 304-350, 447-452 | contract | `'establishes when' criterion` | A:41 | `assertion` only (U21) | G |
| 32 | Refutes criterion | same | contract | `'refutes when' criterion` | A:42 | C-overlap (C07) | G, C |
| 33 | Disjointness obligation | 455-487 | contract | `'establishes and refutes must not overlap'` | A:43 | one obligation, one order (section 13) | G |
| 34 | Whole-contract hole | 878-882 | query | `evidence-query` `'contract' hole` | B:33 | no assessment then (G29, K23) | G |
| 35 | Criterion hole | 317-320 | criterion | `criterion` → `hole` | G:64 | — | G |
| 36 | Assessment descriptor | 515-565, 884-889 | query, after a complete contract | `assessment` | C:73 | C-assess (C10) | G, C |
| 37 | Assessment prompt | 523-528 | assessment | `'prompt' text` | C:74 | non-blank | C |
| 38 | Assessment answer type | 529-533 | assessment | `'answer type' 'ReportedAssertion'` | C:79 | fixed (U25) | G |
| 39 | Assessment answers | 534-557 | assessment | `'answer affirmed means' 'Affirmed'`, `'answer denied means' 'Denied'` | C:80–81 | fixed (G27, U26) | G |
| 40 | Predicate | 858-863 | declaration | `predicate` | A:51 | — | G |
| 41 | `ref` | 201-228 | any condition | `condition ::= NAME`, `evidence-condition ::= NAME` | A:56 (`applicability`), H:80 (`p.demo`) | C-ref (C01, C05, C06) | C |
| 42 | `evidenceValue` | 229-241 | predicate only | `'evidence value of' NAME` | A:52 | predicate only (G10); a query (C05 analog) | G, C |
| 43 | `all`, one or more operands | 242-258 | any condition | `'all' '(' … ')'` | A:56, H:77 | N1; no trailing comma (G04) | G, N |
| 44 | `all`, empty | 242-258 | any condition | `'always'` | A:22 | `all()` refused (G03) | G |
| 45 | Finding | 919-940 | declaration | `finding` | A:55 | — | G |
| 46 | Finding status | 933 | finding | `'status when' condition` | A:56 | no hole (G11) | G |
| 47 | Finding label | 920-922 | finding | `'label' text` | A:57 | required | G |
| 48 | Finding heading | 922 | finding | `heading` | B:50 | optional | G |
| 49 | Finding urgency hole | 923-932 | finding | `urgency` | B:51 | hole only (G14, U13) | G |
| 50 | Recommendation | 896-918 | declaration | `recommendation` | C:99 | every member required (G37) | G |
| 51 | Action, kind and text | 596-616 | recommendation | `action` | C:100–101 | Education only (G21, U12) | G |
| 52 | Indication | 901 | recommendation | `indication` | C:104 | condition or hole | G |
| 53 | Prerequisites | 622-643, 902 | recommendation | `prerequisites` | C:105, F:91, E:50 | none / every one of / hole (K01–K05) | G |
| 54 | Exclusions | 622-643, 903 | recommendation | `exclusions` | C:106, F:92, E:56 | none / any one of / hole | G |
| 55 | Safety | 645-661 | recommendation | `safety` | C:107, E:62 | one policy (U14) or hole | G |
| 56 | Review | 905-908 | recommendation | `'review' 'clinician_required'` | C:108 | fixed (U15) | G |
| 57 | Citations: declaration, action, hole | 144-160, 614, 173 | as owned | `cites`, `action-cites`, `undecided-cites` | C:83, C:102, I:28 | C-ref; owner by word (G15–G18) | G, C |
| 58 | Rationale | 857 | any declaration | `rationale` | A:23 | text | G |

Also derivable, all in the hole production: the hole ID, explanation and own citations (`compile.ts:162-181`; B:23–24, I:28), at the seven positions of section 8.

**Exactly one representation.** Two of the rows share a production only because the compiler's single construct has two spellings by type:

- row 41: `NAME` appears in both `condition` and `evidence-condition`, the same `ref`;
- row 43: `all` likewise.

The two nonterminals exist because `evidenceValue` is legal only in a predicate (`compile.ts:230-233`). No JSON member has two productions.

## 12. Unsupported constructs have no production (AVC-L11, direction 2)

Every form or value `compile.ts` names and then rejects as `UNSUPPORTED_CONSTRUCT` (or as `TYPE_MISMATCH` where the form has no legal program position) is listed here. In each case:

- the compiler rejection was observed on the JSON (U01–U26, all as predicted);
- no production writes it;
- the native attempt is rejected before lowering, where one exists.

| Rejected construct | compile.ts | Observed | Native attempt |
|---|---|---|---|
| `any`, `not`, `call` | 54, 271-273 | U01–U03 | G06, G07 (reserved word in a condition) |
| `eq`, `in`, `field` as program expressions | 54, 271-273 | U04–U06 | No production. Contract phrases are not conditions |
| `enum` as a program expression | 268-270, 281 | U07 TYPE_MISMATCH | No production |
| `DerivedValue`, `Choice`, `Need`, `Group` declarations | 56, 786 | U08–U11 | G22 (`choice c.demo`) |
| Action kinds other than Education | 605 | U12 | G21 |
| Urgency values | 927 | U13 | G14 |
| Safety policies other than the fixed one | 658 | U14 | Fixed name |
| Review other than `clinician_required` | 907 | U15 | Fixed name |
| Evidence policies other than `explicit-assertion-v0` | 409 | U16 | Fixed name |
| Record types other than DemoAssessment | 384 | U17 | G31 |
| Correction authorities | 403 | U18 | Fixed name |
| Admissibility rules other than the three | 419 | U19 | G23 (time window) |
| Episode rules other than same episode | 423-425 | U20 | Fixed phrase |
| Criteria on fields other than `assertion` | 340-344 | U21 | Fixed phrase `assertion is` |
| Obligations other than disjointness | 466-468 | U22 | Fixed phrase |
| Output other than Evidence&lt;Boolean&gt;; subject other than patient | 870 | U23, U24 | Fixed phrases |
| Answer types; other answer mappings | 532, 554 | U25, U26 | G27 |
| Assessment without an authored contract | 573-575 | K23 | G29 |
| A hole outside the seven positions | 259-263 | K05 | G11, G12, G13 |
| `evidenceValue` outside a predicate | 230-233 | G10 | G10 |
| Holes inside a provider assessment | 511-513 (none exist) | — | No production |
| A hole's type differing from its position | 174-176 | K20 | Not writable: the type is not written (D8) |

**Not "unsupported constructs" but invalid names.** These are derivable, because a grammar cannot know what a name denotes:

- a reference to a Finding or Recommendation (`compile.ts:216-223`, C06);
- `ctx.` names (C02, C03);
- a query used as a condition (C05).

The compiler rejects each with its own code, as observed (C01–C13). The language offers no syntax that means these things; the name simply resolves to the wrong kind.

**Unknown members and kinds** (`UNKNOWN_EXECUTABLE_PROPERTY`, `compile.ts:127-133, 190-192, 785`) cannot arise from native text. Lowering emits only known members, and an unknown word in a block is a G error. Example: AV-A1's N11 `records` list in a program has no production.

## 13. What the compiler accepts that native text cannot write

Value-level differences, found by K checks and observations O1–O8. None changes the meaning of any program in the repository: the survey (appendix, `av-a2a-survey`) found 24 tracked program JSON files, all inside the native subset (every ID is a NAME, `state` is always `"Draft"`, no hidden characters, no empty `cites`, no reversed obligation).

| # | Compiler accepts | Native | Consequence |
|---|---|---|---|
| V-1 | IDs with spaces, non-ASCII letters or other characters (K15) | Only NAME | Such a program has no native form. None exists today |
| V-2 | `cites: []` (K11) and `references: []` (K12) | Not writable: an absent clause | O3, O4: the compiled packages are identical, so meaning is unchanged. A2b's equivalence rule must treat `[]` and absence as one, or such JSON has no exact native image |
| V-3 | The obligation reversed or repeated (K13) | One phrase, one order | O5: the frozen contract `source` copy differs, but the Need identity is equal (O6). A2b must decide whether `source` is compared |
| V-4 | A string containing half a surrogate pair in a label or rationale (K21) | UTF-8 cannot encode it (E2, L5) | Not representable, intentionally |
| V-5 | Strings containing raw invisible characters | Written as escapes (L3) | Same value, visible spelling |
| V-6 | A hole `type` member | Not written; lowering supplies it from the position | TYPE_MISMATCH on a hole (K20) is unreachable from native text |
| V-7 | Any nesting depth of `all` | ≤ 16 (N1) | A resource limit, like E1 |
| V-8 | Empty kinds, codes, systems (K08, K09) | Writable: `is none`, `no codes`, `no code systems` | Kept, because the compiler accepts them and omission would be a hidden restriction |
| V-9 | Repeated assertion kinds (K10) or codes | Writable, as in JSON | The digest projection deduplicates them (`identity.ts:96-104`). Not a native concern |

**Empty versus omitted versus unfinished: does the compiler really distinguish them?** Yes, in all three directions (AV-A1 left this to this slice):

| Case | JSON | Normal | Preview | Compiled form |
|---|---|---|---|---|
| Omitted | no member | SOURCE_INVALID (K01) | SOURCE_INVALID | — |
| Explicitly empty | `[]` | compiled (K02) | accepted | `{kind: 'elements', elements: []}` (O1) |
| Unfinished | `{hole: …}` | UNRESOLVED_AUTHORING_HOLE (K03) | accepted | `{kind: 'hole', hole: 'H-X'}` (O2) |
| Null | `null` | SOURCE_INVALID (K04) | SOURCE_INVALID | — |
| Hole as one member | `[{hole}]` | UNSUPPORTED_CONSTRUCT (K05) | UNSUPPORTED_CONSTRUCT | — |

The program-scope expression behaves the same way: omitted is SOURCE_INVALID (K06), while `always` (`{all: []}`) compiles. Native text has exactly one spelling for each accepted case (`none`, `undecided …`, `always`) and none for the rejected ones (G01, G02, G12).

## 14. Examples, derivations and checks

### 14.1 The nine examples

All nine were rendered from the AV-A1 JSON counterparts by a scratch rendering aid (not committed), then checked. **They have not been compiled as native text.** The JSON counterparts compile as AV-A1 recorded (observed again: A, C, D, F, H compile; B, E, G, I refuse with 3, 5, 1, 3 holes and are accepted in preview).

| File | AV-A1 counterpart | Constructs covered | Declaration identities | Correspondence (checker) | Remaining uncertainty |
|---|---|---|---|---|---|
| [A](AV-A2a/examples/A-schematic-finding.ppl) | A-schematic-finding | header, package, value set, `always`, full contract, predicate, finding | applicability, q.demo, p.demo, f.demo | derivable; 0 citations; 28 values; 5 shapes | none known |
| [B](AV-A2a/examples/B-gerd-dysphagia-holes.ppl) | B-gerd-dysphagia-holes | reference, three holes (scope, contract, urgency), heading, citations | applicability, q.pd, p.alarm, f.alarm | derivable; 3 citations; 30 values; 4 shapes | `file` path base is not defined by the compiler (section 17.4) |
| [C](AV-A2a/examples/C-gerd-education.ppl) | C-gerd-education | assessment, recommendation, `none` groups, action citation | applicability, q.gerd.clinician-reported, p.gerd.clinician-reported, r.gerd.small-frequent-meals | derivable; 3 citations; 66 values; 8 shapes | prompt split into four joined parts: the value is exact, but a reader must not add spaces |
| [D](AV-A2a/examples/D-gerd-education-episode-scope.ppl) | D-gerd-education-episode-scope | as C, with `any encounter in that episode` | as C | derivable; 3; 67; 8 | none known |
| [E](AV-A2a/examples/E-gerd-education-holes.ppl) | E-gerd-education-holes | holes at indication, prerequisites, exclusions, safety | applicability, r.gerd.small-frequent-meals | derivable; 2; 38; 5 | none known |
| [F](AV-A2a/examples/F-schematic-queries-and-groups.ppl) | F-schematic-queries-and-groups | two queries, groups with members | applicability, q.demo, q.alt, p.demo, p.alt, f.demo, r.demo | derivable; 0; 48; 12 | none known |
| [G](AV-A2a/examples/G-schematic-criterion-hole.ppl) | G-schematic-criterion-hole | criterion hole | applicability, q.demo, q.alt, p.demo, p.alt, f.demo, f.both | derivable; 0; 48; 9 | none known |
| [H](AV-A2a/examples/H-schematic-nested-all.ppl) | H-schematic-nested-all | nested all, a predicate reading a predicate | as F | derivable; 0; 49; 12 | none known |
| [I](AV-A2a/examples/I-gerd-hole-citation.ppl) | I-gerd-hole-citation | a hole's own citation | as B | derivable; 4; 31; 4 | none known |

The three correspondence checks compare each derivation tree with the JSON counterpart:

- **citations:** the owner (declaration, action or named hole) of every citation;
- **values:** the multiset of every authored value: names, strings, joined texts, integers, enum values, yes/no;
- **shapes:** each condition, group, criterion and safety slot as a nested form, in order.

This is a correspondence check, not a lowering and not proof of meaning. It caught the faults it was tested with (F07–F10).

### 14.2 Full derivation

[`H-derivation.txt`](AV-A2a/examples/H-derivation.txt) is the complete derivation tree of example H: 344 lines, every production application and every token. It shows:

- the declaration boundaries: `declaration ::= predicate ::= … word "end" word "predicate"`;
- the references: `evidence-condition ::= NAME "p.demo"`;
- the nesting: the inner `evidence-condition ::= word "all" punct "(" …` as the second operand.

### 14.3 Focused fragments (each derivable; quoted from the examples)

| Topic | Fragment | Derivation (top-down) |
|---|---|---|
| Nested all | H:77–82 `holds when all(` `p.demo,` `all(` `evidence value of q.alt` `)` `)` | `predicate` → `'holds when' evidence-condition` → `'all' '(' evidence-condition ',' evidence-condition ')'`; the second → `'all' '(' evidence-condition ')'` → `'evidence value of' NAME` |
| Predicate reading a predicate | H:78 `p.demo` | `evidence-condition` → NAME (C-ref: a Predicate) |
| Citation on a hole | I:23–29 | `program-scope` → `'holds when' hole` → `'undecided' NAME 'explains' text undecided-cites 'end undecided'` |
| Citation on the declaration | B:44 `cites src.gerd.l85-86` before `end predicate` | `predicate` → … `cites` → `'cites' name-list` |
| Same encounter versus episode only | A:37 versus D:66 | `encounter-rule` → `'same encounter as this evaluation'` versus `'any encounter in that episode'` |
| Explicit empty versus unfinished group | C:106 `exclusions none` versus E:56 `exclusions undecided H-EDU-EXCLUSIONS …` | `exclusions` → `'none'` versus `exclusions` → `hole` |

### 14.4 How to run the checks

The appendix holds the checker sources. They are a grammar checker and correspondence check, not a PPL parser. From the repository root, with Python ≥ 3.10 and, for the compiler checks, Node ≥ 20 after `npm ci --offline --ignore-scripts --prefix libs/pathway-language && npm run build --prefix libs/pathway-language`:

```bash
D=docs/superpowers/records/pathway-language/authoring-validation/artifacts
T=$(mktemp -d)
python3 - "$D/AV-A2a.md" "$T" <<'PY'
import re, sys
s = open(sys.argv[1], encoding='utf-8').read()
for name, body in re.findall(r'^```\w+ av-a2a-(\S+)\n(.*?)^```$', s, re.S | re.M):
    open(f'{sys.argv[2]}/{name}', 'w', encoding='utf-8').write(body)
PY
python3 "$T/run.py" "$D/AV-A2a"                       # grammar, examples, accepted, rejected, correspondence
python3 "$T/faults.py" "$T" "$D"                       # 13 faults against grammar, examples, checker, expectations
DERIV=H python3 "$T/run.py" "$D/AV-A2a"                # derivation tree of H (H-derivation.txt from line 6)
node "$T/compile-check.cjs" libs/pathway-language "$D" # 64 compiler predictions
node "$T/observe.cjs" libs/pathway-language "$D"       # O1-O8
python3 "$T/survey.py" .                               # the program survey of section 13
```

## 15. Negative and contrasting inputs

All inputs are in [`expectations.json`](AV-A2a/examples/expectations.json). Each one is an edit of an example (every `find` occurs exactly once) or a byte-level transform. Each carries its predicted phase and rule. 76 rejected inputs (the prompt asked for ten), 20 accepted contrasts, all as predicted.

| Category asked for | Rejected inputs |
|---|---|
| Missing version header | V01, V03, V05 |
| Unsupported version or profile | V02, V04 |
| Invalid identifier | L01, L02, L12 |
| Reserved identifier | L03 |
| Invalid string escape | L04, L08 |
| Invalid characters, quotes, layout | L06, L07, L09, L10, L11, E02 |
| Malformed nested expression | G03, G04, G08, G09 |
| Ambiguous grouping | G05, G08 |
| Misplaced citation | G15, G16, G17, G18 |
| Unsupported operator | G05, G06, G07 |
| Unsupported construct | G21, G22, G23, G31, G36 |
| Hole in an illegal position | G11, G12, G13, G14, G29 |
| Incorrect declaration member | G32, G33, G35 |
| Missing required member | G01, G02, G20, G28, G30, G34, G37 |
| Unintended implicit default | G01 (no exclusions ≠ none), G24 (no encounter rule ≠ any encounter), G25 (refutes is not "otherwise"), G03 (`all()` ≠ always), G30 (no program scope ≠ everyone) |
| Invalid assessment descriptor | G27, G28, G29 |
| Structure (N) | N01 depth 17 (P22: 16 accepted), N02, N03 |
| Derivable but rejected by the compiler (C) | C01–C14: codes observed as predicted |
| Size | E01 (P07: exactly the limit accepted) |

**Lexical versus grammatical versus semantic rejection.**

- **Lexical:** "this is not a token, or not allowed here as a word" (E, V, L): L03 `predicate policy`.
- **Grammatical:** "these tokens do not form a program" (G, N): G22 `choice c.demo`.
- **Semantic:** "this program is well formed but means something invalid" (C, the existing compiler): C03 `finding ctx.demo`, C07 overlapping criteria.

Each input is reported by its first failing phase only (section 6.1). For all 76 inputs, that phase and its rule were as predicted.

## 16. SPEC § 2.2 topic classification

Categories: **S** syntax for an implemented capability; **A** approved but unimplemented; **K** depends on K1c (left to AV-A6); **U** unsupported (no syntax).

| SPEC § 2.2 topic | Class | Where |
|---|---|---|
| R-SEM-1 accepted semantics, identities and digests | S | Section 11; lowering is A2b's |
| R-SEM-2 one evaluator; native lowers to the compiler input | A for the requirement (its D-AV-01 basis is `proposed`) | A2b, B2 |
| R-SEM-3 only compiler-accepted constructs; unsupported is a diagnostic | S | Sections 11–12 |
| R-SEM-4 no clinical default | S, by explicit lines | D6, D7, D10; G01, G24, G25, G30 |
| R-SEM-4 no implicit applicability | S (`program scope` required) | G30 |
| R-SEM-4 no implicit time window | U (no time syntax at all) | G23; K for any future window |
| R-SEM-4 no implicit coverage rule | U as program syntax. Coverage is runtime snapshot input (`try-ppl.ts` scenario `coverage`) | — |
| R-SEM-4 no diagnosis-specific construct | S: no clinical keyword exists. All clinical content is in names, strings and value sets | Section 5.4 |
| R-SEM-4 omission is an error or an explicit hole | S | Section 13 table |
| R-SEM-5 source spans for every diagnostic | A (positions proposed here, section 5.6; mapping is A2b and B3) | — |
| R-SEM-6 ambiguity rejected | S (grammar) / A (diagnostics, B1b) | Section 6.3 |
| R-SEM-7 language version declared; unknown or missing is an error | S | Section 4 |
| R-SEM-8 normal versus preview; holes never complete | S (holes); the mode is chosen outside the file | Section 8; K03 |
| Alternatives (`any`), negation (`not`), Choice, Need, Group, DerivedValue, other actions, other record models, recency and temporal rules, overrides | U now; K whether to add | Section 12; AV-A6 |

## 17. Claims, acceptance and verification

### 17.1 Claims by evidence class

| Claim | Evidence class | Label | Evidence |
|---|---|---|---|
| The grammar is well formed: 41 productions, all defined and reachable, LL(1) | E1 (specification correctness, of the grammar only) | [proposed] | `run.py` output; faults F01, F02, F04 |
| The nine examples are derivable and correspond to their JSON counterparts on citations, values and shapes | E3-adjacent (correspondence, not equivalence) | [proposed] | Section 14.1; F07–F10 |
| Each compiler-accepted construct has one production; each unsupported construct has none | E4 (expressiveness), by inspection | [code] for compiler lines; [proposed] for the grammar | Sections 11–12; U01–U26 observed |
| Empty, omitted and unfinished groups are distinct in the compiler | E2 (observed compiler behavior) | [code] | K01–K05, O1, O2 |
| The syntax is readable by a physician | E5 | [unknown] | **Not tested.** No person has read this text |
| Two independent parsers would agree | — | [proposed] | Argued from LL(1), the fixed phases and the blame rule. No second implementation exists |

### 17.2 Acceptance accounting

| Case / requirement | Expected | Evidence | Status |
|---|---|---|---|
| AVC-L11 direction 1 | Every compiler-accepted construct has exactly one production | Section 11 (58 rows, `compile.ts` lines read at the base) | pass, by inspection; reviewer walk-through required by the prompt |
| AVC-L11 direction 2 | No production for rejected constructs | Section 12; U01–U26 and K05, K20, K23 observed; native attempts rejected (G06, G07, G14, G21, G22, G23, G27, G29, G31) | pass. The compiler rejections were observed; the "no production" side is by inspection and by the rejections run |
| Required work 1 encoding | Example and counterexample | Section 3; P04–P07, E01–E03, L11 | pass |
| Required work 2 tokens | Same | Section 5; P13–P15, L01–L13 | pass |
| Required work 3 layout | Same | Sections 2, 7; P01–P03, G15–G20 | pass |
| Required work 4 header | Same | Section 4; V01–V06 | pass |
| Required work 5 declarations | Same | Section 8; examples A–I; G-rows | pass |
| Required work 6 expressions | Same, with rejected ambiguities | Section 9; G03–G13 | pass |
| Required work 7 identity | Same | Section 10; C03, C04, K16, K17 | pass |
| Required work 8 versioning | What can change; how old files are treated | Section 4 | pass (policy text; nothing to execute) |
| Required work 9 construct table and rejected list | Section 11, 12 | — | pass |
| Required work 10 SPEC § 2.2 classification | Section 16 | — | pass |
| Positive control | A1 examples derivable; one full derivation | 9/9; H-derivation.txt | pass |
| Negative control | ≥ 10 rejected inputs with rules | 76 | pass |
| D-AV-02 | `proposed` with summary and link | DECISIONS.md | pass; not approved |

### 17.3 Controls and faults

| Control or fault | Expected | Observed | Reverted? |
|---|---|---|---|
| 20 accepted variants (P01–P22) | Accepted; layout variants give identical tokens | 20/20 | — |
| 76 rejected inputs | Predicted phase and rule | 76/76 | — |
| 64 compiler predictions (K, U, C) | Predicted codes in normal and preview | 64/64 | — |
| F01–F13: grammar, example, checker and expectation faults on temporary copies | Each detected | 13/13 caught | Copies discarded. The unmodified run passes again |
| Compiler-check fault: K02 predicted SOURCE_INVALID on a copy | Mismatch reported | `K02 MISMATCH`, 63/64 | Copy discarded |

**Discrepancies between prediction and observation:** none. While the checker was being written, it had four bugs of its own, all found by its first runs, none in the grammar or the predictions:

1. string-split comparison of quoted multi-word terminals;
2. a header value skipped by the value comparison;
3. names inside `name-list` missed by the citation comparison;
4. a criterion value read from the wrong token.

Two more bugs crashed the checker before it printed, so five faults (F01, F07–F10) went undetected at first. One was a crash on undefined nonterminals; the other an assertion when a fault removed an edit's anchor. After the fixes all were caught. The fault F13 string was also corrected (JSON indentation). The expectations file and the grammar were not changed after `d6b5718`.

### 17.4 Verification

Run on 2026-12-21 in the isolated worktree, Node v20.20.0 and Python 3.12.3:

| Command | Result |
|---|---|
| `python3 run.py <AV-A2a>` | `grammar: productions 41, reachable 41, undefined [], unreachable [], LL(1) conflicts 0, reserved words 94, fixed names 14`; examples 9/9; accepted 20/20; rejected 76/76; correspondence and shapes same for all 9 |
| `python3 faults.py` | 13/13 caught |
| `node compile-check.cjs` | 64/64; counterparts as recorded in section 14.1 |
| `node observe.cjs` | O1–O8 as reported in section 13 |
| `python3 survey.py .` | `program files 24; names 47, outside NAME []; states ['Draft']; other differences []` |
| `npm ci --offline --ignore-scripts` + `npm run build` in `libs/pathway-language` | succeeded; build output only, nothing committed |
| `check-pack.py`, `check-pack.py --base 681aa3f2…`, `git diff --check`, `.github/scripts/ppl-whitespace.sh`, links | Recorded in the submission commit message |

### 17.5 Limitations

- **No usability evidence.** Readability claims in sections 1–2 are design arguments (E5 unknown).
- **No parser, so equivalence is argued.** Independent implementation equivalence rests on LL(1), the phase order and the blame rule. The checker is one reading of the grammar, by the grammar's author.
- **The checker is not independent.** It was written by the grammar's author. Its lexer implements the L rules by hand; only NAME, INTEGER and VISIBLE are read from the grammar file.
- **Examples were rendered by a script** from the JSON counterparts. Correspondence was then checked by a separate comparison, but both are the executor's.
- **`file` path base.** The compiler never opens the file. This grammar keeps the string exactly and defines no base (AV-A1 Q6). A recommended convention, relative to the program file, needs owner or A2b agreement.
- **Spans and columns** are proposed for B1a only (section 5.6).
- **Lowering, the source map and equivalence** are A2b's, including V-2 and V-3.

### 17.6 Specific judgments for independent review

1. Is an implicit hole type (D8) acceptable, given AV-A1 principle 1.5 ("typed holes")? The position still determines the type, and K20's diagnostic becomes unreachable.
2. Is `program scope` the right block word, or should `applicability` be the keyword, at the cost of `applicability applicability`?
3. Are V-2 and V-3 (equal compiled packages, no native image of `[]` or a reversed obligation) acceptable for AVC-L11's "exactly one production"?
4. Is L8 (lexical "reserved word used as a name" after name-introducing phrases) sufficient for AVC-L07, with other misplaced reserved words as G errors?
5. Is committing the grammar checker inside the artifact (appendix) consistent with "no parser code"? It reads the grammar, tests derivability and builds trees only for comparison. It produces no diagnostics, spans or lowering, and is not a PPL parser.
6. Do the empty-list forms (`is none`, `no codes`, `no code systems`) belong in the author language, or should they be excluded as never clinically meaningful (V-8)?

### 17.7 Remaining work and handoff

- **Open decisions.** D-AV-02 is `proposed`, not approved; section 1.5 lists the owner's questions.
- **Gates.** AV-B1a may start after this slice is accepted, but cannot be accepted before D-AV-02 is approved. B1b, B1c and C1 wait for approval.
- **Next action:** independent review of AV-A2a (`check-pack.py --next`). This slice does not start AV-A2b or a parser.

## Appendix: checker sources

These scripts are a grammar checker, a correspondence check and compiler probes, written for this slice. They are not a PPL parser and are not part of the product.

```python av-a2a-gcheck.py
"""AV-A2a grammar checker. NOT a PPL parser: a throwaway tool that reads grammar.ebnf and
(1) checks the grammar (undefined, unreachable, LL(1) conflicts, reserved words),
(2) tests whether given texts are derivable, applying the E/V/L/N rules of AV-A2a.md,
(3) compares the outcome with examples/expectations.json. No lowering, no diagnostics for authors."""
import re, sys, json, os, glob, unicodedata
D = sys.argv[1] if len(sys.argv) > 1 else '.'
G = open(os.path.join(D, 'grammar.ebnf'), encoding='utf-8').read()
lex_src, syn_src = G.split('/* ===== SYNTAX ===== */')
def prods(src):
    src = re.sub(r'/\*.*?\*/', ' ', src, flags=re.S)
    out = {}
    for m in re.finditer(r'^([A-Za-z][\w-]*)\s*::=(.*?)(?=^[A-Za-z][\w-]*\s*::=|\Z)', src, re.S | re.M):
        assert m.group(1) not in out, 'duplicate production ' + m.group(1)
        out[m.group(1)] = m.group(2).strip()
    return out
LEX, SYN = prods(lex_src), prods(syn_src)
PUNCT = set('(),+')
# ---- syntax expressions: ('seq',[...]) ('alt',[...]) ('opt'|'star'|'plus',x) ('t',term) ('n',name)
def parse_expr(s):
    toks = re.findall(r"'[^']*'|[()|?*+]|[A-Za-z][\w-]*", s)
    assert re.sub(r'\s+', '', ''.join(toks)) == re.sub(r'\s+', '', s), 'unparsed text in ' + s
    pos = [0]
    def peek(): return toks[pos[0]] if pos[0] < len(toks) else None
    def alt():
        xs = [seq()]
        while peek() == '|': pos[0] += 1; xs.append(seq())
        return xs[0] if len(xs) == 1 else ('alt', xs)
    def seq():
        xs = []
        while peek() not in (None, '|', ')'):
            t = peek(); pos[0] += 1
            if t == '(': x = alt(); assert peek() == ')'; pos[0] += 1
            elif t.startswith("'"):
                ws = [w for w in t[1:-1].split(' ') if w]
                x = ('seq', [('t', term(w)) for w in ws]) if len(ws) > 1 else ('t', term(ws[0]))
            else: x = ('n', t)
            while peek() in ('?', '*', '+'): x = ({'?': 'opt', '*': 'star', '+': 'plus'}[peek()], x); pos[0] += 1
            xs.append(x)
        return xs[0] if len(xs) == 1 else ('seq', xs)
    e = alt(); assert pos[0] == len(toks); return e
def term(w):
    if w in PUNCT: return ('P', w)
    if re.fullmatch(r'[a-z][a-z0-9]*', w): return ('W', w)
    return ('F', w)
TOKCLASS = {'NAME', 'STRING', 'INTEGER'}
E_ = {k: parse_expr(v) for k, v in SYN.items()}
findings = []
def walk(e, f):
    f(e)
    if e[0] in ('seq', 'alt'): [walk(x, f) for x in e[1]]
    elif e[0] in ('opt', 'star', 'plus'): walk(e[1], f)
used, terms = set(), set()
for k, e in E_.items():
    walk(e, lambda x: used.add(x[1]) if x[0] == 'n' else terms.add(x[1]) if x[0] == 't' else None)
undefined = sorted(u for u in used if u not in E_ and u not in TOKCLASS)
reach, todo = set(), ['program']
while todo:
    k = todo.pop()
    if k in reach or k not in E_: continue
    reach.add(k); walk(E_[k], lambda x: todo.append(x[1]) if x[0] == 'n' else None)
unreachable = sorted(set(E_) - reach)
RESERVED = sorted({t[1] for t in terms if t[0] == 'W'})
FIXED = sorted({t[1] for t in terms if t[0] == 'F'})
NAMERE = '[A-Za-z][A-Za-z0-9]*(?:[._/@-][A-Za-z0-9]+)*'
assert LEX['NAME'].replace(' ', '') == "[A-Za-z][A-Za-z0-9]*([._/@-][A-Za-z0-9]+)*", 'NAME changed: update the checker'
assert LEX['INTEGER'].replace(' ', '') == '[1-9][0-9]*'
badfixed = [f for f in FIXED if not re.fullmatch(NAMERE, f)]
if undefined or unreachable:
    print('grammar: undefined %s, unreachable %s' % (undefined, unreachable)); sys.exit(1)
# ---- desugar to BNF for LL(1)
BNF, gen = {}, [0]
def lower(e, owner):
    k = e[0]
    if k == 't': return [('T', e[1])]
    if k == 'n': return [('T', ('C', e[1]))] if e[1] in TOKCLASS else [('N', e[1])]
    if k == 'seq': return [s for x in e[1] for s in lower(x, owner)]
    gen[0] += 1; n = '%s#%d' % (owner, gen[0])
    if k == 'alt': BNF[n] = [lower(x, owner) for x in e[1]]
    elif k == 'opt': BNF[n] = [lower(e[1], owner), []]
    elif k == 'star': BNF[n] = [lower(e[1], owner) + [('N', n)], []]
    elif k == 'plus': BNF[n] = [lower(e[1], owner) + [('N', n + '*')]]; BNF[n + '*'] = [lower(e[1], owner) + [('N', n + '*')], []]
    return [('N', n)]
for k, e in E_.items():
    if k in reach: BNF[k] = [lower(e, k)]
nullable = set(); FIRST = {n: set() for n in BNF}
def first_seq(seq):
    out = set()
    for s in seq:
        if s[0] == 'T': out.add(s[1]); return out, False
        out |= FIRST[s[1]]
        if s[1] not in nullable: return out, False
    return out, True
ch = True
while ch:
    ch = False
    for n, alts in BNF.items():
        for a in alts:
            f, nl = first_seq(a)
            if not f <= FIRST[n]: FIRST[n] |= f; ch = True
            if nl and n not in nullable: nullable.add(n); ch = True
FOLLOW = {n: set() for n in BNF}; FOLLOW['program'].add('EOF')
ch = True
while ch:
    ch = False
    for n, alts in BNF.items():
        for a in alts:
            for i, s in enumerate(a):
                if s[0] != 'N': continue
                f, nl = first_seq(a[i + 1:])
                f = f | (FOLLOW[n] if nl else set())
                if not f <= FOLLOW[s[1]]: FOLLOW[s[1]] |= f; ch = True
def overlaps(a, b):
    if a & b: return True
    na = ('C', 'NAME') in a and any(t[0] == 'F' for t in b); nb = ('C', 'NAME') in b and any(t[0] == 'F' for t in a)
    return na or nb
conflicts = []
TABLE = {}
for n, alts in BNF.items():
    preds = []
    for a in alts:
        f, nl = first_seq(a); preds.append(f | (FOLLOW[n] if nl else set()))
    for i in range(len(alts)):
        for j in range(i + 1, len(alts)):
            if overlaps(preds[i], preds[j]): conflicts.append((n, i, j, sorted(map(str, preds[i] & preds[j]))))
    TABLE[n] = list(zip(preds, alts))
owner = lambda n: n.split('#')[0]
# ---- E, V, L rules
VIS_RANGES = [tuple(int(x, 16) for x in m.groups(default=m.group(1))) for m in re.finditer(r'#x([0-9A-F]+)(?:-#x([0-9A-F]+))?', LEX['VISIBLE'])]
def visible(c): o = ord(c); return not any(a <= o <= b for a, b in VIS_RANGES)
MAX = 131072
class Reject(Exception):
    def __init__(s, phase, rule, where=''): s.phase, s.rule, s.where = phase, rule, where
INTRO = [('package',), ('reference',), ('value', 'set'), ('program', 'scope'), ('evidence', 'query'), ('predicate',), ('finding',), ('recommendation',), ('undecided',), ('evidence', 'value', 'of')]
def lex(b):
    if len(b) > MAX: raise Reject('E', 'E1')
    try: s = b.decode('utf-8', 'strict')
    except UnicodeDecodeError: raise Reject('E', 'E2')
    if s.startswith('\ufeff'): s = s[1:]
    lines = re.split(r'\r\n|\n', s)
    m = re.fullmatch(r'language[ \t]+(\S+)[ \t]*', lines[0]) if lines else None
    if not m: raise Reject('V', 'V1')
    if m.group(1) != 'ppl-1': raise Reject('V', 'V2')
    m = re.fullmatch(r'capabilities[ \t]+(\S+)[ \t]*', lines[1]) if len(lines) > 1 else None
    if not m: raise Reject('V', 'V3')
    if m.group(1) != 'ppl-core-v0': raise Reject('V', 'V4')
    toks, i, n, line = [], 0, len(s), 1
    sep = True  # whitespace or start of file precedes
    def tok(kind, val, txt):
        nonlocal sep
        if not sep and not (toks and toks[-1][0] == 'P') and kind != 'P': raise Reject('L', 'L7', line)
        toks.append((kind, val, line)); sep = False
    while i < n:
        c = s[i]
        if c in ' \t': i += 1; sep = True; continue
        if c == '\n': i += 1; line += 1; sep = True; continue
        if c == '\r':
            if s[i + 1:i + 2] == '\n': i += 2; line += 1; sep = True; continue
            raise Reject('L', 'L2', line)
        if c == '#':
            if not sep: raise Reject('L', 'L7', line)
            j = i + 1
            while j < n and s[j] not in '\r\n':
                if s[j] != '\t' and not visible(s[j]): raise Reject('L', 'L3', line)
                j += 1
            i = j; continue
        if c in PUNCT: toks.append(('P', c, line)); i += 1; sep = False; continue
        if c == '"':
            j, v = i + 1, []
            while True:
                if j >= n or s[j] in '\r\n': raise Reject('L', 'L6', line)
                d = s[j]
                if d == '"': j += 1; break
                if d == '\\':
                    e = s[j + 1:j + 2]
                    if e in ('"', '\\'): v.append(e); j += 2
                    elif e == 'n': v.append('\n'); j += 2
                    elif e == 't': v.append('\t'); j += 2
                    elif e == 'u':
                        mm = re.match(r'\\u\{([0-9A-Fa-f]{1,6})\}', s[j:])
                        if not mm: raise Reject('L', 'L5', line)
                        cp = int(mm.group(1), 16)
                        if cp > 0x10FFFF or 0xD800 <= cp <= 0xDFFF: raise Reject('L', 'L5', line)
                        v.append(chr(cp)); j += mm.end()
                    else: raise Reject('L', 'L4', line)
                    continue
                if not visible(d): raise Reject('L', 'L3', line)
                v.append(d); j += 1
            tok('STRING', ''.join(v), None); i = j; continue
        m = re.compile(NAMERE).match(s, i)
        if m:
            tok('NAME', m.group(0), None); i = m.end(); continue
        m = re.compile(r'[1-9][0-9]*').match(s, i)
        if m:
            if len(m.group(0)) > 15: raise Reject('L', 'L9', line)
            tok('INTEGER', int(m.group(0)), None); i = m.end(); continue
        raise Reject('L', 'L1', line)
    # header lines are lexed with the rest: they are ordinary tokens of the syntax
    out = []
    for k, v, l in toks:
        if k == 'NAME' and v in RESERVED: out.append(('W', v))
        else: out.append((k, v))
    for idx, t in enumerate(out):  # L8
        if t[0] != 'W': continue
        for seq in INTRO:
            if idx < len(seq) or [x[1] for x in out[idx - len(seq):idx]] != list(seq): continue
            prev = out[idx - len(seq) - 1][1] if idx - len(seq) - 1 >= 0 else None
            if prev == 'end' or (seq == ('program', 'scope') and prev == 'in'): continue
            if seq == ('undecided',) and t[1] == 'cites': continue
            if seq == ('value', 'set') and prev == 'end': continue
            raise Reject('L', 'L8', t[1])
    return out
def matches(sym, t):
    k, v = sym
    if k == 'C': return t[0] == v
    if k == 'W': return t == ('W', v)
    if k == 'P': return t == ('P', v)
    if k == 'F': return t == ('NAME', v)
def lookup(n, t):
    for pred, alt in TABLE[n]:
        if any(matches(p, t) for p in pred if p != 'EOF') or (t[0] == 'EOF' and 'EOF' in pred):
            return alt
    return None
def parse(toks):
    toks = toks + [('EOF', None)]
    pos = [0]
    def node(n):
        alt = lookup(n, toks[pos[0]])
        if alt is None:
            if n in nullable: return []
            raise Reject('G', owner(n) if '#' in n else n, pos[0])
        kids = []
        for s in alt:
            if s[0] == 'T':
                if not matches(s[1], toks[pos[0]]): raise Reject('G', owner(n), pos[0])
                kids.append(toks[pos[0]]); pos[0] += 1
            else:
                k = node(s[1])
                if '#' in s[1]: kids.extend(k)
                else: kids.append((s[1], k))
        return kids
    tree = ('program', node('program'))
    if toks[pos[0]][0] != 'EOF': raise Reject('G', 'program', pos[0])
    return tree
def native(tree):
    def depth(t):
        if isinstance(t, tuple) and t and isinstance(t[0], str) and t[0] in ('condition', 'evidence-condition'):
            return (1 if t[1] and t[1][0] == ('W', 'all') else 0) + max([depth(k) for k in t[1]] or [0])
        if isinstance(t, tuple) and len(t) == 2 and isinstance(t[1], list): return max([depth(k) for k in t[1]] or [0])
        return 0
    if depth(tree) > 16: raise Reject('N', 'N1')
    vs = [k[1][2][1] for k in tree[1] if k[0] == 'value-set']
    if len(vs) != len(set(vs)): raise Reject('N', 'N2')
    for k in tree[1]:
        if k[0] == 'reference':
            ql = [q[1][2][1] for q in k[1] if q[0] == 'quoted-line']
            if len(ql) != len(set(ql)): raise Reject('N', 'N3')
def check(b):
    """Returns (tree, None) or (None, (phase, rule))."""
    try:
        t = parse(lex(b)); native(t); return t, None
    except Reject as r: return None, (r.phase, r.rule)
```

```python av-a2a-run.py
import sys, json, glob, os, re, collections
sys.argv = [sys.argv[0], sys.argv[1]]; exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'gcheck.py')).read())
X = json.load(open(os.path.join(D, 'examples', 'expectations.json')))
BASE = {os.path.basename(g)[0]: open(g, 'rb').read() for g in glob.glob(os.path.join(D, 'examples', '[A-I]-*.ppl'))}
if os.environ.get('DERIV'):
    def show(t, d=0):
        if isinstance(t, tuple) and len(t) == 2 and isinstance(t[1], list):
            print('  ' * d + t[0] + ' ::='); [show(k, d + 1) for k in t[1]]
        else: print('  ' * d + {'W': 'word', 'P': 'punct', 'NAME': 'NAME', 'STRING': 'STRING', 'INTEGER': 'INTEGER'}[t[0]] + ' ' + json.dumps(t[1], ensure_ascii=False))
    show(check(BASE[os.environ['DERIV']])[0])
    sys.exit(0)
print('grammar: productions %d, reachable %d, undefined %s, unreachable %s, LL(1) conflicts %d, reserved words %d, fixed names %d, malformed fixed names %s'
      % (len(E_), len(reach), undefined, unreachable, len(conflicts), len(RESERVED), len(FIXED), badfixed))
for c in conflicts: print('  conflict', c)
ok = 0; bad = []
for k, b in sorted(BASE.items()):
    t, err = check(b); print('example', k, 'derivable' if not err else err); ok += not err
def transform(b, tr):
    if tr == 'collapse-whitespace' or tr == 'strip-indentation':
        head, rest = b.split(b'\n', 2)[:2], b.split(b'\n', 2)[2]
        rest = re.sub(rb'(?m)^[ \t]*#.*$', b'', rest)
        rest = re.sub(rb'(?m)^[ \t]+', b'', rest) if tr == 'strip-indentation' else re.sub(rb'[ \t\n]+', b' ', rest)
        return b'\n'.join(head) + b'\n' + rest
    if tr == 'crlf': return b.replace(b'\n', b'\r\n')
    if tr == 'bom': return b'\xef\xbb\xbf' + b
    if tr == 'two-boms': return b'\xef\xbb\xbf\xef\xbb\xbf' + b
    if tr == 'no-final-newline': return b.rstrip(b'\n')
    if tr.startswith('pad-to-'):
        n = int(tr[7:]); pad = b'# ' + b'x' * (n - len(b) - 3) + b'\n'; r = b + pad; assert len(r) == n; return r
    if tr == 'byte-FF-in-label': return b.replace(b'Schematic finding:', b'Schematic \xff finding:', 1)
    if tr == 'lone-cr': return b.replace(b'end finding\n', b'end finding\r', 1)
    raise Exception(tr)
def build(r):
    b = BASE[r['base']]
    for e in r['edits']:
        f, x = e['find'].encode(), e['replace'].encode()
        if b.count(f) != 1: return None
        b = b.replace(f, x)
    if r.get('transform'): b = transform(b, r['transform'])
    return b
def leaves(t):
    if isinstance(t, tuple) and len(t) == 2 and isinstance(t[1], list): return [x for k in t[1] for x in leaves(k)]
    return [t]
res = collections.OrderedDict()
for r in X['accepted']:
    b = build(r)
    if b is None: res[r['id']] = 'MISMATCH edit not applicable'; continue
    t, err = check(b)
    same = True
    if not err and r.get('sameTokensAs'): same = leaves(t) == leaves(check(BASE[r['sameTokensAs']])[0])
    res[r['id']] = ('accepted' if not err and same else 'MISMATCH %s same=%s' % (err, same))
for r in X['rejected']:
    b = build(r)
    if b is None: res[r['id']] = 'MISMATCH edit not applicable'; continue
    t, err = check(b)
    want = ('derivable' if r['phase'] == 'C' else (r['phase'], r['at']))
    got = 'derivable' if not err else err
    res[r['id']] = 'as predicted' if got == want else 'MISMATCH want %s got %s' % (want, got)
for k, v in res.items(): print(k, v)
print('summary: examples derivable %d/9; accepted variants %d/%d; rejected inputs as predicted %d/%d'
      % (ok, sum(v == 'accepted' for k, v in res.items() if k[0] == 'P'), len(X['accepted']),
         sum(v == 'as predicted' for k, v in res.items() if k[0] != 'P'), len(X['rejected'])))
# ---- correspondence with the JSON counterparts: citation owners, and the authored values
J = {os.path.basename(g)[0]: json.load(open(g)) for g in glob.glob(os.path.join(D, '..', 'AV-A1', 'examples', '[A-I]-*.json'))}
def tree_cites(t):
    out = []
    def go(t, decl, part):
        if not (isinstance(t, tuple) and len(t) == 2 and isinstance(t[1], list)): return
        n, kids = t
        if n in ('program-scope', 'evidence-query', 'predicate', 'finding', 'recommendation'):
            decl = [k for k in kids if k[0] == 'NAME'][0][1]; part = 'declaration'
        if n == 'hole': part = 'hole ' + [k for k in kids if k[0] == 'NAME'][0][1]
        if n == 'action': part = 'action'
        if n in ('cites', 'undecided-cites', 'action-cites'):
            out.extend((decl, part, k[1]) for k in leaves(t) if k[0] == 'NAME')
        for k in kids: go(k, decl, part)
    go(t, None, None); return sorted(out)
def json_cites(j):
    out = []
    def go(v, decl, part):
        if isinstance(v, dict):
            if 'kind' in v and 'id' in v and v['kind'] != 'EvidenceReference': decl, part = v['id'], 'declaration'
            if 'hole' in v and isinstance(v['hole'], dict): go(v['hole'], decl, 'hole ' + v['hole']['id']); return
            for k, x in v.items():
                if k == 'cites': out.extend((decl, part, c) for c in x)
                elif k == 'action': go(x, decl, 'action')
                else: go(x, decl, part)
        elif isinstance(v, list): [go(x, decl, part) for x in v]
    go(j, None, None); return sorted(out)
DROP = {'Evidence<Boolean>', 'patient', 'Predicate', 'EvidenceQuery', 'Finding', 'Recommendation', 'EvidenceReference', 'Decision', 'EvidenceSelectionContract<Boolean>',
        'UrgencyRequirement', 'SafetyRequirement', 'c', 'episode', 'encounter', 'assertion', 'ctx.episode', 'ctx.encounter', 'establishes', 'refutes', 'ppl-1', 'ppl-core-v0'}
def json_values(j):
    out = []
    def go(v, k=None):
        if isinstance(v, dict):
            for kk, x in v.items():
                if kk == 'quote': out.extend(int(n) for n in x); [go(y) for y in x.values()]
                elif kk == 'valueSets': [(out.append(n), go(y)) for n, y in x.items()]
                elif kk == 'nonclinical': out.append('yes' if x else 'no')
                elif kk == 'anyInEpisode': out.append('any-encounter')
                else: go(x, kk)
        elif isinstance(v, list): [go(x, k) for x in v]
        elif isinstance(v, str):
            v = v.split('.', 1)[1] if re.fullmatch(r'(AssertionValue|AssertionKind)\.\w+', v) else v
            if v not in DROP: out.append(v)
        elif isinstance(v, int) and not isinstance(v, bool): out.append(v)
    go(j); return sorted(map(str, out))
def tree_values(t):
    out = []
    def go(t):
        if isinstance(t, tuple) and len(t) == 2 and isinstance(t[1], list):
            n, kids = t
            if n == 'text': out.append(''.join(k[1] for k in kids if k[0] == 'STRING')); return
            if n == 'header': [go(k) for k in kids if k[0] == 'source-status']; return
            if n == 'nonclinical': out.append(kids[1][1]); return
            if n == 'encounter-rule' and kids[0] == ('W', 'any'): out.append('any-encounter'); return
            [go(k) for k in kids]
        elif t[0] in ('NAME', 'STRING', 'INTEGER'): out.append(t[1])
    go(t); return sorted(map(str, out))
for k in sorted(BASE):
    t = check(BASE[k])[0]
    tc, jc = tree_cites(t), json_cites(J[k]); tv, jv = tree_values(t), json_values(J[k])
    print('correspondence', k, 'citations', len(tc), 'same owners' if tc == jc else 'DIFFER %s %s' % (tc, jc),
          '| values', len(tv), 'same multiset' if tv == jv else 'DIFFER +%s -%s' % (sorted((collections.Counter(tv) - collections.Counter(jv)).elements())[:6], sorted((collections.Counter(jv) - collections.Counter(tv)).elements())[:6]))
# ---- expression shapes per slot (catches flattening, reordering, swapped criteria, moved holes)
SLOT = {'program-scope': 'expr', 'predicate': 'expr', 'finding': 'status', 'indication': 'indication', 'prerequisites': 'prerequisites',
        'exclusions': 'exclusions', 'safety': 'safety', 'urgency': 'urgency'}
def tshape(t):
    n, kids = t
    if n == 'hole': return 'hole ' + kids[1][1]
    if kids[0] == ('W', 'always'): return 'all[]'
    if kids[0] == ('W', 'all'):
        ops = [k for k in kids if isinstance(k, tuple) and k[0] in ('condition', 'evidence-condition', 'condition-list')]
        flat = []
        for o in ops: flat.extend([x for x in o[1] if x[0] == 'condition'] if o[0] == 'condition-list' else [o])
        return 'all[' + ','.join(tshape(o) for o in flat) + ']'
    if kids[0] == ('W', 'evidence'): return 'ev ' + kids[3][1]
    return 'ref ' + kids[0][1]
def tree_shapes(t):
    out = []
    def go(t, decl):
        if not (isinstance(t, tuple) and len(t) == 2 and isinstance(t[1], list)): return
        n, kids = t
        if n in ('program-scope', 'evidence-query', 'predicate', 'finding', 'recommendation'): decl = [k for k in kids if k[0] == 'NAME'][0][1]
        if n in SLOT and n not in ('program-scope', 'predicate', 'finding'):
            body = [k for k in kids if isinstance(k, tuple) and k[0] in ('condition', 'hole', 'condition-list')]
            if n in ('prerequisites', 'exclusions') and body and body[0][0] == 'condition-list': out.append((decl, n, '[' + ','.join(tshape(x) for x in body[0][1] if x[0] == 'condition') + ']'))
            elif body: out.append((decl, SLOT[n], tshape(body[0])))
            else: out.append((decl, SLOT[n], '[]' if kids[1] == ('W', 'none') else 'policy'))
        if n in ('program-scope', 'predicate', 'finding'):
            body = [k for k in kids if isinstance(k, tuple) and k[0] in ('condition', 'evidence-condition', 'hole')][0]
            out.append((decl, SLOT[n], tshape(body)))
        if n == 'criterion': out.append((decl, 'criterion', kids[2][1] if kids[0] == ('W', 'assertion') else tshape(kids[0])))
        if n == 'contract' or n == 'evidence-query' and any(k == ('W', 'contract') for k in kids):
            pass
        for k in kids: go(k, decl)
    go(t, None)
    return out
def jshape(e):
    if 'hole' in e: return 'hole ' + e['hole']['id']
    if 'all' in e: return 'all[' + ','.join(map(jshape, e['all'])) + ']'
    if 'evidenceValue' in e: return 'ev ' + e['evidenceValue']['ref']
    return 'ref ' + e['ref']
def json_shapes(j):
    out = [];
    a = j['applicability']; out.append((a['id'], 'expr', jshape(a['expr'])))
    for x in j['nodes']:
        i = x['id']
        if x['kind'] == 'Predicate': out.append((i, 'expr', jshape(x['expr'])))
        if x['kind'] == 'Finding':
            out.append((i, 'status', jshape(x['status'])))
            if 'urgency' in x: out.append((i, 'urgency', jshape(x['urgency'])))
        if x['kind'] == 'EvidenceQuery' and 'hole' not in x['contract']:
            for k in ('establishes', 'refutes'):
                c = x['contract'][k]; out.append((i, 'criterion', jshape(c) if 'hole' in c else c['eq'][1]['enum'].split('.')[1]))
        if x['kind'] == 'Recommendation':
            out.append((i, 'indication', jshape(x['indication'])))
            for k in ('prerequisites', 'exclusions'):
                g = x[k]; out.append((i, k, jshape(g) if isinstance(g, dict) else '[' + ','.join(map(jshape, g)) + ']'))
            out.append((i, 'safety', jshape(x['safety']) if 'hole' in x['safety'] else 'policy'))
    return out
for k in sorted(BASE):
    t = check(BASE[k])[0]; a, b = tree_shapes(t), json_shapes(J[k])
    print('shapes', k, len(a), 'same, in order' if a == b else 'DIFFER\n  %s\n  %s' % (a, b))
```

```python av-a2a-faults.py
import os, shutil, subprocess, sys, tempfile, re
S, R = sys.argv[1], sys.argv[2]
FAULTS = [
 ('F01 grammar: production heading deleted', 'grammar', 'heading        ::= \'heading\' text\n', '', r"undefined \['heading'\]"),
 ('F02 grammar: unreachable production added', 'grammar', "rationale      ::=", "orphan ::= NAME\nrationale      ::=", r"unreachable \['orphan'\]"),
 ('F03 grammar: all() allowed', 'grammar', "'all' '(' condition-list ')'", "'all' '(' condition-list? ')'", r'G03 MISMATCH'),
 ('F04 grammar: two alternatives start alike', 'grammar', "condition      ::= NAME |", "condition      ::= NAME 'to' | NAME |", r'LL\(1\) conflicts [1-9]'),
 ('F05 grammar: exclusions optional', 'grammar', 'prerequisites exclusions safety', 'prerequisites exclusions? safety', r'G01 MISMATCH'),
 ('F06 grammar: a hole cites with the declaration word', 'grammar', "undecided-cites ::= 'undecided cites' name-list", "undecided-cites ::= 'cites' name-list", r'G15 MISMATCH'),
 ('F07 example I: hole citation moved to the declaration', 'I', "    undecided cites src.gerd.l85-86\n  end undecided\n", "  end undecided\n  cites src.gerd.l85-86\n", r'correspondence I citations 4 DIFFER'),
 ('F08 example H: inner group flattened', 'H', "    all(\n      evidence value of q.alt\n    )\n", "    evidence value of q.alt\n", r'shapes H 12 DIFFER'),
 ('F09 example A: criteria swapped', 'A', "establishes when assertion is Affirmed\n  refutes when assertion is Denied", "establishes when assertion is Denied\n  refutes when assertion is Affirmed", r'shapes A 5 DIFFER'),
 ('F10 example C: empty exclusions replaced', 'C', 'exclusions none', 'exclusions any one of p.gerd.clinician-reported', r'shapes C 8 DIFFER'),
 ('F11 checker: nesting limit 17', 'gcheck', 'if depth(tree) > 16', 'if depth(tree) > 17', r'N01 MISMATCH'),
 ('F12 grammar: action kind any name', 'grammar', "'action' 'Education'", "'action' NAME", r'G21 MISMATCH'),
 ('F13 expectations: G05 blames another production', 'exp', '"at": "finding",\n   "why": "No infix and', '"at": "condition",\n   "why": "No infix and', r'G05 MISMATCH'),
]
ok = 0
for name, target, find, repl, signal in FAULTS:
    t = tempfile.mkdtemp(dir=S)
    shutil.copytree(os.path.join(R, 'AV-A2a'), os.path.join(t, 'AV-A2a')); shutil.copytree(os.path.join(R, 'AV-A1'), os.path.join(t, 'AV-A1'))
    for f in ('gcheck.py', 'run.py'): shutil.copy(os.path.join(S, f), t)
    path = {'grammar': 'AV-A2a/grammar.ebnf', 'gcheck': 'gcheck.py', 'exp': 'AV-A2a/examples/expectations.json'}.get(target)
    if path is None: path = [os.path.join('AV-A2a/examples', f) for f in os.listdir(os.path.join(t, 'AV-A2a/examples')) if f.startswith(target + '-')][0]
    p = os.path.join(t, path); s = open(p, encoding='utf-8').read(); assert s.count(find) == 1, name; open(p, 'w', encoding='utf-8').write(s.replace(find, repl))
    out = subprocess.run([sys.executable, os.path.join(t, 'run.py'), os.path.join(t, 'AV-A2a')], capture_output=True, text=True)
    hit = re.search(signal, out.stdout + out.stderr) is not None
    ok += hit; print(('caught  ' if hit else 'MISSED  ') + name)
    shutil.rmtree(t)
print('faults caught %d/%d' % (ok, len(FAULTS)))
```

```javascript av-a2a-compile-check.cjs
// AV-A2a compiler check: applies each predicted patch to an AV-A1 JSON counterpart and compiles it (normal and preview).
const fs = require('fs'), path = require('path');
const [lib, artifacts] = process.argv.slice(2);
const { experimentalCompile: compile, experimentalCompilePreview: preview } = require(path.resolve(lib, 'dist/index.js'));
const X = JSON.parse(fs.readFileSync(path.join(artifacts, 'AV-A2a/examples/expectations.json'), 'utf8'));
const ex = Object.fromEntries(fs.readdirSync(path.join(artifacts, 'AV-A1/examples')).filter((f) => f.endsWith('.json')).map((f) => [f[0], path.join(artifacts, 'AV-A1/examples', f)]));
const unesc = (s) => s.replace(/~1/g, '/').replace(/~0/g, '~');
function patch(doc, [ptr, value]) {
  const keys = ptr.split('/').slice(1).map(unesc), last = keys.pop();
  let o = doc; for (const k of keys) o = o[k];
  if (value === '__remove__') delete o[last]; else o[last] = value;
}
const codes = (r) => (r.outcome === 'Compiled' || r.outcome === 'PreviewPackage' ? 'ok' : r.diagnostics.map((d) => d.code).sort());
const same = (a, b) => JSON.stringify(a) === JSON.stringify(Array.isArray(b) ? [...b].sort() : b);
let pass = 0, n = 0;
const run = (id, base, patches, normal, prev) => {
  const doc = JSON.parse(fs.readFileSync(ex[base], 'utf8')); patches.forEach((p) => patch(doc, p));
  const a = codes(compile(doc)), b = prev === undefined ? null : codes(preview(doc));
  const ok = same(a, normal) && (prev === undefined || same(b, prev));
  n++; pass += ok; console.log(id, ok ? 'as predicted' : `MISMATCH normal ${JSON.stringify(a)} preview ${JSON.stringify(b)}`);
};
for (const c of X.compiler) run(c.id, c.base, c.patch, c.normal, c.preview);
for (const r of X.rejected.filter((r) => r.phase === 'C')) run(r.id, r.base, r.patch, r.codes);
for (const k of Object.keys(ex).sort()) { const doc = JSON.parse(fs.readFileSync(ex[k], 'utf8')); console.log('counterpart', k, 'normal', JSON.stringify(codes(compile(doc))), 'preview', JSON.stringify(codes(preview(doc)))); }
console.log(`summary: compiler checks as predicted ${pass}/${n}`);
```

```javascript av-a2a-observe.cjs
// Observations made after the predictions (not predictions): what the compiled packages contain.
const fs = require('fs'), path = require('path');
const [lib, artifacts] = process.argv.slice(2);
const L = require(path.resolve(lib, 'dist/index.js'));
const ex = (k) => JSON.parse(fs.readFileSync(path.join(artifacts, 'AV-A1/examples', fs.readdirSync(path.join(artifacts, 'AV-A1/examples')).find((f) => f.startsWith(k + '-') && f.endsWith('.json'))), 'utf8'));
const pkg = (d, prev) => (prev ? L.experimentalCompilePreview(d) : L.experimentalCompile(d)).package;
const strip = (p) => JSON.stringify(p);
const F = ex('F'); const decl = (p, id) => p.declarations.find((d) => d.id === id);
let f = ex('F'); f.nodes[5].exclusions = []; console.log('O1 empty group compiles to', JSON.stringify(decl(pkg(f), 'r.demo').exclusions));
f = ex('F'); f.nodes[5].exclusions = { hole: { id: 'H-X', type: 'Decision', explains: 'Not decided.' } }; console.log('O2 unfinished group (preview) compiles to', JSON.stringify(decl(pkg(f, true), 'r.demo').exclusions));
const a = ex('A'), a2 = ex('A'); a2.nodes[2].cites = []; console.log('O3 cites [] and no cites give equal packages:', strip(pkg(a)) === strip(pkg(a2)));
const a3 = ex('A'); a3.references = []; console.log('O4 references [] and none give equal packages:', strip(pkg(a)) === strip(pkg(a3)));
const a4 = ex('A'); a4.nodes[0].contract.obligations = [{ disjoint: ['refutes', 'establishes'] }, { disjoint: ['establishes', 'refutes'] }];
const p4 = pkg(a4), p1 = pkg(a); console.log('O5 reversed and repeated obligation: packages equal', strip(p1) === strip(p4), '; frozen contract source differs', strip(decl(p1, 'q.demo').contract.source) !== strip(decl(p4, 'q.demo').contract.source));
const nk = (p) => JSON.stringify(L.experimentalNeedIdentity({ package: p, query: 'q.demo', subject: 'P1', contextEpisode: { known: 'E1' }, contextEncounter: { known: 'N1' } }));
try { console.log('O6 Need identity equal for O5:', nk(p1) === nk(p4)); } catch (e) { console.log('O6 not observed:', e.message); }
const a5 = ex('A'); a5.nodes[2].status = { all: [{ ref: 'p.demo' }] }; const a6 = ex('A'); a6.nodes[2].status = { ref: 'p.demo' };
console.log('O7 all(p.demo) and p.demo compile differently:', strip(decl(pkg(a5), 'f.demo').status) !== strip(decl(pkg(a6), 'f.demo').status));
const a7 = ex('A'); a7.package.nonclinical = false; a7.ppl.sourceStatus = 'x'; console.log('O8 package state, nonclinical and source status are not in the package:', strip(pkg(a)) === strip(pkg(a7)));
```

```python av-a2a-survey.py
import json, subprocess, re, sys
W = sys.argv[1] if len(sys.argv) > 1 else '.'
fs = subprocess.run(['git', '-C', W, 'ls-files', '*.ppl.json', '*/AV-A1/examples/*.json'], capture_output=True, text=True, check=True).stdout.split()
NAME = re.compile(r'[A-Za-z][A-Za-z0-9]*([._/@-][A-Za-z0-9]+)*$')
HIDDEN = re.compile('[\x00-\x1f\x7f-\xa0\xad\u061c\u1680\u180e\u2000-\u200f\u2028-\u202f\u205f-\u206f\u3000\ufeff\ufff9-\uffff]')
names, odd = set(), []
def walk(v, f, p=''):
    if isinstance(v, dict):
        for k, x in v.items():
            if k in ('id', 'ref', 'valueSet') and isinstance(x, str): names.add(x)
            if k == 'cites' and x == []: odd.append((f, p, 'empty cites'))
            if k == 'disjoint' and x != ['establishes', 'refutes']: odd.append((f, p, 'obligation order'))
            if k == 'obligations' and len(x) != 1: odd.append((f, p, 'obligation count'))
            walk(x, f, p + '/' + k)
    elif isinstance(v, list): [walk(x, f, p + '/' + str(i)) for i, x in enumerate(v)]
    elif isinstance(v, str) and HIDDEN.search(v): odd.append((f, p, 'hidden character'))
states = set()
for f in fs:
    d = json.load(open(W + '/' + f)); walk(d, f); states.add(d['package']['state'])
    names.add(d['package']['id']); names.update(d.get('valueSets', {}))
    if d.get('references') == [] or d.get('valueSets') == {}: odd.append((f, 'empty top-level list'))
bad = sorted(n for n in names if not NAME.match(n) and not n.startswith('ctx.'))
print('program files %d; names %d, outside NAME %s; states %s; other differences %s' % (len(fs), len(names), bad, sorted(states), odd))
```

## Repair 1 (2026-12-21)

Executor: Claude Opus 5.5 execution session, worktree features/feat-ppl-av-a1 (not the reviewer). Review: `50d708c3d4b0bc5ebcd1f57f439513e00a6f8fdd` (F1 blocking; O1, O2 optional). Pre-claim SHA and claim base: `50d708c3d4b0bc5ebcd1f57f439513e00a6f8fdd`. Claim commit: `ff73b98e64d92158ae637c2ac31b07286bfc5039` (pushed through merge `d87aaf31`, which kept the concurrent AV-A3 claim line).

Everything above this section is the original submission and stays as submitted, including its appendix scripts. Where Repair 1 corrects a statement above, the correction is in this section and the earlier text carries a pointer to it. The current verifier is the `av-a2a-r1-*` set in the Repair 1 appendix; the original `av-a2a-*` scripts stay for replaying the original evidence.

### R1.1 Reproductions before any change

Run on the claim base with the original appendix scripts extracted as in section 14.4 (Python 3.12.3, Node v20.20.0, the existing `libs/pathway-language/dist`).

**Baseline.** `run.py`: grammar 41 productions, 41 reachable, undefined [], unreachable [], 0 LL(1) conflicts, 94 reserved words, 14 fixed names; examples 9/9; accepted 20/20; rejected 76/76; citations, values and shapes the same for all 9. `faults.py` 13/13. `compile-check.cjs` 64/64. `observe.cjs` O1–O8 as in section 13. `survey.py`: 24 files, 47 names, none outside NAME, states `['Draft']`, no other differences.

**F1** (original `gcheck.check`):

| Input | Original checker |
|---|---|
| A unchanged | derivable |
| A, `state "predicate"` | `('L', 'L8')` |
| A, `state "reference"` | `('L', 'L8')` |
| A, `state "recommendation"` | `('L', 'L8')` |
| A, `state "always"` | derivable (`always` does not introduce a name) |
| The reviewer's minimal program | `('L', 'L8')` |

The JSON counterparts (A with `package.state` set to each of the four words) compile in normal and preview compilation (`experimentalCompile`, `experimentalCompilePreview`). Root cause: the L8 loop in `gcheck.py` (appendix, the `for idx, t in enumerate(out)` loop) compared the values of the tokens before a reserved word with the phrase words, without their kinds. A STRING whose value equals `predicate` therefore acted as the keyword. The same value-only comparison was used for the `end` exception, the `in program scope` exception and the `undecided cites` exception; it only checked the kind of the word after the phrase.

**O1.** The reviewer's program (minimal program, `state "Draft"`, `always` replaced by `all(` + 1,200 `always` joined by `,` + `)`): 8,529 bytes with the final line feed (8,528 without, the reviewer's count), one `all(` group (depth 1), so within E1 and N1. The original checker raises `RecursionError` (Python's default limit 1,000). Width 986 passes, 987 fails. Root cause: the LL(1) table desugars every `*` and `+` into a right-recursive nonterminal and `parse` is recursive descent, so call depth grows by one per repeated element; `native()` also counts nesting recursively.

**O2** (real compiler entry points, JSON counterparts):

| Input | Normal | Preview |
|---|---|---|
| C unchanged (complete contract + assessment) | Compiled | PreviewPackage |
| G with C's assessment added to `q.alt` (explicit contract, `establishes` is hole `H-ALT-EST`) | `UNRESOLVED_AUTHORING_HOLE` (`H-ALT-EST`) only | PreviewPackage, no diagnostics |
| B with C's assessment added to `q.pd` (whole-contract hole) | `UNSUPPORTED_CONSTRUCT` | `UNSUPPORTED_CONSTRUCT` |

The native text of the second row (G with a `provider assessment` block after `q.alt`'s `establishes and refutes must not overlap`) is derivable with the original checker: the grammar already allows it (`evidence-query ::= … ( contract assessment? | 'contract' hole )`, and `contract` contains `criterion`, which may be a hole). Code read: `compile.ts:572-584` (`assessmentConstraints`: only `contract.kind === 'hole'` is refused; a criterion-holed contract still has its value set and admissibility, which are checked), `compile.ts:884-889` (the constraints run for any compiled contract, in both modes), `compile.ts:1066-1080` (normal compilation then reports each remaining hole), `compile.ts:586-591` (`contractHoles`). Need-key construction: `identity.ts:199-219`; the key is `{query: {package, id}, contractDigest, subject, episode, encounter}` (`identity.ts:36-43`), and for an episode-only contract `encounter` is absent (`identity.ts:51-56, 211, 218`).

### R1.2 Expectations (committed before the repaired checker exists)

All predictions are in [`AV-A2a/examples/expectations-r1.json`](AV-A2a/examples/expectations-r1.json), committed in this commit. `expect` is the outcome of the repaired checker (or of the unchanged compiler); `original` is the outcome of the original `gcheck.py` on the same input. Cases marked `reproduced` were already observed in R1.1 and are not blind predictions. Nothing in `expectations.json`, the grammar or the examples changes.

| Group | Cases | Handwritten or generated | Prediction |
|---|---|---|---|
| Lexical (F1) | LX01a–LX14, 36 cases | handwritten | Keyword-like STRING values (plain, escaped, split, before a valid declaration, `"end"`, `"in"`, `"undecided"`) are derivable; comments with declaration phrases are derivable; reserved words in name positions are L8; reserved words in other reference positions are G errors (blamed production stated); names containing keywords are derivable. LX12/LX13: a STRING `"end"` or `"in"` must not suppress L8 for a real phrase (repaired L8; original G) |
| String sweep (F1) | 14 STRING positions × (94 reserved words + 8 phrases) = 1,428 | generated | All derivable. Original: L8 for exactly the 6 single-word introducing words × 14 positions = 84 |
| Name sweep (F1) | 10 name-introducing positions × 94 reserved words = 940 | generated | All L8, except `undecided cites` → `('G', 'hole')`. Original: the same |
| Wide and deep (O1) | W01–W21 | handwritten, lists generated | All within E1. Valid wide inputs derivable; malformed ones rejected by the predicted production; 16 groups derivable, 17 and 20,000 groups N1; a 20,000-deep expression followed by a missing `label` is `('G', 'finding')` (G precedes N); 131,072 bytes derivable, 131,073 E1. Original: `RecursionError` on every case wider or deeper than about 990 |
| Compiler (O2, F1 contrast) | XF1–XF4, X01–X07 | handwritten | F1 JSON states compile. Criterion-holed explicit contract + assessment: normal `UNRESOLVED_AUTHORING_HOLE` only, preview accepted (X01, X05); whole-contract hole + assessment: `UNSUPPORTED_CONSTRUCT` in both (X02); the cardinality, admissibility and descriptor checks still apply to a criterion-holed contract (X03, X04, X07) |
| Native contract cases (O2) | XG1–XG4 | handwritten | Assessment after a criterion-holed contract derivable (XG1, XG2); after a whole-contract hole `('G', 'evidence-query')` (XG3) |
| Need identity (O2) | ID01–ID11, IR1–IR4 | handwritten | Same-encounter key: members `contractDigest, encounter, episode, query, subject`; episode-only key: `contractDigest, episode, query, subject`, also when the encounter is unknown; holed contracts (criterion or whole) give `noContractIdentity` with their holes; package and query IDs are in the key but not in the digest; the assessment prompt changes the descriptor digest, not the Need key |
| Faults | RF01–RF11, plus the 13 original faults retargeted | handwritten | Each with its intended failing cases (`faults` in the JSON); RF01 with the exact mismatch set |
| Regression | — | — | 41 / 0 / 0 / 0; 9/9; 20/20; 76/76; 64/64; O1–O8; survey unchanged; original faults 13/13 |

Design intended for the repair, stated before implementing it: (1) L8 compares typed tokens: a phrase word, `end`, `in` and `cites` match only a reserved-word token; (2) the parser processes repetition and nesting with an explicit stack, so neither width nor depth uses Python recursion, and `native()` counts depth iteratively; the grammar, E1, N1, phase order and blame rule are unchanged; (3) the O2 corrections are wording only, in sections 8, 10, 11 and 14, cited to `compile.ts` and `identity.ts`.
