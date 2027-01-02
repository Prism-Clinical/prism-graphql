## 9. Memory as records (D9)

- **R-SHAPE-32** The engine is a pure function: the same program and the same records give the same result. It reads no clock, keeps no position and writes nothing. "Where is the patient on this route" is worked out fresh in every run from R-SHAPE-10.

### 9.1 Stage 1: order in time

A route over visits needs to say "this came after that". Nothing more is added.

```
sequence "Q after P": "Fact Q" after "Fact P"
define "Q followed P": "Q after P"
```

- **R-SHAPE-33** `sequence` is a named, three-valued Boolean rule. It is **true** when both facts are established and every record used to establish the first is dated later than every record used to establish the second. It is **false** when both are established and every such record is dated earlier. Otherwise it is **unknown**, and it carries the facts' own causes or a new cause, `OrderUnclear`: a date is missing or malformed, two dates are equal, or the records interleave. `before` is the mirror word.
- **How far SPEC 6.3 loosens.** Only this: the engine may compare two records' dates for order. *Reported:* the SPEC already assumes a record has a date, since it lists disagreeing records earliest first (SPEC:387). *Not checked:* whether the record model has a typed date field today.
- **What is not added.** No date or time written in a program. No number. No duration, no "within", no "at least N apart". No "now" or "today". No "most recent", "first" or counting. No arithmetic. Each stays reserved under SPEC 6.3 and must start from CQL's spelling when it comes.
- `sequence` is a Prism statement, not a CQL operator, so no CQL meaning is borrowed or bent (SPEC R-CQL-1). *(Judgement. The alternative is CQL's own `before` and `after` on dates, which needs date values in expressions and so most of 6.3 at once.)*

### 9.2 Stage 2: the plan's own steps as records

D9 calls these the plan's steps. This document calls them **plan events**, because `step` already names a node.

- **R-SHAPE-34 A new record kind, the plan event.** The service around the engine writes one after a run or after the provider acts. The engine never writes one. Minimum fields:

| Field | Holds |
|---|---|
| Source, local ID, revision | As every record (SPEC R-REC-5) |
| Subject, episode, encounter, date | As every record |
| Library name and version | The care plan that was run |
| Item | The recommendation's name and its action key (R-SHAPE-25) |
| Event | A closed list: `Proposed`, `Accepted`, `Declined`, `Done` |
| Run | The identity of the result it came from, and the routes that were open |

  A provider's answer to a question is already a record of its own kind in the SPEC (R-FIX-1) and is not duplicated here. *Not checked:* how today's code stores answers.
- **R-SHAPE-35 Read like any record.** A plan reads plan events through an ordinary `evidence` statement over this record kind, then through a `define`, a `sequence`, a `when` or a `stop when`. There is no other way to read them and no built-in idea of "position".
- **Corrections and retractions** use the existing rules: a new revision amends under the evidence's `corrections` policy, and a retraction removes the event. A retracted `Proposed` is as if it was never given. A failed or incomplete source of plan events makes whatever reads them unknown, never "not given" (SPEC:337, 341).
- **R-SHAPE-36 A care plan edited while a patient is part-way along.** There is no stored position to migrate. The new version reads the same events and works out the position again. An event counts if its library name matches and its item name still exists in the new version. An event whose item no longer exists is set aside with the reason "names an item this version does not have" and is shown (SPEC R-FIX-3). *(Writer's call: the name is the author's handle across versions. Keeping a name says "this is still the same recommendation".)*
- **R-SHAPE-37 Due again (D12, coordinator's reading).** For each recommendation the compiler makes one fact, "already given", over its plan events. If it is established and the recommendation has no `again when`, or its `again when` is not true, the result is **already given**, with the event shown, and the recommendation is not proposed again. If `again when` is true, it is evaluated as if not yet given. If "already given" is unknown, the recommendation is not decided. With nothing written, once means once. Which event counts as "given", and whether "once" means per episode or for good, are open questions 3 and 4.
- **Until stage 2 is built**, "at most once" means once per run. Stage 1 cannot know what an earlier visit proposed unless the service supplies it as an ordinary record.
- **Case files.** A plan event is written as an ordinary `record Tuple { … }` of this kind. No new statement is needed. A route over three visits is three cases; each lists the events the service would have written after the one before. The case file plays the service.

