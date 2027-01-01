## S6: gap relevance (I5, first slice)

> **Changed by card P3.13.** The lists of a snapshot take typed statements made by the builder (`buildCoverage`, `buildFailure`, `buildRejectedItem`), and S6 reads them itself. A typed statement is judged and shown in the JSON form described below, which S6 builds from it, so its digest, its label and every result are what the same statement in JSON gives. Exact duplicates still merge, typed or JSON; the same ID with different content still stays separate. A built statement in the list of another kind is a configuration error. Statements in JSON are still taken from the entry points that are not typed yet (until card P5.8).

`experimentalGapRelevance` decides, for **one** query-bound evaluation, which gaps could affect the query (contract §1.5, §4.1 “Gap relevance boundary”). It produces coverage cells and, per gap, `Relevant` or `Irrelevant` with the checks behind it. It computes no base result, decides no materiality, attributes no final causes, produces no `Evidence<Boolean>` and emits no Need. A relevant gap is not itself `Missing` or `Conflicting`.

```ts
const s4 = experimentalSelectForQuery({ package: pkg, query: 'q.demo', subject: 'P1', revisions, retractions, contextEncounter, contextEpisode,
  snapshot: { id: 'snap-1', coverage, failures, rejectedItems } });
const r = experimentalGapRelevance({ package: pkg, query: 'q.demo', s4 });
// r.cells: [{ ref: 'cell:s1', status: 'Complete', establishedBy: ['cov-all'], affectedBy: [] }, …]
// r.gaps: [{ ref: 'f1', kind: 'AcquisitionFailure', relevant: false, provenBy: ['subject'], dimensions: [...], causes: ['Unavailable'], item }]
// r.relevant / r.irrelevant: gap references
```

**Ownership.**

- Coverage, failure and rejected-item statements enter through `experimentalSelectForQuery`’s optional `snapshot` field (contract §1.5 format; `id` is the current snapshot). Selection validates the structure, detaches the statements and records them privately against its own S4 result, with the subject and that run’s S1 result.
- `experimentalGapRelevance` takes exactly `{ package, query, s4 }`: the same authentic package object, query ID and bound S4 result as S5. It accepts no statement, subject or stage result, so a foreign, copied or standalone selection, another query’s selection, or one made without a snapshot is rejected (`GapRelevanceConfigurationError`). Nothing is reattached by matching identifiers.
- S1’s rejected items (unattributable retractions, unidentified occurrences) come from that same S1 run, never from S4 possibilities. Preview packages are outside this slice, and preview evaluation rejects a `snapshot`.
- Structural errors throw at selection: `snapshot` not an object, an omitted list (an empty list is fine, an omitted one is never read as “no gaps”), an entry that is not an object with a string `id`, or anything that is not a plain JSON value. The JSON check runs before canonicalization and deduplication (serialization is not validation): a sparse slot, an extra array member, an accessor, a symbol key, `undefined`, a non-finite number, a lone surrogate, a non-plain object, a cycle or nesting deeper than `MAX_JSON_DEPTH` (32) is rejected. Cycles are found on the current ancestor chain, with the path of both ends; an object shared by separate branches is accepted. Depth counts the statement as level 1 and each nested array or object as one more; the first container past level 32 is reported with its path, and nothing deeper is visited, so very deep input cannot overflow the stack.

**Cells** (§1.5). One per declared source, for (query record type, evaluation subject, source):

| Current statements for the cell | Status |
|---|---|
| Any affecting `Incomplete` | `Incomplete` |
| Otherwise any affecting `Unknown` or malformed | `Unknown` (malformed adds `Invalid`) |
| Otherwise a fully scoped `Complete` naming it | `Complete` |
| Otherwise (no statement, or only statements for other cells) | `Absent` |

A statement *affects* a cell unless a stated, well-formed dimension excludes it. A `Complete` beside an affecting statement, or beside a missing correction/retraction target in that source, is traced as `ContradictoryAttestation`; a `Complete` with an unstated dimension establishes nothing (`InsufficientlyScopedStatement`). Statements for another snapshot are `notCurrent` and ignored. Every non-`Complete` cell is a **relevant** gap (`InsufficientEvidence`), `Incomplete`, `Unknown` and `Absent` alike, with its original status kept.

**Failures and rejected items** (§4.1). Each dimension gets a verdict; irrelevant only when one proves it:

| Dimension | Verdict | Proves |
|---|---|---|
| `recordType`, `subject` stated, equal / different | `Matches` / `Differs` | no / **yes** |
| `sources` sharing a declared source | `Overlaps` | no |
| `sources` disjoint, same-source correction rule (`demo-policy/same-source-amend@1`) | `Disjoint` | **yes** |
| `sources` disjoint, any other correction rule | `DisjointCorrectionPossible` | no |
| `valueSet`, `episode`, `encounter` stated | `NeverProves` | no |
| omitted or `null` / malformed | `Unstated` / `Malformed` (+`Invalid`) | no |

Causes: a failure `Unavailable`; a stated rejected item `Invalid`; an S1 unattributable retraction its S1 cause (`Missing` or `Invalid`), source stated only; an unidentified occurrence `Invalid`, nothing stated. S1 correction-history defects and proven boundary rejections are not gaps.

**Identity.** Every gap and statement reference is `{ identity, key, label }`. A statement’s identity is its list, original `id` and its digest: `idHash` of `{ scheme: 'ppl-statement/1', statement }` (card P4.6), in which a number is its exact text; a gap’s identity is a cell’s source, a stated item’s statement identity, an S1 retraction’s `RetractionRef`, or an unidentified occurrence’s kind and input position. `key` is the `valueKey` of the identity (`idHash` of it), so two identities never share one; `label` (`cell:s1`, `f1`, `f1#<digest>`, `s2:x60`) is for display and can coincide, e.g. for a failure named `cell:s1`.

**Result.** The envelope used, cells, gaps (cells, then failures, then rejected items; label, then key, within each) with `provenBy`, all dimension checks, malformed members, occurrence counts and the original item; the `relevant` and `irrelevant` reference sets; every received statement with currency and malformed members; `notCurrent`; and diagnostics. Identical duplicate statements merge (counted); the same `id` with different content stays as separate entries, each with its digest in its identity. Members outside the §1.5 format make a statement malformed (a coverage statement then counts as `Unknown`; a failure or rejected item adds `Invalid`); `attestedBy`, `attempt` and `reason` are the only designated metadata. Detached and deep-frozen.

**Clarifications** (contract §4.1), reviewed 2026-10-31: structure versus content, malformed failures and items, unreadable currency, duplicate IDs (with unambiguous identities), unidentified occurrences, the missing-target attestation and source disjointness under the correction rule are accepted; unrecognized members are rejected rather than ignored.

**Not implemented here.** Base results, materiality, cause attribution and the final `Evidence<Boolean>` are the next sections.

