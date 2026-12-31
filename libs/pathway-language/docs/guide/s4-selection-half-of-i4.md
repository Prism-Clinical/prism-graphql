## S4: selection (half of I4)

S4 decides, per key, whether its record is **selected** for criterion evaluation (contract §2.8). It evaluates no criterion, decides no materiality and computes no evidence result. S5, the rest of I4, is below: per-record criterion evaluation and classification, and key-level possible classes. I4 is still not complete (EA-052a’s preview criterion facts; see the status above).

```ts
import { experimentalCheckAdmissibility, experimentalSelect, SelectionConfigurationError } from '@prism/pathway-language';

const s3 = experimentalCheckAdmissibility({ s1, valueSet, expansion, admissible, contextEncounter, contextEpisode });
const s4 = experimentalSelect({ s3 });
s4.selected;     // [{ key, node }]: keys whose single current revision is in domain and Admissible
s4.unresolved;   // RecordKey[]
s4.inadmissible; // RecordKey[]
```

**Input.** Only `{ s3 }`, where `s3` is a combined S3 result that `experimentalCheckAdmissibility` produced in this process (a private registry, as for compiled packages in I2). A structural copy, a relabelled or frozen copy, an S1 or S2 result, or any extra field (`s1`, `s2`, …) throws `SelectionConfigurationError`. So S4 always reads one snapshot’s S1–S3 decisions and never reconstructs them.

**Key status** (contract §2.8):

| S1 | Possibilities | `status` | `unresolvedBy` |
|---|---|---|---|
| `Current` | in domain, `Admissible` | `Selected` | — |
| `Current` | in domain, `UnresolvedAdmissibility` | `Unresolved` | `AdmissibilityUnresolved` |
| `Current` | in domain, `Inadmissible` (other rules’ findings stay attached) | `Inadmissible` | — |
| `Current` | candidacy unresolved, `Admissible` / `UnresolvedAdmissibility` | `Unresolved` | `CandidacyUnresolved` (+ `AdmissibilityUnresolved`) |
| `Current` | candidacy unresolved, `Inadmissible` | `Unresolved` (both facts kept; below) | `CandidacyUnresolved` |
| `Current` | out of domain | `OutOfDomain` | — |
| `UnresolvedRevision` | anything, including one admissible or all inadmissible | `Unresolved` | `HistoryUnresolved` |
| `Retracted` / no record | none | `Retracted` / `NoRecord` | — |

**Possibility disposition.** Each revision or variant gets `selection: {disposition: 'Selected'}` (only the current revision of a `Selected` key) or `{disposition: 'NotSelected', blockers}`. The blockers are every applicable one of `AdmissibilityUnresolved`, `CandidacyUnresolved`, `HistoryUnresolved`, `Inadmissible` and `OutOfDomain`, in code point order. `excluded` and `unknown` are carried unchanged.

**Output** (`src/s4/types.ts`). `SelectionResult = { experimental, stage: 'S4', valueSet, keys, selected, unresolved, inadmissible }`. Each `KeySelection` keeps the S3 key’s identity, S1 status, candidacy, inherited S1 causes and defects, and adds `status` and `unresolvedBy`. Each node possibility is the S3 possibility unchanged (`node`, `candidacy`, `s2Findings`, `rules`, `admissibility`) plus `selection`. The three lists summarize the statuses in `RecordKey` order. The result is detached and deep-frozen, and its input is never mutated.

**What it never does.** It never selects by position, order, digest or recency. It never combines possibilities. It never treats an admissible possibility as resolving history, and never resolves history because every possibility is inadmissible; S6 decides whether that uncertainty is material. It never turns an inadmissible revision’s retained unresolved findings into a blocker of their own.

**Unresolved candidacy beside inadmissibility** (confirmed on review). A current revision with unresolved candidacy that is also `Inadmissible` is `Unresolved` by `CandidacyUnresolved`. Its possibility keeps both blockers (`CandidacyUnresolved`, `Inadmissible`) and every S3 reason. Its definite mismatch prevents it from supplying `Supporting` or `Refuting` evidence. Unresolved selection alone does not establish materiality or block the query. Its exact effect on S6’s base causes is deferred to S6. Case 125 (r6) pins the outcome.

**What S5 needs.** S5 classifies `selected` revisions, and `unresolved` keys only to judge materiality (contract §2 pipeline row S5; §4.2 step B). It needs:

- every possibility of each unresolved key, with its S2 candidacy and S3 admissibility;
- `excluded` and `unknown`;
- the inherited S1 causes.

These are all in the S4 result. It also needs **each revision’s fields** (`c.assertion`), which the result does not carry. An earlier version of this README claimed S4 carried everything S5 needs. That was wrong: two snapshots differing only in `assertion` gave identical S4 results. The evidence handoff below closes the gap.

