## 3. Direction, strength and decider

Today a recommendation cannot say "do not", and "consider, deciding with the patient" (GBS:81) looks the same as "administer" (GBS:76).

```
recommendation "No prophylaxis after a negative culture"
  action education 'Give intrapartum antibiotic prophylaxis'
  direction against
  strength none
  indicated when "In labor" and "GBS status is known" and not "GBS positive"
  requires none
  excluded when "Has chorioamnionitis"
  safety none
  review clinician
  cites "GBS 124"

recommendation "Discuss prophylaxis"
  action education 'Discuss prophylaxis because of colonization in an earlier pregnancy'
  direction for
  strength 'consider'
  …
  review clinician with patient
  cites "GBS 81"
```

- **R-DIR-1** `direction for` or `direction against`, required. The action is written the same way in both; `against` means "advise not to do this". A negative is never written inside the action's text.
- **R-DIR-2** Direction does not change how a recommendation is worked out. All four outcomes exist for both. They read differently:

| Engine outcome | `for` | `against` |
|---|---|---|
| `Proposed` | Offered | **Advised against** |
| `NotApplicable`, `Withheld` | Not offered, with the reason | No advice against it, with the reason |
| `Unresolved` | Cannot tell | Cannot tell whether to advise against it |

  "No advice against it" is never shown as approval of the action.
- **R-DIR-3** For and against the same action must not both be proposed. If some combination of facts allows both, the compiler gives the error `OPPOSITE_ADVICE` and names the combination, unless one overrides the other (section 4). "The same action" is SHAPE's action key (R-SHAPE-25). Direction becomes part of the key for `DUPLICATE_ACTION`.
- **R-DIR-4** Safety checks protect a patient from something being given. So `direction against` takes `safety none`, and a medication action there names only `drug in` and an optional `note`: no dose, no allergy item. Otherwise a warning against a drug would be withheld *because* the patient is allergic to it. `safety none` with `direction for` is an error.
- **R-STR-1** `strength '<words>'` quotes the source's own strength wording, such as `'consider'`, `'may be considered'` or `'reasonable'`. The words must appear in the lines the recommendation cites, or the compiler gives `STRENGTH_NOT_IN_SOURCE` (the check of SPEC R-FIX-7). `strength none` means the source does not say, and is shown as that.
- **R-STR-2** Strength never affects whether a recommendation is proposed, withheld or overridden. It is shown, and it is part of the recommendation's identity, so changing "consider" to "administer" is a changed plan.
- **R-STR-3** A graded scale is left out until a clinician names one. HL7 separates direction from strength in the same way, with extensions for each, so a scale can be added beside the quoted words. *(Judgement: a scale picked by an engineer or an agent would turn a reading of the source into a hidden clinical decision.)*
- **R-DEC-1** `review` gains one value: `clinician with patient`. No new clause is needed. It is shown beside the result and, like strength, never affects it.
- **R-DEC-2** Converted programs get `direction for`, `strength none` and their present `review`. No result changes.

