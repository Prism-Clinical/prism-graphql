# K1 record schema (`k1-records/1`)

Format of `records/<source>.json`, one file per care-plan source. Meaning of every field: [PROTOCOL.md](PROTOCOL.md) (r1). Mechanical validation: [check-records.py](check-records.py). Corpus classification used by the checker: [corpus-classification.json](corpus-classification.json) (`k1-classification/1`). Unknown fields are errors everywhere, so a misspelled field never passes silently.

## 1. Document

| Field | Type | Rule |
|---|---|---|
| `schema` | string | `"k1-records/1"` |
| `protocol` | string | protocol revision applied, e.g. `"PROTOCOL.md r1"` |
| `idPrefix` | string | upper-case identifier used by every record and group id (e.g. `GBS`) |
| `source` | object | `{file, sha256}`: a manifest file classified `care-plan source`; `sha256` equals the manifest value and the actual file hash |
| `coverage` | list | segments partitioning lines 1..N in order (§2) |
| `requirements` | non-empty list | records in source order (§3) |

## 2. Coverage segment

| Field | Type | Rule |
|---|---|---|
| `lines` | `[first, last]` | 1-based inclusive; segments are consecutive, no gap or overlap, last segment ends at N |
| `disposition` | `"analyzed"` \| `"excluded"` | an analyzed segment contains the start line of at least one record |
| `reason` | string | excluded only: `title-metadata`, `background`, `rationale-evidence`, `evidence-grading`, `terminology-reference`, `reference-list`, `comparative-context` |
| `note` | string | excluded only, non-blank |

## 3. Record

| Field | Type | Req. | Rule |
|---|---|---|---|
| `id` | string | yes | `<idPrefix>-Rnnn`, unique, increasing in file order |
| `section` | `{line, heading}` | yes | `heading` equals line `line` (whitespace-normalized); `line` ≤ the record's first cited line |
| `source` | `{file, sha256, lines, excerpt}` | yes | file and hash equal the document source; citation rules §5; every cited line lies in an analyzed segment |
| `statement` | string | yes | non-blank neutral restatement (PROTOCOL §2); adds nothing the conditions do not carry |
| `modality` | enum | yes | `required`, `recommended`, `permitted`, `discouraged`, `prohibited`, `not-required`, `definitional`, `instructed`, `descriptive`, `unspecified` |
| `modalityCue` | string \| null | yes | source words setting the modality; must occur in the record excerpt or a condition excerpt; `null` only for `instructed`, `descriptive`, `unspecified` |
| `provenance` | enum | yes | one of the five SPEC §6 classes; K1 records use only `explicit`, `interpretation`, `unstated-clinical`; `unspecified` modality ⇔ `unstated-clinical` |
| `conditions` | list | yes | §4; may be empty |
| `logic` | string | if ≥2 conditions | `and` / `or` / `not` / parentheses over condition ids; each id exactly once |
| `actionTiming` | `{text, source:{lines, excerpt}}` | no | time constraint on the action (PROTOCOL §6.5) |
| `patterns` | list of enum | yes | no duplicates; values below; derived patterns must equal the derivation (PROTOCOL §7.17) |
| `other` | list of `{label, description}` | iff `other` in patterns | `label` kebab-case; `description` non-blank |
| `relations` | list of `{type, target, note?}` | yes | §6; may be empty |
| `group` | string | no | `<idPrefix>-Gnn`; ≥2 members; members' citations form one contiguous block |
| `ambiguity` | `{description, readings}` | no | `readings`: ≥2 distinct non-blank strings |
| `notes` | string | no | non-blank |

Pattern values: `multiple-indications`, `conjunctions-alternatives`, `required-prerequisites`, `exclusions-contraindications`, `mixed-evidence-scope`, `shared-evidence`, `dependent-decisions`, `temporal-conditions`, `provider-judgment`, `conditional-follow-up`, `repeated-assessment`, `completion-of-earlier-actions`, `alternative-recommendations`, `conflicting-recommendations`, `missing-source-information`, `other`.

## 4. Condition

| Field | Type | Rule |
|---|---|---|
| `id` | string | `c1`, `c2`, … unique within the record |
| `text` | string | non-blank |
| `role` | enum | `indication`, `prerequisite`, `exclusion`, `earlier-action`, `judgment` |
| `scope` | enum | `point-of-care`, `current-episode`, `before-current-episode`, `unspecified` |
| `temporal` | boolean | PROTOCOL §6.3 |
| `provenance` | enum | as for records |
| `source` | `{lines, excerpt}` | same file as the record; citation rules §5; may cite a heading or lead-in (inherited condition) |

## 5. Citations

`lines` = `[first, last]`, integers, `1 ≤ first ≤ last ≤ N`, first and last lines non-blank. `excerpt` is verbatim source text, non-blank. Lines are the file decoded as UTF-8, leading BOM removed, split on LF, one trailing CR removed per line. Each cited line is whitespace-normalized (runs of Unicode whitespace → one space, trimmed); non-blank lines are joined by one space; the normalized excerpt must occur in the result and the occurrence must overlap both the first and the last cited line.

## 6. Relations

| Type | Integrity rule |
|---|---|
| `restates` | target precedes the record and is not itself a restatement |
| `refines`, `exception-to`, `alternative-to`, `depends-on`, `follows`, `shares-evidence-with`, `conflicts-with`, `about` | target exists and is not the record itself |

Duplicate `(type, target)` pairs are errors. Two records with the same citation (`lines` and normalized `excerpt`) must share a group.

## 7. Checker invariants and error codes

Every code below has at least one negative control in `check-records.py --self-test`, which must report exactly the intended code(s).

| Code | Invariant |
|---|---|
| `E-FIELD` | required fields present; no unknown fields (including missing provenance) |
| `E-TYPE` | field types (lists, objects, integers, booleans, strings) |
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
| `E-ENUM` | other enumerations (modality, role, scope, relation, disposition, exclusion reason, class) |
| `E-PROFILE` | K1 records do not use `authoring-assumption` or `implementation-limitation` |
| `E-ID` | id format, uniqueness, source order |
| `E-REF` | relation targets exist; no self-reference; `restates` backward to a first occurrence; no duplicates |
| `E-LOGIC` | logic parses; references existing conditions exactly once; present for ≥2 conditions |
| `E-PATTERN` | derived patterns equal the structure |
| `E-OTHER` | `other` entries present and described iff pattern `other` |
| `E-GROUP` | group format, ≥2 members, contiguous citations |
| `E-DUPCITE` | identical citations only within one group |
| `E-SECTION` | section heading equals its line and precedes the citation |
| `E-CUE` | modality cue present where required and found in the excerpts |
| `E-OMISSION` | `unspecified` modality exactly for `unstated-clinical` records |
| `E-AMBIG` | ambiguity has a description and ≥2 distinct readings |
| `E-JSON` | the file parses as JSON |

**Not verified mechanically** (semantic review): whether an excerpt supports the statement; the choice of role, scope, temporal flag, modality, provenance class, `repeated-assessment` and `other`; whether a segment was rightly excluded; whether every requirement in an analyzed segment was recorded; whether an omission proposes content.

## 8. Exit codes

`0` valid; `1` invalid records (each problem printed as `CODE path: message`, then `RESULT: fail`); `2` usage or I/O error. `--corpus-hashes` verifies all manifest hashes and the classification file; `--self-test` runs the synthetic controls.
