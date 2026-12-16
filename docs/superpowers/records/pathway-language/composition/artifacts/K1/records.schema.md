# K1 record schema (`k1-records/2`)

Format of `records/<source>.json`, one file per care-plan source. Meaning of every field: [PROTOCOL.md](PROTOCOL.md) (r2). Mechanical validation: [check-records.py](check-records.py). Corpus classification used by the checker: [corpus-classification.json](corpus-classification.json) (`k1-classification/1`, unchanged).

**General rules (all objects).**
- Unknown fields are errors (`E-FIELD`), so a misspelled field never passes silently.
- A missing required field is `E-FIELD`.
- A present field with JSON `null` is `E-TYPE`; the only exception is `modalityCue`, which is required and may be `null`. Omit an optional field rather than setting it to null.
- Integers exclude booleans (`true` is not a line number).
- Strings that must be non-blank are rejected when empty or whitespace-only.
- Types are checked before any value is hashed, iterated, compared, indexed or used across records.
- A record with a shape error (`E-TYPE`, `E-FIELD`) is reported and kept out of pattern derivation, so no derivation runs on malformed data.

**Changes from `k1-records/1` (K1a repair):**
- new document field `groups`;
- record fields `ambiguity` → `ambiguities` (a list, with `kind` and reading objects);
- new record fields `modalitySource` and `readingDependentPatterns`;
- condition excerpts no longer count as cue evidence;
- new exclusion reason `guideline-history`;
- nested citations are exactly `{lines, excerpt}`;
- new code `E-CUECOND`.

## 1. Document

| Field | Type | Rule |
|---|---|---|
| `schema` | string | `"k1-records/2"` |
| `protocol` | string | protocol revision applied, e.g. `"PROTOCOL.md r2"` |
| `idPrefix` | string | upper-case identifier used by every record and group id (e.g. `GBS`) |
| `source` | object | `{file, sha256}`: a manifest file classified `care-plan source`; `sha256` equals the manifest value and the actual file hash |
| `coverage` | list | segments partitioning lines 1..N in order (§2) |
| `groups` | list | group declarations (§3); may be empty |
| `requirements` | non-empty list | records in source order (§4) |

## 2. Coverage segment

| Field | Type | Rule |
|---|---|---|
| `lines` | `[first, last]` | 1-based inclusive; segments are consecutive, no gap or overlap, last segment ends at N |
| `disposition` | `"analyzed"` \| `"excluded"` | an analyzed segment contains the start line of at least one record |
| `reason` | string | excluded only: `title-metadata`, `background`, `rationale-evidence`, `evidence-grading`, `terminology-reference`, `reference-list`, `comparative-context`, `guideline-history` |
| `note` | string | excluded only, non-blank |

## 3. Group declaration

| Field | Type | Rule |
|---|---|---|
| `id` | string | `<idPrefix>-Gnn`, unique |
| `shared` | list of citations | conditions governing the whole split construct (PROTOCOL §5.1); every member except an omission record has a condition with exactly this citation (lines and normalized excerpt), and it is referenced by every reading; may be empty |
| `note` | string | optional, non-blank |

A record's `group` must name a declared group. Each declared group has two or more members, and the members' citations form one contiguous block apart from lines in excluded coverage.

## 4. Record

