## S6: materiality of unresolved records (I5, step B)

`experimentalMateriality` computes step A internally and then decides, for every **unresolved record**, whether it could oppose the base (contract §4.2 step B, “Step B boundary”). The result is still intermediate: step C (the cause union and attribution), the final `Evidence<Boolean>` and Needs do not run, and nothing reaches the program executor.

```ts
const m = experimentalMateriality({ package: pkg, query: 'q.demo', s4 });
// m.stage 'S6', m.step 'B', m.scope 'materiality'
// m.stepA: the original step A result, unchanged
// m.row 'KnownTrue'; m.opposingClasses ['Refuting']
// m.records: [{ key: { source: 's1', localId: 'r4' }, kind: 'UnresolvedKey', status: 'Unresolved', role: 'UnresolvedCandidate',
//               possibleClasses: ['Refuting', 'excluded'], material: true, satisfiedBy: ['Refuting'] },
//             { key: { source: 's1', localId: 'r12' }, ..., possibleClasses: ['Supporting', 'excluded'], material: false, satisfiedBy: [], reason: 'NoRefutingPossibility' }]
// m.material / m.immaterial: RecordKey lists; m.after { status: 'Unresolved' }; m.change 'DemotedToUnresolved'
// m.notRun ['StepC:Causes', 'Evidence', 'Needs']
```

**Ownership.** Exactly `{ package, query, s4 }`, as for step A. The base and the possible classes come from that bound evaluation; a base result, materiality decision, possible class, classification, gap, payload or query setting is never accepted. Foreign, copied, standalone, other-query, snapshot-less and preview inputs are rejected with `MaterialityConfigurationError`.

**Unresolved records.** Each S4 `Unresolved` key (`kind: 'UnresolvedKey'`) and each selected key classified `Unclassified` (`kind: 'SelectedUnclassified'`), with the §3.7 possible classes step A read. Nothing is reclassified, and no history is resolved.

| Original step A base | `row` | Material when possible classes include | `after` |
|---|---|---|---|
| `Known(true)` | `KnownTrue` | `Refuting` | `Unresolved` if any record is material, else unchanged |
| `Known(false)` | `KnownFalse` | `Supporting` | `Unresolved` if any record is material, else unchanged |
| `Unresolved` (rules 1, 4, 5) | `Unresolved` | `Supporting` or `Refuting` | `Unresolved` |

**Original-base rule.** `row` is fixed once from the step A base, and every record is judged against it. A record that demotes `Known(true)` never makes a later record judged against `Unresolved`, so key and input order cannot change any decision. `NonInformative` and `excluded` never make a record material; an `excluded`-only record (the §2.8 case included) is immaterial. Nothing promotes an `Unresolved` base, flips a `Known` value or removes a conflict. A base made `Unresolved` by a gap (rule 4) uses the `Unresolved` row; gap causes are not copied.

**Not implemented here.** The cause union and attribution are the next section; the final `Evidence<Boolean>` and Needs are not implemented.

