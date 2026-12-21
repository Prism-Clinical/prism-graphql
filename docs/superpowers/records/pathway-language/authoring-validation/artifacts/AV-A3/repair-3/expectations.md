# AV-A3 Repair 3: expectations before the repair

Committed before `check-formats.py` was changed and before any repaired check ran. Re-review `50d708c3d4b0bc5ebcd1f57f439513e00a6f8fdd` (Re-review 2, R3 and R4); pre-claim `50d708c3d4b0bc5ebcd1f57f439513e00a6f8fdd`; claim `58b39464aa383729a66ac13a297ccccce5c92ca0`. These predictions stay as written. Differences found later are reported in [AV-A3.md § Repair 3](../../AV-A3.md), not here.

## 1. Reproduction on the unchanged Repair 2 submission (already observed)

Python 3.12.3, git 2.43.0, Node v20.20.0. The checker in this worktree is byte-identical to `43f639a77f73117eb3a7172a8b0fc4e3b4d60e95`.

The reviewer's shared reproduction, as written, with real temporary repositories, the Repair 1 builders, the unchanged worked disclosure and facilitator record (`check-repair-3.py reviewer --submitted` runs the same code and prints an exception instead of stopping):

| Package ID written by `json.dumps` | `package_id` | Independence |
|---|---|---|
| `42` (JSON number) | `'42'` | `verified`, no reason |
| `1.75` (JSON number) | `'1.75'` | `verified`, no reason |
| `"demo"` | `'demo'` | `verified` |
| `"42"` | `'42'` | `verified` |
| `"\ud800"` (ASCII escape) | `'\ud800'` | `UnicodeEncodeError` in `scan` (`needles = [i.encode() for i in ids]`), not caught |

Each run reaches the structural history check (`structural`, `in_document`: chain valid), `check_history` (fingerprint of the committed bytes equals the entry's, `H-GIT` checks pass, commit reachable), `ordering` (lock commit strictly before Q₀'s, program identification, the full-history blob scan) and `independence`. For the surrogate the exception is raised inside the scan, after identification.

Node and the compiler, checked directly (`libs/pathway-language/dist`, `experimentalCompile`, program 1 with only `package.id` changed, read as text and `JSON.parse`d):

- `JSON.parse` keeps types: `42`, `0`, `-12`, `1.75`, `1e3`, `-1e-3` and a 60-digit integer are `number`; `true`/`false` `boolean`; `null`, arrays and objects `object`; quoted forms `string`.
- The compiler refuses every non-string package ID with `SOURCE_INVALID` at `/package/id` ("package id must be a non-blank string"). It compiles `"42"`, `"0"`, `"-12"`, `"1.75"`, `"1e3"`, `"true"`.
- It also compiles every unpaired-surrogate ID (`"\ud800"`, `"\udc00"`, two highs, two lows, reversed pair, prefix + high, low + suffix, pair + high). `JSON.parse` keeps the unpaired code units; it substitutes nothing. So the evidence helper's refusal of these IDs is the helper's limit, not the compiler's.
- `"\u001f"` and `"\u001c"` compile (not JavaScript `White_Space`). Python's `str.isspace` counts U+001C–U+001F as space, so the helper calls these IDs blank: a narrower identity than the compiler's (found in the audit, section 2.4). `""`, `" "` and `"\u0085"` are refused by both.

Root causes. **R3:** `decoded` passes `parse_int=str, parse_float=str` to `json.loads` (added in Repair 2 so a very long number needs no conversion). A JSON number then becomes a Python `str` indistinguishable from a JSON string, and `package_id` accepts it as the compiler's `identifier`. **R4:** `package_id` returns any decoded string. A JSON escape can decode to an unpaired surrogate; `scan` then UTF-8-encodes the IDs for its pre-filter and raises.

Further consumers found while auditing (all observed on the unchanged checker, rows in `matrix.json`, column `submitted`):

- historical classification compares decoded strings, so an earlier program whose ID is the JSON number `42`, `1.75`, `1e3` or a 5,000-digit number is read as a program of the string ID (T51–T57, T61, T63 give `PROGRAM-BEFORE-LOCK`), and an earlier package object with number `42` is `unresolved` (T64);
- the text fallback `names` decodes escapes with `.decode("utf-16", "replace")`, so an escaped unpaired surrogate in unreadable text becomes U+FFFD and matches an ID that really contains U+FFFD (U40: `UNRESOLVED-CONTENT`);
- the pre-filter skips a file that is not valid UTF-8 and contains neither the ID's bytes nor a backslash. The fallback decodes such a file with replacement, as Node's `readFileSync(…, 'utf8')` does, so the file reads as the ID when the ID holds a real U+FFFD, but it is never classified (U42 `verified`);
- whitespace as above (A05, A06, A11 `Q0-NOT-PROGRAM`).

## 2. Rules to be implemented

### 2.1 R3: JSON numbers stay numbers

