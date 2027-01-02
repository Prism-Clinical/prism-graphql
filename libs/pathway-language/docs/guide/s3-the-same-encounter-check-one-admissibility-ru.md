## S3: the same-encounter check (one admissibility rule)

> **Changed by card P3.11.** The rule given to S3 is now the compiled setting, not the authored JSON node: `'same'` or `'any'` for the encounter (`'any'` is the episode-only rule), `'same'` for the episode, and the list of allowed kinds, `admissible.assertionKinds`. S3 rejects the authored JSON forms of before, and no compiler reads them since card P5.9. Where the text below says "authored rule" or "authored node", read "compiled setting". S2 and S3 read each record field as present, absent or malformed.

This is **one rule** of S3 (contract §2.2), specified on its own in contract §2.4. It is not the S3 result. A match says only that this rule holds: episode, `assertionKind` and any other admissibility rules are not evaluated. No per-key admissibility decision, evidence result, clinical conclusion or Need is produced.

```ts
import { experimentalCheckEncounterScope, SAME_ENCOUNTER_RULE, EncounterCheckConfigurationError } from '@prism/pathway-language';

const enc = experimentalCheckEncounterScope({
  s1,                                   // experimentalResolveRevisionHistory(...) output
  valueSet: 'demo-vs/item-x@1',         // S2 parameters: S2 runs inside, on this s1
  expansion,
  rule: 'same', // the compiled setting `admissible.encounter`
  contextEncounter: { known: 'N1' },    // or { unknown: ['Conflicting'] } (contract §1.6)
});
```

**One snapshot, structurally.** There is no `s2` parameter. The check runs S2 on the supplied `s1`, so an S2 classification from another snapshot can never be combined with it. Review of b8eb6fe found that the earlier `{s1, s2}` signature compared only key sets. With an updated S1 (an authorized correction made revision 2 current, at N0) and an old S2, it checked the superseded revision 1 and returned `Matches` against N1. That call is now rejected: any unexpected input field, `s2` included, throws `EncounterCheckConfigurationError`. A bad pin or expansion throws S2’s `S2ConfigurationError`. Contract §2 now requires that all stages of one evaluation read one snapshot.

**The rule stays visible.** `rule` is the query’s authored `admissible.encounter` node, which must equal `SAME_ENCOUNTER_RULE`, `{eq: [{field: [c, encounter]}, {ref: ctx.encounter}]}`. The node is recognized, not interpreted, so there is no expression evaluator. The function throws `EncounterCheckConfigurationError` for any other node, including a missing one, so there is never an implicit default. It also throws for:

- a malformed evaluation encounter (a `known` that is not a well-formed `EncounterRef`; an empty, repeated or unrecognized `unknown` cause list);
- an input that is not an S1 result, or any unexpected input field.

A malformed **record** encounter is patient uncertainty, never an error.

**Output** (`src/s3/types.ts`). `EncounterCheckResult = { experimental, check: 'same-encounter', valueSet, contextEncounter, keys }`. Each `KeyEncounterScope` holds:

- `key` and `s1Status`;
- S2’s `candidate`;
- `inheritedS1Causes` and `inheritedS1Defects`, unchanged;
- `possibilities`, in S2/S1 order, one per possibility below.

| Possibility | `encounter` |
|---|---|
| node, candidacy `InDomain` or `Unresolved` (S2 findings kept in `s2Findings`) | `Matches` (`recordEncounter`) · `DoesNotMatch` (`OtherEncounter`, both identifiers) · `Unresolved` (`findings`) |
| node, candidacy `OutOfDomain` | `NotEvaluated` (`OutOfDomain`). Never a mismatch |
| `excluded` / `unknown` | carried unchanged |

Each finding is `{cause, origin, reason}`:

- `Missing`, origin `record`, reason `FieldAbsent:encounter`;
- `Invalid`, origin `record`, reason `FieldMalformed:encounter` (not a well-formed `EncounterRef`: non-string, `null`, empty or whitespace-only);
- each of the context’s own causes, origin `context.encounter`, reason `ContextUnknown:encounter`.

**EncounterRef syntax** (contract §2.4). A string with at least one character outside Unicode `White_Space`, never trimmed. It is defined for encounters on its own, with a separate predicate in `src/s3/encounter.ts`, and not imported from S2’s code syntax. `" N1"` is well-formed and does not match `N1`.

Record and context findings accumulate (confirmed in review). A known record encounter is never compared with an unknown evaluation encounter. Comparison is exact. Payloads come from S1’s retained variant bytes, through `retainedPayload`, which S2 also uses now.

**Worked example (S1 → S2 → encounter check).** The evaluation encounter is `Known(N1)`. `s1/r1@1` is `Affirmed`, in domain, with encounter N1. `s1/r1@2` supersedes it with encounter N0, and its author’s permissions are absent.

| Stage | Result for `s1/r1` |
|---|---|
| S1 | `UnresolvedRevision`, `[Missing]` (`CorrectionAuthorityMissing`), possible `[@1, @2]` |
| S2 | `@1 InDomain`, `@2 InDomain`, candidate |
| Encounter check | `@1 Matches`, `@2 DoesNotMatch (OtherEncounter: N0 vs N1)`; `inheritedS1Causes: [Missing]` |

The match on `@1` does not clear the unresolved history, and the mismatch on `@2` deletes nothing. Whether `@2` is current is still open, and S4–S6 decide what that means. With `contextEncounter: { unknown: ['Conflicting'] }`, both revisions would instead be `Unresolved[Conflicting @ context.encounter]`. `@2`’s known N0 would not be called a mismatch.

