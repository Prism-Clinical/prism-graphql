# AV-B1a — Lexer and source positions

Executor: Claude Opus 5.5 implementation session, 2026-12-21, worktree features/feat-ppl-av-b1a (not the reviewer)
Status: in-progress (expectations committed; no lexer code exists yet)
Branch: feat/ppl-av-b1a
Base commit: e5627e689b7c7fbca57fece2d603156027d18954
Claim commit: 4db4a683feca3959c46b29d6d4d68b1c06c2a011
Expectations commit: this commit (cited by SHA in the submission section once it exists)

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

## 4. Expectations (this commit, before any lexer code)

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
