## 4. Overrides

```
recommendation "Give prophylaxis"
  …
  overrides "No prophylaxis after a negative culture", "Observe without prophylaxis"
```

A recommendation **stands** when the plan applies, its indication and requirements are true and none of its own written exclusions is true.

- **R-OVR-1** `overrides` is optional and names one or more recommendations. For each, the compiler adds one exclusion to the **overridden** recommendation: "the overriding one stands". Nothing else is new: it runs on the exclusions the engine has today.
- **R-OVR-2** So the answer to "what if the overriding recommendation cannot be decided?" follows from existing rules:

| The overriding recommendation | The overridden one |
|---|---|
| Stands | `Withheld`, reason `OVERRIDDEN`, naming it |
| Does not stand | Decided by its own conditions |
| Cannot tell | `Unresolved`, with the causes and the questions of the overriding one |
| Depends on an undecided item | Undecided, naming the item |

  An overridden recommendation that does not apply anyway stays `NotApplicable`.
- **R-OVR-3** A recommendation that is itself overridden still overrides. If C overrides B and B overrides A, and all three stand, only C is proposed. The other reading, that a defeated B stops counting, would bring A back even though B's reason for setting it aside still holds.
- **R-OVR-4** "Stands" leaves out the safety check. If B stands and is then withheld for an allergy, A does **not** come back. Nothing is offered, and the result says so: "A gives way to B; B is stopped by an allergy". *(Owner, 2026-12-30. Falling back to a second choice is a different relation, "alternative if unsuitable", which must be written on purpose. It is left until medications exist.)*
- **R-OVR-5** A chain that leads back to itself is the error `OVERRIDE_LOOP`, listing the chain. If the overriding recommendation stands whenever the other does, the existing `RECOMMENDATION_NEVER_PROPOSED` fires. If the two never stand together, `CLAUSE_NO_EFFECT` does.
- **R-OVR-6** Use an exclusion when a recommendation would be wrong whatever else is offered. Use `overrides` when it is wrong only because something else applies. The author does not have to copy the other recommendation's conditions, which for one reached by several routes could not even be named.
- `requires` between recommendations is not added: a shared `define` already says it.

