## 8. Two smaller additions

### 8.1 Facts of which only one can be true

```
only one "Penicillin allergy risk":
  "No penicillin allergy", "Low-risk allergy", "High-risk allergy"
```

- **R-ONE-1** `only one` names two or more `evidence` items. If records establish more than one, each of the established ones becomes Unknown(Conflicting), kind `only-one`, and the provider is asked, as for any disagreement.
- **R-ONE-2** It never fills anything in. If one is established, the others are not made "no". If none is established, nothing is concluded.
- **R-ONE-3** The compiler does not try combinations with two of them true. That is what makes it notice that two drugs can never both be offered.
- **R-ONE-4** While one is established and another is unknown, the first keeps its value. The open question about the other is not raised for that reason alone. *(Judgement: otherwise every patient would be asked every class.)*
- Classes made from a number need none of this: stretches between limits already exclude each other.

Build this after readings. Full decision tables come later, if a second plan needs them.

### 8.2 Shared definitions for a field of medicine

The owner wants packs for each field. Only the direction is set here. The full design should wait until a second field is tried, because one field cannot show what is truly shared.

**2027-01-01:** the owner asked for shared files now, with definitions only to begin with and a plan for growth. The details are in [FILES](../2027-01-01-ppl-shared-files-design.md), cards P6.26 to P6.30. The four rules below stand.

- **R-PACK-1** A pack is a PPL library that others name with CQL's own `include … version … called …`. The version is required, and the pack's fingerprint becomes part of the plan's.
- **R-PACK-2** It may hold codes, value sets, citations, `evidence`, `reading`, `event`, `known` and `define`, and `enum` and `period` (added 2027-01-01, WORDS section 3). It may not hold recommendations or roots.
- **R-PACK-3** It is a set of definitions used by name, `Obstetrics."At term"`. It is never a setting that quietly changes how a plan's own facts are worked out. To differ from a pack, the plan writes its own definition with its own name.
- **R-PACK-4** A new version of a pack changes no plan until the plan names it, and then the plan's approval is void.

This is narrower than SHAPE section 12, which imagines settings that pass down from pack to plan to node. *(Judgement. Passed-down settings make a plan's meaning depend on text the reader does not see.)*

