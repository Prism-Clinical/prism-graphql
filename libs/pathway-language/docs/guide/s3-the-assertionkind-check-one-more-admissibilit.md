## S3: the `assertionKind` check (one more admissibility rule)

> **Changed by card P3.11.** The rule given to S3 is now the compiled setting, not the authored JSON node: `'same'` or `'any'` for the encounter (`'any'` is the episode-only rule), `'same'` for the episode, and the list of allowed kinds, `admissible.assertionKinds`. S3 rejects the authored JSON forms of before, and no compiler reads them since card P5.9. Where the text below says "authored rule" or "authored node", read "compiled setting". S2 and S3 read each record field as present, absent or malformed.

This is **one rule** of S3 (contract §2.2), specified on its own in contract §2.6 (cases 114–118). It is not the S3 result, and it is not S5: it checks **what kind of assertion** a record makes, never whether that assertion supports or refutes anything. Rule outcomes are not combined with the encounter or episode checks, and there is no per-key admissibility decision, selection, evidence result or Need.

```ts
import { experimentalCheckAssertionKind, AssertionKindCheckConfigurationError } from '@prism/pathway-language';

const ak = experimentalCheckAssertionKind({
  s1,                                          // experimentalResolveRevisionHistory(...) output
  valueSet: 'demo-vs/item-x@1',                // S2 parameters: S2 runs inside, on this s1
  expansion,
  rule: ['ClinicianDocumented'], // the compiled setting `admissible.assertionKinds`
});
```

**Boundary.** As for the other two checks, through `src/s3/scope.ts`: no `s2` parameter (S2 runs on the supplied `s1`), any extra input field is rejected, a bad pin or expansion throws `S2ConfigurationError`, and the result is detached and deep-frozen.

**The authored rule is validated against the pinned model.** `rule` must be an object whose only member is `in`, an array whose every element is exactly a pinned `AssertionKind` code (`ClinicianDocumented`, `PatientReport`; the list is the compiler’s own `ENUMS`, so the two cannot drift). Anything else throws `AssertionKindCheckConfigurationError`: a missing rule (never a default set), another shape, an unrecognized, differently cased or padded code, a non-string, `null` or `undefined` element, or a sparse array (checked with an index loop, so holes are not skipped). The set is not hard-coded: it comes from the authored rule. A repeated code has no effect, and an explicitly authored empty set allows no kind; the compiler accepts both, and a test checks that the two agree.

**Output** (`src/s3/types.ts`). `AssertionKindCheckResult = { experimental, check: 'assertion-kind', valueSet, allowedKinds, keys }`. `allowedKinds` is the authored list as written. Each `KeyAssertionKindScope` has the same fields as the other checks’ keys; each node possibility carries `assertionKind`:

| Record `assertionKind` | `assertionKind` outcome | Case |
|---|---|---|
| Recognized kind in the authored set | `Matches` (`recordKind`) | 114, 115b |
| Recognized kind not in the authored set | `DoesNotMatch` (`AssertionKindNotAllowed`, `recordKind`) | 115a |
| Absent | `Unresolved [Missing, record, FieldAbsent:assertionKind]` | 116 |
| Anything else: non-string, `null`, `""`, whitespace, different case or spacing, any other string | `Unresolved [Invalid, record, FieldMalformed:assertionKind]` | 117, 118a–d |
| Out-of-domain possibility | `NotEvaluated` (`OutOfDomain`) | — |

An unrecognized string is **never** `AssertionKindNotAllowed`: its true kind is unknown. There is no context binding, so findings come from the record only. S1 causes and defects stay with the key and S2 findings with the possibility; a match neither resolves history nor makes a revision current.

**Settled in contract §2.6** (none of these were inferred silently):

- `assertionKind` is now typed `Field<AssertionKind>` (§1.2). Before, its absence was unstated; absent is `Missing`, by the general rule in §1.7.
- Duplicate and empty authored sets were unspecified; §2.6 now follows the compiler, which already accepted both.
- The reason labels `FieldAbsent:assertionKind` and `FieldMalformed:assertionKind`.

