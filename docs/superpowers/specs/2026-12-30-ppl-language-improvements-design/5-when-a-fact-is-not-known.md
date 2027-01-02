## 5. When a fact is not known

GBS lines 122 to 125 give three branches for a patient in labor: culture positive, culture negative, and **status unknown**. SPEC rejects every way of testing for unknown, for good reason: CQL's own tests turn "not recorded" into "no". So today the third branch cannot be written.

```
evidence "GBS culture"
  …
  current within 5 weeks

known "GBS status is known": "GBS culture"
  false when missing, inadmissible
  cites "GBS 122", "GBS 125"

define "GBS positive": "GBS culture".value
define "Known GBS positive": "GBS status is known" and "GBS positive"
define "Status unknown, risk factor present":
  not "GBS status is known" and "Has a risk factor"
```

- **R-KNOWN-1** `known "Name": "Fact" false when <causes>` is a named three-valued rule over one `evidence`, `reading` or `event`:

| The fact | `known` is |
|---|---|
| Has a value, yes or no, a quantity or a date | True |
| Is unknown, and **every** cause is on the list | False |
| Is unknown for any other reason | Unknown, with the causes |

- **R-KNOWN-2** The list may hold only these words of SPEC R-FIX-1: `missing`, `inadmissible`, `indeterminate` and, since 2027-01-01, `conflicting`. `inadmissible` includes a record that is too old, which is what an expired culture is.
- **R-KNOWN-3** *Changed on 2027-01-01: `conflicting` may be listed ([FLEX](../2027-01-01-ppl-plan-defaults-design.md) R-FLEX-22), and so may `undisclosed`, for a record that is withheld (R-FLEX-26). What follows still holds for a `known` that does not list it, and for `invalid` and a gap.* `conflicting` and `invalid` cannot be listed, nor can a gap such as a failed source. When records disagree, `known` is itself unknown, every branch waits, and the provider is asked. So this clause can never be used to step around a disagreement. A plan cannot list an unreadable record either, because the record may hold the answer.
- **R-KNOWN-4** The fact itself does not change. `"GBS positive"` is still unknown when the culture is missing. An author who forgets `known` gets "cannot tell", which is the safe side, and not a silent "no".
- **R-KNOWN-5** **The guarantee.** A missing fact cannot by itself cause a proposal unless the rule reads `known` under a `not`, or as an exclusion, a stop or an overriding rule, which the compiler can see. It lists every such rule as "may act because this is not known", and the clinician confirms each one (section 9). The test is exact on the logic: follow the rule and count the nots.
- **R-KNOWN-6** The provider is still asked for the fact, if it has an `ask` and the answer could change the result. The recommendation does **not** wait for the answer: it is shown with its reason ("because GBS status is not known") and the open question beside it.
- **R-KNOWN-7** *Lifted 2027-01-01 ([FLEX](../2027-01-01-ppl-plan-defaults-design.md) R-FLEX-12): `known` may name an `allergy` item, and the clinician confirms it as in R-KNOWN-5. It said:* `known` may not name an `allergy` item. That would be a way round the allergy check.
- **R-KNOWN-8** `missing` must mean what SPEC R-FIX-1 says: no matching record, and complete coverage. Today's engine gives the cause Missing for five different reasons, one of which is a matching record with an empty answer field (Reported: slice P0.11, step 1, on `spike/ppl-early-rules-trial`). `known` must look at the reason, not only at the cause. This has to be settled before it is built.

**Alternatives not taken.** *A test, `is unknown`:* it cannot tell "missing" from "records disagree", and it invites `not (X is unknown)` puzzles. *A default value, "if missing use no":* it is exactly what SPEC forbids. *Three named sides (positive, negative, not known):* reads well, but "positive" would then be **false** for a missing culture, and one `not` would make a missing culture count as negative.

