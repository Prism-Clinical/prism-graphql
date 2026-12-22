# AV-B1a — Lexer and source positions

Executor: Claude Opus 5.5 implementation session, 2026-12-21, worktree features/feat-ppl-av-b1a (not the reviewer)
Status: in-review
Branch: feat/ppl-av-b1a
Base commit: e5627e689b7c7fbca57fece2d603156027d18954
Claim commit: 4db4a683feca3959c46b29d6d4d68b1c06c2a011
Expectations commit: b4c8fad07be013963f722b8707f2950e286c0f23

Provisional on: D-AV-02

**D-AV-02 is `proposed`, not approved.** This slice implements the lexical behavior of the accepted AV-A2a proposal and nothing more. It approves no syntax, adds no syntax and cannot be accepted before the owner approves D-AV-02 (EXECUTE § 4 item 2; `check-pack.py` E-PROV, E-ACCEPT).

## 1. Baseline (recorded before any library change)

| Item | Value |
|---|---|
| `origin/main` (fetched, verified) | `6a7be52c51899d0399cdef2a0675f2d4e94e76ee` |
| Accepted pack state merged | `e5627e689b7c7fbca57fece2d603156027d18954` (fast-forward from main; AV-A2a accepted there) |
| Claim base | `e5627e689b7c7fbca57fece2d603156027d18954` |
| main moved after the prerequisite was accepted? | No. The pack branched from `6a7be52c`, which is still `origin/main`; no prerequisite regression rerun is required |
| Node / npm | v20.20.0 / 10.8.2 (only Node 20 is installed; Node 22 and 24 runs **not performed**) |
| TypeScript / Jest / ts-jest | 5.9.3 / 29.7.0 / ts-jest ^29 (from the lockfile) |
| `npm ci --prefix libs/pathway-language` | succeeded (network available), 281 packages; `package.json` and `package-lock.json` unchanged (sha256 checked) |
| `npm run typecheck` | exit 0 (3.7 s) |
| `npm run build` | exit 0 (2.1 s) |
| `npm test` | **45 suites, 1,939 tests, all passed**, 0 failures, 12.3 s |
| Working tree | clean apart from ignored `node_modules/` and `dist/` |

## 2. Planned API (fixed now because the expectations call it)

`libs/pathway-language/src/native/lexer.ts`, not exported from `src/index.ts`:

```ts
lexNative(source: Uint8Array, file: string): LexResult
interface LexResult { tokens: readonly Token[]; diagnostics: readonly LexDiagnostic[] }
interface Token { kind: 'RESERVED' | 'NAME' | 'INTEGER' | 'STRING' | 'PUNCTUATION'; text: string; value: string; span: Span }
interface LexDiagnostic { phase: 'E' | 'V' | 'L'; code: 'E1' | 'E2' | 'V1' … 'V4' | 'L1' … 'L9'; message: string; span: Span }
const MAX_SOURCE_BYTES = 131072
const RESERVED_WORDS: ReadonlySet<string>   // the 94 words of AV-A2a § 5.4
```

`src/native/span.ts` holds `Position {line, column}` and `Span {file, start, end}` and nothing else, so an approved change of the column unit (A2b required work 2) touches one type file and the lexer's column counter.

- `text` is the exact source text of the token (a STRING includes its quotes and escapes as written). `value` is the STRING value with escapes replaced, and equals `text` for every other kind (an INTEGER's value stays the digit string; it has at most 15 digits).
- Diagnostic codes are AV-A2a's rule identifiers. AV-A2a § 5.2 reports only the first violation, so `diagnostics` has zero or one entry; when it has one, `tokens` is empty (the first failing phase decides, AV-A2a § 6.1).
- There is no end-of-input token: AV-A2a does not specify one ("End of file ends the last token").

## 3. Positions and diagnostic spans

**Tokens (AV-A2a § 5.6, as specified).** Lines from 1; a line ends at LF or CRLF. Columns from 1 in Unicode scalar values; a tab is one column; the one skipped leading BOM occupies no column. A token's span runs from its first character to its last, both inclusive.

**Diagnostic spans: provisional convention of this slice.** AV-A2a fixes the rule and the "first violation, scanning left to right" order, and the token span rule; it does not spell out each diagnostic's span. A2b owns the native diagnostic model (its required work 3). The convention below applies one principle, *the span covers the characters that violate the rule, from first to last*, and states the five places where that principle needs a choice (marked ◆). None of them changes which texts are accepted or which rule is reported; they only locate the report.

| Code | Span |
|---|---|
| E1 | ◆ point at line 1, column 1 (nothing is decoded; the rule is about the whole file) |
| E2 | ◆ point at the position the first byte of the first invalid sequence would occupy (lines counted by LF in the valid prefix, scalar columns, leading BOM excluded) |
| V1, V3 | the whole content of line 1 / line 2 (first to last character, terminator excluded); ◆ a point at column 1 when that line is empty or absent |
| V2, V4 | the version word / profile word |
| L1, L2, L3 | the one offending character (for L2 the CR) |
| L4 | the backslash and the character after it; the backslash alone when the string ends there (LF, CR or end of file) |
| L5 | from the backslash through the first character that cannot continue the escape, or through `}` when the closed escape has 0 or more than 6 digits, a value above U+10FFFF or a surrogate; ends at the last consumed character when the line or file ends |
| L6 | from the opening quote to the last character before the line end or end of file |
| L7 | ◆ point at the first character of the token or `#` that lacks its separator |
| L8 | the reserved-word token |
| L9 | the integer token |

**Reading of AV-A2a for inputs the checker and the text could treat differently** (stated here before the lexer exists; each is a rejection either way, so acceptance does not depend on it):

1. *Lone CR inside a string.* § 3 says "A lone CR is rejected (L2, L11)" without exception, and § 5.6 says a line ends only at LF or CRLF, so the string has not reached a line end: **L2**. The appendix checker reports L6 (it stops a string at any CR). Recorded as a differential, not a prediction source.
2. *A glued token whose own text is also invalid* (`label"\q"`). § 5.2: the first violation scanning left to right. The missing separator lies before `\q`: **L7** at the `"`. The checker scans the string first and reports L4.
3. *Version and profile words.* "No whitespace" is read with AV-A2a's own WHITESPACE (space, tab, LF, CR of CRLF); a lone CR after the word is therefore not part of it and makes the line fail V1/V3. U+00A0 is not whitespace in AV-A2a, so `language ppl-1<NBSP>` has the version word `ppl-1<NBSP>` and fails V2 (the checker's Python `\S` would give V1).
4. *L3 versus L6 inside an unterminated string:* the scanner meets the invisible character first, so L3 is reported (same as the checker).

## 4. Expectations (committed at `b4c8fad0`, before any lexer code)

All in `libs/pathway-language/src/__tests__/native/lexer.test.ts` (61 tests). Sources:

- **Hand-derived** from AV-A2a §§ 3–5 and `grammar.ebnf`: every token kind, value and span in the MIND, layout, tab, Unicode, escape, string-value and boundary tests; every diagnostic code and span; the 22 E/V/L spans of `expectations.json` (table `A2A_SPANS`, e.g. E02 (57,20), L05 (57,9)–(57,69), V03 (2,1)–(2,104)); the L8 spans of LX08a/b/c/g/h, LX09c/d, LX12, LX13; hand spans for lines 1–2, 5–7, 11–12, 30, 32, 56–58 of example A and line 19 of example B (the 3-byte bullet: scalar end column 78; a byte count would give 80). Line lengths used for those spans (A:6 87, A:7 87, A:57 70, B:19 78 scalars / 80 bytes, A:3 104) were measured with Python `len` on the file text.
- **AV-A2a's committed predictions, read from the accepted files:** `expectations.json` (20 accepted, 76 rejected; the 22 E/V/L ones must give their rule, the other 54 no lexical diagnostic) and `expectations-r1.json` (LX01–LX14, W01–W21, the 1,428-case string sweep, the 940-case name sweep with its one exception `N-ud-cites`). The test rebuilds each input with the appendix's edit and transform rules (`build`, `transform`, `pad`), byte for byte.
- **Independent oracle for whole-example kind sequences** (`EXAMPLE_KINDS`): the script below, a per-line regular-expression reading of § 5.1 for valid files only. It is neither the lexer under test nor the AV-A2a appendix checker. Its counts were checked by hand against example A's 17 strings. Kind counts: A 151, B 119, C 285, D 285, E 152, F 266, G 256, H 272, I 124 tokens.
- **Counts derived by hand:** W02 2,420 tokens (19 MIND tokens − `always` + `all ( )` + 1,200 operands + 1,199 commas); W19 36,019; 20,000 nested groups 60,005 tokens with the last `)` at (3,100001); a 130,000-character string spans (3,3)–(3,130004).

```python av-b1a-oracle.py
"""AV-B1a independent kind oracle (expectations only). NOT the lexer under test and NOT the AV-A2a
appendix checker: a per-line regular-expression reading of AV-A2a section 5.1 for VALID files only.
It asserts that every character of every line is consumed, so it cannot silently skip text.
Output: for each example, its token count per kind and one letter per token
(R reserved word, N NAME, I INTEGER, S STRING, P punctuation)."""
import re, sys, os, json
RESERVED = set('action admit affirmed all always and answer any as assertion assessment by capabilities cites code codes concept contains contract corrections covers denied encounter end episode establishes evaluation every evidence exclusions explains file finding from heading holds in indicated is kind label language line lines means must no nonclinical none not of one only or overlap package patient policy predicate prerequisites program prompt provider query quote rationale recommendation records reference refutes result review safety same scope set sha256 source sources state status subject systems text that this to type undecided unresolved urgency value when yes'.split())
assert len(RESERVED) == 94
TOK = re.compile(r'(?P<ws>[ \t]+)|(?P<c>#.*)|(?P<S>"(?:[^"\\]|\\["\\nt]|\\u\{[0-9A-Fa-f]{1,6}\})*")|(?P<N>[A-Za-z][A-Za-z0-9]*(?:[._/@-][A-Za-z0-9]+)*)|(?P<I>[1-9][0-9]*)|(?P<P>[(),+])')
def kinds(text):
    out = []
    for line in re.split(r'\r\n|\n', text.lstrip('\ufeff')):
        pos = 0
        while pos < len(line):
            m = TOK.match(line, pos); assert m and m.end() > pos, (line, pos)
            k = m.lastgroup
            if k == 'N' and m.group() in RESERVED: k = 'R'
            if k not in ('ws', 'c'): out.append(k)
            pos = m.end()
    return ''.join(out)
d = sys.argv[1]
res = {}
for f in sorted(os.listdir(d)):
    if f.endswith('.ppl'):
        s = kinds(open(os.path.join(d, f), encoding='utf-8').read())
        res[f] = {'count': len(s), 'byKind': {k: s.count(k) for k in 'RNISP'}, 'kinds': s}
print(json.dumps(res, indent=1))
```

Run: `python3 av-b1a-oracle.py docs/superpowers/records/pathway-language/authoring-validation/artifacts/AV-A2a/examples`.

### 4.1 Fault plan (intended failing tests fixed before the lexer exists)