| Field | Type | Req. | Rule |
|---|---|---|---|
| `id` | string | yes | `<idPrefix>-Rnnn`, unique, increasing in file order (gaps allowed: retired ids are not reused) |
| `section` | `{line, heading}` | yes | `line` integer; `heading` string equal to line `line` (whitespace-normalized); `line` ≤ the record's first cited line |
| `source` | `{file, sha256, lines, excerpt}` | yes | file and hash equal the document source; citation rules §7; every cited line lies in an analyzed segment |
| `statement` | string | yes | non-blank neutral restatement (PROTOCOL §2) |
| `modality` | enum | yes | `required`, `recommended`, `permitted`, `discouraged`, `prohibited`, `not-required`, `definitional`, `instructed`, `descriptive`, `unspecified` |
| `modalityCue` | string \| null | yes | source words setting the modality; occurs (whole words, case-insensitive) in the record excerpt or the `modalitySource` excerpt; `null` exactly for `instructed`, `descriptive`, `unspecified` |
| `modalitySource` | citation | no | verified citation of the heading/lead-in carrying the cue (PROTOCOL §4); only with a non-null cue; never used in logic or derivation |
| `provenance` | enum | yes | one of the five SPEC §6 classes; K1 records use only `explicit`, `interpretation`, `unstated-clinical`; `unspecified` modality ⇔ `unstated-clinical` |
| `conditions` | list | yes | §5; may be empty |
| `logic` | string | see rule | `and` / `or` / `not` / parentheses over condition ids, each exactly once; required with ≥2 conditions unless the record has a structural ambiguity, in which case it must be absent |
| `actionTiming` | `{text, source}` | no | time constraint on the action (PROTOCOL §6.5) |
| `patterns` | list of strings | yes | no duplicates; known values; derived patterns equal the patterns derived in **every** reading (PROTOCOL §7.17) |
| `readingDependentPatterns` | non-empty list of strings | see rule | exactly the derived patterns that hold in some but not all readings; omitted when there are none |
| `other` | list of `{label, description}` | iff `other` in patterns | `label` kebab-case; `description` non-blank |
| `relations` | list of `{type, target, note?}` | yes | §6; may be empty; `target` is a record id string |
| `group` | string | no | a declared group id |
| `ambiguities` | non-empty list | no | §5.1 |
| `notes` | string | no | non-blank |

Pattern values: `multiple-indications`, `conjunctions-alternatives`, `required-prerequisites`, `exclusions-contraindications`, `mixed-evidence-scope`, `shared-evidence`, `dependent-decisions`, `temporal-conditions`, `provider-judgment`, `conditional-follow-up`, `repeated-assessment`, `completion-of-earlier-actions`, `alternative-recommendations`, `conflicting-recommendations`, `missing-source-information`, `other`. `repeated-assessment` and `other` are analyst-assigned and never reading-dependent.

### 4.1 Ambiguity

| Field | Type | Rule |
|---|---|---|
| `kind` | enum | `connective`, `enumeration`, `qualifier-scope`, `temporal-anchor`, `reference`, `modality` |
| `description` | string | non-blank |
| `readings` | list of `{text, logic?}` | ≥2, distinct non-blank `text` |
| `conditions` | list of condition ids | optional; required (non-empty) for `temporal-anchor`; each concerned condition is `temporal: true` and its `text` equals its excerpt (normalized, case-insensitive) |

**Structural ambiguity:** some reading carries `logic`. `connective` and `enumeration` ambiguities are always structural (their readings combine conditions differently by definition); the other kinds are structural when their readings change the conditions or their combination. Then:
- every reading carries `logic`, and the logics differ;
- each logic references existing conditions at most once each;
- every condition is referenced by at least one reading;
- the record has no record-level `logic`;
- a record has at most one structural ambiguity.

## 5. Condition

| Field | Type | Rule |
|---|---|---|
| `id` | string | `c1`, `c2`, … unique within the record |
| `text` | string | non-blank |
| `role` | enum | `indication`, `prerequisite`, `exclusion`, `earlier-action`, `judgment` |
| `scope` | enum | `point-of-care`, `current-episode`, `before-current-episode`, `unspecified` |
| `temporal` | boolean | PROTOCOL §6.3 |
| `provenance` | enum | as for records |
| `source` | `{lines, excerpt}` | same file as the record; citation rules §7; may cite a heading or lead-in (inherited condition); unless `role` is `judgment`, the excerpt must not contain the record's modality cue (`E-CUECOND`) |

## 6. Relations

| Type | Integrity rule |
|---|---|
| `restates` | target precedes the record and is not itself a restatement |
| `refines`, `exception-to`, `alternative-to`, `depends-on`, `follows`, `shares-evidence-with`, `conflicts-with`, `about` | target exists and is not the record itself |

Duplicate `(type, target)` pairs are errors. Two records with the same citation (`lines` and normalized `excerpt`) must share a group.

## 7. Citations

Every nested citation is exactly `{lines, excerpt}`. Nested citations are in conditions, `actionTiming`, `modalitySource`, group `shared` and classification `evidence`.

