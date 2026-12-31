## 1. Summary

1. **Readings.** A new statement, `reading`, gives a number with a unit, such as gestational age, with the same reasons for unknown that `evidence` gives a yes or no.
2. **Limits.** A condition compares a reading with a CQL quantity, such as `>= 38 weeks`. Each limit lives alone in a named `define`, and the compiled program lists every limit.
3. **Time.** Every run is given its date by the caller. Every record shows its date. A rule may state a maximum record age. Gestational age is moved forward by whole days to the run date. A new statement, `event`, gives the time since something happened. These two counts of elapsed time are the only calculations.
4. **Medications.** `action medication` carries a coded drug, dose, route, frequency and duration as data, using CQL spelling for quantities and ranges.
5. **Allergy check.** Every medication must name an allergy item. The engine applies it; the author cannot leave it out. If it cannot be checked, the medication is not proposed.

