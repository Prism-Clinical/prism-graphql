## S2: candidate identification

> **Changed by card P3.11a.** A record may carry several codes. One code is judged as described below. For several, the first line that applies: a readable code in the expansion puts the record in the domain; otherwise a readable code in a covered system puts it out of the domain; otherwise it is unresolved, with every cause found. The result names the first such code in the order sent. What the other codes could not say (a system that is not covered, a code that cannot be read) is reported in `otherCodes`, and never changes the first two lines. Comparison stays exact, and there is no mapping between systems.

S2 takes S1’s result and a pinned value-set expansion. For each possible current revision it decides whether the evidence *could concern* the queried concept (contract §2, row S2). It does not decide what the evidence establishes.

```ts
import { experimentalIdentifyCandidates, S2ConfigurationError } from '@prism/pathway-language';

const s2 = experimentalIdentifyCandidates({
  s1: result,                     // experimentalResolveRevisionHistory(...) output, used as is
  valueSet: 'demo-vs/item-x@1',   // the contract's retrieve.valueSet pin
  expansion: { id: 'demo-vs/item-x@1', expansion: [{ system: 'demo-cs', code: 'item-x' }], coveredSystems: ['demo-cs'] },
});
```

The expansion uses the format of the fixtures’ `query/q.demo.json` `valueSets` entry, plus its `id`. The `id` includes the version and must equal the pin exactly. The function is pure: no I/O, no clock, no input mutation, and no terminology lookup. It throws `S2ConfigurationError` for invalid *program or configuration* input, never for patient evidence:

- a missing or malformed pin;
- a missing expansion, or one whose `id` differs from the pin (for example `@2` for `@1`);
- a malformed code list or covered-system list, including any identifier that violates the syntax below;
- an expansion code in a system it does not cover;
- an input that is not an S1 result, or an S1 node with no unique retained variant.

An explicitly supplied empty expansion is honoured.

**Output** (`src/s2/types.ts`). `S2Result = { experimental, valueSet, keys: KeyCandidacy[] }`, one entry per S1 key in `RecordKey` order:

| `KeyCandidacy` field | Meaning |
|---|---|
| `s1Status` | S1 status, unchanged |
| `inheritedCauses`, `inheritedDefects` | S1’s active causes and defects, unchanged and still attributed to S1 |
| `possibilities` | `Current`: the current node. `UnresolvedRevision`: every entry of `possibleCurrent`, in S1 order, including each digest-qualified variant. `Retracted` / `NoRecord`: empty, which is no negative conclusion |
| `candidate` | True if **any** possibility could be in domain: `InDomain`, `Unresolved` or `unknown`. It includes unresolved possibilities and does **not** mean membership is established |
| `causes` | Inherited causes ∪ every possibility’s S2 causes, in Stage A order. No S5/S6 materiality filter is applied, so an out-of-domain possibility never discards an inherited defect |

Each possibility is one of:

| Possibility | When |
|---|---|
| `{kind:'node', node, candidacy:'InDomain', reason:'CodeInExpansion', code}` | `concept.system` is covered and (`system`, `code`) is in the expansion |
| `{kind:'node', node, candidacy:'OutOfDomain', reason:'CodeNotInExpansion', code}` | Well-formed code in a **covered** system, not in the expansion |
| `{kind:'node', node, candidacy:'Unresolved', findings}` | `Unavailable`/`TerminologyUnavailable`: well-formed code in an uncovered system. `Invalid`/`CodeMalformed`: `concept` not an object, or `system`/`code` present but not a well-formed identifier. `Missing`/`FieldAbsent:concept[.system\|.code]`: absent. Findings from different components accumulate |
| `{kind:'excluded'}` | Carried from S1: possibly not a current record. Never in domain |
| `{kind:'unknown'}` | Carried from S1: possibly a current revision with any content. Possibly in domain |

The expansion pin is on the result (`valueSet`). `node` is S1’s `NodeRef`, with `digest` for a variant.

**Identifier syntax** (contract §2.3). A system or code is well-formed if it is a string containing at least one character without the Unicode `White_Space` property. `""`, `"   "` and `"\u00a0\u2003"` are malformed. Nothing is trimmed or normalized, so `" item-x"` is well-formed and differs from `item-x`. The same rule applies to the expansion’s pin, codes and covered systems; a violation there is a configuration error.

**How payloads are read.** S2 reads each node’s concept from the variant S1 retained, by reading back the text in `Variant.canonicalPayload`, in which every number is exact. A node without a digest must have exactly one variant, and a digest selects one. S2 never re-reads input rows, uses input positions, re-derives history or reconsiders superseded or rejected revisions. Undeclared concept members, such as `display`, are not payload, so they cannot affect membership. Comparison is exact on `system` and `code`: no normalization, case folding, synonyms or cross-system matching (Stage A §3.1).

**Worked example (S1 → S2).** `s1/r1@1` has concept `demo-cs#item-x`. `s1/r1@2` supersedes it with concept `demo-cs#item-y`, but its author’s permissions are absent (contract case 18, shape).

| Stage | Result |
|---|---|
| S1 | `UnresolvedRevision`, causes `[Missing]` (`CorrectionAuthorityMissing`), possible `[s1/r1@1, s1/r1@2]` |
| S2 | `@1 InDomain (CodeInExpansion)`, `@2 OutOfDomain (CodeNotInExpansion)`; `candidate: true`; `inheritedCauses: [Missing]`; `causes: [Missing]` |

S2 picks no winner. Whether the correction was authorized is still open, so the key stays a candidate and keeps its `Missing` defect. S5/S6 later decide whether it is material.

