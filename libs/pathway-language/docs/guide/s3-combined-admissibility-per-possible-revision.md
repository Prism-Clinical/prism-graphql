## S3: combined admissibility per possible revision (I3)

> **Changed by card P3.11.** The rule given to S3 is now the compiled setting, not the authored JSON node: `'same'` or `'any'` for the encounter (`'any'` is the episode-only rule), `'same'` for the episode, and the list of allowed kinds, `admissible.assertionKinds`. S3 rejects the authored JSON forms of before, and no compiler reads them since card P5.9. Where the text below says "authored rule" or "authored node", read "compiled setting". S2 and S3 read each record field as present, absent or malformed.

This combines the three rules above into one S3 result **per possible revision or variant** (contract §2.7). It is all of I3 in the [first-program implementation contract](../../../../docs/superpowers/records/pathway-language/first-program-implementation-contract.md). It produces no key-level outcome, picks no current revision, decides no materiality and computes no evidence result (S4–S6).

```ts
import { experimentalCheckAdmissibility, AdmissibilityCheckConfigurationError } from '@prism/pathway-language';

const s3 = experimentalCheckAdmissibility({
  s1,                                   // experimentalResolveRevisionHistory(...) output
  valueSet: 'demo-vs/item-x@1',         // S2 parameters: S2 runs inside, on this s1
  expansion,
  admissible: query.contract.admissible, // the authored object, as written: encounter, episode, assertionKind
  contextEncounter: { known: 'N1' },
  contextEpisode: { known: 'E1' },
});
```

**Combination** (contract §2.7), within one possibility only:

| Rule outcomes | `admissibility` |
|---|---|
| All three `Matches` | `Admissible` |
| At least one `DoesNotMatch` | `Inadmissible`: `reasons` (every mismatch), plus the unresolved `findings` and `causes` of the other rules, kept and not relabelled |
| No `DoesNotMatch`, at least one `Unresolved` | `UnresolvedAdmissibility`: `findings` and `causes` |
| Out-of-domain possibility | `NotEvaluated` (`OutOfDomain`), never `Inadmissible` |

A mismatch decides only the combined admissibility of *that* revision. If one required condition definitely fails, resolving another cannot make that revision admissible.

**Boundary.**

- The three individual checks run on the same `s1`, S2 parameters and context. There is no way to supply S2 or an individual rule’s result, so results from different snapshots, contracts or contexts cannot be combined. Any extra input field throws `AdmissibilityCheckConfigurationError`.
- `admissible` must author exactly `encounter`, `episode` and `assertionKind`. A missing, extra or non-object rule set throws `AdmissibilityCheckConfigurationError`; no rule is supplied by default.
- Each rule’s own validation is unchanged and keeps its error class: `EncounterCheckConfigurationError`, `EpisodeCheckConfigurationError`, `AssertionKindCheckConfigurationError`, `S2ConfigurationError`. A configuration error throws even when every rule would mismatch on the data; it is never unresolved admissibility.
- The rule outcomes are joined on node identity (revision and digest), so one possibility’s outcome is never combined with another’s.
- The result is detached and deep-frozen; inputs are never mutated. The existing individual-check APIs are unchanged.

**Output** (`src/s3/types.ts`). `AdmissibilityCheckResult = { experimental, check: 'admissibility', valueSet, contextEncounter, contextEpisode, allowedKinds, keys }`. Each `KeyAdmissibility` has `key`, `s1Status`, `candidate`, `inheritedS1Causes`, `inheritedS1Defects` and `possibilities`, and **no** key-level admissibility. A checked node possibility holds:

- `node`, `candidacy` and `s2Findings` (S2’s findings, kept separate);
- `rules`: `{encounter, episode, assertionKind}`, each rule’s own outcome, unchanged;
- `admissibility`, as above.

Each finding is `{rule, cause, origin, reason}`. Ordering is fixed and never follows evaluation order:

- `reasons`: by code point;
- `findings`: by cause (Stage A order), then rule, origin and reason by code point;
- `causes`: Stage A order.

`excluded` and `unknown` possibilities are carried unchanged. `Retracted` and `NoRecord` keys have no possibilities. An `Admissible` possibility of an `UnresolvedRevision` key leaves the key’s S1 causes and defects in place: admissibility does not make a revision current.

**Worked example** (case 123). s1/r123@1 is D0. s1/r123@2 supersedes it with the author’s permissions absent, encounter N0 and no episode.

| | Result |
|---|---|
| Key | `UnresolvedRevision`, `inheritedS1Causes: [Missing]` (`CorrectionAuthorityMissing`) |
| @1 | `Admissible` |
| @2 | `Inadmissible`, `reasons: [OtherEncounter]`, finding `Missing` (episode rule, record, `FieldAbsent:episode`) kept |

Whether @1 or @2 is current is still open. What the query concludes is S4–S6’s decision, which is not implemented.