Each fault is applied alone to the new `lexer.ts`, must compile, must make every listed test fail (other tests may fail too; the full failing set is recorded), and is reverted byte-identically (`git diff --quiet`), with the clean suite rerun before and after.

| Fault | Edit (described now; exact text recorded at execution) | Intended failing tests |
|---|---|---|
| FA1 | off-by-one column: the first column of every line is 2 | `MIND: every token with exact kind, value and span`; `expectations.json: E, V and L cases have the exact predicted span`; `example A: hand-derived tokens and spans`; `every example token: single line, span width equals its scalar count, text reproduces source` |
| FA2 | keyword recognition: `policy` classified as an ordinary NAME | `RESERVED_WORDS is exactly the 94 words of AV-A2a §5.4`; `RESERVED_WORDS equals the lower-case words of grammar.ebnf SYNTAX`; `every reserved word lexes as RESERVED, and its capitalized form as NAME`; `a reserved word after each name-introducing phrase is L8 at the reserved word`; `reserved word used as identifier: L8 at the word`; `token kinds equal the independent prediction` |
| FA3 | UTF-16 units: a supplementary character advances the column by 2 | `supplementary characters occupy one column each`; `escaped versus literal characters: span covers the written escape`; `invalid UTF-8 forms`; `raw invisible characters in strings and comments: L3` |
| FA4 | a STRING whose value is a reserved word becomes a RESERVED token | `quoted reserved words and phrases stay STRING tokens (Repair 1 F1)`; `expectations-r1.json: LX01–LX14 lexical cases`; `expectations-r1.json: string sweep 1,428 cases stay STRING without diagnostics` |
| FA5 | CRLF: the CR of CRLF ends a line, the LF ends another | `CRLF, mixed line endings, BOM and a missing final newline give identical spans`; `every example token: single line, span width equals its scalar count, text reproduces source`; `repeated whitespace and line endings` |
| FA6 | size limit inclusive (`>=` instead of `>`) | `size: limit minus one, exactly the limit, limit plus one`; `size counts bytes including the BOM, not characters or UTF-16 units`; `multibyte characters around the size boundary`; `expectations.json: accepted P-cases lex without diagnostics, same tokens as their base where stated`; `expectations-r1.json: W01–W21 wide and deep inputs`; `18,000 operands at exactly the limit (W19): 36,019 tokens` |
| FA7 | invalid UTF-8: overlong forms accepted | `invalid UTF-8 forms`; `invalid UTF-8: E2 at the first byte of the first invalid sequence` |
| FA8a | escape: `\r` accepted as carriage return | `invalid escapes: L4` |
| FA8b | escape: `\u{…}` accepts up to 8 digits | `incomplete and invalid \u escapes: L5` |
| FA9 | diagnostic dropped: L8 never reported | `a reserved word after each name-introducing phrase is L8 at the reserved word`; `reserved word used as identifier: L8 at the word`; `a STRING, comment, NAME or INTEGER never forms a phrase or an exception (LX12, LX13 pattern)`; `expectations.json: rejected cases give the predicted lexical rule or none`; `expectations-r1.json: LX01–LX14 lexical cases`; `expectations-r1.json: name sweep 940 cases, L8 at the reserved word except undecided cites` |
| FA10 | diagnostic duplicated: every diagnostic reported twice | `unterminated string: L6 from the opening quote to the end of its line`; `invalid character: L1 at the character`; `oversize input: E1 before decoding`; `version header: V1–V4`; `expectations.json: rejected cases give the predicted lexical rule or none`; `expectations.json: E, V and L cases have the exact predicted span` |
| FA11 | AV-A2a F1 regression: the `end` exception compares the value only, so a STRING `"end"` exempts | `a STRING, comment, NAME or INTEGER never forms a phrase or an exception (LX12, LX13 pattern)`; `expectations-r1.json: LX01–LX14 lexical cases` |
| FA12 | the skipped BOM occupies a column | `CRLF, mixed line endings, BOM and a missing final newline give identical spans`; `every example token: single line, span width equals its scalar count, text reproduces source` |
| FA13 | L7 not enforced | `separation: L7`; `joined text stays separate STRING and + tokens (P15)`; `comment and string delimiter interactions`; `expectations.json: rejected cases give the predicted lexical rule or none`; `expectations.json: E, V and L cases have the exact predicted span` |

### 4.2 Expected regression outcome

`npm test --prefix libs/pathway-language`: 46 suites, 2,000 tests (1,939 existing + 61 new), all passing; no existing test, fixture, source file, manifest or export changed. `npm run typecheck` and `npm run build` exit 0. `check-pack.py` PASS.

## 5. Given → produced

| Given (authorized inputs) | Produced (authorized outputs) |
|---|---|
| Accepted AV-A2a (artifact incl. Repair 1, `grammar.ebnf`, nine examples, `expectations.json`, `expectations-r1.json`); repository at the claim base `e5627e68` | `libs/pathway-language/src/native/lexer.ts` (new) |
| `libs/pathway-language/package.json`, `tsconfig.json`, existing test conventions (`src/__tests__/*.test.ts`, ts-jest) | `libs/pathway-language/src/native/span.ts` (new; position types only) |
| | `libs/pathway-language/src/__tests__/native/lexer.test.ts` (new; 61 tests) |
| | `artifacts/AV-B1a.md` (this file); AV-B1a tracker row and history lines |

Not produced, by exclusion: parser, lowering, source map, any export from `src/index.ts`, any change to an existing file under `libs/`, any dependency.

## 6. Authority and decisions