`decoded` keeps every JSON number as a `Number` object holding its token text (`parse_int=Number, parse_float=Number`). It is not a `str`, is never converted to `int` or `float`, never equals a string and compares equal to nothing else, so any length works and nothing is compared as a float. `true`, `false` and `null` stay Python `True`, `False`, `None`. Duplicate member names, NaN and Infinity and malformed JSON still give `NOT_JSON`. No consumer tests whether a string "looks numeric": the distinction is the JSON type.

Consumers: `package_id` accepts only a `str` (a `Number` gives `None`, as every other non-string); `classify` already requires `isinstance(p.get("id"), str)` and compares with `in ids`, so a numeric ID never matches a string ID and is unrelated, not unresolved (T51–T58, T61, T63, T64, T66). Fingerprints (`strict`, `canonical`, `digest_bytes`) and `check_binding` do not use `decoded` and do not change.

Unchanged, and a reviewer judgment: the **text fallback** for unreadable files (`names`) does not know JSON types. Unquoted `"id": 42` in unreadable text names the ID `"42"` (T67), as unquoted `id: plan` does for YAML-like text. It gives `UNRESOLVED-CONTENT`, never `program`, so it can only withhold `verified`.

### 2.2 R4: identities that cannot be searched for

`package_id` returns the string only if it is Unicode text: no code point D800–DBFF and none DC00–DFFF (Python's `json` joins an escaped pair into one character, so any surrogate left is unpaired). Otherwise it returns the sentinel `UNSEARCHABLE`. The check runs inside `package_id`, before the ID can reach `ids`, the `SEEN` cache key, the pre-filter's `.encode()` or the scan.

`ordering` gives a program event whose ID is `UNSEARCHABLE` the new reason **`PACKAGE-ID-UNSEARCHABLE`** (status `unverified`, no original credit) and does not search for it. Other recorded IDs are still searched. It is not `Q0-NOT-PROGRAM` or `NOT-A-PROGRAM`: the compiler accepts these IDs, and the reason says only that the helper cannot search the history for them. Nothing is replaced, deleted or normalized.

The text fallback decodes JSON escapes with `surrogatepass` in both directions: a valid escaped pair becomes its character, an unpaired one stays unpaired and cannot match a real U+FFFD (U39, U40). Raw bytes that are not valid UTF-8 are still decoded with replacement, because that is what the PPL runner does; such a file may therefore read as an ID containing a real U+FFFD, and is `unresolved` (U42). The pre-filter also classifies a blob that is not valid UTF-8 whenever a searched ID contains U+FFFD (otherwise unchanged).

Diagnostics: reasons are ASCII codes; the harness prints titles and IDs with `ascii()` or backslash escapes; `earlier` carries git paths already decoded with replacement. No error path encodes an ID.

### 2.3 Boundary between the helper and the compiler

| Package ID | Compiler | Helper | Reason |
|---|---|---|---|
| non-string (number, boolean, null, array, object) | refuses | not a program | `Q0-NOT-PROGRAM` / `NOT-A-PROGRAM` (both refuse) |
| blank under `White_Space`, or empty | refuses | not a program | same |
| string with an unpaired surrogate | compiles | `UNSEARCHABLE` | `PACKAGE-ID-UNSEARCHABLE` (helper limit) |
| file with duplicate member names | compiles (last wins) | not proof (Repair 2 policy, kept) | `Q0-NOT-PROGRAM` / `NOT-A-PROGRAM`, meaning "not accepted as proof" |
| file that is not valid UTF-8 | compiles what `readFileSync` substitutes | not a program | same (Repair 2 supported form, kept) |
| any other string | compiles | the exact decoded string | — |

### 2.4 Audit: identity criteria against the compiler

The compiler's `identifier` is `typeof v === 'string' && /\P{White_Space}/u.test(v)`. The helper will use JavaScript's `White_Space` set exactly (`WHITE_SPACE`, 25 code points: U+0009–000D, 0020, 0085, 00A0, 1680, 2000–200A, 2028, 2029, 202F, 205F, 3000), not `str.isspace` (which adds U+001C–U+001F). Empty and all-blank IDs stay refused. Case, escaped control characters (U+0000, line feed), U+200B, supplementary characters and every other character are kept; composed and decomposed forms are different identities; equivalent escape spellings are the same identity. Duplicate names keep the Repair 2 policy. Out of scope and not changed: general compiler validation, native PPL.

## 3. Predictions

[matrix.json](matrix.json), 106 rows: 55 JSON-type rows (T: 23 at Q₀, 13 later revisions, 19 earlier files including nested, header-less, data and unreadable files), 39 Unicode rows (U: 17 at Q₀, 7 later revisions, 15 historical searches), 12 audit rows (A). Each row gives the raw JSON token(s), the position, the decoded JSON type, the compiler's verdict, the helper's `package_id` kind, the classification of the earlier file, structural and history validity, the complete set of reasons, original credit (every baseline item only when `verified`), positive or negative control, and the observed Repair 2 result (`submitted`). `check-repair-3.py matrix` must give 106/106; `matrix --submitted` gives 106/106 as recorded (observed).

Original prediction eligibility: no row changes the baseline, revisions or the binding. Each row's credit follows its status: 17/17 if `verified`, else 0/17.

`reviewer` (the shared reproduction) must print after the repair:

```
42 None ('unverified', ['Q0-NOT-PROGRAM'])
1.75 None ('unverified', ['Q0-NOT-PROGRAM'])
'demo' 'demo' ('verified', [])
'42' '42' ('verified', [])
'\ud800' UNSEARCHABLE ('unverified', ['PACKAGE-ID-UNSEARCHABLE'])
```

`differential` must print: 95 distinct program samples; 93 agree with Node (same JSON type, `package_id` is `None` exactly when the compiler refuses `/package/id`, identical UTF-16 code units, `UNSEARCHABLE` exactly when Node's ID has an unpaired surrogate); 2 differ by design (A10 duplicate names, U42 invalid UTF-8); 0 other. The compiler's verdict equals the `compiler` column on all 72 rows that have one. `WHITE_SPACE` equals JavaScript's 25 `White_Space` code points; `isspace` differs at U+001C–U+001F.

### 3.1 Faults

Each alone, in memory, on a copy of the repaired source; each mutation must apply exactly once (asserted). Exact texts and the complete intended rows are in `FAULTS` of [check-repair-3.py](check-repair-3.py). A row counts only if its observed result is exactly the intended one; a crash counts only where the intended result is the crash itself (the original R4 defect).

| Fault | Intended rows and result |
|---|---|
| `parse_int=str` restored | T01–T03, T07, T31, T32, T35 `verified`; T51–T53, T57, T61, T69 `PROGRAM-BEFORE-LOCK Q0-NOT-FIRST`; T64 `UNRESOLVED-CONTENT` |
| `parse_float=str` restored | T04–T06, T33, T34 `verified`; T54–T56, T63 `PROGRAM-BEFORE-LOCK Q0-NOT-FIRST` |
| numeric IDs accepted as strings (token used as the ID) | T01–T07, T31–T35 `verified`; T69 `PROGRAM-BEFORE-LOCK Q0-NOT-FIRST` |
| numeric-looking string IDs rejected | T15–T20, T59 `Q0-NOT-PROGRAM`; T40–T43 `NOT-A-PROGRAM` |
| representability check skipped | U01–U08, U21–U24, U43 `crash (UnicodeEncodeError)` |
| unpaired high surrogate allowed | U01, U03, U06, U08, U21, U24, U43 crash (U05 still caught by its low surrogate) |
| unpaired low surrogate allowed | U02, U04, U07, U22 crash |
| malformed identity replaced with U+FFFD | U01–U08, U21–U24 `verified`; U43 `PROGRAM-BEFORE-LOCK Q0-NOT-FIRST` |
| supplementary characters rejected | U11–U13, U25, U26, U31–U33 `PACKAGE-ID-UNSEARCHABLE` |
| NFC normalization of IDs | U37 `PROGRAM-BEFORE-LOCK Q0-NOT-FIRST` |
| later revision identity skipped | T31–T39, U21–U24 `verified` |
| unsearchable identity not reported (incomplete search verified) | U01–U08, U21–U24, U43 `verified` |
| Python whitespace restored | A05, A06, A11 `Q0-NOT-PROGRAM` |
| lossy escape decoding in the text fallback | U40 `UNRESOLVED-CONTENT` |
| invalid UTF-8 skipped by the pre-filter | U42 `verified` |

Then the unchanged repaired checker must pass all 106 rows again.

Masking check: the pre-filter classifies only blobs with an ID's bytes, a backslash, NUL, a UTF-16 byte-order mark, or (new) invalid UTF-8 when an ID has U+FFFD. Every intended historical row above holds the ID's bytes or a backslash, except U42, which has its own fault. Rows where a fault is expected not to show (for example U05 under "high allowed", T64–T68 under "numeric accepted") are stated so here.

### 3.2 Earlier evidence must not change

`check-formats.py check` 124/124, `check --stage-1` 70/70, `cross` 103/103 with the 1,439-document sweep; `repair-1/check-repair.py matrix` 56/56 and `faults` 10/10 with a clean run; `repair-2/check-repair-2.py matrix` 66/66 (64 predicted, E03 and G04 as recorded), `matrix --submitted` 66/66, `git-failures` no run `verified` (the count depends on the refs of the checkout), `identity` 26 samples (25 equal, 1 by design), `faults` 11/11 and clean; all six `probe-outcomes.cjs` modes as before. No Repair 2 row has a numeric, surrogate, U+FFFD or U+001C–U+001F package ID, so none should change. Every file under `worked/`, `outcomes/`, `invalid/`, `repair-1/`, `repair-2/`, plus `examples.json`, `schemas.json`, `expectations.md` and `probe-outcomes.cjs`, stays byte-identical.
