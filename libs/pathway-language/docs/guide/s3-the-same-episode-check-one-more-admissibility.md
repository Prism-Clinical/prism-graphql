## S3: the same-episode check (one more admissibility rule)

> **Changed by card P3.11.** The rule given to S3 is now the compiled setting, not the authored JSON node: `'same'` or `'any'` for the encounter (`'any'` is the episode-only rule), `'same'` for the episode, and the list of allowed kinds, `admissible.assertionKinds`. S3 rejects the authored JSON forms of before, and no compiler reads them since card P5.9. Where the text below says "authored rule" or "authored node", read "compiled setting". S2 and S3 read each record field as present, absent or malformed.

Like the encounter check, this is **one rule** of S3 (contract §2.2), specified on its own in contract §2.5 (cases 108–113). It is not the S3 result. A match says only that this rule holds. The encounter and `assertionKind` rules are not applied, rule outcomes are not combined, and there is no per-key admissibility decision, selection, evidence result, clinical conclusion or Need. Neither check consumes the other's result.

```ts
import { experimentalCheckEpisodeScope, SAME_EPISODE_RULE, EpisodeCheckConfigurationError } from '@prism/pathway-language';

const epi = experimentalCheckEpisodeScope({
  s1,                                   // experimentalResolveRevisionHistory(...) output
  valueSet: 'demo-vs/item-x@1',         // S2 parameters: S2 runs inside, on this s1
  expansion,
  rule: 'same', // the compiled setting `admissible.episode`
  contextEpisode: { known: 'E1' },      // or { unknown: ['Conflicting'] } (contract §1.6)
});
```

**Boundary.** The same as the encounter check, through the shared `src/s3/scope.ts`:

- There is no `s2` parameter. S2 runs on the supplied `s1`, so the two always read one snapshot. Any unexpected input field (`s2`, an encounter-check result, `contextEncounter`, …) throws `EpisodeCheckConfigurationError`.
- `rule` must equal `SAME_EPISODE_RULE`, `{eq: [{field: [c, episode]}, {ref: ctx.episode}]}`. It is recognized, not interpreted, and a missing rule is never defaulted.
- A bad pin or expansion throws S2's `S2ConfigurationError`.
- Configuration errors (contract §2.5): an evaluation episode that is not exactly one of `{known: …}` or `{unknown: …}`; a `known` that is not a well-formed `EpisodeRef` (non-string, empty or whitespace-only); an `unknown` list that is empty, repeated, sparse or has an unrecognized cause; a non-S1 input.
- **Unlike the encounter result**, the episode result is **detached and deep-frozen** (`detach`, as for compiler and I2 results). Later edits to the S1 result or to the context binding cannot reach it.

**Output** (`src/s3/types.ts`). `EpisodeCheckResult = { experimental, check: 'same-episode', valueSet, contextEpisode, keys }`. Each `KeyEpisodeScope` has the same fields as `KeyEncounterScope`, and each possibility carries `episode` in place of `encounter`:

| Possibility | `episode` |
|---|---|
| node, candidacy `InDomain` or `Unresolved` (S2 findings kept in `s2Findings`) | `Matches` (`recordEpisode`) · `DoesNotMatch` (`OtherEpisode`, both identifiers) · `Unresolved` (`findings`) |
| node, candidacy `OutOfDomain` | `NotEvaluated` (`OutOfDomain`). Never a mismatch |
| `excluded` / `unknown` | carried unchanged |

**EpisodeRef syntax** (contract §2.5). A string with at least one character outside Unicode `White_Space`, never trimmed. It is stated for episodes on their own, with its own predicate in `src/s3/episode.ts`; its content happens to equal the encounter rule. `" E1"` is well-formed and does not match `E1`.

| Record `episode` | Evaluation episode | Outcome | Findings (cause, origin, reason) | Case |
|---|---|---|---|---|
| Well-formed *e* | `Known(e)` | `Matches` | — | — |
| Well-formed *e* | `Known(f)`, *f* ≠ *e* | `DoesNotMatch` | reason `OtherEpisode` | 112 |
| Well-formed | `Unknown(C)` | `Unresolved` | each *c* ∈ *C*, `context.episode`, `ContextUnknown:episode` | 12 |
| Absent | any | `Unresolved` | `Missing`, `record`, `FieldAbsent:episode`; plus context findings if `Unknown` | 108, 113a |
| Present, not well-formed (non-string, `null`, empty, whitespace-only) | any | `Unresolved` | `Invalid`, `record`, `FieldMalformed:episode`; plus context findings if `Unknown` | 109–111, 113b |

- Identity is exact string equality, with no trimming, case folding or other normalization. No other field is consulted: episode membership is never inferred from dates, encounters or proximity.
- Record and context findings accumulate, as for encounters (§2.4). Context causes are kept in Stage A order and never relabelled. A known record episode never decides against an unknown evaluation episode.
- S1 causes and defects stay with the key, and S2 findings stay with the possibility. A match on one revision of an unresolved history neither resolves correction authority nor makes that revision current. A mismatch on another revision deletes nothing.

**History.** 507a8da shipped this check while `EpisodeRef` syntax was undefined, and stopped with a temporary `EpisodeRefSyntaxUnspecifiedError` on blank strings. Contract §2.5 now defines the syntax, the outcomes and the reason labels, and the exception is gone: blank record episodes are `Invalid`, and a blank known evaluation episode is a configuration error. EA-110, EA-111a/b and EA-113b make the 507a8da check throw, so the fixture run fails.

**Worked example.** The evaluation episode is `Known(E1)`. `s1/r1@1` has episode E1. `s1/r1@2` supersedes it with episode E0, and its author's permissions are absent (case 18 shape).

| Stage | Result for `s1/r1` |
|---|---|
| S1 | `UnresolvedRevision`, `[Missing]` (`CorrectionAuthorityMissing`), possible `[@1, @2]` |
| S2 | `@1 InDomain`, `@2 InDomain`, candidate |
| Episode check | `@1 Matches`, `@2 DoesNotMatch (OtherEpisode: E0 vs E1)`; `inheritedS1Causes: [Missing]` |

With `contextEpisode: { unknown: ['Conflicting'] }` (case 12), both revisions are `Unresolved[Conflicting @ context.episode]`.