- **Relied on:** AV-A2a (accepted at `e5627e68`) §§ 3–5 and Repair 1 R1.3 (L8 by token kind); SPEC R-SEM-5 (spans on diagnostics) and R-SEM-7 (version header: V1–V4 are enforced here; AVC-L08 stays B1c's); EXECUTE § 4 item 2 (provisional engineering under an `accept`-gated decision).
- **Provisional on: D-AV-02** (`proposed`). Not approved; nothing here settles a spelling, a limit or the column unit.
- **No new decision proposed.** The diagnostic-span convention (§ 3) and the four readings (§ 3, items 1–4) are stated for review and for AV-A2b; they change no accepted or rejected text and no rule code except in the three reading cases, all of which are rejections either way. If the reviewer or AV-A2b judges any of them a material ambiguity, it is raised as an AV-A2a clarification and this slice goes to `awaiting-decision` for that point.

## 7. Result

`lexNative(source: Uint8Array, file: string): LexResult` (§ 2) implements, in order:

1. **E1** `source.length > 131072` → E1, before decoding (the BOM counts).
2. **E2** own RFC 3629 decoder (`decodeUtf8`): overlong forms, encoded surrogates, values above U+10FFFF, stray or missing continuation bytes and truncated sequences give E2 at the first invalid sequence. **E3** one leading U+FEFF is dropped and occupies no column; a second one is the first character of line 1 (V1).
3. **V1–V4** line 1 and line 2 checked before tokenizing; both are then tokenized as ordinary tokens (`language` RESERVED, `ppl-1` NAME, …).
4. **L1–L7, L9** one left-to-right scan over Unicode scalar values (an array of code points; no UTF-16 index is ever used as a column). Strings stop at LF, CRLF or end of file (L6); a lone CR anywhere is L2; escapes `\" \\ \n \t \u{1–6 hex}` only (L4, L5); raw characters outside VISIBLE in strings and comments are L3 (tab allowed in comments); NAME per `[A-Za-z][A-Za-z0-9]*([._/@-][A-Za-z0-9]+)*`; INTEGER `[1-9][0-9]*`, at most 15 digits (L9); `0`, a leading zero or any other character is L1; L7 between two non-punctuation tokens and before every `#`.
5. **Reserved words** a NAME spelled exactly as one of the 94 words is a RESERVED token; fixed names stay NAME.
6. **L8** after the whole file has tokenized, over typed tokens only: every phrase word and the `end`, `in` and `cites` of the exceptions must be RESERVED tokens (`isWord`), so a STRING, comment, NAME or INTEGER never forms or suppresses a phrase.

No recursion anywhere; every loop is linear in the input. A 131,072-byte input (W19) lexes in about 60 ms.

**Positive and negative contrast (from the tests):** `package demo state "predicate" end package` → STRING `predicate`, no diagnostic; `package predicate` → L8 at (3,9)–(3,17); and `"end" package policy` → L8 at `policy` (the string does not exempt it), whereas `end package reference r` is clean.

### 7.1 Discrepancy between prediction and observation

One. `18,000 operands at exactly the limit (W19)` was predicted as 36,019 tokens at `b4c8fad0`; the first run observed 36,020. Recount by hand: 19 MIND tokens − `always` + `all ( )` + 18,000 operands + 17,999 commas = 36,020 (the W02 count, 2,420, uses the same formula and passed). An independent Python regular-expression count of the same text also gives 36,020. The prediction was an arithmetic slip, not a lexer defect; the test now expects 36,020 with a comment keeping the original value, and its title changed from "…36,019 tokens" to "…36,020 tokens" (FA6's intended list uses the new title). No other expectation changed between `b4c8fad0` and the submission (`git diff b4c8fad0 -- …/lexer.test.ts` shows only this edit).

## 8. Requirement-to-test mapping (AV-A2a lexical rules)

| AV-A2a rule | Tests (titles abbreviated) | Failing counterpart |
|---|---|---|
| E1 size ≤ 131,072 bytes incl. BOM, before decoding | size: limit −1 / = / +1; size counts bytes incl. BOM, not characters or UTF-16 units; multibyte around the boundary; oversize input; A2a E01, P07, W19, W20 | FA6 |
| E2 RFC 3629 | invalid UTF-8 (AVC-L07); invalid UTF-8 forms (20 byte forms, 8 valid boundaries); truncated inputs; phase order; A2a E02 | FA7 |
| E3 one BOM skipped, no column | CRLF/BOM identical spans; every example token (BOM variant); A2a P05, E03 (two BOMs → V1) | FA12 |
| V1–V4 header | version header: V1–V4 (17 inputs); phase order; truncated inputs; A2a V01–V06 | FA10 (duplication), spans checked exactly |
| L1 token characters only | invalid character (AVC-L07); adjacent invalid characters; names; integers (`0`, `085`, `85-86`, `1.5`, `-1`); A2a L01, L02, L06, L12, L13 | FA1, FA10 |
| L2 CR only in CRLF | line endings: lone CR is L2 everywhere; A2a L11 | FA5 (CRLF accounting) |
| L3 VISIBLE in strings/comments, tab in comments only | raw invisible characters (26 excluded, 16 just-outside values); A2a L07 | FA3 (column), FA10 |
| L4 escape set | invalid escapes: L4 (11 inputs); A2a L04 | FA8a |
| L5 `\u{1–6 hex}` ≤ U+10FFFF, not surrogate | incomplete and invalid `\u` escapes (14 inputs); valid boundaries in "escapes decode exactly"; A2a L08 | FA8b |
| L6 string closes on its line | unterminated string (AVC-L07); truncated inputs; A2a L05 | FA10 |
| L7 separation | separation: L7; joined text; comment and string interactions; A2a L09, L10 | FA13 |
| L8 reserved word as a name, by token kind (Repair 1) | reserved word as identifier (AVC-L07); each of the 10 phrases; documented exceptions; STRING/comment/NAME/INTEGER never a phrase (LX12/LX13 pattern); LX01–LX14; name sweep 940; string sweep 1,428 | FA2, FA4, FA9, FA11 |
| L9 ≤ 15 digits | integers: L9 | (control only; no dedicated fault) |
| § 5.1 token classes, § 5.4 reserved (94), § 5.5 fixed names (14) | RESERVED_WORDS = § 5.4 and = grammar.ebnf; every reserved word / capitalized NAME; fixed names; keyword-like substrings; examples' kind sequences | FA2, FA4 |
| § 5.3 values exact, no normalization | escapes decode exactly; combining characters; joined text | FA8a, FA8b |
| § 5.6 positions | MIND exact spans; CRLF/mixed/BOM/no final newline; tabs; blank lines and comments; supplementary; combining; escaped vs literal; escaped quotes; beginning and end of file; repeated whitespace; example A and B hand spans; every example token reproduces its source text | FA1, FA3, FA5, FA12 |
| § 5.2 "first violation", one report | multiple independent errors; phase order | FA10 |
| Positive control (prompt): every example, zero diagnostics, kinds snapshot | every example tokenizes with zero diagnostics; token kinds equal the independent prediction | FA2 |
| Wide inputs (R1.4) | W01–W21; W02 2,420 tokens; W19 36,020 tokens; 20,000 nested groups; 130,000-character string | FA6 (W19) |
| Purity, determinism | same input, same result, input not mutated; lexer.ts has no module dependency but ./span | — (inspection-backed) |

## 9. Claims by evidence class

| Claim | Evidence class (SPEC § 5) | Label | Evidence |
|---|---|---|---|
| The lexer implements AV-A2a E1–E3, V1–V4, L1–L9 as written | E1 (specification conformance of an implementation), by test | [code] + [proposed] (the grammar is D-AV-02, proposed) | 61 tests; 14/14 faults |
| Positions are scalar-value columns per § 5.6 | E1 | [code]; [proposed] unit | position tests; FA1, FA3, FA5, FA12 |
| Diagnostic spans follow § 3 of this artifact | — | [proposed] (A2b owns the model) | exact span assertions |
| No existing behavior changed | regression | [code] | 1,939 → 2,000 tests, 45 → 46 suites; no existing file changed |
| Any author can use these diagnostics | E5 | [unknown] | Not tested; no person has read a diagnostic |

## 10. Acceptance accounting

| Case / requirement | Expected | Evidence | Status |
|---|---|---|---|
| AVC-L07 unterminated string | L6 with exact line/column | `unterminated string: L6 …` (5 inputs), A2a L05 (57,9)–(57,69) | pass (FA10 shows the exact-single-diagnostic check fails when broken) |
| AVC-L07 invalid character | L1 with exact position | `invalid character: L1 …` (9 inputs), A2a L01/L02/L06/L12/L13 | pass (FA1, FA10) |
| AVC-L07 reserved word as identifier | L8 at the word | `reserved word used as identifier …`, 10 phrases, 940 sweep | pass (FA2, FA9) |
| AVC-L07 non-UTF-8 input | E2 with exact position | `invalid UTF-8 …` (5), `invalid UTF-8 forms` (20) | pass (FA7) |
| AVC-L07 oversize at the configured limit | E1 at 131,073; 131,072 accepted | `size: …`, `oversize input …`, W19/W20, P07/E01 | pass (FA6) |
| Required work 1 tokenize per A2a | all token classes, invalid characters rejected | § 8 | pass |
| Required work 2 spans (file, start/end line and column) | per § 5.6 | § 8 positions row; `span.file` asserted on every example token | pass; column unit [proposed] |
| Required work 3 diagnostics with spans; size before tokenizing | A2a codes, exact spans | § 3 convention, all negative tests | pass for codes; spans per a [proposed] convention |
| Required work 4 pure, deterministic | no I/O, same output | determinism test; module-dependency test; code inspection (no globals) | pass |
| Positive control | 9/9 examples, 0 diagnostics, kinds | two example tests | pass |
| Negative controls (prompt § 9 list) | each with code and location | § 8 | pass |
| Repair 1 lessons (prompt § 8) | quoted keywords STRING; comments inert; substrings NAME; real misuse L8; phrase by token kind; exceptions valid; 1,200 operands and near-limit inputs | § 8 L8 row; W01–W21 | pass |
| Fault injection: the two mandatory faults | off-by-one column; keyword as identifier | FA1, FA2 | pass |
| Node 22 and 24 | applicable package verification | not available on this host | **not done** (only Node v20.20.0 is installed) |

## 11. Controls and faults

Runner: `av-b1a-faults.py` (appendix), one fault at a time on `src/native/lexer.ts`, each edit applied exactly once, suite run with `--json`; caught only if the suite compiled and ran all 61 tests with no runtime error and every intended test failed; file restored and its SHA-256 compared with the original (the file was not yet committed, so byte identity was checked by hash instead of `git diff --quiet`).

| Control or fault | Expected observation | Observed | Reverted and re-passed? |
|---|---|---|---|
| Clean control before | 61/61 | 61/61, 0 runtime errors | — |
| FA1 `pos` adds 1 to every column | 4 intended fail | caught; 49 tests failed | restored (hash equal) |
| FA2 `policy` removed from the reserved list | 6 intended | caught; 12 failed | yes |
| FA3 supplementary character in a string advances 2 columns | 4 intended | caught; 5 failed (also `unterminated string`, whose `😀😀` input moves) | yes |
| FA4 STRING with a reserved value becomes RESERVED | 3 intended | caught; 4 failed | yes |
| FA5 CR of CRLF consumed alone and counted as a line | 3 intended | caught; 3 failed | yes |
| FA6 `>=` limit | 6 intended | caught; exactly the 6 | yes |
| FA7 overlong check removed (`cp < min`) | 2 intended | caught; exactly the 2 | yes |
| FA8a `\r` accepted | 1 intended | caught; exactly 1 | yes |
| FA8b `\u{…}` up to 8 digits | 1 intended | caught; exactly 1 | yes |
| FA9 L8 never reported | 6 intended | caught; 8 failed | yes |
| FA10 diagnostic duplicated | 6 intended | caught; 32 failed | yes |
| FA11 `end` exception by value (the AV-A2a F1 bug) | 2 intended | caught; exactly the 2 | yes |
| FA12 skipped BOM occupies a column | 2 intended | caught; exactly the 2 | yes |
| FA13 L7 removed (tokens and comments) | 5 intended | caught; exactly the 5 | yes |
| Clean control after | 61/61 | 61/61, 0 runtime errors | — |

**Result: 14/14 caught, 0 survivors.** Each failure message was inspected for the intended reason (spot checks recorded in the run log: e.g. FA2 the reserved list lacks `policy`; FA6 a diagnostic where `[]` was expected; FA8a no L4 where 17 were expected; FA11 no L8 for `"end" package policy`).

**Differential observation (not an expectation, made after the implementation).** The AV-A2a repaired appendix checker's `lex()` (`av-a2a-r1-gcheck.py`, extracted from the accepted artifact) and this lexer were run on 141,577 inputs: every byte prefix and every single-line deletion of the nine examples (30,950 inputs, rule identical for all), and 11 insertions (`"`, `\`, CR, `#`, byte FF, tab, `0`, U+00A0, `\u{D800}`, `\q`, U+200B) at every third byte offset. Same rule: 133,585. Different: 7,992, every one in a category stated in § 3 before the lexer existed: lone CR inside a string (checker L6, here L2) 4,785; a quote glued to the preceding token whose string then does not close (checker L6, here L7 at the quote) 3,153; U+00A0 inside a header word (checker V1/V3, here V2/V4) 54. No other kind of difference occurred.

## 12. Verification

Node v20.20.0, npm 10.8.2, TypeScript 5.9.3, Jest 29.7.0, Python 3.12.3. From the repository root of the worktree:

| Command | Result |
|---|---|
| `npm ci --prefix libs/pathway-language` | ok; `package.json`, `package-lock.json` unchanged (sha256) |
| `npm run typecheck --prefix libs/pathway-language` | exit 0 (3.9 s) |
| `npm run build --prefix libs/pathway-language` | exit 0 (2.3 s); emits `dist/native/{lexer,span}.*` (ignored) |
| `npm test --prefix libs/pathway-language -- native/lexer` | 1 suite, 61/61 passed (about 5 s) |
| `npm test --prefix libs/pathway-language` | **46 suites, 2,000 tests, all passed** (10.2 s); before: 45 suites, 1,939 tests |
| fault runner | 14/14 caught; clean control 61/61 before and after |
| differential vs AV-A2a checker | 141,577 inputs; 7,992 differences, all in the three stated readings |
| `check-pack.py` | PASS (recorded in the submission commit) |
| `check-pack.py --base e5627e689b7c7fbca57fece2d603156027d18954` | recorded in the submission commit |
| `git diff --check`, `.github/scripts/ppl-whitespace.sh` (from the repository root) | recorded in the submission commit |
| Node 22 / Node 24 | **not performed**: not installed on this host, and installing another runtime is outside this slice |

Scope: `git diff --name-status e5627e68 HEAD` lists exactly `TRACKER.md` (M), `artifacts/AV-B1a.md` (A), `src/__tests__/native/lexer.test.ts` (A), `src/native/lexer.ts` (A), `src/native/span.ts` (A). `src/index.ts`, every existing source, test, fixture and program file, the manifests and CI are unchanged; no dependency was added. The new suite is picked up by the package's existing `testRegex` (46 suites).

## 13. Remaining work and handoff

- **Open decision:** D-AV-02 `proposed`, not approved. This slice cannot be accepted before it is approved.
- **For AV-A2b (concurrent):** the column unit is isolated in `span.ts` and the lexer's column counter. The diagnostic-span convention in § 3 (five ◆ points: E1 point, E2 position, empty or absent header line, L7 point) and readings 1–3 are the inputs A2b may confirm or revise. Codes are AV-A2a rule IDs; A2b may wrap them in its native diagnostic model.
- **For the parser (B1b/B1c):** tokens are typed (`kind` and `value` separate); compare kinds, never values alone. There is no end-of-input token: a parser needs its own end position (for example, the last token's end) until A2b specifies one. INTEGER values are digit strings (≤ 15 digits, exact as JSON numbers). Lexing never recurses, and W01–W21 already pass at the lexical level.
- **Limitations:** only one diagnostic per file (AV-A2a reports the first violation); Node 22/24 not run; diagnostic spans are a proposal; the example kind sequences come from an executor-written oracle (independent of the lexer, but by the same executor).
- **Next action:** independent review of AV-B1a (`check-pack.py --next`). B1b and B1c do not start before AV-B1a is accepted and D-AV-02 approved.

## Appendix: verification scripts

Extract with the AV-A2a § 14.4 extraction loop, using the prefix `av-b1a-` instead of `av-a2a-`. Run from the repository root: `python3 av-b1a-faults.py libs/pathway-language <empty dir>`; for the differential, extract the AV-A2a appendix scripts first (set `R1_GCHECK` to the extracted `r1-gcheck.py`), build the package, then `python3 -I av-b1a-differential.py <AV-A2a dir> cases.json` and `node av-b1a-differential.cjs libs/pathway-language cases.json <AV-A2a dir>/examples`.

```python av-b1a-faults.py
"""AV-B1a fault runner. Each fault edits src/native/lexer.ts in place (every edit must apply exactly once),
runs the lexer suite with --json, and counts as caught only if the suite compiled and ran all 61 tests
(no runtime/compile error) and every intended test failed. The file is restored byte-identically
(sha256) and a clean run is made before the first and after the last fault."""
import hashlib, json, os, subprocess, sys
L = sys.argv[1]; OUT = sys.argv[2]
F = os.path.join(L, 'src/native/lexer.ts')
ORIG = open(F, 'rb').read(); H0 = hashlib.sha256(ORIG).hexdigest()
FAULTS = [
 ('FA1', [("const pos = (line: number, column: number): Position => ({ line, column });", "const pos = (line: number, column: number): Position => ({ line, column: column + 1 });")],
  ['MIND: every token with exact kind, value and span', 'expectations.json: E, V and L cases have the exact predicted span', 'example A: hand-derived tokens and spans', 'every example token: single line, span width equals its scalar count, text reproduces source']),
 ('FA2', [("patient policy predicate", "patient predicate")],
  ['RESERVED_WORDS is exactly the 94 words of AV-A2a §5.4', 'RESERVED_WORDS equals the lower-case words of grammar.ebnf SYNTAX', 'every reserved word lexes as RESERVED, and its capitalized form as NAME', 'a reserved word after each name-introducing phrase is L8 at the reserved word', 'reserved word used as identifier: L8 at the word', 'token kinds equal the independent prediction']),
 ('FA3', [("        if (!visible(d)) return fail('L3', line, cc);\n        value.push(d);\n        j++;\n        cc++;", "        if (!visible(d)) return fail('L3', line, cc);\n        value.push(d);\n        j++;\n        cc += d > 0xffff ? 2 : 1;")],
  ['supplementary characters occupy one column each', 'escaped versus literal characters: span covers the written escape', 'invalid UTF-8 forms', 'raw invisible characters in strings and comments: L3']),
 ('FA4', [("      push('STRING', i, j, col, cc - 1, text(value, 0, value.length));", "      const v = text(value, 0, value.length);\n      push(RESERVED_WORDS.has(v) ? 'RESERVED' : 'STRING', i, j, col, cc - 1, v);")],
  ['quoted reserved words and phrases stay STRING tokens (Repair 1 F1)', 'expectations-r1.json: LX01–LX14 lexical cases', 'expectations-r1.json: string sweep 1,428 cases stay STRING without diagnostics']),
 ('FA5', [("      i += 2;\n      line++;", "      i += 1;\n      line++;")],
  ['CRLF, mixed line endings, BOM and a missing final newline give identical spans', 'every example token: single line, span width equals its scalar count, text reproduces source', 'repeated whitespace and line endings']),
 ('FA6', [("if (source.length > MAX_SOURCE_BYTES)", "if (source.length >= MAX_SOURCE_BYTES)")],
  ['size: limit minus one, exactly the limit, limit plus one', 'size counts bytes including the BOM, not characters or UTF-16 units', 'multibyte characters around the size boundary', 'expectations.json: accepted P-cases lex without diagnostics, same tokens as their base where stated', 'expectations-r1.json: W01–W21 wide and deep inputs', '18,000 operands at exactly the limit (W19): 36,020 tokens']),
 ('FA7', [("if (cp < min || cp > 0x10ffff", "if (cp > 0x10ffff")],
  ['invalid UTF-8 forms', 'invalid UTF-8: E2 at the first byte of the first invalid sequence']),
 ('FA8a', [("else if (e === 0x74) value.push(TAB);", "else if (e === 0x74) value.push(TAB);\n          else if (e === 0x72) value.push(CR);")],
  ['invalid escapes: L4']),
 ('FA8b', [("digits >= 1 && digits <= 6", "digits >= 1 && digits <= 8")],
  ['incomplete and invalid \\u escapes: L5']),
 ('FA9', [("      return new Failure('L8', t.span.start, t.span.end);", "      continue;")],
  ['a reserved word after each name-introducing phrase is L8 at the reserved word', 'reserved word used as identifier: L8 at the word', 'a STRING, comment, NAME or INTEGER never forms a phrase or an exception (LX12, LX13 pattern)', 'expectations.json: rejected cases give the predicted lexical rule or none', 'expectations-r1.json: LX01–LX14 lexical cases', 'expectations-r1.json: name sweep 940 cases, L8 at the reserved word except undecided cites']),
 ('FA10', [("return { tokens: [], diagnostics: [diagnostic] };", "return { tokens: [], diagnostics: [diagnostic, diagnostic] };")],
  ['unterminated string: L6 from the opening quote to the end of its line', 'invalid character: L1 at the character', 'oversize input: E1 before decoding', 'version header: V1–V4', 'expectations.json: rejected cases give the predicted lexical rule or none', 'expectations.json: E, V and L cases have the exact predicted span']),
 ('FA11', [("      if (isWord(prev, 'end')) continue;", "      if (prev !== undefined && prev.value === 'end') continue;")],
  ['a STRING, comment, NAME or INTEGER never forms a phrase or an exception (LX12, LX13 pattern)', 'expectations-r1.json: LX01–LX14 lexical cases']),
 ('FA12', [("  let col = 1;\n  let sep = true;", "  let col = 1 + skip;\n  let sep = true;")],
  ['CRLF, mixed line endings, BOM and a missing final newline give identical spans', 'every example token: single line, span width equals its scalar count, text reproduces source']),
 ('FA13', [("      if (!sep) return fail('L7', line, col);\n", ""), ("    if (!sep && !afterPunct) return fail('L7', line, col);\n", "")],
  ['separation: L7', 'joined text stays separate STRING and + tokens (P15)', 'comment and string delimiter interactions', 'expectations.json: rejected cases give the predicted lexical rule or none', 'expectations.json: E, V and L cases have the exact predicted span']),
]
def run(tag):
    j = os.path.join(OUT, f'{tag}.json')
    p = subprocess.run(['npm', 'test', '--prefix', L, '--', 'native/lexer', '--json', '--outputFile=' + j], capture_output=True, text=True)
    r = json.load(open(j))
    tr = r['testResults'][0]
    res = {a['title']: a['status'] for a in tr['assertionResults']}
    return r, tr, res, p.stdout + p.stderr
def clean(tag):
    r, tr, res, _ = run(tag)
    ok = r['numTotalTests'] == 61 and r['numPassedTests'] == 61 and r['numRuntimeErrorTestSuites'] == 0
    print(f'{tag}: {r["numPassedTests"]}/{r["numTotalTests"]} passed, runtime errors {r["numRuntimeErrorTestSuites"]} -> {"clean" if ok else "NOT CLEAN"}')
    return ok
assert clean('control-before')
caught = 0
for fid, edits, intended in FAULTS:
    s = ORIG.decode()
    for a, b in edits:
        assert s.count(a) == 1, (fid, 'edit applies', s.count(a))
        s = s.replace(a, b)
    open(F, 'w').write(s)
    try:
        r, tr, res, out = run(fid)
    finally:
        open(F, 'wb').write(ORIG)
    restored = hashlib.sha256(open(F, 'rb').read()).hexdigest() == H0
    ran = r['numTotalTests'] == 61 and r['numRuntimeErrorTestSuites'] == 0 and len(res) == 61
    unknown = [t for t in intended if t not in res]
    missed = [t for t in intended if res.get(t) != 'failed']
    failing = sorted(t for t, st in res.items() if st == 'failed')
    ok = ran and not unknown and not missed and restored
    caught += ok
    print(f'{fid}: {"CAUGHT" if ok else "NOT CAUGHT"}; compiled and ran 61: {ran}; intended {len(intended)} all failed: {not missed}{" missed " + str(missed) if missed else ""}{" unknown " + str(unknown) if unknown else ""}; restored byte-identical: {restored}')
    print(f'   failing ({len(failing)}): ' + ' | '.join(failing))
    if not ran: print(out[-1500:])
assert clean('control-after')
print(f'faults caught {caught}/{len(FAULTS)}')
```

```python av-b1a-differential.py
# Differential observation (not an expectation): AV-A2a r1-gcheck.py lex() versus the AV-B1a lexer.
import sys, os, json
D, OUT = sys.argv[1], sys.argv[2]
sys.argv = ['x', D]
exec(open(os.environ.get('R1_GCHECK', 'r1-gcheck.py')).read())
INS = [b'"', b'\\', b'\r', b'#', b'\xff', b'\t', b'0', b'\xc2\xa0', b'\\u{D800}', b'\\q', b'\xe2\x80\x8b']
res = []
def rule(b):
    try: lex(b); return 'none'
    except Reject as e: return e.rule
for f in sorted(os.listdir(os.path.join(D, 'examples'))):
    if not f.endswith('.ppl'): continue
    b = open(os.path.join(D, 'examples', f), 'rb').read()
    for k in range(len(b) + 1): res.append([f, 'prefix', k, 0, rule(b[:k])])
    lines = b.split(b'\n')
    for k in range(len(lines)): res.append([f, 'delline', k, 0, rule(b'\n'.join(lines[:k] + lines[k+1:]))])
    for k in range(0, len(b), 3):
        for x, ins in enumerate(INS): res.append([f, 'ins', k, x, rule(b[:k] + ins + b[k:])])
json.dump({'ins': [i.decode('latin1') for i in INS], 'cases': res}, open(OUT, 'w'))
print(len(res))
```

```js av-b1a-differential.cjs
const fs = require('fs'), path = require('path');
const { lexNative } = require(process.argv[2] + '/dist/native/lexer.js');
const { ins, cases } = JSON.parse(fs.readFileSync(process.argv[3], 'utf8'));
const INS = ins.map((s) => Buffer.from(s, 'latin1'));
const ex = {}; const tally = {}; let same = 0;
for (const [f, op, k, x, want] of cases) {
  const b = ex[f] || (ex[f] = fs.readFileSync(path.join(process.argv[4], f)));
  let v;
  if (op === 'prefix') v = b.subarray(0, k);
  else if (op === 'delline') { const s = b.toString('latin1').split('\n'); s.splice(k, 1); v = Buffer.from(s.join('\n'), 'latin1'); }
  else v = Buffer.concat([b.subarray(0, k), INS[x], b.subarray(k)]);
  const r = lexNative(v, f);
  const got = r.diagnostics.length ? r.diagnostics[0].code : 'none';
  if (got === want) same++; else { const key = `${want}->${got}`; (tally[key] = tally[key] || []).push(`${f}:${op}:${k}:${x}`); }
}
console.log('inputs', cases.length, 'same rule', same, 'different', cases.length - same);
for (const [k, v] of Object.entries(tally)) console.log(k, v.length, v.slice(0, 3).join(' | '));
```

## Repair 1 (2026-12-22)

Review: `reviews/AV-B1a.md` at `58e36610a2709e104740e7b289a9b0afde6fb727` (verdict `changes-requested`; F1 blocking). Reviewed submission `49bb98e4e03914d6d737a01d22801a8a793c8eb5`. Everything above this heading is the original submission and is kept unchanged. **Provisional on: D-AV-02** (still `proposed`, not approved; this repair approves no syntax).

### R1.1 Preflight and reproduction (before any change)

| Item | Value |
|---|---|
| Branch / pre-claim SHA | `feat/ppl-av-b1a` at `58e36610a2709e104740e7b289a9b0afde6fb727` = `origin/feat/ppl-av-b1a`, clean worktree |
| Tracker at pre-claim | AV-B1a `changes-requested` (history: `in-review → changes-requested — 49bb98e4 F1 mutable reserved words`) |
| Claim commit | `f4b84a46963d06d6bca32c1fae4d18ff13637fec` (`changes-requested → in-progress`), pushed |
| Node / npm | v20.20.0 / 10.8.2. Node 22 and 24 are not installed and installing them is refused by host policy: **not performed** |

Reviewer's reproduction, from `libs/pathway-language` after `npm run build` at the pre-claim SHA:

```
$ node -e "const m = require('./dist/native/lexer'); const b = Buffer.from('language ppl-1\ncapabilities ppl-core-v0\npredicate policy'); console.log(m.lexNative(b, 'f').diagnostics.map(d => d.code)); m.RESERVED_WORDS.delete('policy'); console.log(m.lexNative(b, 'f').diagnostics.map(d => d.code))"
[ 'L8' ]
[]
```

Reproduced exactly. **Equivalent defect found during the audit:** the compiled CommonJS module reads both exported constants through the exports object (`dist/native/lexer.js`: `if (source.length > exports.MAX_SOURCE_BYTES)`, `exports.RESERVED_WORDS.has(t)`), and the export properties are writable (`{ writable: true, enumerable: true, configurable: true }`). So `m.MAX_SOURCE_BYTES = 3` makes the 40-byte header E1, and `m.RESERVED_WORDS = new Set()` disables reserved words, even if the Set itself were immutable. Both are repaired here.

Behavior snapshot taken before the change (for the unchanged-behavior check): `snapshot.cjs` (appendix R1.A) over the nine AV-A2a examples, every byte prefix, every single-line deletion and 13 insertions at every third byte offset: **161,700 inputs, SHA-256 of all results `0081525784e5cbed0fbc9f98a6019228b973a947fb83c66e52e851a3eb48d183`**; first diagnostics: none 53,443; V1 459; V2 198; V3 747; V4 414; L6 15,422; L1 30,906; E2 10,170; L2 9,538; L3 15,401; L7 11,063; L4 8,889; L5 4,862; L8 188.

### R1.2 Planned repair (fixed before lexer.ts changes)

- Recognition uses a **module-private** `Set` that is built once from a frozen word array and never leaves the module.
- `RESERVED_WORDS` stays exported for inspection, as a **frozen array** (`Object.freeze` on an array does disable `push`, `splice`, `length`, index writes and `sort`). Its type changes from `ReadonlySet<string>` to `readonly string[]`; the lexer is not exported from `src/index.ts`, and the only consumer in the repository is this test file, which spreads it.
- The size check and the E1 message use a private constant; `MAX_SOURCE_BYTES` stays exported with the same value.
- Replacing an export (`m.RESERVED_WORDS = …`, `m.MAX_SOURCE_BYTES = …`) therefore changes only what that property shows, never what the lexer does.
- No new export, no configuration, no comparison supplied by a caller.

### R1.3 Expectations (this commit, before lexer.ts changes)

17 new tests in `src/__tests__/native/lexer.test.ts` (61 → 78). All expected values were written by hand; the columns were rechecked with an independent Python column count (17 spans, all agree). Header columns: `language` 1–8, `ppl-1` 10–14, `capabilities` 2:1–12, `ppl-core-v0` 2:14–24.

Consumer inputs and fixed results (file name `test.ppl`; `HEAD` = the two header lines with LF):

| Input | Text | Expected result, every time, in any order |
|---|---|---|
| B | `HEAD` + `predicate policy` (the reviewer's input) | L8 at 3:11–3:16, no tokens |
| D | `HEAD` + `predicate demo` | header tokens, RESERVED `predicate` 3:1–9, NAME `demo` 3:11–14 |
| E | `HEAD` + `state policy` | header tokens, RESERVED `state` 3:1–5, RESERVED `policy` 3:7–12 |
| F | `HEAD` + `state "abc` | L6 at 3:7–3:10 |
| G | `HEAD` + byte FF | E2 at 3:1 |
| BIG | 131,073 spaces | E1 at 1:1 |
| W | `HEAD` + one line `<word> x` per reserved word (94 lines) + 9 ordinary identifiers (`demo Policy POLICY policyx xpolicy p.policy policy-1 end.package x1`), one per line | every reserved word RESERVED at k:1, every `x` NAME, every ordinary identifier NAME; no diagnostic |

Mutation sets (each statement run alone, any exception ignored): DELETE (`delete`, `splice`, `delete inv[i]`, `Set.prototype.delete.call`), ADD (`add`, `push`, index write, `Set.prototype.add.call`), CLEAR (`clear`, `length = 0`, `splice(0)`, `Set.prototype.clear.call`), REPLACE (index overwrite, `sort().reverse()`, `m.RESERVED_WORDS = new Set(['demo'])`, `Object.defineProperty(m, 'RESERVED_WORDS', …)`, `m.MAX_SOURCE_BYTES = 3`), LIMIT_UP (`m.MAX_SOURCE_BYTES = 1e9`), DETACHED (mutate `[...inv]`, `new Set(inv)`, `Array.from(inv)`), ALL = DELETE + ADD + CLEAR + REPLACE.

| # | Test title | Steps (one Node process requiring the freshly compiled `native/lexer.js`) | Prediction on the unrepaired lexer | After repair |
|---|---|---|---|---|
| C1 | `compiled: removing a reserved word does not change recognition` | B, E, DELETE, B, E | **fail** (B gives no L8) | pass |
| C2 | `compiled: adding an ordinary identifier does not change recognition` | D, ADD, D, B | **fail** (D gives L8) | pass |
| C3 | `compiled: clearing the exposed inventory does not change recognition` | E, CLEAR, B, E, D | **fail** | pass |
| C4 | `compiled: replacing or modifying exported values does not change behavior` | B, REPLACE, B, D, E, LIMIT_UP, BIG | **fail** (replaced Set is read) | pass |
| C5 | `compiled: mutating a detached inventory copy does not change recognition` | DETACHED, B, D, E | pass | pass |
| C6 | `compiled: repeated lexing of identical input gives identical results` | B×3, D×3, E×2 | pass | pass |
| C7 | `compiled: interleaved lexing of unrelated inputs gives each its own result` | B D G E F B BIG D E | pass | pass |
| C8 | `compiled: lexing after a failed call is unaffected` | F, B, `lexNative(null)` throws, D, G, E, BIG, B | pass | pass |
| C9 | `compiled: mutation attempts before and after the first call` | ALL, B, D, E; and in a second process B, D, E, ALL, B, D, E | **fail** | pass |
| C10 | `compiled: multiple consumers of one loaded module` | two `require` results (asserted identical): a lexes B, b mutates ALL, a lexes B, b lexes D, a lexes E, a mutates ALL, b lexes B | **fail** | pass |
| C11 | `compiled: every reserved word and representative ordinary identifiers after all mutation attempts` | W, ALL, DETACHED, W | **fail** | pass |
| T1 | `TypeScript import: mutation attempts through RESERVED_WORDS do not change recognition` | `jest.isolateModules` instance of the TS source: B, ALL, then B, D, E, W | **fail** | pass |
| T2 | `RESERVED_WORDS is a frozen array of the 94 words (implementation-specific)` | `Array.isArray`, `Object.isFrozen`, equals the 94 words in order | **fail** (a Set) | pass |
| P1 | `lone CR gives L2, contrasted with CRLF and with an unterminated string` | see R1.5 | pass | pass |
| P2 | `missing separator gives L7 at the first missing separator, before errors inside the glued token` | see R1.5 | pass | pass |
| P3 | `header whitespace: only space and tab separate; NBSP belongs to the word (V2/V4) or breaks the line shape (V1/V3)` | see R1.5 | pass | pass |
| P4 | `raw inclusive spans: comment character, missing header line, incomplete escape, supplementary character, EOF, E1` | see R1.6 | pass | pass |

C1–C11 compile the package with the real `tsconfig.build.json` into a new temporary directory in `beforeAll` (so a stale `dist/` can never make them pass, and a fresh clone needs no prior build); a build failure throws `BUILD FAILED` and fails every C test, which the fault runner treats as "not caught". P1–P4 pin behavior that exists today; they are not expected to fail before the repair.

Predicted package totals after repair: **46 suites, 2,017 tests** (2,000 + 17), all passing; lexer suite 78/78. Predicted behavior snapshot after repair: identical, 161,700 inputs, same SHA-256 (the snapshot prints lex results only, and no recognized word or limit changes).

### R1.4 Fault plan (intended failing tests fixed now)

Each fault edits the repaired `lexer.ts` alone, must pass `tsc --noEmit -p tsconfig.json` (it compiles), must leave the lexer suite running all 78 tests with no suite error and no `BUILD FAILED`, and must make every intended test fail; the file is then restored and checked byte-identical (`git diff --quiet` on the committed file). The exact edit strings are written against the repaired text and recorded in the runner (appendix R1.B, added with the submission); they must implement the descriptions below. The repaired names are `WORDS` (frozen array), `RESERVED` (private Set), `LIMIT` (private constant).

| Fault | Edit | Intended failing tests |
|---|---|---|
| FB1 | original live exported Set restored: `export const RESERVED_WORDS: ReadonlySet<string> = new Set(WORDS)` and lookup `RESERVED_WORDS.has(t)` | C1, C2, C3, C4, C9, C10, C11, T1, T2 |
| FB2 | `Object.freeze` only on the live exported Set (`Object.freeze(new Set(WORDS))`), lookup through it | C1, C2, C3, C4, C9, C10, C11, T1, T2 |
| FB3 | deletion allowed: the private Set is exported with `add` and `clear` overridden to throw, `delete` working | C1, C9, C10, C11, T1, T2 |
| FB4 | addition allowed: the private Set is exported with `delete` and `clear` overridden to throw, `add` working | C2, C9, C10, C11, T1, T2 |
| FB5 | mutable lookup state shared through the exported inventory: `export const RESERVED_WORDS: string[] = [...WORDS]` (not frozen), lookup `RESERVED_WORDS.includes(t)` | C1, C2, C3, C4, C9, C10, C11, T1, T2 |
| FB6 | classification changes after a prior call: a module-level call counter; from the second call on `policy` lexes as NAME | C6, C7, C8 |
| FB7 | lookup reads the exported (frozen) binding: `RESERVED_WORDS.includes(t)` | C4, C9, C10, C11, T1 |
| FB8 | size limit read through the export: `source.length > MAX_SOURCE_BYTES` | C4, C9, C10, C11, T1 |

The 14 original faults FA1–FA13 are rerun with the same intended lists. Two anchors move because the code they edit is renamed by this repair, with the same edit meaning: FA4 `RESERVED_WORDS.has(v)` → `RESERVED.has(v)`; FA6 `source.length > MAX_SOURCE_BYTES` → `source.length > LIMIT` (`>=`). The runner's expected test count changes from 61 to 78.

### R1.5 Precedence contrasts (pinned; AV-A2a provisions)

| Point | AV-A2a provision | Pinned inputs (line 3 after `HEAD` unless stated) → observed raw result |
|---|---|---|
| Lone CR → L2 | § 3 "A lone CR is rejected (L2, L11)"; § 5.2 L2 "CR only as part of CRLF"; § 5.6 "A line ends at LF or CRLF"; grammar `WHITESPACE ::= ( #x20 \| #x9 \| #xA \| #xD#xA )+` | `x␍y` → L2 3:2; `x␍␊y` → NAME x 3:1, NAME y 4:1; `"ab␍` → L2 3:4 (not L6); `"ab␍c"` → L2 3:4; `"ab␍␊` → L6 3:1–3:3; `# c␍` → L2 3:4; header `language ppl-1␍capabilities ppl-core-v0` → V1 1:1–1:39 (the V phase is read first, § 4) |
| Missing separator → L7 at the first one | § 5.2 "The first violation, scanning left to right, is reported"; L7 "Two tokens that are neither punctuation need whitespace or a comment between them. A comment needs whitespace or a line start before its `#`" | `label"x"y` → L7 3:6 (not 3:9); `label"\q"` → L7 3:6 vs `label "\q"` → L4 3:8–3:9; `label"abc` → L7 3:6 vs `label "abc` → L6 3:7–3:10; `a"x"$` → L7 3:2 (not L1 3:5); `x$"y"` → L1 3:2 (the invalid character comes first); `a#b` → L7 3:2 |
| Header whitespace, V1 vs V2 | § 4 V1 "`language`, then spaces or tabs, then a version word (no whitespace), then optional spaces or tabs"; V2 "The version word is `ppl-1`"; V3/V4 likewise; whitespace is § 5.1 / grammar WHITESPACE (space, tab, LF, CRLF), which excludes U+00A0 | `language ppl-1⍽` → V2 1:10–1:15 (word `ppl-1⍽`); `language ⍽ppl-1` → V2 1:10–1:15; `language⍽ppl-1` → V1 1:1–1:14 (no space or tab after `language`); `language ppl-1 ⍽` → V1 1:1–1:16 (a second word); `language ppl-1 x` → V1 1:1–1:16; `capabilities ppl-core-v0⍽` → V4 2:14–2:25; `capabilities⍽ppl-core-v0` → V3 2:1–2:24; tabs around the word → clean. (⍽ = U+00A0) |

All three are rejections either way; no accepted text depends on them. The original § 3 readings 1–3 already state these; R1.5 pins them as tests. No semantic decision is needed and none is raised.

### R1.6 Raw lexer representation (pinned; for AV-A2b)

The raw representation is unchanged by this repair: `span = { file, start: {line, column}, end: {line, column} }`, lines and columns from 1 in Unicode scalar values, **both ends inclusive**, no point flag. `start = end` therefore means either "this one character" or "this position, where no character is"; the code tells which.

| Case | Input | Raw diagnostic | What start = end denotes |
|---|---|---|---|
| Invalid character inside a comment | `HEAD` + `# ` U+200B | L3 3:3–3:3 | the one character (U+200B) |
| Same after a supplementary character | `HEAD` + `# 😀` U+200B | L3 3:4–3:4 | the one character; 😀 is one column |
| Missing header line | `language ppl-1` (no LF) | V3 2:1–2:1 | a position: line 2 does not exist |
| Empty header line | `language ppl-1` LF | V3 2:1–2:1 | a position: line 2 exists and is empty |
| Empty file | (0 bytes) | V1 1:1–1:1 | a position |
| Incomplete escape at EOF | `"\` / `"\u` / `"\u{12` / `"\u{12"` | L4 3:2–3:2 / L5 3:2–3:3 / L5 3:2–3:6 / L5 3:2–3:7 | characters from the backslash to the last one present (or the first that cannot continue) |
| Supplementary character | `"😀" x` / `😀` | STRING 3:1–3:3, NAME x 3:5 / L1 3:1–3:1 | one column per scalar value |
| Unexpected EOF | `"abc` / `"` / header only, no final LF | L6 3:1–3:4 / L6 3:1–3:1 / 4 tokens, no diagnostic | characters; there is no end-of-input token |
| Invalid bytes | `HEAD` + E2 82 / `HEAD` + `ab` FF | E2 3:1–3:1 / E2 3:3–3:3 | a position where the first invalid sequence starts; no decoded character exists |
| E1 oversized source | 131,073 bytes | E1 1:1–1:1 | file level; nothing is decoded |

**Raw versus public.** These are raw inclusive spans. A public representation that converts by "end column + 1" would highlight a non-existent character for V1/V3 on an empty or absent line, E2 and E1. AV-A2b owns the public diagnostic and point representation (review of AV-A2b at `c6298cdc`, F1); this repair adds no point flag and changes no span. **Integration requirement for AV-A2b:** map raw spans by code: E1 → file-level; E2 → zero-width point at the given position; V1/V3 with start = end at column 1 on an empty or absent line → zero-width point; every other code → the inclusive character range as given (for L7 the one character that lacks its separator).

### R1.7 Result (after the expectations commit `2562d924520f2ece2ffc6f2213c9c3dd6eeb0dfd`)

**Pre-repair run of the committed expectations** (lexer.ts still as reviewed): lexer suite 78 tests, 69 passed, 9 failed, exactly the nine predicted in R1.3 (C1, C2, C3, C4, C9, C10, C11, T1, T2); C5–C8 and P1–P4 passed. Failure reasons inspected: C1 and C3 show B with no L8 and `policy` a NAME; C2 shows D with L8; C4, C9, C10 show the replaced limit (E1 at 1:1) and the replaced Set. Full package on the same tree: 46 suites, 2,017 tests, 2,008 passed, 9 failed (the same nine).

**Implementation** (`src/native/lexer.ts`, the only library change):

```ts
const LIMIT = 131072;
export const MAX_SOURCE_BYTES = LIMIT;
const WORDS: readonly string[] = Object.freeze(( … the 94 words, unchanged … ).split(' '));
const RESERVED: ReadonlySet<string> = new Set(WORDS);   // private, built once, never exposed
export const RESERVED_WORDS: readonly string[] = WORDS; // frozen, for inspection
```

and the three readers changed to the private values: `source.length > LIMIT`, the E1 message `${LIMIT}`, `RESERVED.has(t)`. The compiled module now contains `const LIMIT = 131072; exports.MAX_SOURCE_BYTES = LIMIT;`, `exports.RESERVED_WORDS = WORDS;`, `if (source.length > LIMIT)` and `RESERVED.has(t)`; no `exports.` read remains in the lexer body.

**Why consumer mutation cannot affect recognition.** Recognition reads only `RESERVED` and `LIMIT`, which are module-scope bindings that no export, return value or callback ever references, so no caller can obtain them. `RESERVED_WORDS` is a frozen array: `push`, `splice`, `sort`, `length = 0` and index writes throw (`TypeError`) or do nothing; it is not a Set, so `Set.prototype.delete/add/clear.call(inv, …)` throw `TypeError`. Even a caller that replaces the export property (`m.RESERVED_WORDS = …`, `Object.defineProperty`, `m.MAX_SOURCE_BYTES = …`) changes only what that property shows, because the lexer never reads its own exports. The word list itself is shared between the frozen array and the private Set only at construction; the Set is a copy.

**Reviewer's reproduction after the repair** (fresh `npm run build`, from `libs/pathway-language`): the first line prints `[ 'L8' ]`; the second statement `m.RESERVED_WORDS.delete('policy')` now throws `TypeError: m.RESERVED_WORDS.delete is not a function`, so the script stops there. The same script with each mutation wrapped in `try` (`delete`, `Set.prototype.delete.call`, `splice`, each `TypeError`), followed by `m.RESERVED_WORDS = new Set(); m.MAX_SOURCE_BYTES = 3`, prints `[ 'L8' ]` then `[ 'L8' ]`.

**Behavior unchanged.** Snapshot after the repair (R1.A, same 161,700 inputs): SHA-256 `0081525784e5cbed0fbc9f98a6019228b973a947fb83c66e52e851a3eb48d183`, per-case file byte-identical to the one taken before (`cmp`), same first-diagnostic tally. No diagnostic code, span, message, token kind or value changed; the only behavioral change is the determinism repair. The one API change is the type of `RESERVED_WORDS` (`ReadonlySet<string>` → `readonly string[]`, same 94 words in the same order); it is not exported from `src/index.ts`, and the only user, this test file, spreads it.

**Predictions vs observations.** All 17 new tests pass after the repair (78/78) and failed or passed before it exactly as predicted; package 46 suites / 2,017 tests as predicted; snapshot identical as predicted. No discrepancy.

### R1.8 Equivalent-state audit (lexer.ts and span.ts)

| Item | Reachable by a caller? | Can it affect a later call? | Action |
|---|---|---|---|
| `RESERVED_WORDS` (was the live lookup Set) | yes, exported | **was yes** (F1) | now a frozen array; lookup is the private `RESERVED` |
| `MAX_SOURCE_BYTES` (was read as `exports.MAX_SOURCE_BYTES`) | yes, exported, writable property | **was yes** (`m.MAX_SOURCE_BYTES = 3` → E1 on every file) | **repaired**: the check and message read the private `LIMIT` |
| `lexNative` | yes, exported | no: it keeps no state between calls; the lexer never calls itself through `exports` | none. A caller can replace `m.lexNative` on the shared CommonJS module object, which every other user of that object then sees; that is a property of CommonJS module objects, not lexer state, and is outside this slice's scope (reported, not changed) |
| `MESSAGES`, `INTRO`, `INVISIBLE`, character constants, `Failure` | no, module-private | no: read only; never returned (a diagnostic copies the message string) | none |
| Tokens, spans, diagnostics returned | yes | no: built fresh in every call (`pos()` makes new objects; the L8 span objects come from that call's own token list) | none |
| Input bytes | yes | no: only read (original test "input bytes not mutated") | none |
| `span.ts` | types only; compiles to an empty module | no | none |

**Unrelated observation (not repaired):** like any JavaScript code, the lexer uses built-ins (`Set.prototype.has`, `String.fromCodePoint`, array methods). A caller that patches those globals changes every library in the process; that is not exported lexer state and no requirement covers it.

### R1.9 Fault results

Runner `av-b1a-r1-faults.py` (appendix R1.B): each fault edits the repaired `lexer.ts`, must pass `tsc --noEmit -p tsconfig.json`, the lexer suite must run all 78 tests with no suite error and no `BUILD FAILED`, and every intended test must fail; the file is restored and its SHA-256 compared (`8b9c55a703245809eba3e73c68c0a74106ab57ee3a624c0b2cca61580e030d64`, the committed repaired file). Clean control before and after: 78/78.

| Fault | Intended | Observed | Extra failures and why |
|---|---|---|---|
| FA1 off-by-one column | 4 | caught, 65 failed | every exact span |
| FA2 `policy` not reserved | 6 | caught, 25 failed | also T2 (93 words), C1–C11 and T1 (B no longer gives L8), and the other L8 tests |
| FA3 supplementary = 2 columns | 4 | caught, 6 failed | also `unterminated string`, P4 |
| FA4 STRING with reserved value → RESERVED (anchor now `RESERVED.has(v)`) | 3 | caught, 4 failed | also `a STRING, comment, NAME or INTEGER never forms a phrase…` (a quoted phrase word becomes RESERVED) |
| FA5 CR of CRLF counted alone | 3 | caught, 4 failed | also P1 (`x␍␊y`) |
| FA6 `>=` limit (anchor now `LIMIT`) | 6 | caught, exactly 6 | — |
| FA7 overlong accepted | 2 | caught, exactly 2 | — |
| FA8a `\r` accepted | 1 | caught, exactly 1 | — |
| FA8b `\u{…}` up to 8 digits | 1 | caught, exactly 1 | — |
| FA9 L8 never reported | 6 | caught, 19 failed | every test expecting B's L8 |
| FA10 diagnostic duplicated | 6 | caught, 47 failed | every single-diagnostic assertion |
| FA11 `end` exception by value | 2 | caught, exactly 2 | — |
| FA12 BOM occupies a column | 2 | caught, exactly 2 | — |
| FA13 L7 removed | 5 | caught, 6 failed | also P2 |
| FB1 original live exported Set | 9 | caught, exactly the 9 | — |
| FB2 `Object.freeze` on the live Set only | 9 | caught, exactly the 9 | — (freezing a Set leaves `delete`, `add`, `clear` working) |
| FB3 deletion allowed (`add`, `clear` overridden to throw) | 6 | caught, 8 failed | also C2, C3: own-property overrides are bypassed by `Set.prototype.add/clear.call`, which the ADD and CLEAR sets include |
| FB4 addition allowed (`delete`, `clear` overridden) | 6 | caught, 8 failed | also C1, C3, by `Set.prototype.delete/clear.call` |
| FB5 unfrozen exported array is the lookup | 9 | caught, exactly the 9 | — |
| FB6 `policy` becomes NAME after the first call | 3 | caught, 22 failed | every test that lexes `policy` after another call |
| FB7 lookup reads the exported (frozen) binding | 5 | caught, exactly the 5 | — (replacement reaches it, mutation does not) |
| FB8 size check reads the exported binding | 5 | caught, exactly the 5 | — |

**Result: 22/22 caught (14 original + 8 new), every fault type-checks, every file restored byte-identical.** Failure reasons spot-checked: FB6 C6 shows the second B without L8; FB8 C4 shows E1 at 1:1 for B; FB3 C1 shows B without L8; FB7 C4 shows `language` lexed as NAME after `m.RESERVED_WORDS = ['demo']`.

### R1.10 Verification

Node v20.20.0, npm 10.8.2, TypeScript 5.9.3, Jest 29.7.0, Python 3.12.3. From the worktree root, after the repair:

| Command | Result |
|---|---|
| `npm ci --prefix libs/pathway-language --no-audit --no-fund` | 281 packages; `package.json`, `package-lock.json` unchanged (sha256) |
| `npm run typecheck --prefix libs/pathway-language` | exit 0 (3.7 s) |
| `npm run build --prefix libs/pathway-language` | exit 0 (2.2 s) |
| `npm test --prefix libs/pathway-language -- native/lexer` | 1 suite, **78/78** (7.7 s) |
| `npm test --prefix libs/pathway-language -- --ci --json` | **46 suites, 2,017 tests, all passed** (12.0 s); before this repair 46 / 2,000 |
| `node .github/scripts/ppl-test-inventory.cjs` on that JSON | `PPL tests: 2017/2017 passed … 46/46 suites; 46 test files on disk, all executed` |
| fault runner R1.B | 22/22 caught; clean 78/78 before and after |
| behavior snapshot R1.A | 161,700 inputs, identical to before |
| reviewer's reproduction (compiled `dist`) | R1.7 |
| `conformance/explicit-assertion-v0/validate.py` and `--self-test` | exit 0, exit 0 |
| `programs/check.py` | OK: 2 programs, 16 examples, 10 corpus files unchanged |
| `provider-assessment-loop/artifacts/R1/check.js` | OK |
| `.github/scripts/ppl-ci-helpers.test.cjs` | 49/49 |
| `.github/scripts/ppl-audit.cjs` | PASS, no high or critical production advisories |
| `merge-readiness/artifacts/M1/canonical-crosscheck.cjs` | **not run**: it requires Node ≥ 22 (`FAIL: Node 20.20.0 does not satisfy engines.node >=22`); unaffected by this change |
| `bash .github/scripts/ppl-whitespace.sh`, `git diff --check` | PASS, clean |
| `check-pack.py` (default, merge-base with origin/main `6a7be52c`) | PASS |
| `check-pack.py --base e5627e689b7c7fbca57fece2d603156027d18954` (slice claim base) | PASS (7 paths: the 5 original ones plus the review record and its index line) |
| `check-pack.py --base f4b84a46963d06d6bca32c1fae4d18ff13637fec` (repair claim) | PASS |
| Node 22 / Node 24 | **not performed**: only Node 20 is installed; installing another runtime is refused by host policy |

**Scope.** `git diff --name-status 58e36610a2709e104740e7b289a9b0afde6fb727 <submission>`: `TRACKER.md` (M, AV-B1a row and history only), `artifacts/AV-B1a.md` (M, appended), `src/__tests__/native/lexer.test.ts` (M), `src/native/lexer.ts` (M). `span.ts`, `src/index.ts`, the parser, lowering, evaluator, fixtures, corpus, UI, CI, manifests, the grammar, accepted artifacts and review files are unchanged; nothing from the specification branch was merged.

### R1.11 Handoff

- **For AV-A2b:** R1.5 pins the three precedence contrasts; R1.6 lists the raw representation (inclusive ends, no point flag) and the mapping the public model needs (E1 file-level; E2 and V1/V3 on an empty or absent line are positions, not characters). This repair changes no span and adds no point form; if A2b's repair chooses another mapping, the lexer change belongs to a later slice.
- **For B1b/B1c:** `RESERVED_WORDS` is now `readonly string[]` (use `includes`, or better the token `kind`; never re-classify words).
- **Open decision:** D-AV-02 `proposed`, not approved. Provisional on D-AV-02; this slice cannot be accepted before the owner approves it.
- **Next action:** independent re-review of AV-B1a Repair 1.

### Appendix R1.A: behavior snapshot (`snapshot.cjs`)

Run: `node snapshot.cjs libs/pathway-language docs/superpowers/records/pathway-language/authoring-validation/artifacts/AV-A2a/examples <out.txt>` after `npm run build`.

```js av-b1a-r1-snapshot.cjs
// Behavior snapshot of the compiled lexer over the nine AV-A2a examples and derived inputs.
// usage: node snapshot.cjs <package dir> <examples dir> <out.txt>
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const { lexNative } = require(path.resolve(process.argv[2], 'dist/native/lexer.js'));
const ex = process.argv[3];
const INS = ['"', '\\', '\r', '#', '\xff', '\t', '0', '\u00a0', '\\u{D800}', '\\q', '\u200b', '\u{1F600}', ' '].map((s) =>
  s === '\xff' ? Buffer.from([0xff]) : Buffer.from(s, 'utf8'));
const H = crypto.createHash('sha256'); const lines = []; const tally = {}; let n = 0;
for (const f of fs.readdirSync(ex).filter((f) => f.endsWith('.ppl')).sort()) {
  const b = fs.readFileSync(path.join(ex, f));
  const rec = (op, k, x, v) => { const r = lexNative(v, f); const j = JSON.stringify(r); H.update(j); n++; const c = r.diagnostics.length ? r.diagnostics[0].code : 'none'; tally[c] = (tally[c] || 0) + 1; lines.push(`${f} ${op} ${k} ${x} ${c} ${crypto.createHash('sha256').update(j).digest('hex').slice(0, 16)}`); };
  rec('full', 0, 0, b);
  for (let k = 0; k <= b.length; k++) rec('prefix', k, 0, b.subarray(0, k));
  const ls = b.toString('latin1').split('\n');
  for (let k = 0; k < ls.length; k++) { const s = ls.slice(); s.splice(k, 1); rec('delline', k, 0, Buffer.from(s.join('\n'), 'latin1')); }
  for (let k = 0; k < b.length; k += 3) INS.forEach((ins, x) => rec('ins', k, x, Buffer.concat([b.subarray(0, k), ins, b.subarray(k)])));
}
fs.writeFileSync(process.argv[4], lines.join('\n') + '\n');
console.log('inputs', n, 'sha256 of all results', H.digest('hex'));
console.log(JSON.stringify(tally));
```

### Appendix R1.B: fault runner (`faults-r1.py`)

Run from the worktree root: `python3 av-b1a-r1-faults.py libs/pathway-language <empty dir>`.

```python av-b1a-r1-faults.py
"""AV-B1a Repair 1 fault runner. Each fault edits src/native/lexer.ts in place (every edit must apply exactly
once), must type-check (tsc --noEmit -p tsconfig.json), and then the lexer suite runs with --json. A fault is
caught only if it type-checks, the suite ran all 78 tests with no suite error, no failure message contains
BUILD FAILED (the compiled-module tests built the faulty source), and every intended test failed. The file is
restored byte-identically (sha256) and a clean run is made before the first and after the last fault.
usage: python3 faults-r1.py libs/pathway-language <empty dir>"""
import hashlib, json, os, subprocess, sys
L = sys.argv[1]; OUT = sys.argv[2]; N = 78
F = os.path.join(L, 'src/native/lexer.ts')
ORIG = open(F, 'rb').read(); H0 = hashlib.sha256(ORIG).hexdigest()
TSC = os.path.join(L, 'node_modules/typescript/bin/tsc')
C = {i: t for i, t in enumerate([None,
 'compiled: removing a reserved word does not change recognition',
 'compiled: adding an ordinary identifier does not change recognition',
 'compiled: clearing the exposed inventory does not change recognition',
 'compiled: replacing or modifying exported values does not change behavior',
 'compiled: mutating a detached inventory copy does not change recognition',
 'compiled: repeated lexing of identical input gives identical results',
 'compiled: interleaved lexing of unrelated inputs gives each its own result',
 'compiled: lexing after a failed call is unaffected',
 'compiled: mutation attempts before and after the first call',
 'compiled: multiple consumers of one loaded module',
 'compiled: every reserved word and representative ordinary identifiers after all mutation attempts'])}
T1 = 'TypeScript import: mutation attempts through RESERVED_WORDS do not change recognition'
T2 = 'RESERVED_WORDS is a frozen array of the 94 words (implementation-specific)'
A = ("const RESERVED: ReadonlySet<string> = new Set(WORDS);\n"
     "/** AV-A2a §5.4: the 94 reserved words (the lower-case words of grammar.ebnf SYNTAX), for inspection; frozen. */\n"
     "export const RESERVED_WORDS: readonly string[] = WORDS;")
LK = "push(RESERVED.has(t) ? 'RESERVED' : 'NAME'"
LEX = "export function lexNative(source: Uint8Array, file: string): LexResult {\n"
FAULTS = [
 # ---- original 14 (AV-B1a §4.1 / §11), FA4 and FA6 anchors renamed by Repair 1
 ('FA1', [("const pos = (line: number, column: number): Position => ({ line, column });", "const pos = (line: number, column: number): Position => ({ line, column: column + 1 });")],
  ['MIND: every token with exact kind, value and span', 'expectations.json: E, V and L cases have the exact predicted span', 'example A: hand-derived tokens and spans', 'every example token: single line, span width equals its scalar count, text reproduces source']),
 ('FA2', [("patient policy predicate", "patient predicate")],
  ['RESERVED_WORDS is exactly the 94 words of AV-A2a §5.4', 'RESERVED_WORDS equals the lower-case words of grammar.ebnf SYNTAX', 'every reserved word lexes as RESERVED, and its capitalized form as NAME', 'a reserved word after each name-introducing phrase is L8 at the reserved word', 'reserved word used as identifier: L8 at the word', 'token kinds equal the independent prediction']),
 ('FA3', [("        if (!visible(d)) return fail('L3', line, cc);\n        value.push(d);\n        j++;\n        cc++;", "        if (!visible(d)) return fail('L3', line, cc);\n        value.push(d);\n        j++;\n        cc += d > 0xffff ? 2 : 1;")],
  ['supplementary characters occupy one column each', 'escaped versus literal characters: span covers the written escape', 'invalid UTF-8 forms', 'raw invisible characters in strings and comments: L3']),
 ('FA4', [("      push('STRING', i, j, col, cc - 1, text(value, 0, value.length));", "      const v = text(value, 0, value.length);\n      push(RESERVED.has(v) ? 'RESERVED' : 'STRING', i, j, col, cc - 1, v);")],
  ['quoted reserved words and phrases stay STRING tokens (Repair 1 F1)', 'expectations-r1.json: LX01–LX14 lexical cases', 'expectations-r1.json: string sweep 1,428 cases stay STRING without diagnostics']),
 ('FA5', [("      i += 2;\n      line++;", "      i += 1;\n      line++;")],
  ['CRLF, mixed line endings, BOM and a missing final newline give identical spans', 'every example token: single line, span width equals its scalar count, text reproduces source', 'repeated whitespace and line endings']),
 ('FA6', [("if (source.length > LIMIT)", "if (source.length >= LIMIT)")],
  ['size: limit minus one, exactly the limit, limit plus one', 'size counts bytes including the BOM, not characters or UTF-16 units', 'multibyte characters around the size boundary', 'expectations.json: accepted P-cases lex without diagnostics, same tokens as their base where stated', 'expectations-r1.json: W01–W21 wide and deep inputs', '18,000 operands at exactly the limit (W19): 36,020 tokens']),
 ('FA7', [("if (cp < min || cp > 0x10ffff", "if (cp > 0x10ffff")],
  ['invalid UTF-8 forms', 'invalid UTF-8: E2 at the first byte of the first invalid sequence']),
 ('FA8a', [("else if (e === 0x74) value.push(TAB);", "else if (e === 0x74) value.push(TAB);\n          else if (e === 0x72) value.push(CR);")],
  ['invalid escapes: L4']),
 ('FA8b', [("digits >= 1 && digits <= 6", "digits >= 1 && digits <= 8")],
  ['incomplete and invalid \\u escapes: L5']),
 ('FA9', [("      return new Failure('L8', t.span.start, t.span.end);", "      continue;")],
  ['a reserved word after each name-introducing phrase is L8 at the reserved word', 'reserved word used as identifier: L8 at the word', 'a STRING, comment, NAME or INTEGER never forms a phrase or an exception (LX12, LX13 pattern)', 'expectations.json: rejected cases give the predicted lexical rule or none', 'expectations-r1.json: LX01–LX14 lexical cases', 'expectations-r1.json: name sweep 940 cases, L8 at the reserved word except undecided cites']),
 ('FA10', [("return { tokens: [], diagnostics: [diagnostic] };", "return { tokens: [], diagnostics: [diagnostic, diagnostic] };")],
  ['unterminated string: L6 from the opening quote to the end of its line', 'invalid character: L1 at the character', 'oversize input: E1 before decoding', 'version header: V1–V4', 'expectations.json: rejected cases give the predicted lexical rule or none', 'expectations.json: E, V and L cases have the exact predicted span']),
 ('FA11', [("      if (isWord(prev, 'end')) continue;", "      if (prev !== undefined && prev.value === 'end') continue;")],
  ['a STRING, comment, NAME or INTEGER never forms a phrase or an exception (LX12, LX13 pattern)', 'expectations-r1.json: LX01–LX14 lexical cases']),
 ('FA12', [("  let col = 1;\n  let sep = true;", "  let col = 1 + skip;\n  let sep = true;")],
  ['CRLF, mixed line endings, BOM and a missing final newline give identical spans', 'every example token: single line, span width equals its scalar count, text reproduces source']),
 ('FA13', [("      if (!sep) return fail('L7', line, col);\n", ""), ("    if (!sep && !afterPunct) return fail('L7', line, col);\n", "")],
  ['separation: L7', 'joined text stays separate STRING and + tokens (P15)', 'comment and string delimiter interactions', 'expectations.json: rejected cases give the predicted lexical rule or none', 'expectations.json: E, V and L cases have the exact predicted span']),
 # ---- Repair 1 faults (AV-B1a.md R1.4)
 ('FB1', [(A, "export const RESERVED_WORDS: ReadonlySet<string> = new Set(WORDS);"), (LK, "push(RESERVED_WORDS.has(t) ? 'RESERVED' : 'NAME'")],
  [C[1], C[2], C[3], C[4], C[9], C[10], C[11], T1, T2]),
 ('FB2', [(A, "export const RESERVED_WORDS: ReadonlySet<string> = Object.freeze(new Set(WORDS));"), (LK, "push(RESERVED_WORDS.has(t) ? 'RESERVED' : 'NAME'")],
  [C[1], C[2], C[3], C[4], C[9], C[10], C[11], T1, T2]),
 ('FB3', [(A, "const RESERVED = new Set(WORDS);\nObject.assign(RESERVED, { add() { throw new TypeError('read-only'); }, clear() { throw new TypeError('read-only'); } });\nexport const RESERVED_WORDS: ReadonlySet<string> = RESERVED;")],
  [C[1], C[9], C[10], C[11], T1, T2]),
 ('FB4', [(A, "const RESERVED = new Set(WORDS);\nObject.assign(RESERVED, { delete() { throw new TypeError('read-only'); }, clear() { throw new TypeError('read-only'); } });\nexport const RESERVED_WORDS: ReadonlySet<string> = RESERVED;")],
  [C[2], C[9], C[10], C[11], T1, T2]),
 ('FB5', [(A, "export const RESERVED_WORDS: string[] = [...WORDS];"), (LK, "push(RESERVED_WORDS.includes(t) ? 'RESERVED' : 'NAME'")],
  [C[1], C[2], C[3], C[4], C[9], C[10], C[11], T1, T2]),
 ('FB6', [(LK, "push(RESERVED.has(t) && !(calls > 1 && t === 'policy') ? 'RESERVED' : 'NAME'"), (LEX, "let calls = 0;\n" + LEX + "  calls++;\n")],
  [C[6], C[7], C[8]]),
 ('FB7', [(LK, "push(RESERVED_WORDS.includes(t) ? 'RESERVED' : 'NAME'")],
  [C[4], C[9], C[10], C[11], T1]),
 ('FB8', [("if (source.length > LIMIT)", "if (source.length > MAX_SOURCE_BYTES)")],
  [C[4], C[9], C[10], C[11], T1]),
]
ONLY = sys.argv[3].split(',') if len(sys.argv) > 3 else None
def run(tag):
    j = os.path.join(OUT, f'{tag}.json')
    p = subprocess.run(['npm', 'test', '--prefix', L, '--', 'native/lexer', '--json', '--outputFile=' + j], capture_output=True, text=True)
    r = json.load(open(j))
    tr = r['testResults'][0]
    res = {a['title']: a['status'] for a in tr['assertionResults']}
    build_failed = any('BUILD FAILED' in m for a in tr['assertionResults'] for m in a['failureMessages'])
    return r, res, build_failed, p.stdout + p.stderr
def clean(tag):
    r, res, bf, _ = run(tag)
    ok = r['numTotalTests'] == N and r['numPassedTests'] == N and r['numRuntimeErrorTestSuites'] == 0 and not bf
    print(f'{tag}: {r["numPassedTests"]}/{r["numTotalTests"]} passed, suite errors {r["numRuntimeErrorTestSuites"]} -> {"clean" if ok else "NOT CLEAN"}', flush=True)
    return ok
assert clean('control-before')
caught = 0; total = 0
for fid, edits, intended in FAULTS:
    if ONLY and fid not in ONLY: continue
    total += 1
    s = ORIG.decode()
    for a, b in edits:
        assert s.count(a) == 1, (fid, 'edit applies', s.count(a))
        s = s.replace(a, b)
    open(F, 'w').write(s)
    try:
        tc = subprocess.run(['node', TSC, '--noEmit', '-p', os.path.join(L, 'tsconfig.json')], capture_output=True, text=True)
        r, res, bf, out = run(fid)
    finally:
        open(F, 'wb').write(ORIG)
    restored = hashlib.sha256(open(F, 'rb').read()).hexdigest() == H0
    compiled = tc.returncode == 0
    ran = r['numTotalTests'] == N and r['numRuntimeErrorTestSuites'] == 0 and len(res) == N and not bf
    unknown = [t for t in intended if t not in res]
    missed = [t for t in intended if res.get(t) != 'failed']
    failing = sorted(t for t, st in res.items() if st == 'failed')
    ok = compiled and ran and not unknown and not missed and restored
    caught += ok
    print(f'{fid}: {"CAUGHT" if ok else "NOT CAUGHT"}; type-checks: {compiled}; ran {N}, built: {ran}; intended {len(intended)} all failed: {not missed}{" missed " + str(missed) if missed else ""}{" unknown " + str(unknown) if unknown else ""}; restored byte-identical: {restored}', flush=True)
    print(f'   failing ({len(failing)}): ' + ' | '.join(failing), flush=True)
    if not compiled: print(tc.stdout[-1500:])
    if not ran: print(out[-1500:])
assert clean('control-after')
print(f'faults caught {caught}/{total}')
```