- **`lines`:** `[first, last]`, integers (not booleans), `1 ≤ first ≤ last ≤ N`; the first and last lines are non-blank.
- **`excerpt`:** verbatim source text, non-blank.
- **Line numbering:** lines are the file decoded as UTF-8, with a leading BOM removed, split on LF, and one trailing CR removed per line.
- **Matching:**
  1. Each cited line is whitespace-normalized: runs of Unicode whitespace become one space, and the line is trimmed.
  2. Non-blank lines are joined by one space.
  3. The normalized excerpt must occur in the result, and the occurrence must overlap both the first and the last cited line.

## 8. Checker invariants and error codes

Every code below has at least one negative control in `check-records.py --self-test`. Every control runs through the command-line entry point in a subprocess and must:
- exit with status 1;
- print the `RESULT: fail` line;
- print no traceback;
- report exactly the intended code(s), and for the controls added in the repair, exactly the intended code/path pairs.

Positive controls must exit 0 with `RESULT: pass`.

| Code | Invariant |
|---|---|
| `E-FIELD` | required fields present; no unknown fields (including missing provenance, file/sha256 inside a nested citation) |
| `E-TYPE` | field types (lists, objects, integers that are not booleans, booleans, strings); no explicit null except `modalityCue`; hashable identifiers |
| `E-EMPTY` | non-blank statement, text, excerpt |
| `E-SCHEMA` | schema identifiers |
| `E-SOURCE` | source in the manifest, classified `care-plan source`, record file equals document file |
| `E-HASH` | record hash = manifest hash = actual file hash (records and classification) |
| `E-RANGE` | line range valid and within the file; first/last line non-blank |
| `E-EXCERPT` | excerpt occurs within the cited lines, touching first and last line |
| `E-EXCLUDED` | cited lines lie in analyzed coverage |
| `E-COVER` | coverage partitions the file; analyzed segments yield records |
| `E-ENUM-PATTERN` | known pattern values |
| `E-ENUM-PROV` | known provenance classes |
| `E-ENUM` | other enumerations (modality, role, scope, relation, disposition, exclusion reason, class, ambiguity kind) |
| `E-PROFILE` | K1 records do not use `authoring-assumption` or `implementation-limitation` |
| `E-ID` | id format, uniqueness, source order |
| `E-REF` | relation targets exist; no self-reference; `restates` backward to a first occurrence; no duplicates |
| `E-LOGIC` | logic parses; references existing conditions at most once; record-level logic references each exactly once and is present for ≥2 conditions (no structural ambiguity); every condition is used by some reading |
| `E-PATTERN` | certain derived patterns equal the intersection over readings; `readingDependentPatterns` equal the rest |
| `E-OTHER` | `other` entries present and described iff pattern `other` |
| `E-GROUP` | group declared and well-formed; ≥2 members; contiguous citations; shared conditions on every member and in every reading |
| `E-DUPCITE` | identical citations only within one group |
| `E-SECTION` | section heading equals its line and precedes the citation |
| `E-CUE` | modality cue present where required, absent where not, and found in the record excerpt or `modalitySource` |
| `E-CUECOND` | no non-judgment condition cites the modality cue |
| `E-OMISSION` | `unspecified` modality exactly for `unstated-clinical` records |
| `E-AMBIG` | ambiguity description and readings well-formed; structural readings all carry distinct logic; no record-level logic beside them; one structural ambiguity per record; open anchors name temporal conditions whose text equals the excerpt |
| `E-JSON` | the file parses as JSON |

**Not verified mechanically** (semantic review):
- whether an excerpt supports the statement;
- the choice of role, scope, temporal flag, modality, provenance class, `repeated-assessment` and `other`;
- whether a structure written as record-level logic really is settled by the text (e.g. a connective the analyst read in that the text lacks);
- whether every open qualifier scope or anchor was recognized;
- whether a group's `shared` list names every shared condition;
- whether a condition that does not quote the cue is nonetheless only cue scaffolding;
- whether a segment was rightly excluded;
- whether every requirement in an analyzed segment was recorded;
- whether an omission proposes content.

## 9. Exit codes

| Exit | Meaning |
|---|---|
| `0` | valid |
| `1` | invalid records or classification. Each problem is printed as `CODE path: message`, then `RESULT: fail`. |
| `2` | usage error, I/O error (missing or undecodable file), or malformed corpus manifest |

`--corpus-hashes` verifies all manifest hashes and the classification file. `--self-test` runs the synthetic controls.
